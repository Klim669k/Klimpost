const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

if (!c.includes("BackHandler")) {
  c = c.replace("Alert,", "Alert,\n  BackHandler,");
}

if (!c.includes("sortMode")) {
  c = c.replace(
    'const [lastPayId, setLastPayId] = useState("");',
    'const [lastPayId, setLastPayId] = useState("");\n  const [sortMode, setSortMode] = useState<"new" | "cheap" | "expensive">("new");\n  const [prevTab, setPrevTab] = useState<string>("home");'
  );
}

if (!c.includes("hardwareBackPress")) {
  const backEffect = `
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (drawerOpen) { setDrawerOpen(false); return true; }
      if (districtModal) { setDistrictModal(false); return true; }
      if (villageModal) { setVillageModal(false); return true; }
      if (screen === "detail") {
        setEditMode(false);
        const backTo = (prevTab === "map" || prevTab === "favs" || prevTab === "subcats") ? prevTab : "home";
        setScreen(backTo);
        if (backTo === "home") setTimeout(() => homeScrollRef.current?.scrollTo({ y: homeScrollY.current, animated: false }), 30);
        return true;
      }
      if (screen === "subcats" && !showSubList) { setShowSubList(true); return true; }
      if (screen !== "home") { setSelCat(CATEGORIES.at(0)); setSelSub("Все"); setScreen("home"); return true; }
      return false;
    });
    return () => sub.remove();
  }, [drawerOpen, districtModal, villageModal, screen, prevTab, showSubList]);
`;
  c = c.replace('const swipeDownClose =', backEffect + '\n  const swipeDownClose =');
}

c = c.replace(
  'return rankB - rankA;\n    });',
  `if (rankB !== rankA) return rankB - rankA;
      const numA = parseInt(String(a.price || "").replace(/\\D/g, ""), 10) || 0;
      const numB = parseInt(String(b.price || "").replace(/\\D/g, ""), 10) || 0;
      if (sortMode === "cheap") return numA - numB;
      if (sortMode === "expensive") return numB - numA;
      return 0;
    });`
);

if (!c.includes("Сначала новые")) {
  const sortBar = `
          <View style={{ flexDirection: "row", gap: 6, marginBottom: 10 }}>
            {[{ id: "new", label: "Сначала новые" }, { id: "cheap", label: "Дешевле" }, { id: "expensive", label: "Дороже" }].map((sOpt: any) => (
              <TouchableOpacity key={sOpt.id} onPress={() => setSortMode(sOpt.id)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, backgroundColor: sortMode === sOpt.id ? T.accent : T.card, borderWidth: 1, borderColor: sortMode === sOpt.id ? T.accent : T.border }}>
                <Text style={{ color: sortMode === sOpt.id ? "#fff" : T.text, fontSize: 12, fontWeight: "800" }}>{sOpt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={{ color: T.text, fontSize: 16, fontWeight: "900", marginBottom: 8 }}>Свежие объявления`;
  c = c.replace('<Text style={{ color: T.text, fontSize: 16, fontWeight: "900", marginBottom: 8 }}>Свежие объявления', sortBar);
}

c = c.replace(
  'onPress={() => { setActivePost(p); setScreen("detail"); }}',
  `onPress={() => { setPrevTab("home"); const upd = { ...p, views: (p.views || 0) + 1 }; setActivePost(upd); setPosts(prev => prev.map(x => x.id === p.id ? upd : x)); setScreen("detail"); fetch(SERVER_URL + "/api/posts/view", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id }) }).catch(() => {}); }}`
);

c = c.replace(
  '<Text style={{ color: p.highlight ? "#0F172A" : T.text, fontWeight: "900", fontSize: 15, flex: 1 }}>{p.title}</Text>',
  `<View style={{ flex: 1 }}>
                    {Array.isArray(p.photos) && p.photos.length > 0 && (
                      <Image source={{ uri: p.photos.at(0) }} style={{ width: "100%", height: 155, borderRadius: 12, marginBottom: 8, backgroundColor: "#CBD5E1" }} resizeMode="cover" />
                    )}
                    <Text style={{ color: p.highlight ? "#0F172A" : T.text, fontWeight: "900", fontSize: 15 }}>{p.title}</Text>
                  </View>`
);

c = c.replace(/📍 \{p\.district\} • \{p\.village\}<\/Text>/g, '📍 {p.district} • {p.village}   👁 {p.views || 1}</Text>');

fs.writeFileSync("App.tsx", c);
console.log("PART A APPLIED!");
