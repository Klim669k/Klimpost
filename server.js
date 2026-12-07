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

app.get("/", (req, res) => res.json({ ok: true, service: "Klimpost Cloud API", posts: db.posts.length }));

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
