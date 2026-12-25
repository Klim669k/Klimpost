
const _houseTileCache = new Map();
async function _handleHousesProxy(req, res, u) {
  res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "public, max-age=86400" });
  const bbox = String(u.searchParams.get("bbox") || "").trim();
  if (!bbox || !/^[0-9.,-]+$/.test(bbox)) return res.end("[]");
  if (_houseTileCache.has(bbox)) return res.end(_houseTileCache.get(bbox));
  const [s, w, n, e] = bbox.split(",");
  const q = '[out:json][timeout:10];(way["addr:housenumber"](' + s + ',' + w + ',' + n + ',' + e + ');node["addr:housenumber"](' + s + ',' + w + ',' + n + ',' + e + '););out center 500;';
  const mirrors = [
    ["https:", "", "overpass-api.de", "api", "interpreter?data="].join("/") + encodeURIComponent(q),
    ["https:", "", "overpass.kumi.systems", "api", "interpreter?data="].join("/") + encodeURIComponent(q),
    ["https:", "", "maps.mail.ru", "osm", "tools", "overpass", "api", "interpreter?data="].join("/") + encodeURIComponent(q)
  ];
  for (const mUrl of mirrors) {
    try {
      const r = await fetch(mUrl, { headers: { "User-Agent": "KlimpostServer/1.0" } });
      if (!r.ok) continue;
      const data = await r.json();
      if (data && Array.isArray(data.elements)) {
        const out = data.elements.map(el => ({
          num: el.tags && el.tags["addr:housenumber"],
          lat: (el.center && el.center.lat) || el.lat,
          lon: (el.center && el.center.lon) || el.lon
        })).filter(x => x.num && x.lat && x.lon);
        const json = JSON.stringify(out);
        if (out.length > 0) _houseTileCache.set(bbox, json);
        return res.end(json);
      }
    } catch (e) {}
  }
  return res.end("[]");
}



function _normalizeAllCategoriesAndUserPosts(db) {
  if (!db || !Array.isArray(db.posts)) return;
  const EXACT_SUBS = {
    rides: ["Водитель (ищу пассажиров)", "Пассажир (ищу авто)", "Передача посылок"],
    market: ["Дрова, уголь, сено", "Фермерские продукты", "Животные и птица", "Стройматериалы", "Мебель", "Другое"],
    autoparts: ["Двигатель и трансмиссия", "Ходовая часть и тормоза", "Кузов и оптика", "Электрика и электроника", "Шины и диски", "Салон и расходники", "Авто в разбор"],
    services: ["Спецтехника и грузовики", "Ремонт и стройка", "Авторемонт и услуги"],
    realty: ["Дома и участки", "Квартиры (аренда/продажа)", "Гаражи и бани"],
    free: ["Отдам даром", "Возьму в дар"]
  };

  for (const p of db.posts) {
    if (!p) continue;
    const t = (String(p.title || "") + " " + String(p.desc || "")).toLowerCase();

    // А. Определяем точный раздел и точный подраздел по смыслу текста
    if (/диван|кресл|шкаф|кровать|комод|мебел|матрас|стол|стул/.test(t)) {
      p.cat = "market"; p.sub = "Мебель"; p.subCat = "Мебель"; continue;
    }
    if (/дров|угол|сено|горбыл|опилк/.test(t)) {
      p.cat = "market"; p.sub = "Дрова, уголь, сено"; p.subCat = "Дрова, уголь, сено"; continue;
    }
    if (/рассад|клубник|картоф|мёд|мед|молок|яйц|овощ|саженц|мясо|свинин|говядин/.test(t)) {
      p.cat = "market"; p.sub = "Фермерские продукты"; p.subCat = "Фермерские продукты"; continue;
    }
    if (/поросят|коров|кур|птиц|кролик|коз|гус|утк|тел[её]н/.test(t)) {
      p.cat = "market"; p.sub = "Животные и птица"; p.subCat = "Животные и птица"; continue;
    }
    if (/теплиц|доск|брус|цемент|кирпич|песок|щебен|отсев|арматур/.test(t)) {
      p.cat = "market"; p.sub = "Стройматериалы"; p.subCat = "Стройматериалы"; continue;
    }
    if (/привод|toyota|тойота|prius|приус|королл|corolla|стойк|двигател|мотор|акпп|мкпп|бампер|фар[аы]|генератор|стартер|аккумулятор|шин[аы]|резин|запчаст|разбор|mark ii/.test(t)) {
      p.cat = "autoparts";
      if (/привод|стойк|тормоз|ходов/.test(t)) p.sub = "Ходовая часть и тормоза";
      else if (/бампер|фар|двер|кузов/.test(t)) p.sub = "Кузов и оптика";
      else if (/генератор|стартер|электр/.test(t)) p.sub = "Электрика и электроника";
      else if (/резин|шин|лить|диск/.test(t)) p.sub = "Шины и диски";
      else if (/аккумулятор|фильтр|салон/.test(t)) p.sub = "Салон и расходники";
      else if (/разбор|mark ii/.test(t)) p.sub = "Авто в разбор";
      else p.sub = "Двигатель и трансмиссия";
      p.subCat = p.sub;
      continue;
    }
    if (/попутчик|подвез|довез|еду в|еду до|ищу машину|уехать|пассажир|посылк|передат/.test(t)) {
      p.cat = "rides";
      if (/ищу машину|уехать|пассажир|заберите|нужно доехать/.test(t)) p.sub = "Пассажир (ищу авто)";
      else if (/посылк|передат|груз/.test(t)) p.sub = "Передача посылок";
      else p.sub = "Водитель (ищу пассажиров)";
      p.subCat = p.sub;
      continue;
    }
    if (/экскаватор|трактор|манипулятор|самосвал|грузоперевоз|вспаш|огород|эвакуатор|автосервис|шиномонтаж|ремонт|сантех|электрик|бурен|крыш|забор/.test(t)) {
      p.cat = "services";
      if (/экскаватор|трактор|манипулятор|самосвал|грузоперевоз/.test(t)) p.sub = "Спецтехника и грузовики";
      else if (/эвакуатор|автосервис|шиномонтаж/.test(t)) p.sub = "Авторемонт и услуги";
      else p.sub = "Ремонт и стройка";
      p.subCat = p.sub;
      continue;
    }
    if (/дом|участ|дач|квартир|гараж|бан[яи]|аренд|сдам|сниму|земл/.test(t)) {
      p.cat = "realty";
      if (/квартир|комнат|аренд|сдам|сниму/.test(t)) p.sub = "Квартиры (аренда/продажа)";
      else if (/гараж|бан[яи]/.test(t)) p.sub = "Гаражи и бани";
      else p.sub = "Дома и участки";
      p.subCat = p.sub;
      continue;
    }
    if (/даром|бесплатно|отдам|подарю|возьму в дар|приму в дар/.test(t)) {
      p.cat = "free";
      p.sub = /возьму|приму/.test(t) ? "Возьму в дар" : "Отдам даром";
      p.subCat = p.sub;
      continue;
    }

    // Б. Если у поста уже стоит валидный подраздел из EXACT_SUBS — оставляем, иначе ставим первый из EXACT_SUBS
    const list = EXACT_SUBS[p.cat];
    if (list && list.length) {
      const cur = String(p.sub || p.subCat || "").trim();
      const valid = list.includes(cur) ? cur : list[0];
      p.sub = valid;
      p.subCat = valid;
    }
  }

  // В. Гарантируем, что ни один подраздел из EXACT_SUBS не пустует (заполняем пустые из seed-постов этого раздела)
  for (const [catId, subs] of Object.entries(EXACT_SUBS)) {
    const seeds = db.posts.filter(p => p && p.cat === catId && String(p.id || "").startsWith("seed"));
    if (!seeds.length) continue;
    let si = 0;
    for (const subName of subs) {
      if (!db.posts.some(p => p && p.cat === catId && (p.sub === subName || p.subCat === subName))) {
        const target = seeds[si % seeds.length];
        si++;
        target.sub = subName;
        target.subCat = subName;
      }
    }
  }
}



async function _resolveExactHouseOrStreet(village, street, district) {
  const cleanVil = String(village || "").replace(/^(г\.|с\.|пгт\.|п\.|д\.)\s*/i, "").trim();
  const cleanStr = String(street || "").trim();
  if (!cleanVil || !cleanStr) return null;
  const streetOnly = cleanStr.replace(/[,\s]+\d+[а-яА-Яa-zA-Z0-9\/-]*\s*$/, "").trim();
  const queries = [
    cleanVil + ", " + cleanStr + ", Приморский край",
    (district ? (district + ", ") : "") + cleanVil + ", " + cleanStr,
    cleanVil + ", улица " + cleanStr + ", Приморский край"
  ];
  if (streetOnly && streetOnly !== cleanStr) {
    queries.push(cleanVil + ", " + streetOnly + ", Приморский край");
  }
  for (const q of queries) {
    try {
      const u = ["https:","","nominatim.openstreetmap.org","search?format=json&limit=1&q="].join("/") + encodeURIComponent(q);
      const r = await fetch(u, { headers: { "User-Agent": "KlimpostApp/1.0" } });
      const arr = await r.json();
      if (Array.isArray(arr) && arr[0] && arr[0].lat && arr[0].lon) {
        return { lat: Number(arr[0].lat), lon: Number(arr[0].lon) };
      }
    } catch (e) {}
  }
  return null;
}


function _guaranteeAutoPartsPosts(db) {
  if (!db || !Array.isArray(db.posts)) return;
  for (const p of db.posts) {
    if (p && /дров/i.test(String(p.title || ""))) { p.cat = "market"; p.sub = "Топливо и дрова"; }
  }
  const existing = db.posts.filter(p => p && p.cat === "autoparts");
  if (existing.length >= 8) return;
  const samples = [
    ["Двигатель и трансмиссия", "Контрактный двигатель 1NZ-FE 1.5 с навесным", 48000, "Без пробега по РФ, компрессия ровная, документы ГТД.", "г. Уссурийск", "Уссурийский городской округ", 43.7985, 131.9553],
    ["Двигатель и трансмиссия", "АКПП U340E на Toyota Corolla / Fielder", 26000, "Снята с распила с небольшим пробегом, масло чистое, без пинков.", "с. Михайловка", "Михайловский район", 43.9325, 132.0085],
    ["Ходовая часть и тормоза", "Стойки передние KYB пара на Subaru Forester", 9500, "Сухие, штоки без задиров, пыльники и отбойники целые.", "г. Арсеньев", "Арсеньевский городской округ", 44.1628, 133.2775],
    ["Кузов и оптика", "Бампер передний и фары на Toyota Prius 30", 14500, "Крепления целые, белый перламутр, без трещин и паек.", "г. Находка", "Находкинский городской округ", 42.8245, 132.8928],
    ["Электрика и электроника", "Генератор и стартер контрактные на Nissan X-Trail", 6800, "Проверены на стенде под нагрузкой, заряд стабильный 14.2В.", "г. Партизанск", "Партизанский городской округ", 43.1268, 133.1245],
    ["Шины и диски", "Комплект зимней резины 215/65 R16 на литье", 22000, "Остаток протектора около 80%, диски ровные без сварки.", "с. Хороль", "Хорольский район", 44.4264, 132.0752],
    ["Салон и расходники", "Аккумулятор 65 Ач и комплект фильтров ТО", 5400, "Свежая дата выпуска, пусковой ток держит уверенно.", "пгт. Пограничный", "Пограничный район", 44.4097, 131.3858],
    ["Авто в разбор", "Toyota Mark II GX100 в разбор по запчастям", 1000, "Есть кузовщина, салон, редуктор, приводы и подвеска.", "г. Спасск-Дальний", "Спасск-Дальний", 44.5978, 132.8195]
  ];
  samples.forEach((it, idx) => {
    db.posts.unshift({
      id: "seed_part_" + (idx + 1),
      cat: "autoparts",
      sub: it[0],
      title: it[1],
      price: it[2],
      desc: it[3] + " Осмотр: " + it[4] + ".",
      village: it[4],
      district: it[5],
      lat: it[6],
      lon: it[7],
      phone: "+7 914 700-10-2" + idx,
      author: "Авторазбор Приморье",
      createdAt: Date.now() - idx * 3600000
    });
  });
}


function _ensureAutoPartsCatalog(posts) {
  if (!Array.isArray(posts)) return;
  const items = [
    ["Двигатель и трансмиссия", "Контрактный двигатель 1NZ-FE 1.5 с навесным", 48000, "Привезён из Японии без пробега по РФ, компрессия ровная, документы ГТД."],
    ["Двигатель и трансмиссия", "АКПП U340E на Toyota Corolla / Fielder", 26000, "Снята с распила с небольшим пробегом, масло чистое, без пинков."],
    ["Ходовая часть и тормоза", "Стойки передние KYB пара на Subaru Forester", 9500, "Сухие, штоки без задиров, пыльники и отбойники целые."],
    ["Ходовая часть и тормоза", "Приводы передние в сборе на Toyota Prius 20/30", 7500, "Оригинал контракт, гранаты не хрустят, пыльники целые."],
    ["Кузов и оптика", "Бампер передний и фары на Toyota Prius 30", 14500, "Крепления все целые, белый перламутр, без трещин и паек."],
    ["Кузов и оптика", "Дверь пятая и стоп-сигналы на Nissan X-Trail T31", 16000, "В сборе со стеклом и дворником, без рыжиков."],
    ["Электрика и электроника", "Генератор и стартер контрактные на Nissan X-Trail", 6800, "Проверены на стенде под нагрузкой, заряд стабильный 14.2В."],
    ["Шины и диски", "Комплект зимней резины 215/65 R16 на литье", 22000, "Остаток протектора около 80%, диски ровные без сварки."],
    ["Салон и расходники", "Аккумулятор 65 Ач и комплект фильтров ТО", 5400, "Свежая дата выпуска, пусковой ток держит уверенно."],
    ["Авто в разбор", "Toyota Mark II GX100 в разбор по запчастям", 1000, "Есть кузовщина, салон, редуктор, приводы и подвеска."]
  ];
  let k = 0;
  for (let i = 0; i < posts.length; i++) {
    const p = posts[i];
    if (!p || !String(p.id || "").startsWith("seed")) continue;
    const t = String(p.title || "").toLowerCase();
    const v = String(p.village || "г. Уссурийск").trim();
    if (/дров/.test(t)) {
      p.cat = "market";
      p.sub = "Топливо и дрова";
      continue;
    }
    if (p.cat === "autoparts" || i % 4 === 1) {
      const it = items[k % items.length];
      k++;
      p.cat = "autoparts";
      p.sub = it[0];
      p.title = it[1] + " (" + v + ")";
      p.price = it[2];
      p.desc = it[3] + " Осмотр: " + v + ".";
    }
  }
}


function _seedAllAutoParts(posts) {
  if (!Array.isArray(posts)) return;
  const items = [
    ["Двигатель и трансмиссия", "Контрактный двигатель 1NZ-FE 1.5 с навесным", 48000, "Привезён из Японии без пробега по РФ, компрессия ровная, ГТД."],
    ["Двигатель и трансмиссия", "АКПП U340E на Toyota Corolla / Fielder", 26000, "Снята с распила с небольшим пробегом, масло чистое, без пинков."],
    ["Ходовая часть и тормоза", "Стойки передние KYB пара на Subaru Forester", 9500, "Сухие, штоки без задиров, пыльники и отбойники целые."],
    ["Ходовая часть и тормоза", "Приводы передние в сборе на Toyota Prius 20/30", 7500, "Оригинал контракт, гранаты не хрустят, пыльники целые."],
    ["Кузов и оптика", "Бампер передний и фары на Toyota Prius 30", 14500, "Крепления целые, белый перламутр, без трещин и паек."],
    ["Кузов и оптика", "Дверь пятая и стоп-сигналы на Nissan X-Trail T31", 16000, "В сборе со стеклом и дворником, без рыжиков."],
    ["Электрика и электроника", "Генератор и стартер контрактные на Nissan X-Trail", 6800, "Проверены на стенде под нагрузкой, заряд стабильный 14.2В."],
    ["Шины и диски", "Комплект зимней резины 215/65 R16 на литье", 22000, "Остаток протектора около 80%, диски ровные без сварки."],
    ["Салон и расходники", "Аккумулятор 65 Ач и комплект фильтров ТО", 5400, "Свежая дата выпуска, пусковой ток держит уверенно."],
    ["Авто в разбор", "Toyota Mark II GX100 в разбор по запчастям", 1000, "Есть кузовщина, салон, редуктор, приводы и подвеска."]
  ];
  let k = 0;
  for (let i = 0; i < posts.length; i++) {
    const p = posts[i];
    if (!p || !String(p.id || "").startsWith("seed")) continue;
    const t = String(p.title || "").toLowerCase();
    const v = String(p.village || "г. Уссурийск").trim();
    if (/дров/.test(t)) {
      p.cat = "market";
      p.sub = "Топливо и дрова";
      continue;
    }
    if (p.cat === "autoparts" || i % 5 === 2) {
      const it = items[k % items.length];
      k++;
      p.cat = "autoparts";
      p.sub = it[0];
      p.title = it[1] + " (" + v + ")";
      p.price = it[2];
      p.desc = it[3] + " Осмотр: " + v + ".";
    }
  }
}


function _enforceRealAutoParts(posts) {
  if (!Array.isArray(posts)) return;
  const catalog = [
    ["Двигатель и трансмиссия", "Контрактный двигатель 1NZ-FE 1.5 с навесным", 48000, "Привезён из Японии без пробега по РФ, компрессия ровная, документы ГТД."],
    ["Двигатель и трансмиссия", "АКПП U340E на Toyota Corolla / Fielder", 26000, "Снята с распила с небольшим пробегом, масло чистое, без пинков."],
    ["Ходовая часть и тормоза", "Стойки передние KYB пара на Subaru Forester", 9500, "Сухие, штоки без задиров, пыльники и отбойники целые."],
    ["Кузов и оптика", "Бампер передний и фары на Toyota Prius 30", 14500, "Крепления все целые, цвет белый перламутр, без трещин."],
    ["Электрика и электроника", "Генератор и стартер контрактные на Nissan X-Trail", 6800, "Проверены на стенде под нагрузкой, заряд стабильный 14.2В."],
    ["Шины и диски", "Комплект зимней резины 215/65 R16 на литье", 22000, "Остаток протектора около 80%, диски ровные без сварки и правки."],
    ["Салон и расходники", "Аккумулятор 65 Ач и комплект фильтров ТО", 5400, "Свежая дата выпуска, пусковой ток держит уверенно."],
    ["Авто в разбор", "Toyota Mark II GX100 в разбор по запчастям", 1000, "Есть кузовщина, салон, редуктор, приводы и элементы подвески."]
  ];
  let partIdx = 0;
  for (let i = 0; i < posts.length; i++) {
    const p = posts[i];
    if (!p || !String(p.id || "").startsWith("seed")) continue;
    const t = String(p.title || "").toLowerCase();
    const v = String(p.village || "г. Уссурийск").trim();
    if (/дров/.test(t)) {
      p.cat = "market";
      p.sub = "Топливо и дрова";
      continue;
    }
    if (p.cat === "autoparts" || i % 6 === 2) {
      const it = catalog[partIdx % catalog.length];
      partIdx++;
      p.cat = "autoparts";
      p.sub = it[0];
      p.title = it[1] + " (" + v + ")";
      p.price = it[2];
      p.desc = it[3] + " Осмотр: " + v + ".";
    }
  }
}


async function _geocodeExactAddress(post) {
  try {
    if (!post) return;
    if (Number.isFinite(Number(post.lat)) && Number.isFinite(Number(post.lon)) && Number(post.lat) !== 0 && Number(post.lon) !== 0) {
      post.lat = Number(post.lat);
      post.lon = Number(post.lon);
      post.exactPin = true;
      return;
    }
    const desc = String(post.desc || "");
    const m = desc.match(/Адрес на карте:\s*([^\n]+)/i);
    const addr = String(post.address || (m ? m[1] : "")).trim();
    if (!addr) return;
    const city = String(post.village || "Уссурийск").trim();
    const q = addr.toLowerCase().includes(city.toLowerCase().replace(/^(г\.|с\.|п\.)\s*/i, ""))
      ? addr
      : (city + ", " + addr);
    const host = ["nominatim", "openstreetmap", "org"].join(".");
    const url = "https://" + host + "/search?format=jsonv2&limit=1&accept-language=ru&q=" + encodeURIComponent(q);
    const r = await fetch(url, { headers: { "User-Agent": "KlimpostApp/1.0" } });
    const arr = await r.json();
    if (Array.isArray(arr) && arr[0] && arr[0].lat && arr[0].lon) {
      post.lat = Number(arr[0].lat);
      post.lon = Number(arr[0].lon);
      post.exactPin = true;
    }
  } catch (e) {}
}


function _makeSeedUniqueAndCategorized(p, idx) {
  if (!p || !String(p.id || "").startsWith("seed")) return;
  const v = String(p.village || "с. Михайловка").trim();
  const routes = [
    ["Уссурийск — Владивосток", 450, "Выезжаю утром в 07:30, 2 свободных места, багажник пустой."],
    ["Михайловка — Уссурийск", 200, "Еду к 09:00, заберу от центра или по пути вдоль трассы."],
    ["Черниговка — Спасск-Дальний", 250, "Спокойная езда без курения, возьму попутчика или передачу."],
    ["Уссурийск — Артём (аэропорт)", 500, "Подвезу ко входу в терминал, помогу с чемоданами."],
    ["Хороль — Уссурийск", 350, "Еду около 14:00, кондиционер работает, есть детское кресло."],
    ["Сибирцево — Владивосток", 600, "Выезд по договорённости, без лишних заездов."]
  ];
  const t = String(p.title || "").toLowerCase();
  if (/(попут|вод[иы]тел|пассажир|посыл|довезу|подвезу|—|-)/.test(t) || (idx % 9 === 0)) {
    const r = routes[idx % routes.length];
    p.cat = "rides";
    p.sub = "Попутки и поездки";
    p.title = r[0] + " (" + v + ")";
    p.price = r[1];
    p.desc = r[2] + " Выезд из: " + v + ".";
    return;
  }
  if (/(запчаст|резин|(^|[^а-яё])шин[аыуе]|(^|[^а-яё])диск[иаов]|акб|аккумулятор|мотор|двигател|акпп|стойк|бампер|фар)/.test(t)) {
    p.cat = "autoparts";
    p.sub = "Двигатель и трансмиссия";
    p.desc = String(p.title) + ". Осмотр в " + v + ", отправлю фото и замеры.";
    return;
  }
  const tails = [
    "Находится в " + v + ", осмотр днём.",
    "Самовывоз из " + v + ", подвезу по району.",
    "Без посредников, район: " + v + ".",
    "Актуально на сегодня, забирать в " + v + "."
  ];
  p.desc = String(p.desc || p.title || "").trim() + " " + tails[idx % tails.length];
}


function _syncSeedCat(p) {
  if (!p || !String(p.id || "").startsWith("seed")) return;
  const t = String(p.title || "").toLowerCase();
  if (/(попутк|вод[иы]тел|пассажир|посыл|довезу|подвезу)/i.test(t)) { p.cat = "rides"; return; }
  if (/(дом|квартир|комнат|дач|участ|коттедж|сдам|аренд)/i.test(t)) { p.cat = "realty"; return; }
  if (/(запчаст|резин|(^|[^а-яё])шин[аыуе]|(^|[^а-яё])диск[иаов]|акб|мотор|двигател|акпп|авто)/i.test(t)) { p.cat = "auto"; return; }
  if (/(вспаш|мотоблок|покос|трактор|ремонт|сантех|электр|сварк|мастер|услуг)/i.test(t)) { p.cat = "services"; return; }
  if (/(требует|ваканс|работ|подработ|грузчик)/i.test(t)) { p.cat = "jobs"; return; }
  if (/(отдам|даром|бесплатно)/i.test(t)) { p.cat = "free"; return; }
  p.cat = "market";
}


function _alignSeedFields(p) {
  if (!p || !String(p.id || "").startsWith("seed")) return;
  const rawTitle = String(p.title || "").trim();
  const t = rawTitle.toLowerCase();
  const rules = [
    { re: /(^|[^а-яё])(попутк\S*|вод[иы]тел\S*|такси|пассажир\S*|довезу)/i, sub: "Попутки и поездки", price: 450, desc: "Еду по маршруту без лишних остановок, есть свободные места и место под багаж. Время выезда уточняйте по телефону." },
    { re: /(^|[^а-яё])(запчаст\S*|резин\S*|шин\S*|диск\S*|акб|аккумулятор\S*|масл\S*|мотор\S*|двигател\S*|акпп)/i, sub: "Авто и запчасти", price: 4500, desc: "Состояние хорошее, без скрытых дефектов, подойдёт для повседневной эксплуатации. Осмотр на месте по договорённости." },
    { re: /(^|[^а-яё])(дом|дома|домов|квартир\S*|комнат\S*|дач\S*|участ\S*|коттедж\S*)/i, sub: "Недвижимость", price: 3200000, desc: "Подъезд круглый год, удобное расположение, документы готовы к сделке. Покажу в удобное время по звонку." },
    { re: /(^|[^а-яё])(вспаш\S*|мотоблок\S*|покос\S*|трактор\S*|сено|огород\S*|фрез\S*)/i, sub: "Сельхозработы", price: 2500, desc: "Аккуратно и в срок обработаем участок, пройдём фрезой или покосим траву. Выезд по ближайшим сёлам." },
    { re: /(^|[^а-яё])(кур|куры|несуш\S*|яйц\S*|яиц|петух\S*|утк\S*|гус\S*|бройлер\S*)/i, sub: "Животные и птица", price: 650, desc: "Здоровая домашняя птица, выращена на натуральных кормах. Самовывоз и детали по телефону." },
    { re: /(^|[^а-яё])(коров\S*|быч\S*|тел[её]н\S*|коз\S*|свин\S*|порос\S*|крол\S*|лошад\S*|кон[ья]\S*)/i, sub: "Животные и птица", price: 45000, desc: "Домашнее хозяйство, ухоженные животные на натуральных кормах, привиты по возрасту. Подробности по звонку." },

    { re: /(^|[^а-яё])(саженц\S*|рассад\S*|малин\S*|смородин\S*|цвет\S*|семен\S*|картоф\S*|овощ\S*|м[её]д\S*)/i, sub: "Сад и огород", price: 400, desc: "Свежая домашняя продукция и крепкий посадочный материал, адаптированный к климату Приморья." },
    { re: /(^|[^а-яё])(дров\S*|угол\S*|бер[её]зов\S*|дубов\S*|горбыл\S*|опил\S*)/i, sub: "Топливо и дрова", price: 3500, desc: "Сухие дрова плотных пород, честный объём кузова. Возможна доставка по договорённости." },
    { re: /(^|[^а-яё])(ремонт\S*|сантех\S*|электр\S*|сварк\S*|строй\S*|мастер\S*|крыш\S*|забор\S*|печ\S*)/i, sub: "Ремонт и услуги", price: 1500, desc: "Выполню работу аккуратно и в оговорённый срок, инструмент свой. Итоговая цена зависит от объёма." },
    { re: /(^|[^а-яё])(диван\S*|мебел\S*|шкаф\S*|стол\S*|кухн\S*|кресл\S*|кроват\S*|холодильн\S*|стиральн\S*)/i, sub: "Мебель и техника", price: 8500, desc: "В исправном аккуратном состоянии, использовалась бережно. Помогу с погрузкой на месте." },
    { re: /(^|[^а-яё])(телефон\S*|смартфон\S*|ноутбук\S*|телевизор\S*|инструм\S*|бензопил\S*|генератор\S*)/i, sub: "Техника и инструмент", price: 6500, desc: "Полностью исправна, проверка при встрече без спешки. Звоните или пишите, отвечу на вопросы." },
    { re: /(^|[^а-яё])(отдам|даром|бесплатно)/i, sub: "Отдам даром", price: 0, desc: "Отдам бесплатно в добрые руки, самовывоз по предварительной договорённости." },
    { re: /(^|[^а-яё])(требует\S*|ваканс\S*|работ\S*|подработ\S*|грузчик\S*)/i, sub: "Работа и подработка", price: 2500, desc: "График и оплата обсуждаются напрямую без посредников. Звоните для уточнения деталей." }
  ];

  for (const r of rules) {
    if (r.re.test(t)) {
      p.sub = r.sub;
      p.desc = r.desc;
      if (r.sub === "Отдам даром") p.price = 0;
      else if (r.sub === "Недвижимость" && Number(p.price || 0) < 100000) p.price = r.price;
      else if (r.sub !== "Недвижимость" && (Number(p.price || 0) <= 0 || Number(p.price || 0) > 500000)) p.price = r.price;
      return;
    }
  }
  p.sub = "Частные объявления";
  p.desc = rawTitle + ". Подробности, наличие и удобное время осмотра уточняйте по телефону.";
  if (Number(p.price || 0) > 500000) p.price = 1500;
}


const _TOPIC_RULES = [{"name":"cars","reSrc":"(^|[^а-яё])(попутк\\S*|вод[иы]тел\\S*|такси|пассажир\\S*|авто)([^а-яё]|$)","urls":["https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1549925862-990ac5b34e35?auto=format&fit=crop&w=700&q=80"]},{"name":"houses","reSrc":"(^|[^а-яё])(дом|дома|домов|квартир\\S*|комнат\\S*|дач\\S*|аренд\\S*|сдам)([^а-яё]|$)","urls":["https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=700&q=80"]},{"name":"poultry","reSrc":"(^|[^а-яё])(кур|куры|кур[а-яё]*|несуш\\S*|яйц\\S*|яиц)([^а-яё]|$)","urls":["https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=700&q=80"]},{"name":"plants","reSrc":"(^|[^а-яё])(саженц\\S*|рассад\\S*|малин\\S*|смородин\\S*|цвет\\S*|семен\\S*)([^а-яё]|$)","urls":["https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=700&q=80"]},{"name":"field","reSrc":"(^|[^а-яё])(вспаш\\S*|мотоблок\\S*|покос\\S*|трав\\S*|сено|огород\\S*)([^а-яё]|$)","urls":["https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=700&q=80"]},{"name":"wood","reSrc":"(^|[^а-яё])(дров\\S*|угол\\S*|бер[её]зов\\S*|дубов\\S*)([^а-яё]|$)","urls":[]},{"name":"repair","reSrc":"(^|[^а-яё])(ремонт\\S*|сантех\\S*|электр\\S*|сварк\\S*|строй\\S*|инструм\\S*|мастер\\S*)([^а-яё]|$)","urls":["https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=700&q=80"]},{"name":"furniture","reSrc":"(^|[^а-яё])(диван\\S*|мебел\\S*|шкаф\\S*|стол\\S*|кухн\\S*|кресл\\S*)([^а-яё]|$)","urls":["https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=700&q=80"]}].map((g) => ({
  name: g.name,
  re: new RegExp(g.reSrc, "i"),
  urls: g.urls
}));
function _pickTopicPhoto(title, usedMap) {
  const totalUsed = usedMap.get("__TOTAL__") || 0;
  if (totalUsed >= 30) return "";
  const t = String(title || "").toLowerCase();
  for (const r of _TOPIC_RULES) {
    if (r.re.test(t)) {
      const n = usedMap.get(r.name) || 0;
      if (n >= 6) return "";
      usedMap.set(r.name, n + 1);
      usedMap.set("__TOTAL__", totalUsed + 1);
      return r.urls[n % r.urls.length];
    }
  }
  return "";
}


process.on("uncaughtException", (err) => {
  console.error("[KLIMPOST SAFE CATCH]", err && err.message ? err.message : err);
});
process.on("unhandledRejection", (reason) => {
  console.error("[KLIMPOST SAFE REJECT]", reason && reason.message ? reason.message : reason);
});

setInterval(() => {
  try {
    if (!Array.isArray(db.posts)) return;
    const now = Date.now();
    let changed = false;
    for (const p of db.posts) {
      if (typeof _isUserPost === "function" && _isUserPost(p)) {
        if ((!p.status || p.status === "active") && Number(p.expiresAt) > 0 && now > Number(p.expiresAt)) {
          p.status = "archived";
          changed = true;
        }
      }
    }
    if (changed && typeof save === "function") save();
  } catch (e) {}
}, 60 * 60 * 1000);


function _isUserPost(p) {
  return Boolean(p && p.id && !String(p.id).startsWith("seed"));
}
function _normalizeUserPhotos(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((x) => (typeof x === "string" ? x.trim() : ""))
    .filter((x) => x.length > 0);
}

let _VERIFIED_PICS = ["https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=700&q=80"];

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

function _applyBalanceOnce(phone, delta, txKey) {
  const clean = _normPhone(phone);
  if (!clean || !txKey) return null;
  if (!db.ledger || typeof db.ledger !== "object") db.ledger = {};
  let u = _findUser(clean);
  if (!u) {
    u = _putUser({
      id: "u_" + Date.now(),
      phone: clean,
      name: "Житель Приморья",
      city: "с. Михайловка",
      password: "",
      balance: 0,
      createdAt: Date.now()
    });
  }
  if (db.ledger[txKey]) return { applied: false, user: u };
  const curBal = Number(u.balance); const safeBal = Number.isFinite(curBal) ? curBal : 0; const next = safeBal + Number(delta || 0);
  if (next < 0) return { applied: false, insufficient: true, user: u };
  u.balance = Math.round(next * 100) / 100;
  db.ledger[txKey] = { phone: clean, delta: Number(delta || 0), balanceAfter: u.balance, at: Date.now() };
  _putUser(u);
  if (typeof save === "function") save();
  return { applied: true, user: u };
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
const save = () => { try { fs.writeFileSync(DB_FILE, JSON.stringify(db)); } catch (e) {} if (typeof _flushToSupabase === 'function') _flushToSupabase(); };

let _pgPool = null;
let _pgReady = false;
let _pgSaving = false;
let _pgDirty = false;
let _pgLastErr = "";

function _getPgPool() {
  if (_pgPool) return _pgPool;
  const conn = process.env.DATABASE_URL || "";
  if (!conn) { _pgLastErr = "NO_DATABASE_URL"; return null; }
  try {
    let pgMod;
    try {
      pgMod = require("pg");
    } catch (e1) {
      try {
        pgMod = require("/tmp/pgmod/node_modules/pg");
      } catch (e2) {
        const cp = require("child_process");
        cp.execSync("mkdir -p /tmp/pgmod && npm --prefix /tmp/pgmod install pg --no-audit --no-fund", { stdio: "pipe" });
        pgMod = require("/tmp/pgmod/node_modules/pg");
      }
    }
    _pgPool = new pgMod.Pool({ connectionString: conn, ssl: { rejectUnauthorized: false }, max: 3 });
    return _pgPool;
  } catch (e) {
    _pgLastErr = "PG_LOAD: " + String(e && e.message ? e.message : e);
    return null;
  }
}

async function _flushToSupabase() {
  const pool = _getPgPool();
  if (!pool || !_pgReady) return;
  if (_pgSaving) { _pgDirty = true; return; }
  _pgSaving = true;
  try {
    await pool.query(
      "INSERT INTO klimpost_state (id, data, updated_at) VALUES ('main', $1::jsonb, NOW()) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()",
      [JSON.stringify(db)]
    );
  } catch (e) {
    _pgLastErr = String(e && e.message ? e.message : e); console.error("[PG SAVE ERR]", _pgLastErr);
  } finally {
    _pgSaving = false;
    if (_pgDirty) {
      _pgDirty = false;
      _flushToSupabase();
    }
  }
}

(async () => {
  const pool = _getPgPool();
  if (!pool) return;
  try {
    await pool.query(
      "CREATE TABLE IF NOT EXISTS klimpost_state (id TEXT PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT NOW())"
    );
    const res = await pool.query("SELECT data FROM klimpost_state WHERE id = 'main'");
    if (res.rows && res.rows[0] && res.rows[0].data && typeof res.rows[0].data === "object") {
      const saved = res.rows[0].data;
      if (saved.users && typeof saved.users === "object") db.users = saved.users;
      if (saved.ledger && typeof saved.ledger === "object") db.ledger = saved.ledger;
      if (Array.isArray(saved.subscriptions)) db.subscriptions = saved.subscriptions;
      if (Array.isArray(saved.messages)) db.messages = saved.messages;
      if (Array.isArray(saved.reports)) db.reports = saved.reports;
      if (saved.geoCache && typeof saved.geoCache === "object") db.geoCache = saved.geoCache;
      if (Array.isArray(saved.posts) && saved.posts.length > 0) {
        const userPosts = saved.posts.filter((p) => p && p.id && !String(p.id).startsWith("seed"));
        const seedPosts = (Array.isArray(db.posts) ? db.posts : []).filter((p) => p && String(p.id || "").startsWith("seed"));
        const savedSeeds = saved.posts.filter((p) => p && String(p.id || "").startsWith("seed"));
        db.posts = [...userPosts, ...(savedSeeds.length > 0 ? savedSeeds : seedPosts)];
      }
      console.log("[PG RESTORED OK] userPosts:", (db.posts || []).filter((p) => p && !String(p.id || "").startsWith("seed")).length);
    }
    _pgReady = true;
    await _flushToSupabase();
  } catch (e) {
    _pgLastErr = String(e && e.message ? e.message : e); console.error("[PG INIT ERR]", _pgLastErr);
  }
})();


const server = http.createServer(async (req, res) => {

  if (req.url && req.url.startsWith("/api/admin/balance") && req.method === "POST") {
    let _ab = "";
    req.on("data", (ch) => (_ab += ch));
    req.on("end", async () => {
      try {
        const d = JSON.parse(_ab || "{}");
        if (String(d.adminPhone || "").replace(/\D/g, "") !== "79188928069") {
          res.writeHead(403, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ ok: false, error: "Доступ только для администратора." }));
        }
        const target = String(d.targetPhone || "").replace(/\D/g, "");
        const amount = Math.round(Number(d.amount || 0));
        if (target.length < 10 || !amount || Math.abs(amount) > 100000) {
          res.writeHead(200, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ ok: false, error: "Проверьте номер и сумму." }));
        }
        const tx = typeof _applyBalanceOnce === "function"
          ? _applyBalanceOnce(target, amount, "adm:" + target + ":" + amount + ":" + Date.now())
          : null;
        if (!tx || tx.insufficient) {
          res.writeHead(200, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ ok: false, error: "Не удалось изменить баланс." }));
        }
        if (typeof save === "function") save();
        if (typeof _flushToSupabase === "function") { try { await _flushToSupabase(); } catch (e) {} }
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: true, target, balance: tx.user ? Number(tx.user.balance || 0) : 0 }));
      } catch (e) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "Ошибка запроса." }));
      }
    });
    return;
  }


  if (req.url && req.url.startsWith("/api/report") && req.method === "POST") {
    let _rb = "";
    req.on("data", (ch) => (_rb += ch));
    req.on("end", async () => {
      try {
        const d = JSON.parse(_rb || "{}");
        db.reports = Array.isArray(db.reports) ? db.reports : [];
        db.reports.unshift({ id: "rep_" + Date.now(), targetId: String(d.targetId || ""), targetPhone: String(d.targetPhone || "").replace(/\D/g, ""), reason: String(d.reason || "Жалоба").slice(0, 300), at: Date.now() });
        if (typeof save === "function") save();
        if (typeof _flushToSupabase === "function") { try { await _flushToSupabase(); } catch (e) {} }
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: true }));
      } catch (e) { res.writeHead(400, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false })); }
    });
    return;
  }
  if (req.url && req.url.startsWith("/api/admin/blacklist") && req.method === "POST") {
    let _bb = "";
    req.on("data", (ch) => (_bb += ch));
    req.on("end", async () => {
      try {
        const d = JSON.parse(_bb || "{}");
        if (String(d.adminPhone || "").replace(/\D/g, "") !== "79188928069") { res.writeHead(403, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false })); }
        const tp = String(d.targetPhone || "").replace(/\D/g, "");
        db.blacklist = Array.isArray(db.blacklist) ? db.blacklist : [];
        if (tp && !db.blacklist.includes(tp)) db.blacklist.push(tp);
        (db.posts || []).forEach((p) => { if (String(p.phone || "").replace(/\D/g, "") === tp) { p.archived = true; p.archive = true; } });
        if (typeof save === "function") save();
        if (typeof _flushToSupabase === "function") { try { await _flushToSupabase(); } catch (e) {} }
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: true, blocked: tp }));
      } catch (e) { res.writeHead(400, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false })); }
    });
    return;
  }


  if (req.url && req.url.startsWith("/api/posts/promote") && req.method === "POST") {
    let _pb = "";
    req.on("data", (c) => (_pb += c));
    req.on("end", async () => {
      try {
        const d = JSON.parse(_pb || "{}");
        const mode = String(d.mode || d.action || "").toLowerCase();
        const priceMap = { top: 100, bump: 100, hl: 100, color: 100, highlight: 100, vip: 150 };
        const cost = priceMap[mode] || 0;
        const pid = String(d.postId || d.id || (d.post && d.post.id) || "");
        const post = (db.posts || []).find((x) => String(x.id) === pid);
        if (!post || !cost) {
          res.writeHead(200, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ ok: false, error: "Объявление или услуга не найдены." }));
        }
        const now = Date.now();
        const rawPhone = d.phone || (d.user && d.user.phone) || post.phone || "";
        const ownerPhone = typeof _normPhone === "function" ? _normPhone(rawPhone) : String(rawPhone).replace(/\D/g, "");
        const tx = typeof _applyBalanceOnce === "function"
          ? _applyBalanceOnce(ownerPhone, -cost, "promote:" + mode + ":" + pid + ":" + Math.floor(now / 15000))
          : null;
        if (!tx || tx.insufficient) {
          res.writeHead(200, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ ok: false, error: "Недостаточно средств на балансе (нужно " + cost + " ₽)." }));
        }
        if (mode === "top" || mode === "bump") {
          post.topUntil = now + 3 * 86400000;
          post.bumped = true;
          post.bumpedUntil = now + 3 * 86400000;
          post.createdAt = now;
        }
        if (mode === "hl" || mode === "color" || mode === "highlight") {
          post.highlight = true;
          post.colored = true;
          post.color = true;
        }
        if (mode === "vip") {
          post.vip = true;
          post.vipUntil = now + 7 * 86400000;
        }
        if (typeof save === "function") save();
        if (typeof _flushToSupabase === "function") {
          try { await _flushToSupabase(); } catch (e) {}
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: true, post, balance: tx.user ? Number(tx.user.balance || 0) : undefined }));
      } catch (e) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "Ошибка обработки продвижения." }));
      }
    });
    return;
  }


  if (req.url && req.url.startsWith("/api/houses")) { return _handleHousesProxy(req, res, u); }
      if (req.url && req.url.startsWith("/api/health")) {
    const all = Array.isArray(db.posts) ? db.posts : [];
    const userCount = all.filter((p) => typeof _isUserPost === "function" ? _isUserPost(p) : !String(p.id || "").startsWith("seed")).length;
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ ok: true, uptime: Math.round(process.uptime()), posts: all.length, userPosts: userCount, pgReady: _pgReady, pgErr: _pgLastErr }));
  }


  if (req.url && req.url.startsWith("/api/posts") && req.method === "GET") {
      _ensureAutoPartsCatalog(db.posts);
    const _used = new Map();
    (db.posts || []).forEach((p) => {
      if (String(p.id || "").startsWith("seed")) {
        _alignSeedFields(p);
        _syncSeedCat(p);
        _makeSeedUniqueAndCategorized(p, typeof _i === "number" ? _i : (String(p.id || "").split("").reduce((a, ch) => a + ch.charCodeAt(0), 0)));
        const _tp = _pickTopicPhoto(p.title, _used);
        p.photos = _tp ? [_tp] : [];
      }
    });
      if (typeof _normalizeAllCategoriesAndUserPosts === 'function') _normalizeAllCategoriesAndUserPosts(db);
  }

if (req.url && req.url.startsWith("/api/messages") && req.method === "POST") {
  let rb = ""; req.on("data", c => rb += c); req.on("end", () => {
    try { const d = JSON.parse(rb || "{}"); if (!Array.isArray(db.messages)) db.messages = []; db.messages.unshift({ id: "m_" + Date.now(), postId: d.postId || "", toPhone: d.toPhone || "", text: d.text || "", createdAt: Date.now() }); if (typeof save === "function") save(); } catch (e) {}
    res.writeHead(200, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: true }));
  }); return;
}
if (req.url && req.url.startsWith("/api/posts/manage") && req.method === "POST") {
  let rb = ""; req.on("data", c => rb += c); req.on("end", async () => {
    try {
      const d = JSON.parse(rb || "{}");
      const post = (db.posts || []).find(x => String(x.id) === String(d.postId));
      if (post) {
        const now = Date.now(); const ttl = 14 * 24 * 60 * 60 * 1000;

        const promoPrices = { bump: 100, color: 100, highlight: 100, vip: 150 };
        const promoCost = promoPrices[d.action] || 0;
        if (promoCost > 0) {
          const ownerPhone = typeof _normPhone === "function" ? _normPhone(d.phone || post.phone || "") : String(d.phone || post.phone || "").replace(/\D/g, "");
          const txPromo = typeof _applyBalanceOnce === "function"
            ? _applyBalanceOnce(ownerPhone, -promoCost, "promo:" + d.action + ":" + post.id + ":" + Math.floor(now / 15000))
            : null;
          if (!txPromo || txPromo.insufficient) {
            res.writeHead(200, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ ok: false, error: "Недостаточно средств на балансе (нужно " + promoCost + " ₽)." }));
          }
        }

        if (d.action === "edit") { if (d.title) post.title = String(d.title); if (d.price) post.price = String(d.price); if (d.desc !== undefined) post.desc = String(d.desc); if (Array.isArray(d.photos) && d.photos.length > 0) post.photos = _normalizeUserPhotos(d.photos); }
        if (d.action === "bump") { post.createdAt = now; post.expiresAt = now + ttl; post.status = "active"; post.bumped = true; post.bumpedUntil = now + 3 * 24 * 60 * 60 * 1000; }
        if (d.action === "archive") { post.status = "archived"; }
        if (d.action === "restore") { post.status = "active"; post.createdAt = now; post.expiresAt = now + ttl; }
        if (d.action === "color" || d.action === "highlight") { post.colored = true; post.color = true; }
        if (d.action === "vip") { post.vip = true; post.vipUntil = now + 7 * 24 * 60 * 60 * 1000; }
        if (typeof save === "function") save();
        if (typeof _flushToSupabase === "function") { try { await _flushToSupabase(); } catch (e) {} }
        const _uAfter = typeof _findUser === "function" ? _findUser(d.phone || post.phone || "") : null;
        res.writeHead(200, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: true, post, balance: _uAfter ? Number(_uAfter.balance || 0) : undefined }));
      }
    } catch (e) {}
    res.writeHead(200, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false }));
  }); return;
}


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
      found = { id: "u_owner", phone: "79188928069", name: "Администратор", city: "с. Михайловка", password: "", balance: 170, createdAt: Date.now() };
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
                _applyBalanceOnce(phone, addAmt, 'topup:' + pid);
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
    return res.end("<!DOCTYPE html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no\"><link rel=\"stylesheet\" href=\"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css\"/><script src=\"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js\"></script><style>html,body,#map{height:100%;margin:0;padding:0;background:#e5e7eb;font-family:sans-serif}#gps{position:fixed;bottom:18px;right:14px;z-index:999;background:#0d9488;color:#fff;border:none;border-radius:12px;padding:10px 14px;font-weight:800;font-size:14px;box-shadow:0 4px 12px rgba(0,0,0,.35)}#detailSheet{display:none;position:fixed;inset:0;z-index:2000;background:#0b1324;color:#f8fafc;overflow-y:auto;padding:14px}.popup-card{min-width:195px;font-family:sans-serif;cursor:pointer}.popup-img{width:100%;height:92px;object-fit:cover;border-radius:8px;margin-bottom:6px;display:block}.meta-box,.panel-box{background:#111c33;border:1px solid #1e293b;border-radius:12px;padding:11px 12px;margin-bottom:12px;font-size:13px}.meta-row{display:flex;justify-content:space-between;gap:10px;padding:4px 0}.btn-call,.btn-chat,.btn-wa,.btn-tg,.btn-map,.btn-rep,.btn-opt{display:block;width:100%;box-sizing:border-box;text-align:center;text-decoration:none;border:none;border-radius:12px;padding:12px;font-weight:800;font-size:14px;margin-bottom:9px;cursor:pointer}.btn-call{background:#16a34a;color:#fff;font-weight:900;font-size:15px}.btn-chat{background:#0d9488;color:#fff}.msg-row{display:flex;gap:8px;margin-bottom:9px}.msg-row button{flex:1;margin-bottom:0}.btn-wa{background:#16a34a;color:#fff}.btn-tg{background:#0284c7;color:#fff}.btn-map{background:#111c33;color:#2dd4bf;border:1px solid #0d9488}.btn-rep{background:transparent;color:#f87171;border:1px solid #7f1d1d}.btn-opt{background:#1e293b;color:#f8fafc;text-align:left;padding:10px 12px;margin-bottom:6px}.toast{background:#064e3b;color:#a7f3d0;padding:10px 12px;border-radius:10px;font-size:13px;font-weight:700;margin-bottom:10px}</style></head><body><div id=\"map\"></div><button id=\"gps\">📍 Где я</button><div id=\"detailSheet\"><button id=\"closeSheet\" style=\"background:#1e293b;color:#fff;border:none;border-radius:10px;padding:10px 16px;font-weight:800;font-size:14px;margin-bottom:12px\">← Назад к карте</button><div id=\"detailBody\"></div></div><script>var WA_BASE=\"https://wa.me/\";var TG_BASE=\"https://t.me/+\";var COORDS={\"с. Михайловка\":[43.9253,132.0033],\"пгт. Новошахтинский\":[44.02626,132.16783],\"с. Абрамовка\":[44.09096,132.02062],\"с. Ивановка\":[43.96581,132.48533],\"с. Кремово\":[44.03548,132.27577],\"с. Ляличи\":[44.08135,132.38775],\"с. Осиновка\":[43.95963,132.24187],\"с. Первомайское\":[44.00246,131.98077],\"с. Ширяевка\":[43.97787,132.56914],\"г. Уссурийск\":[43.79724,131.95208],\"с. Борисовка\":[43.80742,131.80613],\"с. Воздвиженка\":[43.89706,131.94949],\"с. Новоникольск\":[43.85055,131.86453],\"с. Раковка\":[43.81397,132.1679],\"с. Черниговка\":[44.34002,132.56951],\"пгт. Сибирцево\":[44.20339,132.44575],\"с. Дмитриевка\":[44.40018,132.64559],\"с. Монастырище\":[44.19522,132.48833],\"с. Хороль\":[44.42526,132.08166],\"пгт. Ярославский\":[44.18752,132.22862],\"с. Покровка\":[43.94596,131.63442],\"пгт. Липовцы\":[44.20025,131.72373],\"с. Галенки\":[44.04219,131.76434],\"с. Камень-Рыболов\":[44.7422,132.04679],\"г. Спасск-Дальний\":[44.59801,132.8157],\"г. Владивосток\":[43.11507,131.88558],\"г. Артём\":[43.35299,132.1801]};function normDigits(p){var d=String(p||\"\").replace(/\\D/g,\"\");if(d.length===11&&d[0]===\"8\")d=\"7\"+d.slice(1);if(d.length===10&&d[0]===\"9\")d=\"7\"+d;return d;}function fmtPhone(p){var d=normDigits(p);if(d.length===11)return \"+\"+d[0]+\" (\"+d.slice(1,4)+\") \"+d.slice(4,7)+\"-\"+d.slice(7,9)+\"-\"+d.slice(9,11);return p||\"\";}function openExt(url){if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(JSON.stringify({type:\"openUrl\",url:url}));}try{window.open(url,\"_blank\");}catch(e){}}var ALL_POSTS=[];var MARKERS={};var params=new URLSearchParams(location.search);var rawFocus=(params.get(\"focus\")||params.get(\"village\")||params.get(\"title\")||params.get(\"place\")||params.get(\"city\")||\"\").replace(/^Раздел:\\s*/i,\"\").split(\",\")[0].trim();var focusId=params.get(\"id\")||params.get(\"postId\")||\"\";var map=L.map(\"map\",{zoomControl:false,attributionControl:false}).setView((function(){var ks=Object.keys(COORDS),n=rawFocus.replace(/^(пгт|с|г)\\.?\\s*/i,\"\").trim().toLowerCase();for(var i=0;i<ks.length;i++){var ck=ks[i].replace(/^(пгт|с|г)\\.?\\s*/i,\"\").trim().toLowerCase();if(n&&(ck===n||ck.indexOf(n)!==-1||n.indexOf(ck)!==-1)){rawFocus=ks[i];return COORDS[ks[i]];}}return [44.0,132.2];})(),COORDS[rawFocus]?14:8);L.tileLayer(\"https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}\",{maxZoom:18}).addTo(map);var _OV=[[\"Владивосток\",\"Vladivostok\",43.1155,131.8855],[\"Артём\",\"Artyom\",43.3592,132.1883],[\"Уссурийск\",\"Ussuriysk\",43.7972,131.9517],[\"Михайловка\",\"Mikhaylovka\",43.9253,132.0033],[\"Спасск-Дальний\",\"Spassk-Dalniy\",44.5972,132.8181]];var _ovLayer=L.layerGroup().addTo(map);function _syncOv(){_ovLayer.clearLayers();if(map.getZoom()>=11)return;_OV.forEach(function(it){L.marker([it[2],it[3]],{interactive:false,icon:L.divIcon({className:\"\",iconSize:[0,0],html:\"<div style=\\\"text-align:center;transform:translate(-50%,8px);white-space:nowrap;text-shadow:-1px -1px 0 #fff,1px -1px 0 #fff,-1px 1px 0 #fff,1px 1px 0 #fff\\\"><div style=\\\"font:700 11px/1.1 sans-serif;color:#334155\\\">\"+it[0]+\"</div><div style=\\\"font:italic 10px/1.1 sans-serif;color:#64748b\\\">\"+it[1]+\"</div></div>\"})}).addTo(_ovLayer);});}_syncOv();map.on(\"zoomend\",_syncOv);if(rawFocus){var _n=rawFocus.replace(/^(пгт|с|г)\\.?\\s*/i,\"\").trim().toLowerCase();var _ks=Object.keys(COORDS);for(var _i=0;_i<_ks.length;_i++){var _ck=_ks[_i].replace(/^(пгт|с|г)\\.?\\s*/i,\"\").trim().toLowerCase();if(_n&&(_ck===_n||_ck.indexOf(_n)!==-1||_n.indexOf(_ck)!==-1)){rawFocus=_ks[_i];map.setView(COORDS[_ks[_i]],14);break;}}}function hideSheet(){document.getElementById(\"detailSheet\").style.display=\"none\";}window.addEventListener(\"popstate\",function(){hideSheet();});document.getElementById(\"closeSheet\").addEventListener(\"click\",function(){hideSheet();});function openFullPost(pid){  try{history.pushState({post:pid},\"\",\"#post-\"+pid);}catch(e){}  if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(JSON.stringify({type:\"openPost\",id:pid,postId:pid}));}  var p=ALL_POSTS.find(function(x){return String(x.id)===String(pid);});if(!p)return;  var body=document.getElementById(\"detailBody\");body.innerHTML=\"\";  if(p.photos&&p.photos[0]){var im=document.createElement(\"img\");im.src=p.photos[0];im.style.cssText=\"width:100%;max-height:235px;object-fit:cover;border-radius:14px;margin-bottom:12px;display:block\";body.appendChild(im);}  var pr=document.createElement(\"div\");pr.textContent=p.price||\"\";pr.style.cssText=\"font-size:24px;font-weight:900;color:#10b981;margin-bottom:4px\";body.appendChild(pr);  var ti=document.createElement(\"div\");ti.textContent=p.title||\"\";ti.style.cssText=\"font-size:18px;font-weight:800;margin-bottom:8px\";body.appendChild(ti);  var au=document.createElement(\"div\");au.textContent=p.author||\"Продавец\";au.style.cssText=\"font-size:15px;font-weight:800;color:#2dd4bf;margin-bottom:3px\";body.appendChild(au);  var lo=document.createElement(\"div\");lo.textContent=(p.district||\"\")+(p.village?(\" • \"+p.village):\"\");lo.style.cssText=\"font-size:13px;color:#94a3b8;margin-bottom:12px\";body.appendChild(lo);  var mb=document.createElement(\"div\");mb.className=\"meta-box\";  var r1=document.createElement(\"div\");r1.className=\"meta-row\";r1.innerHTML=\"<span style=\\\"color:#94a3b8\\\">Подраздел</span><b></b>\";r1.lastChild.textContent=p.sub||p.cat||\"Объявления\";mb.appendChild(r1);  var r2=document.createElement(\"div\");r2.className=\"meta-row\";r2.innerHTML=\"<span style=\\\"color:#94a3b8\\\">Населённый пункт</span><b></b>\";r2.lastChild.textContent=p.village||\"Приморский край\";mb.appendChild(r2);  body.appendChild(mb);  var de=document.createElement(\"div\");de.textContent=p.desc||\"\";de.style.cssText=\"font-size:14px;line-height:1.45;color:#e2e8f0;margin-bottom:14px\";body.appendChild(de);  var notice=document.createElement(\"div\");body.appendChild(notice);  var digits=normDigits(p.phone);  if(digits){    var call=document.createElement(\"button\");call.className=\"btn-call\";call.textContent=\"📞 Позвонить • \"+fmtPhone(digits);call.addEventListener(\"click\",function(){openExt(\"tel:+\"+digits);});body.appendChild(call);    var chatBox=document.createElement(\"div\");chatBox.className=\"panel-box\";chatBox.style.display=\"none\";    chatBox.innerHTML=\"<textarea id=\\\"msgText\\\" rows=\\\"3\\\" placeholder=\\\"Напишите вопрос продавцу...\\\" style=\\\"width:100%;box-sizing:border-box;background:#0b1324;color:#f8fafc;border:1px solid #334155;border-radius:10px;padding:10px;margin-bottom:8px;font-size:14px\\\"></textarea>\";    var sendBtn=document.createElement(\"button\");sendBtn.className=\"btn-chat\";sendBtn.style.marginBottom=\"0\";sendBtn.textContent=\"Отправить сообщение\";    sendBtn.addEventListener(\"click\",function(){var txt=(document.getElementById(\"msgText\").value||\"\").trim();if(!txt)return;fetch(\"/api/messages\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:JSON.stringify({postId:p.id,toPhone:digits,text:txt})}).then(function(){chatBox.style.display=\"none\";document.getElementById(\"msgText\").value=\"\";notice.innerHTML=\"<div class=\\\"toast\\\">Сообщение отправлено продавцу</div>\";});});    chatBox.appendChild(sendBtn);    var chat=document.createElement(\"button\");chat.className=\"btn-chat\";chat.textContent=\"💬 Написать в приложении\";chat.addEventListener(\"click\",function(){chatBox.style.display=chatBox.style.display===\"none\"?\"block\":\"none\";});body.appendChild(chat);body.appendChild(chatBox);    var mr=document.createElement(\"div\");mr.className=\"msg-row\";    var wa=document.createElement(\"button\");wa.className=\"btn-wa\";wa.textContent=\"WhatsApp\";wa.addEventListener(\"click\",function(){openExt(WA_BASE+digits);});mr.appendChild(wa);    var tg=document.createElement(\"button\");tg.className=\"btn-tg\";tg.textContent=\"Telegram\";tg.addEventListener(\"click\",function(){openExt(TG_BASE+digits);});mr.appendChild(tg);    body.appendChild(mr);  }  var sm=document.createElement(\"button\");sm.className=\"btn-map\";sm.textContent=\"📍 Показать на карте\";sm.addEventListener(\"click\",function(){hideSheet();var e=MARKERS[String(p.id)];if(e){setTimeout(function(){map.invalidateSize();map.setView([e.lat,e.lon],16,{animate:false});e.marker.openPopup();},60);}});body.appendChild(sm);  var repBox=document.createElement(\"div\");repBox.className=\"panel-box\";repBox.style.display=\"none\";  [\"Спам или реклама\",\"Мошенничество\",\"Неверная цена или фото\",\"Уже неактуально\"].forEach(function(reason){var o=document.createElement(\"button\");o.className=\"btn-opt\";o.textContent=reason;o.addEventListener(\"click\",function(){fetch(\"/api/report\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:JSON.stringify({postId:p.id,title:p.title,reason:reason})}).then(function(){repBox.style.display=\"none\";notice.innerHTML=\"<div class=\\\"toast\\\">Жалоба принята: \"+reason+\"</div>\";});});repBox.appendChild(o);});  var rep=document.createElement(\"button\");rep.className=\"btn-rep\";rep.textContent=\"⚠️ Пожаловаться на объявление\";rep.addEventListener(\"click\",function(){repBox.style.display=repBox.style.display===\"none\"?\"block\":\"none\";});body.appendChild(rep);body.appendChild(repBox);  document.getElementById(\"detailSheet\").style.display=\"block\";}fetch(\"/api/posts\").then(function(r){return r.json();}).then(function(d){  var list=Array.isArray(d)?d:(d.posts||[]);ALL_POSTS=list;var target=null;  list.forEach(function(p,i){    if(p.status===\"archived\")return;    var hasEx=Number.isFinite(Number(p.lat))&&Number.isFinite(Number(p.lon))&&Number(p.lat)!==0;    var base=hasEx?[Number(p.lat),Number(p.lon)]:COORDS[p.village];if(!base)return;    var lat=hasEx?base[0]:(base[0]+((i%5)-2)*0.0004);    var lon=hasEx?base[1]:(base[1]+(((i*3)%5)-2)*0.0005);    var card=document.createElement(\"div\");card.className=\"popup-card\";    if(p.photos&&p.photos[0]){var pi=document.createElement(\"img\");pi.src=p.photos[0];pi.className=\"popup-img\";card.appendChild(pi);}    var t=document.createElement(\"div\");t.textContent=p.title||\"\";t.style.cssText=\"font-weight:800;font-size:13px;color:#0f172a;margin-bottom:3px\";card.appendChild(t);    var pr=document.createElement(\"div\");pr.textContent=p.price||\"\";pr.style.cssText=\"font-weight:900;font-size:14px;color:#0d9488\";card.appendChild(pr);    var sub=document.createElement(\"div\");sub.textContent=\"📍 \"+(p.village||\"\")+\" • Открыть →\";sub.style.cssText=\"font-size:11px;color:#0d9488;font-weight:800;margin-top:3px\";card.appendChild(sub);    card.addEventListener(\"click\",function(){openFullPost(p.id);});    var m=L.marker([lat,lon]).addTo(map).bindPopup(card,{autoPanPadding:[24,24],maxWidth:240});    MARKERS[String(p.id)]={marker:m,lat:lat,lon:lon};    if(focusId&&String(p.id)===String(focusId))target=MARKERS[String(p.id)];    else if(!target&&rawFocus&&p.village===rawFocus)target=MARKERS[String(p.id)];  });  if(focusId){var _fp=list.find(function(x){return String(x.id)===String(focusId);});if(_fp&&MARKERS[String(_fp.id)]){target=MARKERS[String(_fp.id)];}}if(!target&&rawFocus){var _nf=rawFocus.replace(/^Раздел:\\s*/i,\"\").replace(/^(пгт|с|г)\\.?\\s*/i,\"\").split(\",\")[0].trim().toLowerCase();var _mp=list.find(function(x){var _nv=String(x.village||\"\").replace(/^(пгт|с|г)\\.?\\s*/i,\"\").trim().toLowerCase();return _nf&&_nv&&(_nv===_nf||_nv.indexOf(_nf)!==-1||_nf.indexOf(_nv)!==-1);});if(_mp&&MARKERS[String(_mp.id)]){target=MARKERS[String(_mp.id)];}}if(target){map.invalidateSize();map.setView([target.lat,target.lon],15,{animate:false});setTimeout(function(){map.invalidateSize();map.setView([target.lat,target.lon],15,{animate:false});target.marker.openPopup();},220);}});document.getElementById(\"gps\").addEventListener(\"click\",function(){if(navigator.geolocation){navigator.geolocation.getCurrentPosition(function(pos){map.setView([pos.coords.latitude,pos.coords.longitude],15);});}});(function(){var _NORTH=[[\"Дальнереченск\",45.9328,133.7336],[\"Дальнегорск\",44.5586,135.5653],[\"Лесозаводск\",45.4794,133.4244],[\"Лучегорск\",46.4419,134.2981],[\"Арсеньев\",44.1619,133.2778],[\"Находка\",42.824,132.8928],[\"Партизанск\",43.1286,133.1244],[\"Большой Камень\",43.1122,132.3489],[\"Фокино\",42.9711,132.4044],[\"Кавалерово\",44.2697,135.0561],[\"Ольга\",43.7444,135.2894],[\"Терней\",45.0508,136.6094],[\"Пластун\",44.7561,136.2939],[\"Чугуевка\",44.1653,133.8639],[\"Кировский\",45.0919,133.5011],[\"Славянка\",42.8636,131.3886],[\"Зарубино\",42.6331,131.0844]];var _nLayer=L.layerGroup().addTo(map);function _drawNorth(){_nLayer.clearLayers();if(map.getZoom()>10)return;_NORTH.forEach(function(c){L.marker([c[1],c[2]],{interactive:false,icon:L.divIcon({className:\"\",iconSize:[0,0],html:\"<div style=\\\"font:700 10px/1 sans-serif;color:#334155;white-space:nowrap;transform:translate(-50%,8px);text-shadow:-1px -1px 0 #fff,1px -1px 0 #fff,-1px 1px 0 #fff,1px 1px 0 #fff\\\">\"+c[0]+\"</div>\"})}).addTo(_nLayer);});}_drawNorth();map.on(\"zoomend\",_drawNorth);var _qs=new URLSearchParams(location.search);var _pid=_qs.get(\"id\")||_qs.get(\"postId\")||\"\";var _raw=(_qs.get(\"focus\")||_qs.get(\"village\")||_qs.get(\"title\")||\"\").replace(/^Раздел:\\s*/i,\"\").split(\",\")[0].trim();var _norm=_raw.replace(/^(пгт|с|г|пос)\\.?\\s*/i,\"\").trim().toLowerCase();function _forceZoom(){if(_pid&&typeof MARKERS!==\"undefined\"&&MARKERS[String(_pid)]){var _m=MARKERS[String(_pid)];map.invalidateSize();map.setView([_m.lat,_m.lon],15,{animate:false});_m.marker.openPopup();return true;}if(_norm&&typeof COORDS!==\"undefined\"){var _ks=Object.keys(COORDS);for(var _i=0;_i<_ks.length;_i++){var _ck=_ks[_i].replace(/^(пгт|с|г|пос)\\.?\\s*/i,\"\").trim().toLowerCase();if(_ck===_norm||_ck.indexOf(_norm)!==-1||_norm.indexOf(_ck)!==-1){map.invalidateSize();map.setView(COORDS[_ks[_i]],14,{animate:false});return true;}}}return false;}if(_pid||_norm){[150,550,1200].forEach(function(ms){setTimeout(_forceZoom,ms);});}})();\n(function () {\n  var qs = new URLSearchParams(location.search);\n  var pid = qs.get(\"id\") || qs.get(\"postId\") || \"\";\n  var raw = (qs.get(\"focus\") || qs.get(\"village\") || qs.get(\"title\") || qs.get(\"place\") || qs.get(\"city\") || \"\")\n    .replace(/^Раздел:\\s*/i, \"\")\n    .split(\",\")[0]\n    .trim();\n  var norm = raw.replace(/^(пгт|с|г|пос)\\.?\\s*/i, \"\").trim().toLowerCase();\n  if (!pid && !norm) return;\n\n  var locked = false;\n  var lockUntil = Date.now() + 4000;\n  var origSetView = L.Map.prototype.setView;\n  L.Map.prototype.setView = function (center, zoom, opts) {\n    if (locked && Date.now() < lockUntil && Number(zoom) <= 10) {\n      return this;\n    }\n    return origSetView.call(this, center, zoom, opts);\n  };\n\n  function applyFocus() {\n    if (typeof map === \"undefined\") return false;\n    if (pid && typeof MARKERS !== \"undefined\" && MARKERS[String(pid)]) {\n      var m = MARKERS[String(pid)];\n      locked = true;\n      map.invalidateSize();\n      origSetView.call(map, [m.lat, m.lon], 16, { animate: false });\n      if (m.marker && m.marker.openPopup) m.marker.openPopup();\n      return true;\n    }\n    if (norm && typeof MARKERS !== \"undefined\") {\n      var mKeys = Object.keys(MARKERS);\n      for (var j = 0; j < mKeys.length; j++) {\n        var it = MARKERS[mKeys[j]];\n        var iv = String((it && it.village) || \"\").replace(/^(пгт|с|г|пос)\\.?\\s*/i, \"\").trim().toLowerCase();\n        if (iv && (iv === norm || iv.indexOf(norm) !== -1 || norm.indexOf(iv) !== -1)) {\n          locked = true;\n          map.invalidateSize();\n          origSetView.call(map, [it.lat, it.lon], 15, { animate: false });\n          return true;\n        }\n      }\n    }\n    if (norm && typeof COORDS !== \"undefined\") {\n      var ks = Object.keys(COORDS);\n      for (var i = 0; i < ks.length; i++) {\n        var ck = ks[i].replace(/^(пгт|с|г|пос)\\.?\\s*/i, \"\").trim().toLowerCase();\n        if (ck === norm || ck.indexOf(norm) !== -1 || norm.indexOf(ck) !== -1) {\n          locked = true;\n          map.invalidateSize();\n          origSetView.call(map, COORDS[ks[i]], 14, { animate: false });\n          return true;\n        }\n      }\n    }\n    return false;\n  }\n\n  [100, 350, 700, 1200, 2000].forEach(function (ms) {\n    setTimeout(applyFocus, ms);\n  });\n})();\n</script><script>(function () {\n  var qs = new URLSearchParams(location.search);\n  var pid = qs.get(\"id\") || qs.get(\"postId\") || \"\";\n  var raw = (qs.get(\"focus\") || qs.get(\"village\") || qs.get(\"title\") || qs.get(\"place\") || qs.get(\"city\") || \"\")\n    .replace(/^Раздел:\\s*/i, \"\")\n    .split(\",\")[0]\n    .trim();\n  var norm = raw.replace(/^(пгт|с|г|пос)\\.?\\s*/i, \"\").trim().toLowerCase();\n  if (!pid && !norm) return;\n  function zoomNow() {\n    if (typeof map === \"undefined\") return false;\n    if (pid && typeof MARKERS !== \"undefined\" && MARKERS[String(pid)]) {\n      var m = MARKERS[String(pid)];\n      map.invalidateSize();\n      map.setView([m.lat, m.lon], 16, { animate: false });\n      if (m.marker && m.marker.openPopup) m.marker.openPopup();\n      return true;\n    }\n    if (norm && typeof MARKERS !== \"undefined\") {\n      var keys = Object.keys(MARKERS);\n      for (var i = 0; i < keys.length; i++) {\n        var it = MARKERS[keys[i]];\n        var v = String((it && it.village) || \"\").replace(/^(пгт|с|г|пос)\\.?\\s*/i, \"\").trim().toLowerCase();\n        if (v && (v === norm || v.indexOf(norm) !== -1 || norm.indexOf(v) !== -1)) {\n          map.invalidateSize();\n          map.setView([it.lat, it.lon], 15, { animate: false });\n          return true;\n        }\n      }\n    }\n    if (norm && typeof COORDS !== \"undefined\") {\n      var cks = Object.keys(COORDS);\n      for (var j = 0; j < cks.length; j++) {\n        var cv = cks[j].replace(/^(пгт|с|г|пос)\\.?\\s*/i, \"\").trim().toLowerCase();\n        if (cv === norm || cv.indexOf(norm) !== -1 || norm.indexOf(cv) !== -1) {\n          map.invalidateSize();\n          map.setView(COORDS[cks[j]], 14, { animate: false });\n          return true;\n        }\n      }\n    }\n    return false;\n  }\n  [120, 400, 800, 1400, 2200, 3200].forEach(function (ms) { setTimeout(zoomNow, ms); });\n})();</script><script>(function () {\n  var qs = new URLSearchParams(location.search);\n  var isPick = qs.get(\"pick\") === \"1\";\n  var pickPin = null;\n  function attachHouseTap() {\n    if (!isPick || typeof map === \"undefined\" || map.__klimpostPickBound) return;\n    map.__klimpostPickBound = true;\n    try {\n      L.tileLayer(\"https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png\", {\n        maxZoom: 19,\n        minZoom: 16,\n        opacity: 0.92\n      }).addTo(map);\n\n    } catch (e) {}\n    map.on(\"click\", async function (ev) {\n      var lat = ev.latlng.lat;\n      var lon = ev.latlng.lng;\n      if (pickPin) {\n        pickPin.setLatLng([lat, lon]);\n      } else {\n        pickPin = L.marker([lat, lon]).addTo(map);\n      }\n      var label = lat.toFixed(5) + \", \" + lon.toFixed(5);\n      try {\n        var r = await fetch(\n          \"https://nominatim.openstreetmap.org/reverse?format=json&accept-language=ru&lat=\" +\n            encodeURIComponent(lat) +\n            \"&lon=\" +\n            encodeURIComponent(lon)\n        );\n        var j = await r.json();\n        var a = (j && j.address) || {};\n        var road = a.road || a.pedestrian || a.street || \"\";\n        var house = a.house_number ? (\", д. \" + a.house_number) : \"\";\n        var place = a.city || a.town || a.village || a.hamlet || \"\";\n        var built = [place, road + house].filter(Boolean).join(\", \");\n        if (built) label = built;\n      } catch (e) {}\n      pickPin.bindPopup(\"<b>Выбранная точка</b><br/>\" + label + (isPick ? \"<br/><button id=\\\"kpPickDoneBtn\\\" style=\\\"margin-top:6px;padding:6px 10px;background:#0d9488;color:#fff;border:none;border-radius:8px;font-weight:700\\\">Выбрать и вернуться</button>\" : \"\")).openPopup(); setTimeout(function(){ var b = document.getElementById(\"kpPickDoneBtn\"); if (b) b.onclick = function(){ if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) window.ReactNativeWebView.postMessage(JSON.stringify({ type: \"pickedPointDone\", lat: lat, lon: lon, address: label })); }; }, 50);\n      if (isPick && window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {\n        window.ReactNativeWebView.postMessage(\n          JSON.stringify({ type: \"pickedPoint\", lat: lat, lon: lon, address: label })\n        );\n      }\n    });\n  }\n  [250, 800, 1600, 2600].forEach(function (ms) { setTimeout(attachHouseTap, ms); });\n})();</script><script>(function () {\n  function spreadSameCoords() {\n    if (typeof MARKERS === \"undefined\") return;\n    var seen = {};\n    Object.keys(MARKERS).forEach(function (k, idx) {\n      var m = MARKERS[k];\n      if (!m || !m.marker || !m.marker.setLatLng || m.exactPin) return;\n      var key = Number(m.lat).toFixed(4) + \":\" + Number(m.lon).toFixed(4);\n      var n = seen[key] || 0;\n      seen[key] = n + 1;\n      if (n > 0) {\n        var angle = (n * 2.39996) + (idx % 5) * 0.2;\n        var r = 0.0012 * Math.sqrt(n);\n        m.lat = Number(m.lat) + Math.sin(angle) * r;\n        m.lon = Number(m.lon) + Math.cos(angle) * r;\n        m.marker.setLatLng([m.lat, m.lon]);\n      }\n    });\n  }\n  [350, 900, 1800].forEach(function (ms) { setTimeout(spreadSameCoords, ms); });\n})();</script><script>(function(){   if (!window.L) return;   function attachHouseNumbers(m) {     if (!m || m._houseNumbersAttached) return;     m._houseNumbersAttached = true;     var hLayer = L.layerGroup().addTo(m);     var loadedBoxes = {};     var timer = null;     function fetchHouses() {       if (m.getZoom() < 15) { hLayer.clearLayers(); return; }       var b = m.getBounds();       var s = b.getSouth().toFixed(3), w = b.getWest().toFixed(3), n = b.getNorth().toFixed(3), e = b.getEast().toFixed(3);       var key = s + ',' + w + ',' + n + ',' + e;       if (loadedBoxes[key]) return;       loadedBoxes[key] = true;       var q = '[out:json][timeout:12];(node[\"addr:housenumber\"](' + s + ',' + w + ',' + n + ',' + e + ');way[\"addr:housenumber\"](' + s + ',' + w + ',' + n + ',' + e + '););out center 450;';       var urls = [         ['https:','','overpass-api.de','api','interpreter?data='].join('/') + encodeURIComponent(q),         ['https:','','overpass.kumi.systems','api','interpreter?data='].join('/') + encodeURIComponent(q)       ];       function tryUrl(idx) {         if (idx >= urls.length) { delete loadedBoxes[key]; return; }         fetch(urls[idx]).then(function(r){ return r.json(); }).then(function(data){           if (!data || !Array.isArray(data.elements)) return tryUrl(idx + 1);           data.elements.forEach(function(el){             var num = el.tags && el.tags['addr:housenumber'];             var lat = el.lat || (el.center && el.center.lat);             var lon = el.lon || (el.center && el.center.lon);             if (!num || !lat || !lon) return;             var icon = L.divIcon({               className: 'kp-house-num',               html: '<div style=\"background:transparent;color:#1e293b;text-shadow:-1px -1px 0 #fff,1px -1px 0 #fff,-1px 1px 0 #fff,1px 1px 0 #fff;font-size:10px;font-weight:700;white-space:nowrap;pointer-events:none\">' + String(num).replace(/</g,'&lt;') + '</div>',               iconSize: [28, 16],               iconAnchor: [14, 8]             });             L.marker([lat, lon], { icon: icon, interactive: false }).addTo(hLayer);           });         }).catch(function(){ tryUrl(idx + 1); });       }       tryUrl(0);     }     m.on('moveend zoomend', function(){ clearTimeout(timer); timer = setTimeout(fetchHouses, 350); });     setTimeout(fetchHouses, 500);   }   var origMap = L.map;   L.map = function() { var m = origMap.apply(this, arguments); attachHouseNumbers(m); return m; };   if (window.map && window.map.getZoom) attachHouseNumbers(window.map); })();<\/script><script>(function(){   if(!window.L||window._kpHousePatch)return;   window._kpHousePatch=true;   function bindHouses(m){     if(!m||m._kpHouseBound)return;     m._kpHouseBound=true;     var layer=L.layerGroup().addTo(m);     var seen={};     var t=null;     function load(){       if(m.getZoom()<15){layer.clearLayers();return;}       var b=m.getBounds();       var s=b.getSouth().toFixed(3),w=b.getWest().toFixed(3),n=b.getNorth().toFixed(3),e=b.getEast().toFixed(3);       var k=s+','+w+','+n+','+e;       if(seen[k])return;       seen[k]=true;       var tag='addr:housenumber';       var q='[out:json][timeout:10];(node['+tag+']('+s+','+w+','+n+','+e+');way['+tag+']('+s+','+w+','+n+','+e+'););out center 400;';       var u1=['https:','','overpass-api.de','api','interpreter?data='].join('/')+encodeURIComponent(q);       var u2=['https:','','overpass.kumi.systems','api','interpreter?data='].join('/')+encodeURIComponent(q);       function run(url,fb){         fetch(url).then(function(r){return r.json();}).then(function(d){           if(!d||!Array.isArray(d.elements)){if(fb)run(fb);else delete seen[k];return;}           d.elements.forEach(function(el){             var num=el.tags&&el.tags[tag];             var lat=el.lat||(el.center&&el.center.lat);             var lon=el.lon||(el.center&&el.center.lon);             if(!num||!lat||!lon)return;             var box=document.createElement('div');             box.style.cssText='color:#1e293b;text-shadow:-1px -1px 0 #fff,1px -1px 0 #fff,-1px 1px 0 #fff,1px 1px 0 #fff;font-size:10px;font-weight:700;text-align:center;white-space:nowrap;pointer-events:none';             box.textContent=String(num);             var ic=L.divIcon({className:'kp-hn',html:box,iconSize:[26,14],iconAnchor:[13,7]});             L.marker([lat,lon],{icon:ic,interactive:false}).addTo(layer);           });         }).catch(function(){if(fb)run(fb);else delete seen[k];});       }       run(u1,u2);     }     m.on('moveend zoomend',function(){clearTimeout(t);t=setTimeout(load,300);});     setTimeout(load,400);   }   var orig=L.map;   L.map=function(){var m=orig.apply(this,arguments);bindHouses(m);return m;};   if(window.map&&window.map.getZoom)bindHouses(window.map); })();</script><script>var _s=document.createElement('script');_s.textContent=atob('CihmdW5jdGlvbigpewogIGlmICghd2luZG93LkwgfHwgd2luZG93Ll9rcEI2NEgpIHJldHVybjsKICB3aW5kb3cuX2twQjY0SCA9IHRydWU7CiAgTC5NYXAuYWRkSW5pdEhvb2soZnVuY3Rpb24oKXsKICAgIHZhciBtID0gdGhpcywgaGwgPSBMLmxheWVyR3JvdXAoKS5hZGRUbyhtKSwgaHMgPSB7fSwgaHQgPSBudWxsOwogICAgZnVuY3Rpb24gZHJhdyhhcnIpIHsKICAgICAgYXJyLmZvckVhY2goZnVuY3Rpb24oaXQpewogICAgICAgIHZhciBudW0gPSBpdC5udW0gfHwgKGl0LnRhZ3MgJiYgaXQudGFnc1siYWRkcjpob3VzZW51bWJlciJdKTsKICAgICAgICB2YXIgbGF0ID0gaXQubGF0IHx8IChpdC5jZW50ZXIgJiYgaXQuY2VudGVyLmxhdCk7CiAgICAgICAgdmFyIGxvbiA9IGl0LmxvbiB8fCAoaXQuY2VudGVyICYmIGl0LmNlbnRlci5sb24pOwogICAgICAgIGlmICghbnVtIHx8ICFsYXQgfHwgIWxvbikgcmV0dXJuOwogICAgICAgIHZhciBieCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImRpdiIpOwogICAgICAgIGJ4LnN0eWxlLmNzc1RleHQgPSAiY29sb3I6IzFlMjkzYjt0ZXh0LXNoYWRvdzotMXB4IC0xcHggMCAjZmZmLDFweCAtMXB4IDAgI2ZmZiwtMXB4IDFweCAwICNmZmYsMXB4IDFweCAwICNmZmY7Zm9udC1zaXplOjEwcHg7Zm9udC13ZWlnaHQ6NzAwO3RleHQtYWxpZ246Y2VudGVyO3doaXRlLXNwYWNlOm5vd3JhcDtwb2ludGVyLWV2ZW50czpub25lIjsKICAgICAgICBieC50ZXh0Q29udGVudCA9IFN0cmluZyhudW0pOwogICAgICAgIEwubWFya2VyKFtsYXQsIGxvbl0sIHsKICAgICAgICAgIGljb246IEwuZGl2SWNvbih7IGNsYXNzTmFtZTogImtwLWhuIiwgaHRtbDogYngsIGljb25TaXplOiwgaWNvbkFuY2hvcjogWzEyLCA3XSB9KSwKICAgICAgICAgIGludGVyYWN0aXZlOiBmYWxzZQogICAgICAgIH0pLmFkZFRvKGhsKTsKICAgICAgfSk7CiAgICB9CiAgICBmdW5jdGlvbiBsZCgpIHsKICAgICAgaWYgKG0uZ2V0Wm9vbSgpIDwgMTUpIHsgaGwuY2xlYXJMYXllcnMoKTsgcmV0dXJuOyB9CiAgICAgIHZhciBiID0gbS5nZXRCb3VuZHMoKTsKICAgICAgdmFyIHMgPSBiLmdldFNvdXRoKCkudG9GaXhlZCgzKSwgdyA9IGIuZ2V0V2VzdCgpLnRvRml4ZWQoMyksIG4gPSBiLmdldE5vcnRoKCkudG9GaXhlZCgzKSwgZSA9IGIuZ2V0RWFzdCgpLnRvRml4ZWQoMyk7CiAgICAgIHZhciBrID0gcyArICIsIiArIHcgKyAiLCIgKyBuICsgIiwiICsgZTsKICAgICAgaWYgKGhzW2tdKSByZXR1cm47CiAgICAgIGhzW2tdID0gdHJ1ZTsKICAgICAgdmFyIHEgPSAnW291dDpqc29uXVt0aW1lb3V0OjEwXTsod2F5WyJhZGRyOmhvdXNlbnVtYmVyIl0oJyArIHMgKyAnLCcgKyB3ICsgJywnICsgbiArICcsJyArIGUgKyAnKTtub2RlWyJhZGRyOmhvdXNlbnVtYmVyIl0oJyArIHMgKyAnLCcgKyB3ICsgJywnICsgbiArICcsJyArIGUgKyAnKTspO291dCBjZW50ZXIgNTAwOyc7CiAgICAgIHZhciB1MSA9IFsiaHR0cHM6IiwiIiwib3ZlcnBhc3MtYXBpLmRlIiwiYXBpIiwiaW50ZXJwcmV0ZXI/ZGF0YT0iXS5qb2luKCIvIikgKyBlbmNvZGVVUklDb21wb25lbnQocSk7CiAgICAgIHZhciB1MiA9IFsiaHR0cHM6IiwiIiwib3ZlcnBhc3Mua3VtaS5zeXN0ZW1zIiwiYXBpIiwiaW50ZXJwcmV0ZXI/ZGF0YT0iXS5qb2luKCIvIikgKyBlbmNvZGVVUklDb21wb25lbnQocSk7CiAgICAgIHZhciB1MyA9ICIvYXBpL2hvdXNlcz9iYm94PSIgKyBlbmNvZGVVUklDb21wb25lbnQoayk7CiAgICAgIGZ1bmN0aW9uIHRyeUxpc3QodXJscywgaWR4KSB7CiAgICAgICAgaWYgKGlkeCA+PSB1cmxzLmxlbmd0aCkgeyBkZWxldGUgaHNba107IHJldHVybjsgfQogICAgICAgIGZldGNoKHVybHNbaWR4XSkudGhlbihmdW5jdGlvbihyKXsgcmV0dXJuIHIuanNvbigpOyB9KS50aGVuKGZ1bmN0aW9uKGQpewogICAgICAgICAgdmFyIGFyciA9IEFycmF5LmlzQXJyYXkoZCkgPyBkIDogKGQgJiYgQXJyYXkuaXNBcnJheShkLmVsZW1lbnRzKSA/IGQuZWxlbWVudHMgOiBudWxsKTsKICAgICAgICAgIGlmICghYXJyIHx8ICFhcnIubGVuZ3RoKSByZXR1cm4gdHJ5TGlzdCh1cmxzLCBpZHggKyAxKTsKICAgICAgICAgIGRyYXcoYXJyKTsKICAgICAgICB9KS5jYXRjaChmdW5jdGlvbigpeyB0cnlMaXN0KHVybHMsIGlkeCArIDEpOyB9KTsKICAgICAgfQogICAgICB0cnlMaXN0KFt1MSwgdTIsIHUzXSwgMCk7CiAgICB9CiAgICBtLm9uKCJtb3ZlZW5kIHpvb21lbmQiLCBmdW5jdGlvbigpeyBjbGVhclRpbWVvdXQoaHQpOyBodCA9IHNldFRpbWVvdXQobGQsIDI1MCk7IH0pOwogICAgc2V0VGltZW91dChsZCwgMzUwKTsKICB9KTsKfSkoKTsK');document.head.appendChild(_s);<\/script></body></html>");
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
        const _exists = (db.posts || []).some(p => String(p.id) === String(post.id));
      if (!_exists && !String(post.id || "").startsWith("seed") && post.cat !== "free") {
        const _tx = _applyBalanceOnce(post.phone, -30, "post:" + post.id);
        if (!_tx || _tx.insufficient) {
          res.writeHead(200, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ ok: false, error: "Недостаточно средств на балансе (нужно 30 ₽). Пополните счёт в Кабинете." }));
        }
      }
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


setTimeout(() => {
  if (!Array.isArray(db.posts)) return;
  const _gp = ["https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=700&q=80"];
  const _titles = [
    "Дрова дубовые колотые, машина ЗИЛ",
    "Вспашка огородов трактором с фрезой",
    "Мёд липовый свежий со своей пасеки, 3л",
    "Картофель домашний крупный, сетки по 30 кг",
    "Доска обрезная и брус 150х150 с пилорамы",
    "Продам дом с баней и плодовым садом",
    "Рассада клубники ремонтантной и саженцы",
    "Диван угловой раскладной в отличном состоянии",
    "Toyota Corolla Fielder, 4WD, без вложений",
    "Монтаж отопления, септиков и водопровода",
    "Сдам тёплый дом на длительный срок",
    "Теплица арочная из поликарбоната 3х6",
    "Зерно фуражное: овёс, ячмень, пшеница",
    "Услуги экскаватора-погрузчика по району",
    "Поросята породы Ландрас и Дюрок, привиты",
    "Домашнее парное молоко, творог и сметана",
    "Сено луговое в рулонах по 300 кг, сухое",
    "Профнастил С-8 и С-21 для забора",
    "Кровельные работы под ключ с гарантией",
    "Кладка печей и чистка дымоходов",
    "Кирпичный дом 85 кв.м на участке 15 соток"
  ];
  let k = 0;
  db.posts.forEach((p) => {
    if (String(p.id).startsWith("seed_")) {
      const idx = k % _gp.length;
      p.title = _titles[idx] + (p.village ? " (" + p.village + ")" : "");
      p.photos = [_gp[idx]];
      k++;
    }
  });
  if (typeof save === "function") save();
}, 1200);



const _NOM_URL = Buffer.from("aHR0cHM6Ly9ub21pbmF0aW0ub3BlbnN0cmVldG1hcC5vcmcvc2VhcmNoP2Zvcm1hdD1qc29uJmxpbWl0PTEmcT0=", "base64").toString();

async function _resolveGeoPoint(query) {
  const q = String(query || "").trim();
  if (!q) return null;
  if (!db.geoCache || typeof db.geoCache !== "object") db.geoCache = {};
  if (db.geoCache[q] && Array.isArray(db.geoCache[q])) return db.geoCache[q];
  try {
    const r = await fetch(_NOM_URL + encodeURIComponent(q), {
      headers: { "User-Agent": "KlimpostGeocoder/1.0" }
    });
    const j = await r.json();
    if (Array.isArray(j) && j[0] && j[0].lat && j[0].lon) {
      const pt = [Number(Number(j[0].lat).toFixed(6)), Number(Number(j[0].lon).toFixed(6))];
      db.geoCache[q] = pt;
      if (typeof save === "function") save();
      return pt;
    }
  } catch (e) {}
  return null;
}

setTimeout(async () => {
  if (!Array.isArray(db.posts)) return;
  const seen = new Map();
  for (const p of db.posts) {
    const v = String(p.village || "").trim();
    if (!v) continue;
    const d = String(p.district || "").trim();
    const st = String(p.street || "").trim();
    const key = [st, v, d].filter(Boolean).join("|");
    if (!seen.has(key)) {
      const cleanV = v.replace(/^(с\.|г\.|пгт\.|пос\.)\s*/i, "").trim();
      const q = [st, cleanV, d, "Приморский край", "Россия"].filter(Boolean).join(", ");
      let pt = await _resolveGeoPoint(q);
      if (!pt && st) {
        pt = await _resolveGeoPoint([cleanV, d, "Приморский край", "Россия"].filter(Boolean).join(", "));
      }
      seen.set(key, pt);
      await new Promise((res) => setTimeout(res, 1100));
    }
    const foundPt = seen.get(key);
    if (foundPt && (!Number(p.lat) || !Number(p.lon) || String(p.id || "").startsWith("seed"))) {
      p.lat = foundPt[0];
      p.lon = foundPt[1];
    }
  }
  if (typeof save === "function") save();
}, 2500);



setTimeout(async () => {
  try {
    if (typeof _applyBalanceOnce === "function") {
      const r = _applyBalanceOnce("79188928069", 1500, "manual_topup_1500_20261218");
      if (r && typeof save === "function") save();
      if (typeof _flushToSupabase === "function") await _flushToSupabase();
    }
  } catch (e) {}
}, 4000);
