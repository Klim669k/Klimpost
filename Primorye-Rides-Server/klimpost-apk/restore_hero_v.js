const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

if (!c.includes("Единая доска края")) {
  const heroAndAllCard = `{/* БАННЕР ВЛАДИВОСТОК • ПРИМОРЬЕ С V-ОБРАЗНЫМ ЗОЛОТЫМ МОСТОМ */}
            <View style={{ backgroundColor: "#0C4A6E", borderRadius: 18, padding: 15, marginBottom: 14, borderWidth: 1, borderColor: "#0284C7", flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={{ color: "#38BDF8", fontSize: 11, fontWeight: "900", letterSpacing: 0.6 }}>ВЛАДИВОСТОК • ПРИМОРЬЕ</Text>
                <Text style={{ color: "#FFFFFF", fontSize: 18, fontWeight: "900", marginTop: 3 }}>Единая доска края</Text>
                <Text style={{ color: "#BAE6FD", fontSize: 12, lineHeight: 16, marginTop: 4 }}>Попутчики, фермеры, техника и услуги от города до каждого села</Text>
              </View>
              <View style={{ width: 104, height: 78, borderRadius: 14, backgroundColor: "#0B1120", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                <View style={{ position: "absolute", top: 10, width: 16, height: 16, borderRadius: 8, backgroundColor: "#FBBF24", opacity: 0.9 }} />
                <View style={{ position: "absolute", bottom: 18, left: 4, right: 4, height: 2.5, backgroundColor: "#F59E0B" }} />
                <View style={{ position: "absolute", bottom: 12, left: 10, right: 10, height: 1.5, backgroundColor: "#38BDF8" }} />
                <View style={{ position: "absolute", left: 26, bottom: 12, width: 2.5, height: 48, backgroundColor: "#FBBF24", transform: [{ rotate: "-14deg" }] }} />
                <View style={{ position: "absolute", left: 36, bottom: 12, width: 2.5, height: 48, backgroundColor: "#FBBF24", transform: [{ rotate: "14deg" }] }} />
                <View style={{ position: "absolute", right: 36, bottom: 12, width: 2.5, height: 48, backgroundColor: "#FBBF24", transform: [{ rotate: "-14deg" }] }} />
                <View style={{ position: "absolute", right: 26, bottom: 12, width: 2.5, height: 48, backgroundColor: "#FBBF24", transform: [{ rotate: "14deg" }] }} />
                <View style={{ position: "absolute", left: 13, bottom: 20, width: 1.2, height: 36, backgroundColor: "#FDE68A", transform: [{ rotate: "24deg" }] }} />
                <View style={{ position: "absolute", left: 18, bottom: 20, width: 1.2, height: 36, backgroundColor: "#FDE68A", transform: [{ rotate: "14deg" }] }} />
                <View style={{ position: "absolute", left: 43, bottom: 20, width: 1.2, height: 36, backgroundColor: "#FDE68A", transform: [{ rotate: "-14deg" }] }} />
                <View style={{ position: "absolute", left: 48, bottom: 20, width: 1.2, height: 36, backgroundColor: "#FDE68A", transform: [{ rotate: "-24deg" }] }} />
                <View style={{ position: "absolute", right: 48, bottom: 20, width: 1.2, height: 36, backgroundColor: "#FDE68A", transform: [{ rotate: "24deg" }] }} />
                <View style={{ position: "absolute", right: 43, bottom: 20, width: 1.2, height: 36, backgroundColor: "#FDE68A", transform: [{ rotate: "14deg" }] }} />
                <View style={{ position: "absolute", right: 18, bottom: 20, width: 1.2, height: 36, backgroundColor: "#FDE68A", transform: [{ rotate: "-14deg" }] }} />
                <View style={{ position: "absolute", right: 13, bottom: 20, width: 1.2, height: 36, backgroundColor: "#FDE68A", transform: [{ rotate: "-24deg" }] }} />
              </View>
            </View>

            <Text style={{ color: C.text, fontSize: 18, fontWeight: "900", marginBottom: 10 }}>Разделы объявлений</Text>

            <View style={{ gap: 9, marginBottom: 16 }}>
              <TouchableOpacity
                onPress={() => { setSelCat({ id: "all", title: "Все объявления", subs: ["Все"] }); setSelSub("Все"); setCatSearchQ(""); setShowSubList(false); setSubView("cat"); }}
                style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.card, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: C.border }}
              >
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: dark ? "#0F172A" : "#D1FAE5", alignItems: "center", justifyContent: "center", marginRight: 12 }}>
                  <Ionicons name="apps" size={22} color={C.teal} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: C.text, fontWeight: "900", fontSize: 15 }}>Все объявления</Text>
                  <Text style={{ color: C.sub, fontSize: 12, marginTop: 2 }} numberOfLines={1}>Общая лента по всему Приморью</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={C.sub} />
              </TouchableOpacity>`;

  c = c.replace(
    `{/* 5 БОЛЬШИХ КАРТОЧЕК КАТЕГОРИЙ КАК НА ВАШЕМ СКРИНШОТЕ */}
            <View style={{ gap: 9, marginBottom: 16 }}>`,
    heroAndAllCard
  );

  c = c.replace(
    '.filter(p => !p.archived && p.cat === selCat.id)',
    '.filter(p => !p.archived && (selCat.id === "all" || p.cat === selCat.id))'
  );
}

fs.writeFileSync("App.tsx", c);
console.log("V-SHAPED GOLDEN BRIDGE & ALL POSTS RESTORED!");
