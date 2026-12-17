const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Сохраняем позицию скролла главной ленты при переходе в объявление и обратно
if (!c.includes("homeScrollY")) {
  c = c.replace(
    'const cabScrollRef = useRef<any>(null);',
    'const cabScrollRef = useRef<any>(null);\n  const homeScrollRef = useRef<any>(null);\n  const homeScrollY = useRef<number>(0);'
  );

  c = c.replace(
    '{screen === "home" && (\n        <ScrollView style={{ flex: 1 }}>',
    '<ScrollView ref={homeScrollRef} onScroll={(e) => { homeScrollY.current = e.nativeEvent.contentOffset.y; }} scrollEventThrottle={16} style={{ flex: 1, display: screen === "home" ? "flex" : "none" }}>'
  );

  c = c.replace(
    '<View style={{ height: 95 }} />\n        </ScrollView>\n      )}\n\n      {screen === "subcats" && (',
    '<View style={{ height: 95 }} />\n      </ScrollView>\n\n      {screen === "subcats" && ('
  );

  c = c.replace(
    'setScreen(prevScreen === "map" ? "map" : "home");',
    'const target = (prevScreen === "map" || prevScreen === "favs") ? prevScreen : "home"; setScreen(target); if (target === "home") setTimeout(() => homeScrollRef.current?.scrollTo({ y: homeScrollY.current, animated: false }), 30);'
  );
}

// 2. В разделе "Избранное" добавляем фото, район/село, глазок просмотров и возврат обратно в Избранное
const oldFavCard = `<TouchableOpacity key={p.id} onPress={() => openPost(p)} style={[st.card, { backgroundColor: T.card, borderColor: T.border, borderWidth: 1 }]}>
              <Text style={{ color: T.text, fontWeight: "900", fontSize: 15 }}>{p.title}</Text>
              <Text style={{ color: T.accent, fontWeight: "900", marginTop: 4 }}>{p.price}</Text>
            </TouchableOpacity>`;

const newFavCard = `<TouchableOpacity key={p.id} onPress={() => openPost(p, "favs")} style={[st.card, { backgroundColor: T.card, borderColor: T.border, borderWidth: 1 }]}>
              {Array.isArray(p.photos) && p.photos.length > 0 && (
                <Image source={{ uri: p.photos.at(0) }} style={{ width: "100%", height: 150, borderRadius: 12, marginBottom: 8, backgroundColor: "#CBD5E1" }} resizeMode="cover" />
              )}
              <Text style={{ color: T.text, fontWeight: "900", fontSize: 15 }}>{p.title}</Text>
              <Text style={{ color: T.accent, fontWeight: "900", marginTop: 4 }}>{p.price}</Text>
              <Text style={{ color: T.sub, fontSize: 12, marginTop: 4 }}>📍 {p.district} • {p.village}   👁 {p.views || 1}</Text>
            </TouchableOpacity>`;

c = c.replace(oldFavCard, newFavCard);

fs.writeFileSync("App.tsx", c);
console.log("SCROLL POSITION & FAVORITES PHOTOS READY!");
