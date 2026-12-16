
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
    if (shopIdMe && secretMe && clean === "79188928069") {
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


  if (req.url && req.url.startsWith("/map")) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store, no-cache, must-revalidate" });
    return res.end("<!DOCTYPE html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no\"><link rel=\"stylesheet\" href=\"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css\"/><script src=\"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js\"></script><style>html,body,#map{height:100%;margin:0;padding:0;background:#e5e7eb}#gps{position:fixed;bottom:18px;right:14px;z-index:999;background:#0d9488;color:#fff;border:none;border-radius:12px;padding:10px 14px;font-weight:800;font-size:14px;box-shadow:0 4px 12px rgba(0,0,0,.35)}#detailSheet{display:none;position:fixed;inset:0;z-index:2000;background:#0f172a;color:#f8fafc;overflow-y:auto;padding:16px;font-family:sans-serif}.popup-card{min-width:195px;font-family:sans-serif;cursor:pointer}.popup-img{width:100%;height:92px;object-fit:cover;border-radius:8px;margin-bottom:6px;display:block}</style></head><body><div id=\"map\"></div><button id=\"gps\">📍 Где я</button><div id=\"detailSheet\"><button id=\"closeSheet\" style=\"background:#1e293b;color:#fff;border:none;border-radius:10px;padding:10px 16px;font-weight:800;font-size:14px;margin-bottom:12px\">← Назад к карте</button><div id=\"detailBody\"></div></div><script>var COORDS={\"с. Михайловка\":[43.933,132.011],\"пгт. Новошахтинский\":[43.996,131.956],\"с. Абрамовка\":[44.115,131.832],\"с. Ивановка\":[43.978,132.482],\"с. Кремово\":[44.018,132.164],\"с. Ляличи\":[44.088,132.283],\"с. Осиновка\":[44.032,132.228],\"с. Первомайское\":[43.951,131.912],\"с. Ширяевка\":[44.065,131.975],\"г. Уссурийск\":[43.797,131.952],\"с. Борисовка\":[43.829,131.805],\"с. Воздвиженка\":[43.898,131.925],\"с. Новоникольск\":[43.854,131.849],\"с. Раковка\":[43.776,132.211],\"с. Черниговка\":[44.331,132.559],\"пгт. Сибирцево\":[44.205,132.438],\"с. Дмитриевка\":[44.364,132.495],\"с. Монастырище\":[44.185,132.385],\"с. Хороль\":[44.426,132.073],\"пгт. Ярославский\":[44.188,132.128],\"с. Покровка\":[43.953,131.638],\"пгт. Липовцы\":[44.204,131.716],\"с. Галенки\":[44.062,131.765],\"с. Камень-Рыболов\":[44.747,132.041],\"г. Спасск-Дальний\":[44.597,132.818],\"г. Владивосток\":[43.115,131.885],\"г. Артём\":[43.359,132.188]};var ALL_POSTS=[];var params=new URLSearchParams(location.search);var focus=(params.get(\"focus\")||\"\").split(\",\")[0].trim();var isPick=params.get(\"pick\")===\"1\";var map=L.map(\"map\",{zoomControl:false,attributionControl:false}).setView(COORDS[focus]||[44.0,132.2],focus&&COORDS[focus]?13:8);L.tileLayer(\"https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}\",{maxZoom:18}).addTo(map);document.getElementById(\"closeSheet\").addEventListener(\"click\",function(){document.getElementById(\"detailSheet\").style.display=\"none\";});function openFullPost(pid){  if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(JSON.stringify({type:\"openPost\",id:pid,postId:pid}));}  var p=ALL_POSTS.find(function(x){return String(x.id)===String(pid);});  if(!p)return;  var body=document.getElementById(\"detailBody\"); body.innerHTML=\"\";  if(p.photos&&p.photos[0]){var im=document.createElement(\"img\");im.src=p.photos[0];im.style.cssText=\"width:100%;max-height:240px;object-fit:cover;border-radius:14px;margin-bottom:12px\";body.appendChild(im);}  var pr=document.createElement(\"div\");pr.textContent=p.price||\"\";pr.style.cssText=\"font-size:22px;font-weight:900;color:#10b981;margin-bottom:6px\";body.appendChild(pr);  var ti=document.createElement(\"div\");ti.textContent=p.title||\"\";ti.style.cssText=\"font-size:18px;font-weight:800;margin-bottom:8px\";body.appendChild(ti);  var lo=document.createElement(\"div\");lo.textContent=\"📍 \"+(p.district||\"\")+\" • \"+(p.village||\"\");lo.style.cssText=\"font-size:13px;color:#94a3b8;margin-bottom:12px\";body.appendChild(lo);  var de=document.createElement(\"div\");de.textContent=p.desc||\"\";de.style.cssText=\"font-size:14px;line-height:1.45;color:#e2e8f0;background:#1e293b;padding:12px;border-radius:12px;margin-bottom:16px\";body.appendChild(de);  var btn=document.createElement(\"button\");btn.textContent=\"📞 Показать телефон\";btn.style.cssText=\"width:100%;background:#16a34a;color:#fff;border:none;border-radius:12px;padding:14px;font-weight:900;font-size:15px\";btn.addEventListener(\"click\",function(){if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify({type:\"goAuth\"}));alert(\"Войдите во вкладке Кабинет, чтобы увидеть номер продавца\");});body.appendChild(btn);  document.getElementById(\"detailSheet\").style.display=\"block\";}var pickMarker=null;if(isPick){  document.getElementById(\"gps\").textContent=\"📍 Моё местоположение\";  map.on(\"click\",function(e){var la=Number(e.latlng.lat.toFixed(6)),lo=Number(e.latlng.lng.toFixed(6));if(pickMarker)map.removeLayer(pickMarker);pickMarker=L.marker([la,lo]).addTo(map).bindPopup(\"Точка выбрана: \"+la+\", \"+lo).openPopup();if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify({type:\"pickCoords\",lat:la,lon:lo}));});}else{  fetch(\"/api/posts\").then(function(r){return r.json();}).then(function(d){    var list=Array.isArray(d)?d:(d.posts||[]); ALL_POSTS=list;    list.forEach(function(p,i){      if(focus&&p.village!==focus)return;      var hasEx=Number.isFinite(Number(p.lat))&&Number.isFinite(Number(p.lon))&&Number(p.lat)!==0;      var base=hasEx?[Number(p.lat),Number(p.lon)]:COORDS[p.village];      if(!base)return;      var lat=hasEx?base[0]:(base[0]+((i%5)-2)*0.0018);      var lon=hasEx?base[1]:(base[1]+(((i*3)%5)-2)*0.0022);      var card=document.createElement(\"div\");card.className=\"popup-card\";      if(p.photos&&p.photos[0]){var pi=document.createElement(\"img\");pi.src=p.photos[0];pi.className=\"popup-img\";card.appendChild(pi);}      var t=document.createElement(\"div\");t.textContent=p.title||\"\";t.style.cssText=\"font-weight:800;font-size:13px;color:#0f172a;margin-bottom:3px\";card.appendChild(t);      var pr=document.createElement(\"div\");pr.textContent=p.price||\"\";pr.style.cssText=\"font-weight:900;font-size:14px;color:#0d9488\";card.appendChild(pr);      var sub=document.createElement(\"div\");sub.textContent=\"📍 \"+(p.village||\"\")+\" • Нажмите, чтобы открыть →\";sub.style.cssText=\"font-size:11px;color:#0d9488;font-weight:800;margin-top:3px\";card.appendChild(sub);      card.addEventListener(\"click\",function(){openFullPost(p.id);});      L.marker([lat,lon]).addTo(map).bindPopup(card);    });  });}document.getElementById(\"gps\").addEventListener(\"click\",function(){if(navigator.geolocation){navigator.geolocation.getCurrentPosition(function(pos){var la=Number(pos.coords.latitude.toFixed(6)),lo=Number(pos.coords.longitude.toFixed(6));map.setView([la,lo],15);if(isPick){if(pickMarker)map.removeLayer(pickMarker);pickMarker=L.marker([la,lo]).addTo(map).bindPopup(\"Моё местоположение\").openPopup();if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify({type:\"pickCoords\",lat:la,lon:lo}));}else{L.circleMarker([la,lo],{radius:8,color:\"#0d9488\"}).addTo(map).bindPopup(\"Вы здесь\").openPopup();}});}});</script></body></html>");
  }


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
