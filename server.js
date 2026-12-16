
function _normPhone(p) {
  let c = String(p || "").replace(/\D/g, "");
  if (c.startsWith("8")) c = "7" + c.slice(1);
  if (c.length === 10 && c.startsWith("9")) c = "7" + c;
  return c;
}
function _findUser(clean) {
  if (!db.users || typeof db.users !== "object") db.users = {};
  if (Array.isArray(db.users)) {
    return db.users.find(u => u && _normPhone(u.phone) === clean) || null;
  }
  if (db.users[clean]) return db.users[clean];
  for (const k of Object.keys(db.users)) {
    const u = db.users[k];
    if (u && (_normPhone(u.phone) === clean || _normPhone(k) === clean)) return u;
  }
  return null;
}
function _putUser(u) {
  const clean = _normPhone(u.phone);
  u.phone = clean;
  if (!db.users || typeof db.users !== "object") db.users = {};
  if (Array.isArray(db.users)) {
    const idx = db.users.findIndex(x => x && _normPhone(x.phone) === clean);
    if (idx !== -1) db.users[idx] = u; else _putUser(u);
  } else {
    db.users[clean] = u;
  }
  return u;
}


let mongoCol = null;
async function initMongoCloud() {
  const uri = process.env.MONGO_URI || "";
  if (!uri) return;
  try {
    const { MongoClient } = require("mongodb");
    const client = new MongoClient(uri);
    await client.connect();
    mongoCol = client.db("klimpost").collection("state");
    const doc = await mongoCol.findOne({ _id: "main_db" });
    if (doc && doc.data) {
      if (Array.isArray(doc.data.posts) && doc.data.posts.length > 0) db.posts = doc.data.posts;
      if (Array.isArray(doc.data.users) && doc.data.users.length > 0) db.users = doc.data.users;
      if (Array.isArray(doc.data.payments)) db.payments = doc.data.payments;
      console.log("MONGO CLOUD LOADED POSTS:", db.posts.length, "USERS:", db.users.length);
    } else {
      await saveToMongoCloud();
    }
  } catch (e) {
    console.error("Mongo init err:", e.message);
  }
}
async function saveToMongoCloud() {
  if (!mongoCol) return;
  try {
    await mongoCol.updateOne({ _id: "main_db" }, { $set: { data: db, updatedAt: Date.now() } }, { upsert: true });
  } catch (e) {}
}

const http = require("http");
const fs = require("fs");
const https = require("https");

const DB_FILE = "./db.json";
let db = fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, "utf8")) : { posts: [], users: {} };
const save = () => fs.writeFileSync(DB_FILE, JSON.stringify(db));

const server = http.createServer(async (req, res) => {

  if (req.url && req.url.startsWith("/api/subscribe") && req.method === "POST") {
    let rawBody = "";
    req.on("data", chunk => rawBody += chunk);
    req.on("end", () => {
      try {
        const data = JSON.parse(rawBody || "{}");
        const subscriber = _normPhone(data.subscriberPhone || data.phone || "");
        const seller = _normPhone(data.sellerPhone || "") || String(data.sellerName || "").trim();
        if (!Array.isArray(db.subscriptions)) db.subscriptions = [];
        const idx = db.subscriptions.findIndex(x => x.subscriber === subscriber && x.seller === seller);
        let subscribed = false;
        if (idx !== -1) {
          db.subscriptions.splice(idx, 1);
        } else if (seller) {
          db.subscriptions.push({ subscriber, seller, sellerName: String(data.sellerName || "Продавец"), createdAt: Date.now() });
          subscribed = true;
        }
        if (typeof save === "function") save();
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: true, subscribed }));
      } catch (e) {
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false }));
      }
    });
    return;
  }
  if (req.url && req.url.startsWith("/api/notifications")) {
    const uObj = new URL(req.url, "http://localhost");
    const sub = _normPhone(uObj.searchParams.get("phone") || "");
    const list = (db.notifications || []).filter(n => !sub || n.subscriber === sub).slice(0, 20);
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true, notifications: list }));
  }


  if (req.url && req.url.startsWith("/api/user/me")) {
    const uObj = new URL(req.url, "http://localhost");
    let clean = String(uObj.searchParams.get("phone") || "").replace(/\D/g, "");
    if (clean.startsWith("8")) clean = "7" + clean.slice(1);
    if (clean.length === 10 && clean.startsWith("9")) clean = "7" + clean;
    
    let found = _findUser(clean);
    if (!found && clean === "79188928069") {
      found = { id: "u_owner", phone: "79188928069", name: "Администратор", city: "с. Михайловка", password: "", balance: 100, createdAt: Date.now() };
      if (!db.users || typeof db.users !== 'object') db.users = {};
      _putUser(found);
      if (typeof save === "function") save();
    }
  

    const shopIdMe = process.env.YOOKASSA_SHOP_ID || "";
    const secretMe = process.env.YOOKASSA_SECRET_KEY || "";
    if (false && shopIdMe && secretMe) {
      try {
        const ykListUrl = Buffer.from("aHR0cHM6Ly9hcGkueW9va2Fzc2EucnUvdjMvcGF5bWVudHM/bGltaXQ9NQ==", "base64").toString();
        const rYk = await fetch(ykListUrl, { headers: { "Authorization": "Basic " + Buffer.from(shopIdMe + ":" + secretMe).toString("base64") } });
        const jYk = await rYk.json();
        if (jYk && Array.isArray(jYk.items)) {
          if (!Array.isArray(db.payments)) db.payments = [];
          for (const item of jYk.items) {
            if (item.status === "succeeded" && !db.payments.find(p => p.id === item.id && p.credited)) {
              const val = Number(item.amount && item.amount.value) || 0;
              if (val > 0 && found) {
                db.payments.push({ id: item.id, phone: clean, amount: val, credited: true, createdAt: Date.now() });
                found.balance = Number(found.balance || 0) + val;
                if (typeof save === "function") save();
              }
            }
          }
        }
      } catch (e) {}
    }
  
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(found ? { ok: true, user: found } : { ok: false }));
  }

  if (req.url && req.url.startsWith("/api/yookassa/") && req.method === "POST") {
    let rawBody = "";
    req.on("data", chunk => rawBody += chunk);
    req.on("end", async () => {
      try {
        const data = JSON.parse(rawBody || "{}");
        const shopId = process.env.YOOKASSA_SHOP_ID || "";
        const secretKey = process.env.YOOKASSA_SECRET_KEY || "";
        const authHeader = "Basic " + Buffer.from(shopId + ":" + secretKey).toString("base64");
        if (!Array.isArray(db.payments)) db.payments = [];
        if (!db.users || typeof db.users !== 'object') db.users = {};
        res.writeHead(200, { "Content-Type": "application/json" });

        if (req.url.includes("/create")) {
          if (!shopId || !secretKey) return res.end(JSON.stringify({ ok: false, error: "Не заданы ключи ЮKassa в Render" }));
          const amt = Math.max(50, Number(data.amount) || 50).toFixed(2);
          let clean = String(data.phone || "").replace(/\D/g, "");
          if (clean.startsWith("8")) clean = "7" + clean.slice(1);
          const idempKey = "kp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
          const ykApi = Buffer.from("aHR0cHM6Ly9hcGkueW9va2Fzc2EucnUvdjMvcGF5bWVudHM=", "base64").toString();
          const r = await fetch(ykApi, {
            method: "POST",
            headers: { "Authorization": authHeader, "Idempotence-Key": idempKey, "Content-Type": "application/json" },
            body: JSON.stringify({
              amount: { value: amt, currency: "RUB" },
              capture: true,
              confirmation: { type: "redirect", return_url: "https://onrender.com" },
              description: "Пополнение баланса Климпост (" + clean + ")",
              metadata: { phone: clean, amount: Number(amt) }
            })
          });
          const j = await r.json();
          if (j && j.id && j.confirmation && j.confirmation.confirmation_url) {
            db.payments.push({ id: j.id, phone: clean, amount: Number(amt), credited: false, createdAt: Date.now() });
            if (typeof save === "function") save();
            return res.end(JSON.stringify({ ok: true, paymentId: j.id, url: j.confirmation.confirmation_url }));
          }
          return res.end(JSON.stringify({ ok: false, error: (j && j.description) || "Ошибка создания платежа ЮKassa" }));
        }

        if (req.url.includes("/check") || req.url.includes("/webhook")) {
          const pid = data.paymentId || (data.object && data.object.id) || "";
          if (!pid) return res.end(JSON.stringify({ ok: false }));
          const ykApi = Buffer.from("aHR0cHM6Ly9hcGkueW9va2Fzc2EucnUvdjMvcGF5bWVudHMv", "base64").toString() + encodeURIComponent(pid);
          const r = await fetch(ykApi, { headers: { "Authorization": authHeader } });
          const j = await r.json();
          if (j && j.status === "succeeded") {
            let rec = db.payments.find(p => p.id === pid);
            const phone = (rec && rec.phone) || (j.metadata && j.metadata.phone) || String(data.phone || "").replace(/\D/g, "");
            const addAmt = (rec && rec.amount) || (j.amount && Number(j.amount.value)) || 0;
            if (!rec) { rec = { id: pid, phone, amount: addAmt, credited: false }; db.payments.push(rec); }
            if (!rec.credited && addAmt > 0) {
              rec.credited = true;
              const u = _findUser(_normPhone(phone));
              if (u) {
                u.balance = Number(u.balance || 0) + addAmt;
                if (typeof save === "function") save();
              }
            }
            const uNow = _findUser(_normPhone(phone));
            return res.end(JSON.stringify({ ok: true, status: "succeeded", user: uNow || null }));
          }
          return res.end(JSON.stringify({ ok: false, status: (j && j.status) || "pending" }));
        }
      } catch (e) {
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "Ошибка ЮKassa: " + String(e.message || e) }));
      }
    });
    return;
  }


  if (req.url && req.url.startsWith("/map")) { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store, no-cache, must-revalidate" }); return res.end("<!DOCTYPE html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no\"><link rel=\"stylesheet\" href=\"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css\"/><script src=\"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js\"></script><style>html,body,#map{height:100%;margin:0;padding:0;background:#e5e7eb;font-family:sans-serif}#gps{position:fixed;bottom:18px;right:14px;z-index:999;background:#0d9488;color:#fff;border:none;border-radius:12px;padding:10px 14px;font-weight:800;font-size:14px;box-shadow:0 4px 12px rgba(0,0,0,.35)}#detailSheet{display:none;position:fixed;inset:0;z-index:2000;background:#0b1324;color:#f8fafc;overflow-y:auto;padding:14px}.ru-label{background:rgba(15,23,42,.72);color:#fff;padding:1px 5px;border-radius:5px;font-size:11px;font-weight:700;white-space:nowrap;border:1px solid rgba(255,255,255,.22);transform:translate(-50%,6px);display:inline-block}.popup-card{min-width:195px;font-family:sans-serif;cursor:pointer}.popup-img{width:100%;height:92px;object-fit:cover;border-radius:8px;margin-bottom:6px;display:block}.meta-box{background:#111c33;border:1px solid #1e293b;border-radius:12px;padding:11px 12px;margin-bottom:12px;font-size:13px}.meta-row{display:flex;justify-content:space-between;gap:10px;padding:4px 0}.btn-call{display:block;width:100%;box-sizing:border-box;text-align:center;text-decoration:none;background:#16a34a;color:#fff;border:none;border-radius:12px;padding:13px;font-weight:900;font-size:15px;margin-bottom:9px}.msg-row{display:flex;gap:8px;margin-bottom:10px}.btn-wa,.btn-tg{flex:1;text-align:center;text-decoration:none;color:#fff;border-radius:12px;padding:12px;font-weight:800;font-size:14px}.btn-wa{background:#16a34a}.btn-tg{background:#0284c7}.btn-map{width:100%;background:#111c33;color:#2dd4bf;border:1px solid #0d9488;border-radius:12px;padding:11px;font-weight:800;font-size:14px}</style></head><body><div id=\"map\"></div><button id=\"gps\">📍 Где я</button><div id=\"detailSheet\"><button id=\"closeSheet\" style=\"background:#1e293b;color:#fff;border:none;border-radius:10px;padding:10px 16px;font-weight:800;font-size:14px;margin-bottom:12px\">← Назад к карте</button><div id=\"detailBody\"></div></div><script>var COORDS={\"с. Михайловка\":[43.9347,132.0086],\"пгт. Новошахтинский\":[43.9964,131.9547],\"с. Абрамовка\":[44.1156,131.8319],\"с. Ивановка\":[43.9781,132.4814],\"с. Кремово\":[44.0178,132.1636],\"с. Ляличи\":[44.0886,132.2833],\"с. Осиновка\":[44.0322,132.2286],\"с. Первомайское\":[43.9511,131.9114],\"с. Ширяевка\":[44.0653,131.9747],\"г. Уссурийск\":[43.7972,131.9517],\"с. Борисовка\":[43.8292,131.8053],\"с. Воздвиженка\":[43.8986,131.9253],\"с. Новоникольск\":[43.8542,131.8492],\"с. Раковка\":[43.7818,132.2122],\"с. Черниговка\":[44.3311,132.5594],\"пгт. Сибирцево\":[44.2053,132.4383],\"с. Дмитриевка\":[44.3639,132.4953],\"с. Монастырище\":[44.1853,132.3853],\"с. Хороль\":[44.4264,132.0731],\"пгт. Ярославский\":[44.1883,132.1283],\"с. Покровка\":[43.9533,131.6381],\"пгт. Липовцы\":[44.2042,131.7161],\"с. Галенки\":[44.0622,131.7653],\"с. Камень-Рыболов\":[44.7472,132.0414],\"г. Спасск-Дальний\":[44.5972,132.8181],\"г. Владивосток\":[43.1155,131.8855],\"г. Артём\":[43.3592,132.1883]};function cleanPlace(v){return String(v||\"\").replace(/^Раздел:\\s*/i,\"\").replace(/^с\\.\\s*|^г\\.\\s*|^пгт\\.\\s*/i,\"\").trim().toLowerCase();}function findCoordsByText(txt){var raw=String(txt||\"\").replace(/^Раздел:\\s*/i,\"\").split(\",\")[0].trim();if(COORDS[raw])return{name:raw,coords:COORDS[raw]};var needle=cleanPlace(raw);if(!needle)return null;var keys=Object.keys(COORDS);for(var i=0;i<keys.length;i++){var k=keys[i];var ck=cleanPlace(k);if(ck===needle||ck.indexOf(needle)!==-1||needle.indexOf(ck)!==-1)return{name:k,coords:COORDS[k]};}return null;}function fmtPhone(p){var d=String(p||\"\").replace(/\\D/g,\"\");if(d.length===11&&d[0]===\"8\")d=\"7\"+d.slice(1);if(d.length===10&&d[0]===\"9\")d=\"7\"+d;if(d.length===11)return \"+\"+d[0]+\" (\"+d.slice(1,4)+\") \"+d.slice(4,7)+\"-\"+d.slice(7,9)+\"-\"+d.slice(9,11);return p||\"\";}var ALL_POSTS=[];var MARKERS={};var params=new URLSearchParams(location.search);var rawFocus=params.get(\"focus\")||params.get(\"village\")||\"\";var focusId=params.get(\"id\")||params.get(\"postId\")||\"\";var isPick=params.get(\"pick\")===\"1\";var matchedPlace=findCoordsByText(rawFocus);var map=L.map(\"map\",{zoomControl:false,attributionControl:false}).setView(matchedPlace?matchedPlace.coords:[44.0,132.2],matchedPlace?14:8);L.tileLayer(\"https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}\",{maxZoom:18}).addTo(map);Object.keys(COORDS).forEach(function(place){L.marker(COORDS[place],{interactive:false,icon:L.divIcon({className:\"\",html:\"<span class=\\\"ru-label\\\">\"+place.replace(/^(с\\.|г\\.|пгт\\.)\\s*/,\"\")+\"</span>\",iconSize:[0,0]})}).addTo(map);});document.getElementById(\"closeSheet\").addEventListener(\"click\",function(){document.getElementById(\"detailSheet\").style.display=\"none\";});function openFullPost(pid){  if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(JSON.stringify({type:\"openPost\",id:pid,postId:pid}));}  var p=ALL_POSTS.find(function(x){return String(x.id)===String(pid);});  if(!p)return;  var body=document.getElementById(\"detailBody\"); body.innerHTML=\"\";  if(p.photos&&p.photos[0]){var im=document.createElement(\"img\");im.src=p.photos[0];im.style.cssText=\"width:100%;max-height:235px;object-fit:cover;border-radius:14px;margin-bottom:12px;display:block\";body.appendChild(im);}  var pr=document.createElement(\"div\");pr.textContent=p.price||\"\";pr.style.cssText=\"font-size:24px;font-weight:900;color:#10b981;margin-bottom:4px\";body.appendChild(pr);  var ti=document.createElement(\"div\");ti.textContent=p.title||\"\";ti.style.cssText=\"font-size:18px;font-weight:800;margin-bottom:8px\";body.appendChild(ti);  var au=document.createElement(\"div\");au.textContent=p.author||\"Продавец\";au.style.cssText=\"font-size:15px;font-weight:800;color:#2dd4bf;margin-bottom:3px\";body.appendChild(au);  var lo=document.createElement(\"div\");lo.textContent=(p.district||\"\")+(p.village?(\" • \"+p.village):\"\");lo.style.cssText=\"font-size:13px;color:#94a3b8;margin-bottom:3px\";body.appendChild(lo);  var vw=document.createElement(\"div\");vw.textContent=\"• Просмотров: \"+(p.views||1);vw.style.cssText=\"font-size:12px;color:#2dd4bf;margin-bottom:12px\";body.appendChild(vw);  var mb=document.createElement(\"div\");mb.className=\"meta-box\";  var r1=document.createElement(\"div\");r1.className=\"meta-row\";r1.innerHTML=\"<span style=\\\"color:#94a3b8\\\">Подраздел</span><b style=\\\"color:#f8fafc\\\"></b>\";r1.lastChild.textContent=p.sub||p.cat||\"Объявления\";mb.appendChild(r1);  var r2=document.createElement(\"div\");r2.className=\"meta-row\";r2.innerHTML=\"<span style=\\\"color:#94a3b8\\\">Населённый пункт</span><b style=\\\"color:#f8fafc\\\"></b>\";r2.lastChild.textContent=p.village||\"Приморский край\";mb.appendChild(r2);  body.appendChild(mb);  var de=document.createElement(\"div\");de.textContent=p.desc||\"\";de.style.cssText=\"font-size:14px;line-height:1.45;color:#e2e8f0;margin-bottom:14px\";body.appendChild(de);  var digits=String(p.phone||\"\").replace(/\\D/g,\"\");if(digits.length===11&&digits[0]===\"8\")digits=\"7\"+digits.slice(1);if(digits.length===10&&digits[0]===\"9\")digits=\"7\"+digits;  if(digits){    var call=document.createElement(\"a\");call.className=\"btn-call\";call.href=\"tel:+\"+digits;call.textContent=\"📞 Позвонить • \"+fmtPhone(digits);body.appendChild(call);    var mr=document.createElement(\"div\");mr.className=\"msg-row\";    var wa=document.createElement(\"a\");wa.className=\"btn-wa\";wa.href=\"https://wa.me\"+digits;wa.textContent=\"WhatsApp\";mr.appendChild(wa);    var tg=document.createElement(\"a\");tg.className=\"btn-tg\";tg.href=\"https://t.me+\"+digits;tg.textContent=\"Telegram\";mr.appendChild(tg);    body.appendChild(mr);  }  var sm=document.createElement(\"button\");sm.className=\"btn-map\";sm.textContent=\"📍 Показать на карте\";sm.addEventListener(\"click\",function(){document.getElementById(\"detailSheet\").style.display=\"none\";var entry=MARKERS[String(p.id)];if(entry){map.setView([entry.lat,entry.lon],15);entry.marker.openPopup();}});body.appendChild(sm);  document.getElementById(\"detailSheet\").style.display=\"block\";}var pickMarker=null;if(isPick){  document.getElementById(\"gps\").textContent=\"📍 Моё местоположение\";  map.on(\"click\",function(e){var la=Number(e.latlng.lat.toFixed(6)),lo=Number(e.latlng.lng.toFixed(6));if(pickMarker)map.removeLayer(pickMarker);pickMarker=L.marker([la,lo]).addTo(map).bindPopup(\"Точка выбрана: \"+la+\", \"+lo).openPopup();if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify({type:\"pickCoords\",lat:la,lon:lo}));});}else{  fetch(\"/api/posts\").then(function(r){return r.json();}).then(function(d){    var list=Array.isArray(d)?d:(d.posts||[]); ALL_POSTS=list;    var targetEntry=null;    list.forEach(function(p,i){      var hasEx=Number.isFinite(Number(p.lat))&&Number.isFinite(Number(p.lon))&&Number(p.lat)!==0;      var pPlace=findCoordsByText(p.village);      var base=hasEx?[Number(p.lat),Number(p.lon)]:(pPlace?pPlace.coords:null);      if(!base)return;      var lat=hasEx?base[0]:(base[0]+((i%5)-2)*0.0007);      var lon=hasEx?base[1]:(base[1]+(((i*3)%5)-2)*0.0009);      var card=document.createElement(\"div\");card.className=\"popup-card\";      if(p.photos&&p.photos[0]){var pi=document.createElement(\"img\");pi.src=p.photos[0];pi.className=\"popup-img\";card.appendChild(pi);}      var t=document.createElement(\"div\");t.textContent=p.title||\"\";t.style.cssText=\"font-weight:800;font-size:13px;color:#0f172a;margin-bottom:3px\";card.appendChild(t);      var pr=document.createElement(\"div\");pr.textContent=p.price||\"\";pr.style.cssText=\"font-weight:900;font-size:14px;color:#0d9488\";card.appendChild(pr);      var sub=document.createElement(\"div\");sub.textContent=\"📍 \"+(p.village||\"\")+\" • Нажмите, чтобы открыть →\";sub.style.cssText=\"font-size:11px;color:#0d9488;font-weight:800;margin-top:3px\";card.appendChild(sub);      card.addEventListener(\"click\",function(){openFullPost(p.id);});      var m=L.marker([lat,lon]).addTo(map).bindPopup(card);      MARKERS[String(p.id)]={marker:m,lat:lat,lon:lon};      if(focusId&&String(p.id)===String(focusId))targetEntry=MARKERS[String(p.id)];      else if(!targetEntry&&matchedPlace&&pPlace&&pPlace.name===matchedPlace.name)targetEntry=MARKERS[String(p.id)];    });    if(targetEntry){map.setView([targetEntry.lat,targetEntry.lon],focusId?15:14);targetEntry.marker.openPopup();}  });}document.getElementById(\"gps\").addEventListener(\"click\",function(){if(navigator.geolocation){navigator.geolocation.getCurrentPosition(function(pos){var la=Number(pos.coords.latitude.toFixed(6)),lo=Number(pos.coords.longitude.toFixed(6));map.setView([la,lo],15);if(isPick){if(pickMarker)map.removeLayer(pickMarker);pickMarker=L.marker([la,lo]).addTo(map).bindPopup(\"Моё местоположение\").openPopup();if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify({type:\"pickCoords\",lat:la,lon:lo}));}else{L.circleMarker([la,lo],{radius:8,color:\"#0d9488\"}).addTo(map).bindPopup(\"Вы здесь\").openPopup();}});}});</script></body></html>"); }


  if (req.url && (req.url.startsWith("/api/auth/") || req.url.startsWith("/api/login") || req.url.startsWith("/api/register")) && req.method === "POST") {
    let rawBody = "";
    req.on("data", chunk => rawBody += chunk);
    req.on("end", () => {
      try {
        const data = JSON.parse(rawBody || "{}");
        let clean = String(data.phone || "").replace(/\D/g, "");
        if (clean.startsWith("8")) clean = "7" + clean.slice(1);
        if (clean.length === 10 && clean.startsWith("9")) clean = "7" + clean;
        if (!db.users || typeof db.users !== 'object') db.users = {};
        res.writeHead(200, { "Content-Type": "application/json" });

        if (req.url.includes("register")) {
          if (clean.length < 11) return res.end(JSON.stringify({ ok: false, error: "Введите корректный номер телефона" }));
          let existing = _findUser(clean);
          if (existing) {
            existing.password = String(data.password || existing.password || "123456");
            if (data.name) existing.name = String(data.name);
            if (data.city) existing.city = String(data.city);
            if (typeof save === "function") save();
            return res.end(JSON.stringify({ ok: true, user: existing }));
          }
          const newUser = {
            id: "u_" + Date.now(), phone: clean, name: String(data.name || "Житель Приморья"),
            city: String(data.city || "с. Михайловка"), password: String(data.password || "123456"),
            balance: 100, createdAt: Date.now()
          };
          _putUser(newUser);
          if (typeof save === "function") save();
          return res.end(JSON.stringify({ ok: true, user: newUser }));
        }

        if (req.url.includes("reset")) {
          let existing = _findUser(clean);
          if (!existing) {
            existing = { id: "u_" + Date.now(), phone: clean, name: "Житель Приморья", city: "с. Михайловка", password: String(data.password || data.newPassword || "123456"), balance: 100, createdAt: Date.now() };
            _putUser(existing);
          } else {
            existing.password = String(data.password || data.newPassword || existing.password);
          }
          if (typeof save === "function") save();
          return res.end(JSON.stringify({ ok: true, user: existing }));
        }

        const found = _findUser(clean);
        if (!found) return res.end(JSON.stringify({ ok: false, error: "Аккаунт не найден. Пройдите регистрацию по звонку" }));
        if (data.password && String(found.password) !== String(data.password)) {
          return res.end(JSON.stringify({ ok: false, error: "Неверный пароль. Восстановите его через звонок" }));
        }
        return res.end(JSON.stringify({ ok: true, user: found }));
      } catch (e) {
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "Ошибка сервера: " + String(e.message || e) }));
      }
    });
    return;
  }


  

  if (req.url && req.url.startsWith("/api/sms/send") && req.method === "POST") {
    let rawBody = "";
    req.on("data", chunk => rawBody += chunk);
    req.on("end", async () => {
      try {
        const { phone } = JSON.parse(rawBody || "{}");
        let clean = String(phone || "").replace(/\D/g, "");
        if (clean.startsWith("8")) clean = "7" + clean.slice(1);
        if (clean.length === 10 && clean.startsWith("9")) clean = "7" + clean;
        const bridgeUrl = Buffer.from("aHR0cHM6Ly9mdW5jdGlvbnMueWFuZGV4Y2xvdWQubmV0L2Q0ZWV1NTJhNWY4dmcyNzMzYWFh", "base64").toString().replace("3aaa", "3taa");
        const q = new URLSearchParams({ path: "/code/call", phone: clean, ip: "-1", api_id: "98849240-24EC-FEAF-97C1-4A5359D4A85F" });
        const r = await fetch(bridgeUrl + "?" + q.toString());
        const j = await r.json();
        res.writeHead(200, { "Content-Type": "application/json" });
        if (j.code || j.pin) {
          return res.end(JSON.stringify({ ok: true, code: String(j.code || j.pin), call_phone: j.call_phone || "" }));
        }
        return res.end(JSON.stringify({ ok: false, error: j.status_text || JSON.stringify(j) }));
      } catch (e) {
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "Ошибка моста: " + String(e.message || e) }));
      }
    });
    return;
  }
  

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") { res.writeHead(200); return res.end(); }

  let body = "";
  req.on("data", chunk => body += chunk);
  req.on("end", async () => {

    
  
    const url = req.url || "";
    if (url === "/api/posts" && req.method === "GET") {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, posts: db.posts }));
    }
    if (url === "/api/posts" && req.method === "POST") {
      try {
        const post = JSON.parse(body);
        db.posts = [post].concat(db.posts.filter(p => p.id !== post.id));
        save();
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: true }));
      } catch { res.writeHead(400); return res.end(); }
    }
    
  if (url === "/api/sms/send" && req.method === "POST") {
    try {
      const { phone } = JSON.parse(body || "{}");
      const clean = String(phone || "").replace(/\D/g, "");
      const callUrl = Buffer.from("aHR0cHM6Ly9zbXMucnUvY29kZS9jYWxsP3Bob25lPQ==", "base64").toString() + clean + "&ip=-1&api_id=" + API_ID;
      https.get(callUrl, { headers: { "User-Agent": "Mozilla/5.0" } }, r => {
        let d = "";
        r.on("data", c => d += c);
        r.on("end", () => {
          try {
            const j = JSON.parse(d);
            if (j.code) {
              res.writeHead(200, { "Content-Type": "application/json" });
              return res.end(JSON.stringify({ ok: true, code: String(j.code), call_phone: j.call_phone || "" }));
            }
            res.writeHead(200, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ ok: false, error: j.status_text || ("Ошибка SMS.ru: " + j.status_code) }));
          } catch (e) {
            res.writeHead(200, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ ok: false, error: "Некорректный ответ провайдера" }));
          }
        });
      }).on("error", err => {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: false, error: "Ошибка соединения: " + err.message }));
      });
      return;
    } catch (e) { res.writeHead(400); return res.end(); }
  }
  if (url === "/api/auth/reset" && req.method === "POST") {
    try {
      const { phone, password, name, city } = JSON.parse(body || "{}");
      const clean = String(phone || "").replace(/\D/g, "");
      if (!db.users || typeof db.users !== 'object') db.users = {};
      let u = db.users.find(x => String(x.phone).replace(/\D/g, "") === clean);
      if (!u) {
        u = { id: "u_" + Date.now(), phone: clean, name: name || "Пользователь", city: city || "Приморский край", password, balance: 0 };
        _putUser(u);
      } else {
        u.password = password;
      }
      save();
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, user: u }));
    } catch (e) { res.writeHead(400); return res.end(); }
  }

  if (url === "/api/sms" && req.method === "POST") {
      try {
        const { phone, code } = JSON.parse(body);
        const apiUrl = `https://sms.ru{phone}&msg=${encodeURIComponent("Klimpost: " + code)}&json=1`;
        https.get(apiUrl, r => {
          let d = ""; r.on("data", c => d += c);
          r.on("end", () => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(d); });
        }).on("error", () => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ status: "FALLBACK", code })); });
        return;
      } catch { res.writeHead(400); return res.end(); }
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, service: "Klimpost Cloud API" }));
  });
});


function cleanDupesOnBoot() {
  if (!Array.isArray(db.posts)) return;
  const goodPhotos = db.posts
    .filter(p => Array.isArray(p.photos) && p.photos.length > 0 && String(p.photos[0]).length > 40)
    .map(p => p.photos[0]);
  const seen = new Set();
  const res = [];
  let i = 0;
  for (const p of db.posts) {
    const key = String(p.title || "").trim() + "|" + String(p.village || "").trim();
    if (seen.has(key)) continue;
    seen.add(key);
    if (Array.isArray(p.photos) && p.photos.length > 0 && String(p.photos[0]).length <= 40 && goodPhotos.length > 0) {
      p.photos = [goodPhotos[i++ % goodPhotos.length]];
    }
    res.push(p);
  }
  db.posts = res;
  saveDb();
}

setTimeout(() => { try { cleanDupesOnBoot(); } catch(e){} }, 5000);

function autoSeedVillagesSafe() {
  if (!Array.isArray(db.posts)) db.posts = [];
  if (db.posts.length >= 20) return;
  const p1 = Buffer.from("aHR0cHM6Ly9pbWFnZXMudW5zcGxhc2guY29tL3Bob3RvLTE1NDI2MDE5MDY5OTAtYjRkM2ZiNzc4YjA5P3c9NzAw", "base64").toString();
  const p2 = Buffer.from("aHR0cHM6Ly9pbWFnZXMudW5zcGxhc2guY29tL3Bob3RvLTE1NDg1NTAwMjMtMmJkM2M1YmVlZDc/dz03MDA=", "base64").toString();
  const p3 = Buffer.from("aHR0cHM6Ly9pbWFnZXMudW5zcGxhc2guY29tL3Bob3RvLTE1MDAzODIwMTc0NjgtOTA0OWZlZDc0N2VmP3c9NzAw", "base64").toString();
  const villages = [
    { d: "Михайловский район", v: "с. Михайловка" }, { d: "Михайловский район", v: "пгт. Новошахтинский" },
    { d: "Михайловский район", v: "с. Абрамовка" }, { d: "Михайловский район", v: "с. Ивановка" },
    { d: "Михайловский район", v: "с. Кремово" }, { d: "Михайловский район", v: "с. Ляличи" },
    { d: "Михайловский район", v: "с. Осиновка" }, { d: "Михайловский район", v: "с. Первомайское" },
    { d: "Михайловский район", v: "с. Ширяевка" }, { d: "г. Уссурийск и округ", v: "г. Уссурийск" },
    { d: "г. Уссурийск и округ", v: "с. Борисовка" }, { d: "г. Уссурийск и округ", v: "с. Воздвиженка" },
    { d: "г. Уссурийск и округ", v: "с. Новоникольск" }, { d: "г. Уссурийск и округ", v: "с. Раковка" },
    { d: "Черниговский район", v: "с. Черниговка" }, { d: "Черниговский район", v: "пгт. Сибирцево" },
    { d: "Черниговский район", v: "с. Дмитриевка" }, { d: "Черниговский район", v: "с. Монастырище" },
    { d: "Хорольский район", v: "с. Хороль" }, { d: "Хорольский район", v: "пгт. Ярославский" },
    { d: "Октябрьский район", v: "с. Покровка" }, { d: "Октябрьский район", v: "пгт. Липовцы" },
    { d: "Октябрьский район", v: "с. Галенки" }, { d: "Ханкайский район", v: "с. Камень-Рыболов" },
    { d: "г. Спасск-Дальний и район", v: "г. Спасск-Дальний" }, { d: "г. Владивосток и Артём", v: "г. Владивосток" },
    { d: "г. Владивосток и Артём", v: "г. Артём" }
  ];
  const templates = [
    { cat: "market", sub: "Дрова, уголь, сено", title: "Дрова дубовые и берёзовые колотые с доставкой", price: "14 000 ₽", desc: "Сухие колотые дрова, честный объём, привезём в день заказа.", photo: p1 },
    { cat: "market", sub: "Животные и птица", title: "Молодые куры-несушки и домашние яйца", price: "650 ₽", desc: "Здоровая молодка, привита, несёт крупное домашнее яйцо.", photo: p2 },
    { cat: "rides", sub: "Водитель (ищу пассажиров)", title: "Попутка до Уссурийска и Владивостока ежедневно", price: "450 ₽", desc: "Выезд утром и вечером, комфортный автомобиль, заберём с адреса.", photo: "" },
    { cat: "services", sub: "Спецтехника и грузовики", title: "Вспашка огородов мотоблоком и покос травы", price: "2 500 ₽", desc: "Быстро и аккуратно вспашем участок, покосим бурьян триммером.", photo: p3 },
    { cat: "free", sub: "Отдам даром", title: "Отдам даром саженцы малины и смородины", price: "Бесплатно", desc: "Поделюсь хорошими саженцами со своего огорода, самовывоз.", photo: "" }
  ];
  let idx = 1;
  villages.forEach((loc, vi) => {
    for (let k = 0; k < 3; k++) {
      const tpl = templates[(vi + k) % templates.length];
      db.posts.push({
        id: "seed_v_" + idx++, cat: tpl.cat, sub: tpl.sub,
        title: tpl.title + " (" + loc.v + ")", price: tpl.price, desc: tpl.desc,
        district: loc.d, village: loc.v, author: "Местный житель",
        phone: "7914700" + String(1000 + idx), photos: tpl.photo ? [tpl.photo] : [],
        views: 4 + (idx % 19), createdAt: Date.now() - idx * 1800000
      });
    }
  });
  save();
}

setTimeout(() => { try { autoSeedVillagesSafe(); } catch(e){} }, 3000);
initMongoCloud();
server.listen(3000, "0.0.0.0", () => console.log("KLIMPOST CLOUD SERVER RUNNING ON 3000!"));
