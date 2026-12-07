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

let db = { users: [], codes: {}, posts: [
  {
    "id": "p1",
    "cat": "rides",
    "sub": "Водитель (возьму попутчиков)",
    "district": "Михайловский район",
    "village": "с. Михайловка",
    "title": "Уссурийск — Михайловка — Черниговка (выезд в 17:30)",
    "price": "450 ₽",
    "desc": "Еду на Toyota Prius, 3 свободных места, багажник пустой. Заберу по пути.",
    "phone": "79188928069",
    "author": "Николай (Водитель)",
    "carNum": "А 742 МР 125",
    "verified": true,
    "lat": 43.932,
    "lng": 132.011,
    "views": 34,
    "archived": false,
    "topUntil": 0,
    "highlight": true
  },
  {
    "id": "p2",
    "cat": "rides",
    "sub": "Пассажир (нужно уехать)",
    "district": "Черниговский район",
    "village": "с. Черниговка",
    "title": "Нужно уехать завтра утром из Черниговки в Уссурийск",
    "price": "500 ₽",
    "desc": "1 пассажир без крупного багажа, к 9:00 нужно быть в центре Уссурийска.",
    "phone": "79188928069",
    "author": "Алексей",
    "carNum": "",
    "verified": false,
    "lat": 44.331,
    "lng": 132.562,
    "views": 19,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "p3",
    "cat": "rides",
    "sub": "Водитель (возьму попутчиков)",
    "district": "Хорольский район",
    "village": "с. Хороль",
    "title": "Хороль — Уссурийск каждый будний день в 07:15",
    "price": "550 ₽",
    "desc": "Комфортный кроссовер, кондиционер, возьму до 3 человек.",
    "phone": "79188928069",
    "author": "Сергей",
    "carNum": "К 518 ОН 125",
    "verified": true,
    "lat": 44.426,
    "lng": 132.075,
    "views": 41,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "p4",
    "cat": "market",
    "sub": "Дрова, уголь, сено",
    "district": "Черниговский район",
    "village": "с. Черниговка",
    "title": "Дрова берёза и дуб колотые, сухие, машина ЗИЛ",
    "price": "14 500 ₽",
    "desc": "Честный объём с горкой, доставка по Черниговскому и Спасскому районам.",
    "phone": "79188928069",
    "author": "Дмитрий Лес",
    "carNum": "",
    "verified": false,
    "lat": 44.345,
    "lng": 132.581,
    "views": 67,
    "archived": false,
    "topUntil": 0,
    "highlight": true
  },
  {
    "id": "p5",
    "cat": "market",
    "sub": "Фермерские продукты",
    "district": "Михайловский район",
    "village": "с. Ляличи",
    "title": "Картофель домашний крупный, сетки по 35 кг",
    "price": "1 400 ₽",
    "desc": "Сорт Адретта, рассыпчатый, выращен без химии. Возможна доставка в Уссурийск.",
    "phone": "79188928069",
    "author": "Ферма Ляличи",
    "carNum": "",
    "verified": false,
    "lat": 44.085,
    "lng": 132.392,
    "views": 52,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "p6",
    "cat": "market",
    "sub": "Животные и птица",
    "district": "Октябрьский район",
    "village": "с. Покровка",
    "title": "Молодые куры-несушки и бройлеры",
    "price": "650 ₽",
    "desc": "Здоровая домашняя птица, привиты по возрасту, самовывоз или доставка.",
    "phone": "79188928069",
    "author": "Подворье Покровка",
    "carNum": "",
    "verified": false,
    "lat": 43.954,
    "lng": 131.638,
    "views": 28,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "p7",
    "cat": "market",
    "sub": "Стройматериалы",
    "district": "г. Уссурийск и округ",
    "village": "г. Уссурийск",
    "title": "Профнастил и доборные элементы для кровли и забора",
    "price": "950 ₽",
    "desc": "Изготовление под ваши размеры за 1 день в Уссурийске, толщина 0.45–0.5 мм.",
    "phone": "79188928069",
    "author": "Кровля Приморье",
    "carNum": "",
    "verified": false,
    "lat": 43.798,
    "lng": 131.952,
    "views": 83,
    "archived": false,
    "topUntil": 0,
    "highlight": true
  },
  {
    "id": "p8",
    "cat": "services",
    "sub": "Грузоперевозки и спецтехника",
    "district": "г. Уссурийск и округ",
    "village": "г. Уссурийск",
    "title": "Грузовик 3 тонны с аппарелью, переезды и доставка",
    "price": "1 200 ₽/час",
    "desc": "Перевезём мебель, технику, стройматериалы по Уссурийску и краю. Есть грузчики.",
    "phone": "79188928069",
    "author": "Игорь Авто",
    "carNum": "",
    "verified": false,
    "lat": 43.812,
    "lng": 131.974,
    "views": 45,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "p9",
    "cat": "services",
    "sub": "Ремонт авто и выезд",
    "district": "г. Уссурийск и округ",
    "village": "с. Борисовка",
    "title": "Компьютерная диагностика и автоэлектрик с выездом",
    "price": "1 500 ₽",
    "desc": "Выезд по Уссурийску и сёлам, запуск двигателя, поиск обрывов проводки.",
    "phone": "79188928069",
    "author": "Мастер 125",
    "carNum": "",
    "verified": false,
    "lat": 43.829,
    "lng": 131.835,
    "views": 37,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "p10",
    "cat": "services",
    "sub": "Подработка и разнорабочие",
    "district": "г. Спасск-Дальний и район",
    "village": "г. Спасск-Дальний",
    "title": "Вспашка огородов мотоблоком и покос травы",
    "price": "2 500 ₽",
    "desc": "Аккуратно обработаем участок любой сложности, свой инструмент.",
    "phone": "79188928069",
    "author": "Бригада Спасск",
    "carNum": "",
    "verified": false,
    "lat": 44.598,
    "lng": 132.819,
    "views": 22,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "p11",
    "cat": "realty",
    "sub": "Дома и участки",
    "district": "Михайловский район",
    "village": "с. Ивановка",
    "title": "Продаётся жилой дом 68 кв.м с участком 15 соток",
    "price": "2 350 000 ₽",
    "desc": "Баня, гараж, скважина, плодовый сад. Подходит под сельскую ипотеку.",
    "phone": "79188928069",
    "author": "Собственник",
    "carNum": "",
    "verified": false,
    "lat": 43.972,
    "lng": 132.495,
    "views": 94,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "p12",
    "cat": "realty",
    "sub": "Аренда жилья",
    "district": "г. Уссурийск и округ",
    "village": "г. Уссурийск",
    "title": "Сдам 1-комнатную квартиру в районе Слободы",
    "price": "22 000 ₽/мес",
    "desc": "Вся необходимая мебель и бытовая техника, на длительный срок.",
    "phone": "79188928069",
    "author": "Елена",
    "carNum": "",
    "verified": false,
    "lat": 43.785,
    "lng": 131.968,
    "views": 112,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "p13",
    "cat": "free",
    "sub": "Мебель и техника даром",
    "district": "г. Уссурийск и округ",
    "village": "г. Уссурийск",
    "title": "Отдам даром диван раскладной и шкаф для дачи",
    "price": "Бесплатно",
    "desc": "В хорошем состоянии, самовывоз с 2 этажа, помогу вынести.",
    "phone": "79188928069",
    "author": "Николай",
    "carNum": "",
    "verified": false,
    "lat": 43.804,
    "lng": 131.941,
    "views": 61,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "p14",
    "cat": "free",
    "sub": "Стройматериалы и прочее",
    "district": "г. Лесозаводск и округ",
    "village": "г. Лесозаводск",
    "title": "Отдам остатки кирпича и досок после разбора сарая",
    "price": "Бесплатно",
    "desc": "Подойдёт на подсыпку или дрова, забирать в любое время.",
    "phone": "79188928069",
    "author": "Владимир",
    "carNum": "",
    "verified": false,
    "lat": 45.478,
    "lng": 133.421,
    "views": 29,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "p15",
    "cat": "rides",
    "sub": "Водитель (возьму попутчиков)",
    "district": "г. Спасск-Дальний и район",
    "village": "г. Спасск-Дальний",
    "title": "Спасск-Дальний — Уссурийск выезд сегодня в 15:00",
    "price": "600 ₽",
    "desc": "Еду по федеральной трассе, возьму попутчиков или передам посылку.",
    "phone": "79188928069",
    "author": "Роман",
    "carNum": "М 309 АВ 125",
    "verified": true,
    "lat": 44.605,
    "lng": 132.825,
    "views": 48,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  }
] };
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
