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
      const code = String(Math.floor(1000 + Math.random() * 9000));
      const apiUrl = ["https://sms.ru", "phone=" + clean + "&ip=-1&api_id=1892A21D-6C21-B9A8-246D-7151C22F8636"].join("?");
      https.get(apiUrl, r => {
        let d = "";
        r.on("data", c => d += c);
        r.on("end", () => {
          try {
            const j = JSON.parse(d);
            const realCode = j.code ? String(j.code) : code;
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, code: realCode, call_phone: j.call_phone || "" }));
          } catch (e) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, code, call_phone: "" }));
          }
        });
      }).on("error", () => {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, code, call_phone: "" }));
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
server.listen(3000, "0.0.0.0", () => console.log("KLIMPOST CLOUD SERVER RUNNING ON 3000!"));
