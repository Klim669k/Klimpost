const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Добавляем словарь ключевых слов -> раздел и подраздел (вне компонента)
const smartDict = `
const KEYWORD_MAP = [
  { words: ["попут", "уехат", "водител", "пассажир", "подвез", "трасс", "посылк", "рейс", "авто", "машин"], catId: "rides", sub: "Все" },
  { words: ["дров", "берез", "дуб", "угол", "сен", "топлив", "опил"], catId: "market", sub: "Дрова, уголь, сено" },
  { words: ["карто", "мед", "мёд", "овощ", "ягод", "молоч", "мяс", "яйц", "фермер", "продукт"], catId: "market", sub: "Фермерские продукты" },
  { words: ["кур", "бройлер", "порос", "коров", "коз", "кролик", "птиц", "животн", "корм"], catId: "market", sub: "Животные и птица" },
  { words: ["профнастил", "доск", "кирпич", "цемент", "забор", "кровл", "строй", "брус"], catId: "market", sub: "Стройматериалы" },
  { words: ["грузовик", "переезд", "доставк", "экскаватор", "трактор", "манипулятор", "спецтех", "грузчик"], catId: "services", sub: "Грузоперевозки и спецтехника" },
  { words: ["диагност", "автоэлектр", "ремонт авто", "шиномонтаж", "запуск"], catId: "services", sub: "Ремонт авто и выезд" },
  { words: ["вспашк", "огород", "покос", "разнорабоч", "подработ", "уборк"], catId: "services", sub: "Подработка и разнорабочие" },
  { words: ["дом", "участ", "дач", "коттедж", "ижс", "земл"], catId: "realty", sub: "Дома и участки" },
  { words: ["квартир", "сдам", "аренд", "комнат", "жиль"], catId: "realty", sub: "Аренда жилья" },
  { words: ["даром", "бесплатн", "отдам", "котят", "щенк"], catId: "free", sub: "Все" }
];

function detectCategoryByQuery(query) {
  const q = (query || "").toLowerCase().trim();
  if (q.length < 2) return null;
  for (let i = 0; i < KEYWORD_MAP.length; i++) {
    const item = KEYWORD_MAP[i];
    for (let j = 0; j < item.words.length; j++) {
      if (q.includes(item.words[j])) return item;
    }
  }
  return null;
}

function smartMatchText(haystack, query) {
  const q = (query || "").toLowerCase().trim();
  if (!q) return true;
  const text = (haystack || "").toLowerCase();
  const tokens = q.split(/\\s+/).filter(Boolean);
  return tokens.every(tok => {
    const stem = tok.length >= 4 ? tok.slice(0, -1) : tok;
    return text.includes(stem);
  });
}
`;

if (!c.includes("KEYWORD_MAP")) {
  c = c.replace("export default function App()", smartDict + "\nexport default function App()");
}

// 2. Определяем имя переменной строки поиска (search / q / query) и обновляем фильтрацию
const searchMatch = c.match(/const \[(\w+),\s*set\w+\]\s*=\s*useState\(""\);[\s\S]{0,400}placeholder="Поиск/);
const searchVar = searchMatch ? searchMatch[1] : "search";

// Подключаем smartMatchText и поиск по всем разделам при вводе текста
c = c.replace(
  /const catOk = selCat\.id === "all" \|\| p\.cat === selCat\.id;/,
  `const hasSearch = (${searchVar} || "").trim().length > 0;\n    const catOk = hasSearch || selCat.id === "all" || p.cat === selCat.id;`
);

c = c.replace(
  /const subOk = selSub === "Все" \|\| p\.sub === selSub;/,
  `const subOk = hasSearch || selSub === "Все" || p.sub === selSub;`
);

c = c.replace(
  /\(!\$\{searchVar\}\.trim\(\) \|\| \(p\.title \+ " " \+ p\.desc\)\.toLowerCase\(\)\.includes\(\$\{searchVar\}\.trim\(\)\.toLowerCase\(\)\)\)/,
  `smartMatchText([p.title, p.desc, p.sub, p.district, p.village, p.author].join(" "), ${searchVar})`
);

// 3. Вставляем плашку "Подходящий раздел" сразу под строкой поиска на главном экране
const searchInputAnchor = `placeholder="Поиск по объявлениям..."`;
const idxAnchor = c.indexOf(searchInputAnchor);
if (idxAnchor !== -1 && !c.includes("suggestedCat")) {
  const closeInputView = c.indexOf("</View>", idxAnchor);
  if (closeInputView !== -1) {
    const suggestionBanner = `</View>
          {(() => {
            const hit = detectCategoryByQuery(${searchVar});
            if (!hit) return null;
            const foundCat = CATEGORIES.find(x => x.id === hit.catId);
            if (!foundCat) return null;
            return (
              <TouchableOpacity
                onPress={() => {
                  setSelCat(foundCat);
                  setSelSub(hit.sub);
                }}
                style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#0284C722", borderWidth: 1, borderColor: "#0284C7", paddingHorizontal: 12, paddingVertical: 9, borderRadius: 11, marginBottom: 10 }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: "#38BDF8", fontSize: 11, fontWeight: "800" }}>ПОДХОДЯЩИЙ РАЗДЕЛ ПО ЗАПРОСУ</Text>
                  <Text style={{ color: T.text, fontSize: 13, fontWeight: "900", marginTop: 1 }}>
                    {foundCat.label}{hit.sub !== "Все" ? " • " + hit.sub : ""}
                  </Text>
                </View>
                <Text style={{ color: "#38BDF8", fontWeight: "900", fontSize: 12 }}>Открыть →</Text>
              </TouchableOpacity>
            );
          })()}`;
    c = c.slice(0, closeInputView) + suggestionBanner + c.slice(closeInputView + 7);
  }
}

fs.writeFileSync("App.tsx", c);
console.log("SMART SEARCH + CATEGORY SUGGESTION READY! Var:", searchVar);
