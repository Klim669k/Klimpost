const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Добавляем стартовые объявления Приморского края, чтобы лента никогда не была пустой
const seedPostsCode = `
const SEED_POSTS = new Array(
  { id: "s1", cat: "rides", sub: "Водитель (возьму попутчиков)", district: "г. Уссурийск и округ", village: "г. Уссурийск", title: "Уссурийск — Владивосток (через Михайловку), 3 места", price: "450 ₽", desc: "Выезд в 07:30 от центра. Комфортный кроссовер, кондиционер, могу забрать по пути.", phone: "79147012233", author: "Алексей", carNum: "А777МР 125", verified: true, photos: new Array(), lat: 43.798, lng: 131.951, views: 18, archived: false, topUntil: Date.now() + 86400000, highlight: false },
  { id: "s2", cat: "market", sub: "Дрова, уголь, сено", district: "Михайловский район", village: "с. Михайловка", title: "Дрова берёзовые колотые с доставкой (ЗИЛ / ГАЗ)", price: "12 000 ₽", desc: "Сухая белая берёза, плотная укладка. Доставка по Михайловскому и Уссурийскому районам.", phone: "79242345566", author: "Иван Петрович", carNum: "", verified: false, photos: new Array(), lat: 43.931, lng: 132.008, views: 34, archived: false, topUntil: 0, highlight: true },
  { id: "s3", cat: "market", sub: "Фермерские продукты", district: "Черниговский район", village: "с. Черниговка", title: "Мёд липовый свежий с пасеки, 3 литра", price: "2 100 ₽", desc: "Своя пасека в тайге Черниговского района, без сахара и добавок.", phone: "79146543210", author: "Светлана", carNum: "", verified: false, photos: new Array(), lat: 44.331, lng: 132.561, views: 27, archived: false, topUntil: 0, highlight: false },
  { id: "s4", cat: "services", sub: "Грузоперевозки и спецтехника", district: "Хорольский район", village: "с. Хороль", title: "Экскаватор-погрузчик, планировка участков, траншеи", price: "2 500 ₽/ч", desc: "Опытный машинист. Копка под фундамент, септики, корчёвка пней.", phone: "79025558899", author: "Сергей", carNum: "", verified: false, photos: new Array(), lat: 44.426, lng: 132.078, views: 19, archived: false, topUntil: 0, highlight: false },
  { id: "s5", cat: "realty", sub: "Дома и участки", district: "Октябрьский район", village: "с. Покровка", title: "Продам дом 78 кв.м с участком 15 соток", price: "3 400 000 ₽", desc: "Тёплый дом, скважина, баня, плодовый сад. Документы готовы к сделке.", phone: "79149001122", author: "Марина", carNum: "", verified: false, photos: new Array(), lat: 43.954, lng: 131.635, views: 42, archived: false, topUntil: 0, highlight: false }
);
`;

if (!c.includes("SEED_POSTS")) {
  c = c.replace("const SERVER_URL =", seedPostsCode + "\nconst SERVER_URL =");
}

// Инициализируем posts стартовыми объявлениями и объединяем с серверными
c = c.replace(
  "const [posts, setPosts] = useState<Array<any>>(new Array());",
  "const [posts, setPosts] = useState<Array<any>>(SEED_POSTS);"
);

c = c.replace(
  "if (Array.isArray(d)) setPosts(d);\n      else if (Array.isArray(d.posts)) setPosts(d.posts);",
  "const srv = Array.isArray(d) ? d : (Array.isArray(d.posts) ? d.posts : new Array());\n      const ids = new Set(srv.map((x: any) => x.id));\n      setPosts(srv.concat(SEED_POSTS.filter((s: any) => !ids.has(s.id))));"
);

// 2. Обновляем светлую тему: вместо ослепительно белого — приятный морской оттенок Приморья
c = c.replace(
  ': { bg: "#F1F5F9", card: "#FFFFFF", text: "#0F172A", sub: "#64748B", border: "#CBD5E1", accent: "#059669", price: "#047857" };',
  ': { bg: "#E6EEF5", card: "#F8FAFC", text: "#0F172A", sub: "#475569", border: "#CBD5E1", accent: "#0F766E", price: "#0369A1" };'
);

// 3. Обновляем фирменный логотип в верхней шапке: особенная буква "К" в значке + понятный выбор Приморья
const oldLogoBlock = `<View style={{ width: 32, height: 32, borderRadius: 9, backgroundColor: T.accent, justifyContent: "center", alignItems: "center" }}>
            <Ionicons name="compass" size={19} color="#fff" />
          </View>
          <Text style={{ color: T.text, fontSize: 19, fontWeight: "900" }}>Климпост</Text>`;

const newLogoBlock = `<View style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: "#0F766E", justifyContent: "center", alignItems: "center", borderWidth: 1.5, borderColor: "#38BDF8" }}>
            <Text style={{ color: "#FFFFFF", fontSize: 21, fontWeight: "900", fontStyle: "italic", letterSpacing: -1 }}>К</Text>
            <View style={{ position: "absolute", bottom: 4, width: 20, height: 2, backgroundColor: "#38BDF8", borderRadius: 1 }} />
          </View>
          <View>
            <Text style={{ color: T.text, fontSize: 18, fontWeight: "900", letterSpacing: -0.3 }}>Климпост</Text>
            <Text style={{ color: "#0284C7", fontSize: 10, fontWeight: "800", marginTop: -2 }}>Приморский край</Text>
          </View>`;

c = c.replace(oldLogoBlock, newLogoBlock);

c = c.replace(
  `{selVillage && selVillage !== "Все" ? selVillage : selDistrict}`,
  `{selVillage && selVillage !== "Все" ? selVillage : (selDistrict === "Весь Приморский край" ? "Все районы" : selDistrict)}`
);

fs.writeFileSync("App.tsx", c);
console.log("STYLE PRIMORYE 1 OK!");
