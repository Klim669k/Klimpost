const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. В экране subcats добавляем состояние showSubList (true = список подразделов, false = объявления выбранного подраздела)
c = c.replace(
  'const [selSub, setSelSub] = useState("Все");',
  'const [selSub, setSelSub] = useState("Все");\n  const [showSubList, setShowSubList] = useState(true);'
);

// 2. При нажатии на основной раздел на главной открываем список подразделов (showSubList = true)
c = c.replaceAll(
  'setSelCat(cat); setSelSub("Все"); setScreen("subcats");',
  'setSelCat(cat); setSelSub("Все"); setShowSubList(true); setScreen("subcats");'
);

// 3. Исправляем поиск: когда пользователь пишет текст в поиск (например "Куры"), не перебрасываем его в subcats — фильтруем сразу всю ленту!
c = c.replace(
  /if \(txt\.trim\(\)\.length >= 2\)[\s\S]*?setScreen\("subcats"\);[\s\S]*?\}/,
  ""
);

// 4. В экране subcats делаем два понятных состояния:
//    - если showSubList === true: показываем список подразделов ("Все", "Животные и птица" и т.д.) + кнопку "← Назад на главную"
//    - если showSubList === false (выбран подраздел): НЕ кидаем на главный экран со всеми плашками, а показываем только шапку раздела/подраздела, кнопку "← Назад к подразделам" и сразу объявления этого подраздела!
const sSubScreen = c.indexOf('{screen === "subcats" && (');
const eSubScreen = c.indexOf('{screen === "detail" && selPost && (');

if (sSubScreen !== -1 && eSubScreen !== -1) {
  const cleanSubcatsScreen = `{screen === "subcats" && (
        <ScrollView style={{ flex: 1, padding: 14 }} keyboardShouldPersistTaps="handled">
          <TouchableOpacity
            onPress={() => {
              if (!showSubList) {
                setShowSubList(true);
              } else {
                setSelCat(CATEGORIES.at(0));
                setSelSub("Все");
                setScreen("home");
              }
            }}
            style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 }}
          >
            <Ionicons name="arrow-back" size={22} color={T.text} />
            <Text style={{ color: T.text, fontSize: 16, fontWeight: "800" }}>
              {!showSubList ? "Назад к подразделам" : "Назад на главную"}
            </Text>
          </TouchableOpacity>

          <View style={{ backgroundColor: T.card, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: T.accent, marginBottom: 12 }}>
            <Text style={{ color: T.accent, fontSize: 12, fontWeight: "900" }}>РАЗДЕЛ ПРИМОРСКОГО КРАЯ</Text>
            <Text style={{ color: T.text, fontSize: 21, fontWeight: "900", marginTop: 2 }}>
              {selCat.label}{!showSubList && selSub !== "Все" ? (" • " + selSub) : ""}
            </Text>
          </View>

          {showSubList ? (
            <View style={{ gap: 8 }}>
              {(selCat.subs || new Array("Все")).map((sub: string) => (
                <TouchableOpacity
                  key={sub}
                  onPress={() => {
                    setSelSub(sub);
                    setShowSubList(false);
                  }}
                  style={{ backgroundColor: T.card, padding: 15, borderRadius: 14, borderWidth: 1, borderColor: T.border, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
                >
                  <Text style={{ color: T.text, fontSize: 16, fontWeight: "800" }}>{sub}</Text>
                  <Ionicons name="chevron-forward" size={20} color={T.sub} />
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  {(selCat.subs || new Array("Все")).map((sub: string) => (
                    <TouchableOpacity
                      key={sub}
                      onPress={() => setSelSub(sub)}
                      style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: selSub === sub ? T.accent : T.card, borderWidth: 1, borderColor: selSub === sub ? T.accent : T.border }}
                    >
                      <Text style={{ color: selSub === sub ? "#fff" : T.text, fontWeight: "800", fontSize: 13 }}>{sub}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <Text style={{ color: T.text, fontSize: 16, fontWeight: "900", marginBottom: 10 }}>
                Объявления ({visiblePosts.length})
              </Text>

              {visiblePosts.length === 0 ? (
                <View style={{ backgroundColor: T.card, padding: 20, borderRadius: 16, alignItems: "center", borderWidth: 1, borderColor: T.border }}>
                  <Text style={{ color: T.sub, fontSize: 14 }}>В этом подразделе пока нет объявлений</Text>
                </View>
              ) : (
                visiblePosts.map((p: any) => (
                  <TouchableOpacity key={p.id} onPress={() => openPost(p, "subcats")} style={[st.card, { backgroundColor: p.vip ? "#CCFBF1" : (p.highlight ? "#FEF3C7" : T.card), borderColor: p.vip ? "#0F766E" : T.border, borderWidth: p.vip ? 2 : 1 }]}>
                    {Array.isArray(p.photos) && p.photos.length > 0 && (
                      <Image source={{ uri: p.photos.at(0) }} style={{ width: "100%", height: 155, borderRadius: 12, marginBottom: 10, backgroundColor: "#CBD5E1" }} resizeMode="cover" />
                    )}
                    <Text style={{ color: (p.highlight || p.vip) ? "#0F172A" : T.text, fontWeight: "900", fontSize: 15 }}>{p.title}</Text>
                    <Text style={{ color: T.price, fontWeight: "900", fontSize: 16, marginVertical: 4 }}>{p.price}</Text>
                    <Text style={{ color: (p.highlight || p.vip) ? "#334155" : T.sub, fontSize: 12 }}>📍 {p.district} • {p.village}   👁 {p.views || 1}</Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}
          <View style={{ height: 95 }} />
        </ScrollView>
      )}

      `;
  c = c.slice(0, sSubScreen) + cleanSubcatsScreen + c.slice(eSubScreen);
}

// 5. Если открыли объявление из подраздела, кнопка "Назад" возвращает в этот же подраздел
c = c.replace(
  'const target = (prevScreen === "map" || prevScreen === "favs") ? prevScreen : "home";',
  'const target = (prevScreen === "map" || prevScreen === "favs" || prevScreen === "subcats") ? prevScreen : "home";'
);

fs.writeFileSync("App.tsx", c);
console.log("SEARCH & SUBCATEGORY UX FIXED!");
