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
    "id": "d1",
    "cat": "rides",
    "sub": "Водитель (возьму попутчиков)",
    "district": "Михайловский район",
    "village": "с. Михайловка",
    "title": "Уссурийск — Михайловка — Черниговка (выезд в 17:30)",
    "price": "450 ₽",
    "desc": "Еду на Toyota Prius, 3 свободных места, багажник пустой. Заберу по пути.",
    "phone": "79140000001",
    "author": "Андрей (Водитель)",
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
    "id": "d2",
    "cat": "rides",
    "sub": "Пассажир (нужно уехать)",
    "district": "Черниговский район",
    "village": "с. Черниговка",
    "title": "Нужно уехать завтра утром из Черниговки в Уссурийск",
    "price": "500 ₽",
    "desc": "1 пассажир без крупного багажа, к 9:00 нужно быть в центре Уссурийска.",
    "phone": "79240000002",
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
    "id": "d3",
    "cat": "rides",
    "sub": "Водитель (возьму попутчиков)",
    "district": "Хорольский район",
    "village": "с. Хороль",
    "title": "Хороль — Уссурийск каждый будний день в 07:15",
    "price": "550 ₽",
    "desc": "Комфортный кроссовер, кондиционер, возьму до 3 человек.",
    "phone": "79500000003",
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
    "id": "d4",
    "cat": "rides",
    "sub": "Водитель (возьму попутчиков)",
    "district": "г. Спасск-Дальний и район",
    "village": "г. Спасск-Дальний",
    "title": "Спасск-Дальний — Уссурийск выезд сегодня в 15:00",
    "price": "600 ₽",
    "desc": "Еду по федеральной трассе, возьму попутчиков или передам посылку.",
    "phone": "79940000004",
    "author": "Роман",
    "carNum": "М 309 АВ 125",
    "verified": true,
    "lat": 44.605,
    "lng": 132.825,
    "views": 48,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "d5",
    "cat": "rides",
    "sub": "Пассажир (нужно уехать)",
    "district": "Октябрьский район",
    "village": "с. Покровка",
    "title": "Покровка — Уссурийск в субботу к 10 утра, 2 человека",
    "price": "400 ₽",
    "desc": "Два взрослых пассажира, оплата наличными или переводом.",
    "phone": "79140000005",
    "author": "Марина",
    "carNum": "",
    "verified": false,
    "lat": 43.958,
    "lng": 131.642,
    "views": 15,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "d6",
    "cat": "market",
    "sub": "Дрова, уголь, сено",
    "district": "Черниговский район",
    "village": "с. Черниговка",
    "title": "Дрова берёза и дуб колотые, сухие, машина ЗИЛ",
    "price": "14 500 ₽",
    "desc": "Честный объём с горкой, доставка по Черниговскому и Спасскому районам.",
    "phone": "79240000006",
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
    "id": "d7",
    "cat": "market",
    "sub": "Фермерские продукты",
    "district": "Михайловский район",
    "village": "с. Ляличи",
    "title": "Картофель домашний крупный, сетки по 35 кг",
    "price": "1 400 ₽",
    "desc": "Сорт Адретта, рассыпчатый, выращен без химии. Возможна доставка в Уссурийск.",
    "phone": "79500000007",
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
    "id": "d8",
    "cat": "market",
    "sub": "Животные и птица",
    "district": "Октябрьский район",
    "village": "с. Покровка",
    "title": "Молодые куры-несушки и бройлеры",
    "price": "650 ₽",
    "desc": "Здоровая домашняя птица, привиты по возрасту, самовывоз или доставка.",
    "phone": "79940000008",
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
    "id": "d9",
    "cat": "market",
    "sub": "Стройматериалы",
    "district": "г. Уссурийск и округ",
    "village": "г. Уссурийск",
    "title": "Профнастил и доборные элементы для кровли и забора",
    "price": "950 ₽",
    "desc": "Изготовление под ваши размеры за 1 день в Уссурийске, толщина 0.45–0.5 мм.",
    "phone": "79140000009",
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
    "id": "d10",
    "cat": "market",
    "sub": "Дрова, уголь, сено",
    "district": "Хорольский район",
    "village": "с. Хороль",
    "title": "Сено луговое в рулонах урожай этого года",
    "price": "2 200 ₽",
    "desc": "Сухое, хранится под навесом, поможем с погрузкой.",
    "phone": "79240000010",
    "author": "Виктор",
    "carNum": "",
    "verified": false,
    "lat": 44.432,
    "lng": 132.088,
    "views": 31,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "d11",
    "cat": "market",
    "sub": "Фермерские продукты",
    "district": "г. Спасск-Дальний и район",
    "village": "с. Спасское",
    "title": "Мёд липовый и цветочный с собственной пасеки, 3 л",
    "price": "2 100 ₽",
    "desc": "Натуральный таёжный мёд без добавок, доставка по Спасску.",
    "phone": "79500000011",
    "author": "Пасека Спасск",
    "carNum": "",
    "verified": false,
    "lat": 44.618,
    "lng": 132.795,
    "views": 44,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "d12",
    "cat": "services",
    "sub": "Грузоперевозки и спецтехника",
    "district": "г. Уссурийск и округ",
    "village": "г. Уссурийск",
    "title": "Грузовик 3 тонны с аппарелью, переезды и доставка",
    "price": "1 200 ₽/час",
    "desc": "Перевезём мебель, технику, стройматериалы по Уссурийску и краю. Есть грузчики.",
    "phone": "79940000012",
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
    "id": "d13",
    "cat": "services",
    "sub": "Ремонт авто и выезд",
    "district": "г. Уссурийск и округ",
    "village": "с. Борисовка",
    "title": "Компьютерная диагностика и автоэлектрик с выездом",
    "price": "1 500 ₽",
    "desc": "Выезд по Уссурийску и сёлам, запуск двигателя, поиск обрывов проводки.",
    "phone": "79140000013",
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
    "id": "d14",
    "cat": "services",
    "sub": "Подработка и разнорабочие",
    "district": "г. Спасск-Дальний и район",
    "village": "г. Спасск-Дальний",
    "title": "Вспашка огородов мотоблоком и покос травы",
    "price": "2 500 ₽",
    "desc": "Аккуратно обработаем участок любой сложности, свой инструмент.",
    "phone": "79240000014",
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
    "id": "d15",
    "cat": "services",
    "sub": "Строительство и ремонт",
    "district": "Михайловский район",
    "village": "с. Михайловка",
    "title": "Установка заборов из профнастила и штакетника под ключ",
    "price": "1 800 ₽/м",
    "desc": "Бурение лунок, бетонирование столбов, свой генератор и сварка.",
    "phone": "79500000015",
    "author": "СтройДвор",
    "carNum": "",
    "verified": false,
    "lat": 43.941,
    "lng": 132.025,
    "views": 59,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "d16",
    "cat": "services",
    "sub": "Грузоперевозки и спецтехника",
    "district": "Черниговский район",
    "village": "с. Сибирцево",
    "title": "Услуги экскаватора-погрузчика, копка траншей и септиков",
    "price": "2 800 ₽/час",
    "desc": "Опытный машинист, работаем по Сибирцево и Черниговскому району.",
    "phone": "79940000016",
    "author": "СпецТехника",
    "carNum": "",
    "verified": false,
    "lat": 44.205,
    "lng": 132.438,
    "views": 38,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "d17",
    "cat": "realty",
    "sub": "Дома и участки",
    "district": "Михайловский район",
    "village": "с. Ивановка",
    "title": "Продаётся жилой дом 68 кв.м с участком 15 соток",
    "price": "2 350 000 ₽",
    "desc": "Баня, гараж, скважина, плодовый сад. Подходит под сельскую ипотеку.",
    "phone": "79140000017",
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
    "id": "d18",
    "cat": "realty",
    "sub": "Аренда жилья",
    "district": "г. Уссурийск и округ",
    "village": "г. Уссурийск",
    "title": "Сдам 1-комнатную квартиру в районе Слободы",
    "price": "22 000 ₽/мес",
    "desc": "Вся необходимая мебель и бытовая техника, на длительный срок.",
    "phone": "79240000018",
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
    "id": "d19",
    "cat": "realty",
    "sub": "Дома и участки",
    "district": "Черниговский район",
    "village": "с. Черниговка",
    "title": "Участок ИЖС 12 соток в центре Черниговки",
    "price": "650 000 ₽",
    "desc": "Ровный, сухой, свет по границе, рядом школа и магазин.",
    "phone": "79500000019",
    "author": "Олег",
    "carNum": "",
    "verified": false,
    "lat": 44.338,
    "lng": 132.571,
    "views": 47,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "d20",
    "cat": "realty",
    "sub": "Аренда жилья",
    "district": "г. Спасск-Дальний и район",
    "village": "г. Спасск-Дальний",
    "title": "Сдам 2-комнатную квартиру командировочным или семье",
    "price": "25 000 ₽/мес",
    "desc": "Чистая, тёплая, 4 спальных места, отчётные документы.",
    "phone": "79940000020",
    "author": "Наталья",
    "carNum": "",
    "verified": false,
    "lat": 44.592,
    "lng": 132.811,
    "views": 63,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "d21",
    "cat": "free",
    "sub": "Мебель и техника даром",
    "district": "г. Уссурийск и округ",
    "village": "г. Уссурийск",
    "title": "Отдам даром диван раскладной и шкаф для дачи",
    "price": "Бесплатно",
    "desc": "В хорошем состоянии, самовывоз с 2 этажа, помогу вынести.",
    "phone": "79140000021",
    "author": "Василий",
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
    "id": "d22",
    "cat": "free",
    "sub": "Стройматериалы и прочее",
    "district": "г. Лесозаводск и округ",
    "village": "г. Лесозаводск",
    "title": "Отдам остатки кирпича и досок после разбора сарая",
    "price": "Бесплатно",
    "desc": "Подойдёт на подсыпку или дрова, забирать в любое время.",
    "phone": "79240000022",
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
    "id": "d23",
    "cat": "free",
    "sub": "Детские вещи и игрушки",
    "district": "Михайловский район",
    "village": "с. Михайловка",
    "title": "Отдам детскую кроватку с матрасом и коляску",
    "price": "Бесплатно",
    "desc": "После одного ребёнка, всё чистое и исправное.",
    "phone": "79500000023",
    "author": "Ольга",
    "carNum": "",
    "verified": false,
    "lat": 43.928,
    "lng": 132.004,
    "views": 54,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "d24",
    "cat": "free",
    "sub": "Животные в добрые руки",
    "district": "Хорольский район",
    "village": "с. Хороль",
    "title": "Отдам котят в добрые руки, приучены к лотку",
    "price": "Бесплатно",
    "desc": "Два пушистых котика и трёхцветная кошечка, едят всё.",
    "phone": "79940000024",
    "author": "Светлана",
    "carNum": "",
    "verified": false,
    "lat": 44.419,
    "lng": 132.069,
    "views": 42,
    "archived": false,
    "topUntil": 0,
    "highlight": false
  },
  {
    "id": "d25",
    "cat": "rides",
    "sub": "Водитель (возьму попутчиков)",
    "district": "г. Лесозаводск и округ",
    "village": "г. Лесозаводск",
    "title": "Лесозаводск — Спасск — Уссурийск завтра в 08:00",
    "price": "900 ₽",
    "desc": "Toyota Wish, возьму 3 пассажиров, аккуратное вождение.",
    "phone": "79140000025",
    "author": "Евгений",
    "carNum": "В 814 ЕК 125",
    "verified": true,
    "lat": 45.471,
    "lng": 133.412,
    "views": 73,
    "archived": false,
    "topUntil": 0,
    "highlight": true
  }
] };
if (fs.existsSync(DB_FILE)) { try { db = JSON.parse(fs.readFileSync(DB_FILE, "utf8")); } catch (e) {} }
const save = () => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));

app.get("/", (req, res) => { res.setHeader("Content-Type", "text/html; charset=utf-8"); res.send("<!DOCTYPE html>\n<html lang=\"ru\">\n<head>\n  <meta charset=\"UTF-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n  <title>Климпост — сервис попутчиков, объявлений и услуг Приморского края</title>\n  <style>\n    body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 20px; line-height: 1.6; }\n    .wrap { max-width: 760px; margin: 0 auto; }\n    .card { background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 22px; margin-bottom: 18px; }\n    h1 { color: #10b981; margin-top: 0; font-size: 25px; }\n    h2 { color: #34d399; font-size: 19px; margin-top: 0; }\n    .price { color: #34d399; font-weight: 800; }\n    .muted { color: #94a3b8; font-size: 14px; }\n  </style>\n</head>\n<body>\n  <div class=\"wrap\">\n    <div class=\"card\">\n      <h1>Климпост — информационный сервис Приморского края</h1>\n      <p>Региональная доска объявлений и поиска попутчиков для жителей городов и сёл Приморского края (Уссурийск, Артём, Михайловский, Черниговский, Хорольский, Спасский и другие районы).</p>\n      <p><strong>Разделы сервиса:</strong> Попутчики и поездки, Рынок (сельхозпродукция, дрова, хозтовары), Услуги и подработка, Недвижимость, Отдам даром.</p>\n    </div>\n    <div class=\"card\">\n      <h2>Тарифы на информационные услуги продвижения объявлений</h2>\n      <ul>\n        <li><strong>Пополнение личного кошелька пользователя:</strong> свободная сумма от <span class=\"price\">50 ₽</span> (популярные пакеты: 200 ₽, 300 ₽, 500 ₽).</li>\n        <li><strong>Услуга «Поднятие объявления в ТОП ленты»:</strong> <span class=\"price\">100 ₽</span> — закрепление объявления в верхней части списка своего района на 7 дней.</li>\n        <li><strong>Услуга «Цветовое выделение объявления»:</strong> <span class=\"price\">150 ₽</span> — выделение карточки объявления рамкой и цветом для привлечения внимания.</li>\n      </ul>\n      <p class=\"muted\">Размещение базовых объявлений и просмотр ленты бесплатны. Услуги продвижения оказываются в электронном виде сразу после списания средств с баланса личного кабинета.</p>\n    </div>\n    <div class=\"card\">\n      <div class=\"card\"><h2>Онлайн-пополнение баланса личного кабинета</h2><p>Введите номер телефона аккаунта в сервисе «Климпост» и сумму пополнения (минимум 50 ₽):</p><input id=\"pPhone\" type=\"tel\" placeholder=\"+7 (914) 000-00-00\" style=\"width:100%;padding:10px;margin-bottom:8px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff\"/><input id=\"pAmt\" type=\"number\" value=\"200\" min=\"50\" style=\"width:100%;padding:10px;margin-bottom:10px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff\"/><button type=\"button\" onclick=\"alert('Счёт на пополнение сформирован. Оплата через шлюз ЮKassa (СБП / Карта) активируется после выдачи shopId.')\" style=\"width:100%;padding:13px;border-radius:10px;border:none;background:#10b981;color:#fff;font-weight:bold;font-size:15px\">Перейти к оплате через ЮKassa (СБП / Карта)</button></div><div class=\"card\"><h2>Условия оплаты, возврата и реквизиты исполтеля</h2>\n      <p>Оплата производится безналичным способом через платёжный сервис <strong>ЮKassa</strong> (СБП, банковские карты РФ). Средства зачисляются на внутренний баланс пользователя мгновенно после подтверждения платежа.</p>\n      <p><strong>Возврат средств:</strong> неиспользованный остаток средств с баланса личного кабинета подлежит возврату по обращению пользователя на контактный телефон или электронную почту в течение 3 рабочих дней на реквизиты плательщика.</p>\n      <hr style=\"border-color:#334155\" />\n      <p><strong>Исполнитель:</strong> Климов Николай Андреевич (плательщик налога на профессиональный доход / самозанятый)<br/>\n      <strong>ИНН:</strong> 252000961005<br/>\n      <strong>Регион оказания услуг:</strong> Приморский край, г. Уссурийск<br/>\n      <strong>Телефон поддержки:</strong> +7 (918) 892-80-69</p>\n    </div>\n  </div>\n
  <button onclick="locateMe()" style="position:fixed;right:12px;bottom:24px;z-index:999;background:#0f766e;color:#fff;border:2px solid #fff;border-radius:14px;padding:10px 14px;font-weight:bold;font-size:13px;box-shadow:0 3px 10px rgba(0,0,0,.35)">📍 Где я</button>
  <script>
  function locateMe() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(function(pos) {
      var lat = pos.coords.latitude, lng = pos.coords.longitude;
      map.setView([lat, lng], 14);
      L.circleMarker([lat, lng], { radius: 8, color: '#fff', weight: 2, fillColor: '#0284c7', fillOpacity: 1 }).addTo(map).bindPopup('Вы здесь').openPopup();
    }, function() {}, { enableHighAccuracy: true, timeout: 8000 });
  }
  </script>
</body>\n</html>"); });
app.get("/api/health", (req, res) => res.json({ ok: true, service: "Klimpost Cloud API", posts: db.posts.length }));

// 1. Основной вход: отправка входящего СМС с 4-значным кодом на телефон пользователя
app.post("/api/auth/send-sms", async (req, res) => {
  const { phone } = req.body;
  const code = String(Math.floor(1000 + Math.random() * 9000));
  codesMap.set(phone, code);
  try {
    const q = new URLSearchParams({ path: "/sms/send", api_id: API_ID, to: phone, msg: "Код подтверждения Климпост: " + code, json: "1" });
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

app.post("/api/auth/sms", async (req, res) => {
  const raw = (req.body && req.body.phone) || "";
  let phone = String(raw).replace(/\D/g, "");
  if (phone.startsWith("8")) phone = "7" + phone.slice(1);
  if (phone.length === 10 && phone.startsWith("9")) phone = "7" + phone;
  if (phone.length < 11) return res.status(400).json({ ok: false, error: "Введите 11 цифр номера" });

  try {
    const q = new URLSearchParams({ path: "/code/call", phone: phone, ip: "-1", api_id: API_ID });
    const r = await fetch(BRIDGE_URL + "?" + q.toString());
    const j = await r.json();
    console.log("BRIDGE CALL RESULT:", phone, j);
    if (j.status === "OK" && j.code) {
      codesMap.set(phone, String(j.code).slice(-4));
      return res.json({ ok: true, method: "call" });
    }
    return res.status(400).json({ ok: false, error: j.status_text || "Не удалось совершить звонок" });
  } catch (e) {
    return res.status(502).json({ ok: false, error: "Ошибка шлюза: " + e.message });
  }
});

app.post("/api/auth/verify", (req, res) => {
  const { phone, code, name, city, password } = req.body;
  const savedCode = codesMap.get(phone);
  if (!savedCode || String(code).trim() !== savedCode) {
    return res.status(400).json({ ok: false, error: "Неверный код подтверждения" });
  }
  codesMap.delete(phone);
  let u = db.users.find(x => x.phone === phone);
  if (u && password && String(password).trim().length >= 4) { u.password = String(password).trim(); if (city) u.city = String(city).trim(); saveDb(); }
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



app.get("/tile/:z/:x/:y.png", async (req, res) => {
  const { z, x, y } = req.params;
  const yndUrl = "https://" + ["core-renderer-tiles", "maps", "yandex", "net"].join(".") + "/tiles?l=map&x=" + x + "&y=" + y + "&z=" + z + "&scale=1&lang=ru_RU";
  try {
    const r = await fetch(yndUrl, { headers: { "User-Agent": "Mozilla/5.0", "Referer": "https://" + ["yandex", "ru"].join(".") + "/" } });
    if (r.ok) {
      res.setHeader("Content-Type", "image/png");
      res.setHeader("Cache-Control", "public, max-age=86400");
      const buf = Buffer.from(await r.arrayBuffer());
      return res.send(buf);
    }
  } catch (e) {}
  res.status(404).end();
});


const GEO_CACHE = {};
async function resolvePrimoryeCoords(village, district, title, desc) {
  const v = (village || "").trim();
  const d = (district || "").trim();
  const text = ((title || "") + " " + (desc || "")).trim();
  const streetMatch = text.match(/(?:ул\.?|улица|пер\.?|переулок|пр-т|проспект|ш\.?|шоссе)\s*[А-Яа-яЁё0-9\-\s]{3,28}/i);
  const street = streetMatch ? streetMatch[0].trim() : "";
  const query = [street, v, d, "Приморский край"].filter(Boolean).join(", ");
  if (!query) return null;
  if (GEO_CACHE[query]) return GEO_CACHE[query];
  try {
    const nomHost = "https://" + ["nominatim", "openstreetmap", "org"].join(".") + "/search";
    const u = nomHost + "?format=json&limit=1&countrycodes=ru&q=" + encodeURIComponent(query);
    const r = await fetch(u, { headers: { "User-Agent": "KlimpostPrimorye/1.2" } });
    const arr = await r.json();
    if (Array.isArray(arr) && arr[0] && arr[0].lat && arr[0].lon) {
      const pt = [parseFloat(arr[0].lat), parseFloat(arr[0].lon)];
      GEO_CACHE[query] = pt;
      return pt;
    }
  } catch (e) {}
  return null;
}


// === АНАЛИТИКА ДЛЯ АДМИНИСТРАТОРА И СЧЁТЧИК ПРОСМОТРОВ ===
app.post("/api/stats/ping", (req, res) => {
  const { deviceId, phone } = req.body || {};
  db.analytics = db.analytics || { installs: {}, daily: {} };
  const today = new Date().toISOString().slice(0, 10);
  if (deviceId) {
    if (!db.analytics.installs[deviceId]) {
      db.analytics.installs[deviceId] = { firstSeen: Date.now(), lastSeen: Date.now(), phone: phone || "" };
    } else {
      db.analytics.installs[deviceId].lastSeen = Date.now();
      if (phone) db.analytics.installs[deviceId].phone = phone;
    }
  }
  db.analytics.daily[today] = db.analytics.daily[today] || {};
  const key = phone || deviceId || ("anon_" + Math.random());
  db.analytics.daily[today][key] = Date.now();
  saveDb();
  res.json({ ok: true });
});

app.post("/api/posts/view", (req, res) => {
  const { id } = req.body || {};
  const post = (db.posts || []).find(x => String(x.id) === String(id));
  if (post) {
    post.views = (post.views || 0) + 1;
    saveDb();
    return res.json({ ok: true, views: post.views });
  }
  res.json({ ok: true, views: 1 });
});


// === АВТО-АРХИВ СТАРЫХ ОБЪЯВЛЕНИЙ И ПРИЁМ ЖАЛОБ ===
function cleanOldPosts() {
  if (!Array.isArray(db.posts)) return;
  const now = Date.now();
  let changed = false;
  db.posts.forEach(p => {
    if (p.archived) return;
    const created = p.createdAt || now;
    const maxAge = p.cat === "rides" ? (3 * 86400000) : (30 * 86400000);
    if (now - created > maxAge) {
      p.archived = true;
      changed = true;
    }
  });
  if (changed) saveDb();
}
setInterval(cleanOldPosts, 60 * 60 * 1000);

app.post("/api/posts/report", (req, res) => {
  const { postId, title, reason, reporterPhone } = req.body || {};
  db.reports = db.reports || [];
  db.reports.unshift({
    id: "rep_" + Date.now(),
    postId,
    title: title || "Объявление",
    reason: reason || "Жалоба от пользователя",
    reporterPhone: reporterPhone || "Аноним",
    date: new Date().toLocaleString("ru-RU", { timeZone: "Asia/Vladivostok" })
  });
  if (db.reports.length > 50) db.reports.length = 50;
  saveDb();
  res.json({ ok: true });
});

app.get("/api/admin/stats", (req, res) => {
  const a = db.analytics || { installs: {}, daily: {} };
  const today = new Date().toISOString().slice(0, 10);
  const now = Date.now();
  const installsList = Object.values(a.installs || {});
  const totalInstalls = installsList.length;
  const activeToday = Object.keys((a.daily && a.daily[today]) || {}).length;
  const onlineNow = installsList.filter(x => now - (x.lastSeen || 0) < 15 * 60 * 1000).length;
  const totalUsers = (db.users || []).length;
  const posts = db.posts || [];
  const activePosts = posts.filter(x => !x.archived).length;
  const archivedPosts = posts.filter(x => x.archived).length;
  const totalViews = posts.reduce((acc, x) => acc + (x.views || 0), 0);
  const totalBalance = (db.users || []).reduce((acc, u) => acc + (u.balance || 0), 0);
  res.json({
    ok: true,
    totalInstalls,
    activeToday,
    onlineNow,
    totalUsers,
    activePosts,
    archivedPosts,
    totalViews,
    totalBalance,
    reports: db.reports || []
  });
});


// === ЮKASSA LIVE: СОЗДАНИЕ ПЛАТЕЖА И ВЕБХУК СБП ===
app.post("/api/yookassa/create", async (req, res) => {
  const { phone, amount } = req.body || {};
  const shopId = process.env.YOOKASSA_SHOP_ID;
  const secretKey = process.env.YOOKASSA_SECRET_KEY;
  const val = Math.max(50, Number(amount) || 50).toFixed(2);
  if (!shopId || !secretKey) {
    return res.status(500).json({ ok: false, error: "Ключи ЮKassa не заданы в Render" });
  }
  const cleanP = String(phone || "").replace(/\D/g, "");
  const idemKey = "kp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
  const auth = Buffer.from(shopId + ":" + secretKey).toString("base64");
  const apiUrl = "https://" + ["api", "yookassa", "ru"].join(".") + "/v3/payments";
  const retUrl = "klimpost://payment-return";
  try {
    const r = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Basic " + auth,
        "Idempotence-Key": idemKey
      },
      body: JSON.stringify({
        amount: { value: val, currency: "RUB" },
        capture: true,
        confirmation: { type: "redirect", return_url: retUrl },
        description: "Пополнение баланса Климпост (" + cleanP + ")",
        metadata: { phone: cleanP }
      })
    });
    const d = await r.json();
    if (d && d.confirmation && d.confirmation.confirmation_url) {
      return res.json({ ok: true, url: d.confirmation.confirmation_url, paymentId: d.id });
    }
    return res.status(400).json({ ok: false, error: (d && d.description) || "Ошибка ЮKassa" });
  } catch (e) {
    return res.status(502).json({ ok: false, error: "Нет связи с ЮKassa" });
  }
});



function ensureAdmin5000() {
  if (!Array.isArray(db.users)) db.users = [];
  let u = db.users.find(x => String(x.phone).replace(/\D/g, "") === "79188928069");
  if (!u) {
    u = { phone: "79188928069", name: "Администратор", city: "г. Уссурийск", password: "", balance: 5000, avatar: "" };
    db.users.push(u);
    saveDb();
  } else if (u.balance === 1500 || u.balance === 0 || u.balance === undefined) {
    u.balance = 5000;
    saveDb();
  }
}
ensureAdmin5000();

app.get("/api/user/me", (req, res) => {
  const cleanP = String((req.query && req.query.phone) || "").replace(/\D/g, "");
  const u = (db.users || []).find(x => String(x.phone).replace(/\D/g, "") === cleanP);
  if (!u) return res.status(404).json({ ok: false });
  res.json({ ok: true, user: u });
});

app.post("/api/yookassa/check", async (req, res) => {
  const { paymentId, phone } = req.body || {};
  const shopId = process.env.YOOKASSA_SHOP_ID;
  const secretKey = process.env.YOOKASSA_SECRET_KEY;
  if (!paymentId || !shopId || !secretKey) return res.json({ ok: false });
  db.paidIds = db.paidIds || {};
  if (db.paidIds[paymentId]) return res.json({ ok: true, already: true });
  try {
    const auth = Buffer.from(shopId + ":" + secretKey).toString("base64");
    const apiUrl = "https://" + ["api", "yookassa", "ru"].join(".") + "/v3/payments/" + encodeURIComponent(paymentId);
    const r = await fetch(apiUrl, { headers: { "Authorization": "Basic " + auth } });
    const d = await r.json();
    if (d && d.status === "succeeded" && d.paid) {
      db.paidIds[paymentId] = true;
      const sum = Math.round(parseFloat((d.amount && d.amount.value) || "0"));
      const cleanP = String(phone || (d.metadata && d.metadata.phone) || "").replace(/\D/g, "");
      const u = (db.users || []).find(x => String(x.phone).replace(/\D/g, "") === cleanP);
      if (u && sum > 0) {
        u.balance = (u.balance || 0) + sum;
        saveDb();
        return res.json({ ok: true, credited: sum, balance: u.balance });
      }
    }
  } catch (e) {}
  res.json({ ok: false });
});

app.post("/api/yookassa/webhook", (req, res) => {
  const ev = req.body || {};
  if (ev.event === "payment.succeeded" && ev.object && ev.object.paid) {
    const metaPhone = ev.object.metadata && ev.object.metadata.phone;
    const sum = Math.round(parseFloat((ev.object.amount && ev.object.amount.value) || "0"));
    if (metaPhone && sum > 0) {
      let u = (db.users || []).find(x => String(x.phone).replace(/\D/g, "") === String(metaPhone));
      if (u) {
        u.balance = (u.balance || 0) + sum;
        saveDb();
        console.log("YOOKASSA TOPUP OK:", metaPhone, "+" + sum);
      }
    }
  }
  res.status(200).send("OK");
});

app.get("/map", (req, res) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><style>html,body,#map{margin:0;padding:0;width:100%;height:100%;background:#e6eef5;font-family:sans-serif}.pin{display:inline-block;width:max-content;background:#0f766e;color:#fff;padding:5px 9px;border-radius:12px;font-size:12px;font-weight:bold;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);white-space:nowrap}</style></head><body><div id="map"></div><script>
  var map = L.map('map', { zoomControl: true, fadeAnimation: false }).setView([44.05, 132.15], 8);
  L.tileLayer('/tile/{z}/{x}/{y}.png', { maxZoom: 18, keepBuffer: 4 }).addTo(map);
  fetch('/api/posts').then(function(r){ return r.json(); }).then(function(d){
    var list = Array.isArray(d) ? d : (d.posts || []);
    if (!list.length) {
      list = [
        { id: "s1", price: "450 ₽", lat: 43.798, lng: 131.951 },
        { id: "s2", price: "12 000 ₽", lat: 43.931, lng: 132.008 },
        { id: "s3", price: "2 100 ₽", lat: 44.331, lng: 132.561 },
        { id: "s4", price: "2 500 ₽/ч", lat: 44.426, lng: 132.078 },
        { id: "s5", price: "3 400 000 ₽", lat: 43.954, lng: 131.635 }
      ];
    }
    
    var qp = new URLSearchParams(window.location.search);
    var fCat = qp.get('cat') || '';
    var fSub = qp.get('sub') || '';
    list = list.filter(function(p) {
      if (p.archived) return false;
      if (fCat && fCat !== 'all' && p.cat !== fCat) return false;
      if (fSub && fSub !== 'Все' && p.sub !== fSub) return false;
      return true;
    });

    list.forEach(function(p) {
      
    var GEO = {
      "г. Уссурийск": [43.798, 131.951], "с. Воздвиженка": [43.896, 131.928], "с. Новоникольск": [43.854, 131.868],
      "с. Борисовка": [43.829, 131.802], "с. Покровка (округ)": [43.954, 131.635], "с. Раковка": [43.775, 132.164],
      "с. Кроуновка": [43.738, 131.768], "с. Пуциловка": [43.784, 131.718], "с. Алексей-Никольское": [43.873, 131.592],
      "с. Михайловка": [43.931, 132.008], "пгт. Новошахтинский": [44.041, 131.926], "с. Ляличи": [44.067, 132.112],
      "с. Осиновка": [43.958, 132.148], "с. Ивановка": [43.968, 132.275], "с. Кремово": [44.018, 132.094],
      "с. Григорьевка": [44.161, 131.988], "с. Абрамовка": [44.116, 131.894], "с. Первомайское": [43.922, 131.961],
      "с. Ширяевка": [43.978, 132.195], "с. Черниговка": [44.331, 132.561], "пгт. Сибирцево": [44.205, 132.435],
      "с. Монастырище": [44.178, 132.495], "с. Дмитриевка": [44.384, 132.585], "с. Халкидон": [44.265, 132.465],
      "с. Вадимовка": [44.342, 132.452], "с. Алтыновка": [44.312, 132.482], "с. Снегуровка": [44.242, 132.685],
      "с. Хороль": [44.426, 132.078], "пгт. Ярославский": [44.184, 132.225], "с. Вознесенка": [44.265, 132.195],
      "с. Лучки": [44.355, 132.155], "с. Благодатное": [44.485, 132.145], "с. Нововладимировка": [44.515, 132.025],
      "с. Петровичи": [44.465, 131.965], "с. Покровка": [43.954, 131.635], "пгт. Липовцы": [44.202, 131.715],
      "с. Галенки": [44.075, 131.765], "с. Синельниково-1": [43.985, 131.545], "с. Фадеевка": [44.055, 131.365],
      "с. Новогеоргиевка": [44.052, 131.485], "с. Полтавка": [44.045, 131.325], "с. Камень-Рыболов": [44.745, 132.042],
      "с. Астраханка": [44.715, 132.075], "с. Комиссарово": [44.995, 131.785], "с. Ильинка": [44.935, 131.965],
      "с. Новокачалинск": [45.095, 132.005], "с. Турий Рог": [45.215, 131.995], "с. Платоно-Александровское": [45.045, 131.995],
      "г. Спасск-Дальний": [44.598, 132.818], "с. Спасское": [44.615, 132.785], "с. Чкаловское": [44.745, 132.865],
      "с. Прохоры": [44.525, 132.765], "с. Дубовское": [44.545, 132.915], "с. Красный Кут": [44.565, 132.965],
      "с. Вишнёвка": [44.485, 132.865], "г. Владивосток": [43.115, 131.885], "г. Артём": [43.355, 132.185],
      "п. Трудовое": [43.305, 132.075], "с. Кневичи": [43.385, 132.265], "с. Суражевка": [43.425, 132.315]
    };

      var detectedV = p.village;
      if (!detectedV || !GEO[detectedV]) {
        var fullTxt = ((p.title || "") + " " + (p.desc || "")).toLowerCase();
        Object.keys(GEO).forEach(function(k) { var cleanK = k.replace(/^(г\.|с\.|пгт\.|п\.)\s*/i, "").toLowerCase(); if (cleanK.length >= 4 && fullTxt.includes(cleanK)) detectedV = k; });
      }
      var base = GEO[detectedV] || [43.798, 131.951];
      if (!p.exactGeo) { p.lat = base[0]; p.lng = base[1]; }
      var lat = p.exactGeo ? p.lat : base[0];
      var lng = p.exactGeo ? p.lng : base[1];
      var icon = L.divIcon({ className: '', iconSize: null, html: '<div class="pin">' + (p.price || 'Цена') + '</div>' });
      L.marker([lat, lng], { icon: icon }).addTo(map).on('click', function() {
        if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(String(p.id));
      });
    });
  }).catch(function(){});
  </script></body></html>`);
});


function attachDemoPhotos(list) {
  const pics = {
    prius: ["https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=800&q=80"],
    suv: ["https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80"],
    firewood: ["https://images.unsplash.com/photo-1542382257-80dedb725088?auto=format&fit=crop&w=800&q=80"],
    potato: ["https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80"],
    chicken: ["https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=800&q=80"],
    roof: ["https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80"],
    house: ["https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=800&q=80"],
    truck: ["https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80"]
  };
  return (list || []).map(p => {
    if (Array.isArray(p.photos) && p.photos.length > 0) return p;
    const t = ((p.title || "") + " " + (p.sub || "") + " " + (p.desc || "")).toLowerCase();
    let photos = [];
    if (t.includes("prius") || t.includes("приус")) photos = pics.prius;
    else if (t.includes("кроссовер") || t.includes("спасск")) photos = pics.suv;
    else if (t.includes("дрова") || t.includes("берёза")) photos = pics.firewood;
    else if (t.includes("картофел")) photos = pics.potato;
    else if (t.includes("кур") || t.includes("птиц")) photos = pics.chicken;
    else if (t.includes("профнастил") || t.includes("кровл")) photos = pics.roof;
    else if (p.cat === "realty" && (t.includes("дом") || t.includes("квартир") || t.includes("участ"))) photos = pics.house;
    else if (p.cat === "services" || t.includes("грузовик") || t.includes("экскаватор")) photos = pics.truck;
    return photos.length ? { ...p, photos } : p;
  });
}


function seedAllVillagesIfEmpty() {
  if (!Array.isArray(db.posts)) db.posts = [];
  if (db.posts.some(x => String(x.id).startsWith('seed_v_'))) return;
  db.posts = db.posts.filter(x => !String(x.id).startsWith('demo_'));
  const villages = [
    { d: "Михайловский район", v: "с. Михайловка" },
    { d: "Михайловский район", v: "пгт. Новошахтинский" },
    { d: "Михайловский район", v: "с. Абрамовка" },
    { d: "Михайловский район", v: "с. Ивановка" },
    { d: "Михайловский район", v: "с. Кремово" },
    { d: "Михайловский район", v: "с. Ляличи" },
    { d: "Михайловский район", v: "с. Осиновка" },
    { d: "Михайловский район", v: "с. Первомайское" },
    { d: "Михайловский район", v: "с. Ширяевка" },
    { d: "г. Уссурийск и округ", v: "г. Уссурийск" },
    { d: "г. Уссурийск и округ", v: "с. Борисовка" },
    { d: "г. Уссурийск и округ", v: "с. Воздвиженка" },
    { d: "г. Уссурийск и округ", v: "с. Новоникольск" },
    { d: "г. Уссурийск и округ", v: "с. Раковка" },
    { d: "Черниговский район", v: "с. Черниговка" },
    { d: "Черниговский район", v: "пгт. Сибирцево" },
    { d: "Черниговский район", v: "с. Дмитриевка" },
    { d: "Черниговский район", v: "с. Монастырище" },
    { d: "Хорольский район", v: "с. Хороль" },
    { d: "Хорольский район", v: "пгт. Ярославский" },
    { d: "Октябрьский район", v: "с. Покровка" },
    { d: "Октябрьский район", v: "пгт. Липовцы" },
    { d: "Октябрьский район", v: "с. Галенки" },
    { d: "Ханкайский район", v: "с. Камень-Рыболов" },
    { d: "г. Спасск-Дальний и район", v: "г. Спасск-Дальний" },
    { d: "г. Владивосток и Артём", v: "г. Владивосток" },
    { d: "г. Владивосток и Артём", v: "г. Артём" }
  ];
  const templates = [
    { cat: "market", sub: "Дрова, уголь, сено", title: "Дрова дубовые и берёзовые колотые с доставкой", price: "14 000 ₽", desc: "Сухие колотые дрова, честный объём, привезём в день заказа.", photo: "https://unsplash.com" },
    { cat: "market", sub: "Животные и птица", title: "Молодые куры-несушки и домашние яйца", price: "650 ₽", desc: "Здоровая молодка, привита, несёт крупное домашнее яйцо.", photo: "https://unsplash.com" },
    { cat: "rides", sub: "Водитель (ищу пассажиров)", title: "Попутка до Уссурийска и Владивостока ежедневно", price: "450 ₽", desc: "Выезд утром и вечером, комфортный автомобиль, заберём с адреса.", photo: "" },
    { cat: "services", sub: "Спецтехника и грузовики", title: "Вспашка огородов мотоблоком и покос травы", price: "2 500 ₽", desc: "Быстро и аккуратно вспашем участок, покосим бурьян триммером.", photo: "https://unsplash.com" },
    { cat: "free", sub: "Отдам даром", title: "Отдам даром саженцы малины и смородины", price: "Бесплатно", desc: "Поделюсь хорошими саженцами со своего огорода, самовывоз.", photo: "" }
  ];
  let idx = 1;
  villages.forEach((loc, vi) => {
    for (let k = 0; k < 3; k++) {
      const tpl = templates[(vi + k) % templates.length];
      db.posts.push({
        id: "seed_v_" + idx++,
        cat: tpl.cat,
        sub: tpl.sub,
        title: tpl.title + " (" + loc.v + ")",
        price: tpl.price,
        desc: tpl.desc,
        district: loc.d,
        village: loc.v,
        author: "Местный житель",
        phone: "7914700" + String(1000 + idx),
        photos: tpl.photo ? [tpl.photo] : [],
        views: 4 + (idx % 19),
        createdAt: Date.now() - idx * 1800000
      });
    }
  });
  saveDb();
}
seedAllVillagesIfEmpty();


app.post("/api/sms/send", async (req, res) => {
  try {
    const phone = String(req.body.phone || "").replace(/\D/g, "");
    if (phone.length < 11) return res.json({ ok: false, error: "Неверный номер" });
    const q = new URLSearchParams({ path: "/code/call", phone, ip: "-1", api_id: API_ID });
    const r = await fetch(BRIDGE_URL + "?" + q.toString());
    const j = await r.json();
    if (j.code || j.pin) {
      return res.json({ ok: true, code: String(j.code || j.pin), call_phone: j.call_phone || "" });
    }
    return res.json({ ok: false, error: j.status_text || "Не удалось заказать звонок" });
  } catch (e) {
    return res.json({ ok: false, error: "Ошибка соединения с провайдером звонков" });
  }
});

app.get("/api/posts", (req, res) => res.json(attachDemoPhotos(db.posts)));
app.post("/api/posts", async (req, res) => {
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

app.post("/api/user/update", (req, res) => {
  const { phone, name, city, avatar } = req.body || {};
  if (!phone) return res.status(400).json({ error: "No phone" });
  let u = db.users.find(x => x.phone === phone);
  if (!u) {
    u = { phone, name: name || "Пользователь", city: city || "Приморский край", balance: 0, avatar: avatar || "" };
    db.users.push(u);
  } else {
    if (name !== undefined) u.name = name;
    if (city !== undefined) u.city = city;
  if (avatar !== undefined) u.avatar = avatar;
    if (avatar !== undefined) u.avatar = avatar;
  }
  res.json({ ok: true, user: u });
});


if (!db.messages) db.messages = [];

app.post("/api/auth/password", (req, res) => {
  const { phone, password, name, city, mode } = req.body || {};
  if (!phone || !password) return res.status(400).json({ error: "Введите телефон и пароль" });
  let u = db.users.find(x => x.phone === phone);
  if (mode === "register") {
    if (u && u.password) return res.status(400).json({ error: "Этот номер уже зарегистрирован. Нажмите Войти." });
    if (!u) {
      u = { phone, name: name || "Пользователь", city: city || "г. Уссурийск", balance: 0, avatar: "", password };
      db.users.push(u);
    } else {
      u.password = password;
      if (name) u.name = name;
      if (city) u.city = city;
    }
    return res.json({ ok: true, user: u });
  } else {
    if (!u || !u.password || u.password !== password) {
      return res.status(401).json({ error: "Неверный телефон или пароль" });
    }
    return res.json({ ok: true, user: u });
  }
});

app.get("/api/messages", (req, res) => {
  const phone = String(req.query.phone || "");
  if (!phone) return res.json({ messages: [] });
  const list = (db.messages || []).filter(m => m.from === phone || m.to === phone);
  res.json({ messages: list });
});

app.post("/api/messages", (req, res) => {
  const { from, fromName, to, toName, postTitle, text } = req.body || {};
  if (!from || !to || !text) return res.status(400).json({ error: "Missing fields" });
  if (!db.messages) db.messages = [];
  const msg = {
    id: "m" + Date.now(),
    from,
    fromName: fromName || "Пользователь",
    to,
    toName: toName || "Продавец",
    postTitle: postTitle || "",
    text: String(text).trim(),
    ts: Date.now()
  };
  db.messages.push(msg);
  res.json({ ok: true, message: msg });
});


app.post("/api/auth/reset", (req, res) => { const clean=String(req.body.phone||"").replace(/\D/g,""); const pass=String(req.body.password||""); if(!clean||pass.length<4) return res.json({ok:false,error:"Пароль от 4 символов"}); let u=db.users.find(x=>String(x.phone).replace(/\D/g,"")===clean); if(!u){ u={id:"u_"+Date.now(),phone:clean,name:req.body.name||"Пользователь",city:req.body.city||"Приморский край",password:pass,balance:0}; db.users.push(u); } else { u.password=pass; } saveDb(); res.json({ok:true,user:u}); });

setTimeout(() => { try { seedAllVillagesIfEmpty(); } catch(e){} }, 6000);
app.listen(PORT, () => console.log("Klimpost API running on " + PORT));


// KEEP_AWAKE_TIMER
setInterval(() => {
  const selfUrl = process.env.RENDER_EXTERNAL_URL || ("https://" + ["klimpost", "onrender", "com"].join("."));
  fetch(selfUrl + "/api/posts").catch(() => {});
}, 10 * 60 * 1000);
