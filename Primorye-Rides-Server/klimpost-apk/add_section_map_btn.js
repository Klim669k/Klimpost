const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Передаём выбранный раздел и подраздел в URL карты WebView (если пользователь пришёл на карту из раздела)
if (!c.includes("mapFilter")) {
  c = c.replace(
    'const [sortOpen, setSortOpen] = useState(false);',
    'const [sortOpen, setSortOpen] = useState(false);\n  const [mapFilter, setMapFilter] = useState<{ cat: string; sub: string; label: string } | null>(null);'
  );

  c = c.replace(
    'source={{ uri: SERVER_URL + "/map" }}',
    'source={{ uri: SERVER_URL + "/map" + (mapFilter ? ("?cat=" + encodeURIComponent(mapFilter.cat) + "&sub=" + encodeURIComponent(mapFilter.sub)) : "") }}'
  );

  // Когда нажимают нижнюю вкладку "Карта", сбрасываем фильтр раздела (показываем все объявления)
  c = c.replace(
    'onPress={() => setScreen("map")}',
    'onPress={() => { setMapFilter(null); setScreen("map"); }}'
  );
}

// 2. Над картой показываем плашку выбранного раздела (если открыли карту из раздела) с кнопкой "Показать все разделы"
if (!c.includes("Показать все на карте")) {
  c = c.replace(
    '{screen === "map" && (',
    `{screen === "map" && (
        <View style={{ flex: 1 }}>
          {mapFilter && (
            <View style={{ backgroundColor: T.card, paddingHorizontal: 14, paddingVertical: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: T.border }}>
              <Text style={{ color: T.text, fontSize: 13, fontWeight: "800", flex: 1 }}>Раздел: {mapFilter.label}</Text>
              <TouchableOpacity onPress={() => setMapFilter(null)} style={{ backgroundColor: T.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: T.border }}>
                <Text style={{ color: T.accent, fontSize: 12, fontWeight: "800" }}>Показать все на карте</Text>
              </TouchableOpacity>
            </View>
          )}`
  );
  c = c.replace(
    /(<WebView[\s\S]*?\/>\s*)\)\}/,
    "$1</View>\n      )}"
  );
}

// 3. Внутри каждого раздела/подраздела (subcats) добавляем кнопку "📍 На карте" рядом с сортировкой
if (!c.includes("На карте</Text>")) {
  c = c.replace(
    '<Text style={{ color: T.text, fontSize: 16, fontWeight: "900", marginBottom: 10 }}>\n                Объявления ({visiblePosts.length})\n              </Text>',
    `<View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <Text style={{ color: T.text, fontSize: 16, fontWeight: "900" }}>Объявления ({visiblePosts.length})</Text>
                <TouchableOpacity
                  onPress={() => {
                    setMapFilter({
                      cat: selCat.id,
                      sub: selSub,
                      label: selSub !== "Все" ? (selCat.label + " • " + selSub) : selCat.label
                    });
                    setScreen("map");
                  }}
                  style={{ flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: T.card, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: T.accent }}
                >
                  <Ionicons name="location-outline" size={16} color={T.accent} />
                  <Text style={{ color: T.accent, fontSize: 13, fontWeight: "900" }}>На карте</Text>
                </TouchableOpacity>
              </View>`
  );
}

fs.writeFileSync("App.tsx", c);
console.log("SECTION MAP BUTTON ADDED!");
