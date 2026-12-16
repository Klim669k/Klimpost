const http = require("http");
const fs = require("fs");
const https = require("https");

const DB_FILE = "./db.json";
let db = fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, "utf8")) : { posts: [], users: {} };
const save = () => fs.writeFileSync(DB_FILE, JSON.stringify(db));

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") { res.writeHead(200); return res.end(); }

  let body = "";
  req.on("data", chunk => body += chunk);
  req.on("end", () => {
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
      if (!Array.isArray(db.users)) db.users = [];
      let u = db.users.find(x => String(x.phone).replace(/\D/g, "") === clean);
      if (!u) {
        u = { id: "u_" + Date.now(), phone: clean, name: name || "Пользователь", city: city || "Приморский край", password, balance: 0 };
        db.users.push(u);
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
server.listen(3000, "0.0.0.0", () => console.log("KLIMPOST CLOUD SERVER RUNNING ON 3000!"));
