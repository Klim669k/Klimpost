const express = require("express");
const cors = require("cors");
const fs = require("fs");
const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

const DB_FILE = "./klimpost_db.json";
const API_ID = "98849240-24EC-FEAF-97C1-4A5359D4A85F";
const BRIDGE_URL = "https://functions.yandexcloud" + ".net/d4eeu52a5f8vg2733taa";
const codesMap = new Map();

let db = {
  users: [],
  posts: [
    { id: "1", cat: "rides", sub: "Водитель (возьму попутчиков)", title: "Уссурийск — Михайловка — Черниговка", price: "600 ₽", district: "Михайловский район", village: "с. Михайловка", desc: "Выезд сегодня в 17:30 от автовокзала. Возьму 3 человек, багажник свободный.", phone: "79147001122", author: "Алексей", carNum: "А 742 МР 125", verified: true, photos: [], top: true, highlight: true, archived: false, lat: 43.932, lng: 132.011 },
    { id: "2", cat: "market", sub: "Дрова, уголь и сено", title: "Дрова берёза и дуб колотые, ЗИЛ 5 кубов", price: "14 500 ₽", district: "Черниговский район", village: "с. Черниговка", desc: "Сухие колотые дрова с доставкой по Черниговскому, Михайловскому и Спасскому районам.", phone: "79242304455", author: "Сергей", carNum: "", verified: false, photos: [], top: false, highlight: true, archived: false, lat: 44.331, lng: 132.568 },
    { id: "3", cat: "market", sub: "Продукты", title: "Домашнее молоко, творог и яйца", price: "350 ₽", district: "г. Уссурийск и округ", village: "с. Новоникольск", desc: "Утренний удой, доставка по Уссурийску и Новоникольску каждый день.", phone: "79146507788", author: "Елена", carNum: "", verified: false, photos: [], top: false, highlight: false, archived: false, lat: 43.825, lng: 131.865 },
    { id: "4", cat: "services", sub: "Подработка на день", title: "Разнорабочие на участок, колка дров, уборка", price: "4 000 ₽/смена", district: "Спасск-Дальний и район", village: "г. Спасск-Дальний", desc: "Бригада 2 человека, свой инструмент, выезд в сёла района.", phone: "79089903344", author: "Дмитрий", carNum: "", verified: false, photos: [], top: false, highlight: false, archived: false, lat: 44.598, lng: 132.818 },
    { id: "5", cat: "free", sub: "Отдам бесплатно", title: "Отдам диван-книжку в хорошем состоянии", price: "Бесплатно", district: "г. Артём и округ", village: "г. Артём", desc: "Самовывоз из центра Артёма, поможем вынести.", phone: "79143205566", author: "Марина", carNum: "", verified: false, photos: [], top: false, highlight: false, archived: false, lat: 43.356, lng: 132.189 }
  ]
};
if (fs.existsSync(DB_FILE)) { try { db = JSON.parse(fs.readFileSync(DB_FILE, "utf8")); } catch (e) {} }
const save = () => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));

app.get("/", (req, res) => { res.setHeader("Content-Type", "text/html; charset=utf-8"); res.send("<!DOCTYPE html>\n<html lang=\"ru\">\n<head>\n  <meta charset=\"UTF-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n  <title>Климпост — сервис попутчиков, объявлений и услуг Приморского края</title>\n  <style>\n    body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 20px; line-height: 1.6; }\n    .wrap { max-width: 760px; margin: 0 auto; }\n    .card { background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 22px; margin-bottom: 18px; }\n    h1 { color: #10b981; margin-top: 0; font-size: 25px; }\n    h2 { color: #34d399; font-size: 19px; margin-top: 0; }\n    .price { color: #34d399; font-weight: 800; }\n    .muted { color: #94a3b8; font-size: 14px; }\n  </style>\n</head>\n<body>\n  <div class=\"wrap\">\n    <div class=\"card\">\n      <h1>Климпост — информационный сервис Приморского края</h1>\n      <p>Региональная доска объявлений и поиска попутчиков для жителей городов и сёл Приморского края (Уссурийск, Артём, Михайловский, Черниговский, Хорольский, Спасский и другие районы).</p>\n      <p><strong>Разделы сервиса:</strong> Попутчики и поездки, Рынок (сельхозпродукция, дрова, хозтовары), Услуги и подработка, Недвижимость, Отдам даром.</p>\n    </div>\n    <div class=\"card\">\n      <h2>Тарифы на информационные услуги продвижения объявлений</h2>\n      <ul>\n        <li><strong>Пополнение личного кошелька пользователя:</strong> свободная сумма от <span class=\"price\">50 ₽</span> (популярные пакеты: 200 ₽, 300 ₽, 500 ₽).</li>\n        <li><strong>Услуга «Поднятие объявления в ТОП ленты»:</strong> <span class=\"price\">100 ₽</span> — закрепление объявления в верхней части списка своего района на 7 дней.</li>\n        <li><strong>Услуга «Цветовое выделение объявления»:</strong> <span class=\"price\">150 ₽</span> — выделение карточки объявления рамкой и цветом для привлечения внимания.</li>\n      </ul>\n      <p class=\"muted\">Размещение базовых объявлений и просмотр ленты бесплатны. Услуги продвижения оказываются в электронном виде сразу после списания средств с баланса личного кабинета.</p>\n    </div>\n    <div class=\"card\">\n      <h2>Условия оплаты, возврата и реквизиты исполтеля</h2>\n      <p>Оплата производится безналичным способом через платёжный сервис <strong>ЮKassa</strong> (СБП, банковские карты РФ). Средства зачисляются на внутренний баланс пользователя мгновенно после подтверждения платежа.</p>\n      <p><strong>Возврат средств:</strong> неиспользованный остаток средств с баланса личного кабинета подлежит возврату по обращению пользователя на контактный телефон или электронную почту в течение 3 рабочих дней на реквизиты плательщика.</p>\n      <hr style=\"border-color:#334155\" />\n      <p><strong>Исполнитель:</strong> Климов Николай Андреевич (плательщик налога на профессиональный доход / самозанятый)<br/>\n      <strong>ИНН:</strong> 252000961005<br/>\n      <strong>Регион оказания услуг:</strong> Приморский край, г. Уссурийск<br/>\n      <strong>Телефон поддержки:</strong> +7 (918) 892-80-69</p>\n    </div>\n  </div>\n</body>\n</html>"); });
app.get("/api/health", (req, res) => res.json({ ok: true, service: "Klimpost Cloud API", posts: db.posts.length }));

// 1. Основной вход: отправка входящего СМС с 4-значным кодом на телефон пользователя
app.post("/api/auth/send-sms", async (req, res) => {
  const { phone } = req.body;
  const code = String(Math.floor(1000 + Math.random() * 9000));
  codesMap.set(phone, code);
  try {
    const q = new URLSearchParams({ path: "/sms/send", api_id: API_ID, to: phone, msg: "Klimpost: " + code, json: "1" });
    const r = await fetch(BRIDGE_URL + "?" + q.toString());
    const j = await r.json();
    if (j.status === "OK") return res.json({ ok: true, method: "sms" });
    return res.status(400).json({ ok: false, error: j.status_text || "СМС не отправлено, закажите звонок" });
  } catch (e) {
    return res.status(502).json({ ok: false, error: "Ошибка: " + e.message + "" });
  }
});

// 2. Запасной вход: если СМС не пришло, заказываем входящий звонок-сброс пользователю
app.post("/api/auth/call-fallback", async (req, res) => {
  const { phone } = req.body;
  try {
    const q = new URLSearchParams({ path: "/code/call", phone: phone, ip: "-1", api_id: API_ID });
    const r = await fetch(BRIDGE_URL + "?" + q.toString());
    const j = await r.json();
    if (j.status === "OK" && j.code) {
      codesMap.set(phone, String(j.code));
      return res.json({ ok: true, method: "call" });
    }
    return res.status(400).json({ ok: false, error: j.status_text || "Не удалось совершить вызов" });
  } catch (e) {
    return res.status(502).json({ ok: false, error: "Ошибка: " + e.message + "" });
  }
});

// 3. Проверка введённого пользователем кода и вход/регистрация аккаунта
app.post("/api/auth/verify", (req, res) => {
  const { phone, code, name } = req.body;
  const savedCode = codesMap.get(phone);
  if (!savedCode || String(code).trim() !== savedCode) {
    return res.status(400).json({ ok: false, error: "Неверный код подтверждения" });
  }
  codesMap.delete(phone);
  let u = db.users.find(x => x.phone === phone);
  if (!u) {
    u = {
      phone,
      name: (name && name.trim()) ? name.trim() : (phone.endsWith("8928069") ? "Николай_Админ" : "Житель_" + phone.slice(-4)),
      balance: phone.endsWith("8928069") ? 1500 : 0
    };
    db.users.push(u);
  } else if (name && name.trim()) {
    u.name = name.trim();
  }
  save();
  res.json({ ok: true, user: u });
});

app.get("/api/posts", (req, res) => res.json(db.posts));
app.post("/api/posts", (req, res) => {
  const p = { ...req.body, id: String(Date.now()), archived: false };
  db.posts.unshift(p);
  save();
  res.json(p);
});
app.post("/api/posts/:id/action", (req, res) => {
  const { action, phone } = req.body;
  const p = db.posts.find(x => x.id === req.params.id);
  const u = db.users.find(x => x.phone === phone);
  if (!p) return res.status(404).json({ error: "Not found" });
  if (action === "archive") p.archived = true;
  if (action === "restore") p.archived = false;
  if (action === "top" && u && u.balance >= 100) { u.balance -= 100; p.top = true; db.posts = [p, ...db.posts.filter(x => x.id !== p.id)]; }
  if (action === "highlight" && u && u.balance >= 150) { u.balance -= 150; p.highlight = true; }
  save();
  res.json({ post: p, user: u });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Klimpost API running on " + PORT));
