const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Состояния для подписок на продавцов, поиска внутри раздела и шторки управления своим объявлением
if (!c.includes("subPhones")) {
  c = c.replace(
    'const [sortOpen, setSortOpen] = useState(false);',
    'const [sortOpen, setSortOpen] = useState(false);\n  const [subSearch, setSubSearch] = useState("");\n  const [subPhones, setSubPhones] = useState<any[]>([]);\n  const [managePost, setManagePost] = useState<any>(null);'
  );
}

// 2. Загрузка и сохранение подписок из AsyncStorage
if (!c.includes("klimpost_subs_v1")) {
  c = c.replace(
    'const rawT = await AsyncStorage.getItem("klimpost_theme_v1");',
    'const rawSubs = await AsyncStorage.getItem("klimpost_subs_v1");\n        if (rawSubs) setSubPhones(JSON.parse(rawSubs));\n        const rawT = await AsyncStorage.getItem("klimpost_theme_v1");'
  );
}

const toggleSubFn = `
  const toggleSubAuthor = async (phone: string, name: string) => {
    const clean = String(phone || "").replace(/\\D/g, "");
    if (!clean) return;
    const exists = subPhones.some((x: any) => x.phone === clean);
    const next = exists ? subPhones.filter((x: any) => x.phone !== clean) : [{ phone: clean, name: name || "Продавец", date: new Date().toLocaleDateString("ru-RU") }, ...subPhones];
    setSubPhones(next);
    await AsyncStorage.setItem("klimpost_subs_v1", JSON.stringify(next));
  };
`;

if (!c.includes("toggleSubAuthor")) {
  c = c.replace('const openPost =', toggleSubFn + '\n  const openPost =');
}

// 3. Добавляем строку поиска по ключевым словам внутри выбранного раздела (subcats) + меню сортировки в стиле Farpost
c = c.replace(
  '<Text style={{ color: T.text, fontSize: 16, fontWeight: "900", marginBottom: 10 }}>\n                Объявления ({visiblePosts.length})\n              </Text>',
  `<TextInput
                value={subSearch}
                onChangeText={setSubSearch}
                placeholder={"Что будем искать в «" + (selSub !== "Все" ? selSub : selCat.label) + "»?"}
                placeholderTextColor={T.sub}
                style={[st.input, { backgroundColor: T.card, color: T.text, borderColor: T.border, marginBottom: 10 }]}
              />
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <Text style={{ color: T.text, fontSize: 15, fontWeight: "900" }}>
                  Предложений: {visiblePosts.filter((p: any) => !subSearch.trim() || ((p.title || "") + " " + (p.desc || "")).toLowerCase().includes(subSearch.trim().toLowerCase())).length}
                </Text>
                <TouchableOpacity onPress={() => setSortOpen(!sortOpen)} style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: T.card, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: T.border }}>
                  <Ionicons name={sortOpen ? "chevron-up" : "chevron-down"} size={15} color={T.accent} />
                  <Text style={{ color: T.text, fontSize: 12, fontWeight: "800" }}>
                    {sortMode === "new" ? "По актуальности" : (sortMode === "cheap" ? "Сначала дешёвые" : "Сначала дорогие")}
                  </Text>
                </TouchableOpacity>
              </View>
              {sortOpen && (
                <View style={{ backgroundColor: T.card, borderRadius: 12, borderWidth: 1, borderColor: T.border, marginBottom: 10, overflow: "hidden" }}>
                  {[
                    { id: "new", label: "По актуальности" },
                    { id: "cheap", label: "По цене, сначала дешёвые" },
                    { id: "expensive", label: "По цене, сначала дорогие" }
                  ].map((opt: any) => (
                    <TouchableOpacity key={opt.id} onPress={() => { setSortMode(opt.id); setSortOpen(false); }} style={{ paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: T.border }}>
                      <Text style={{ color: sortMode === opt.id ? "#0284C7" : T.text, fontWeight: sortMode === opt.id ? "900" : "600", fontSize: 14 }}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}`
);

c = c.replace(
  'visiblePosts.map((p: any) => (',
  'visiblePosts.filter((p: any) => !subSearch.trim() || ((p.title || "") + " " + (p.desc || "")).toLowerCase().includes(subSearch.trim().toLowerCase())).map((p: any) => ('
);

fs.writeFileSync("App.tsx", c);
console.log("PART 2A (SUBCATEGORY SEARCH + SORT + SUBS STATE) OK!");
