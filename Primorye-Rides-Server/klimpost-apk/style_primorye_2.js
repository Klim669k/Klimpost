const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Вставляем художественный баннер "Золотой мост Владивостока" и разделы в 1 ряд на главном экране
const gridStart = c.indexOf('<View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>');
const gridEnd = c.indexOf('<Text style={{ color: T.text, fontSize: 16, fontWeight: "900", marginBottom: 8 }}>Свежие объявления');

if (gridStart !== -1 && gridEnd !== -1) {
  const bridgeAndList = `
          <View style={{ backgroundColor: "#0C4A6E", borderRadius: 16, padding: 14, marginBottom: 12, overflow: "hidden", borderWidth: 1, borderColor: "#0284C7" }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={{ color: "#38BDF8", fontSize: 10, fontWeight: "900", letterSpacing: 0.6 }}>ВЛАДИВОСТОК • ПРИМОРЬЕ</Text>
                <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "900", marginTop: 2 }}>Единая доска края</Text>
                <Text style={{ color: "#BAE6FD", fontSize: 11, marginTop: 3 }}>Попутчики, фермеры, техника и услуги от города до каждого села</Text>
              </View>
              <View style={{ width: 92, height: 58, justifyContent: "flex-end", alignItems: "center" }}>
                <View style={{ position: "absolute", top: 4, right: 16, width: 16, height: 16, borderRadius: 8, backgroundColor: "#F59E0B" }} />
                <View style={{ flexDirection: "row", gap: 22, alignItems: "flex-end", marginBottom: 6 }}>
                  <View style={{ width: 5, height: 42, backgroundColor: "#F8FAFC", borderTopLeftRadius: 3, borderTopRightRadius: 3, transform: new Array({ rotate: "8deg" }) }} />
                  <View style={{ width: 5, height: 42, backgroundColor: "#F8FAFC", borderTopLeftRadius: 3, borderTopRightRadius: 3, transform: new Array({ rotate: "-8deg" }) }} />
                </View>
                <View style={{ width: 88, height: 3, backgroundColor: "#38BDF8", borderRadius: 2 }} />
                <View style={{ width: 88, height: 6, backgroundColor: "#0284C7", borderRadius: 3, marginTop: 2 }} />
              </View>
            </View>
          </View>

          <Text style={{ color: T.text, fontSize: 16, fontWeight: "900", marginBottom: 8 }}>Разделы объявлений</Text>
          <View style={{ gap: 8, marginBottom: 14 }}>
            {CATEGORIES.map((cat: any, idx: number) => {
              const palette = new Array("#0F766E", "#0284C7", "#D97706", "#7C3AED", "#DC2626", "#059669");
              const hints = new Array(
                "Общая лента по всему Приморью",
                "Водители, пассажиры и передача посылок",
                "Дрова, уголь, сено, мёд, продукты и стройматериалы",
                "Спецтехника, грузовики, авторемонт и подработка",
                "Дома, участки, дачи и аренда жилья",
                "Бесплатные вещи, животные и находки"
              );
              const badgeColor = palette.at(idx % palette.length) || T.accent;
              const isSel = selCat.id === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => {
                    setSelCat(cat);
                    setSelSub("Все");
                    if (cat.subs && cat.subs.length > 1) setScreen("subcats");
                  }}
                  style={[st.rowBetween, { backgroundColor: isSel ? badgeColor + "18" : T.card, borderWidth: 1, borderColor: isSel ? badgeColor : T.border, borderRadius: 14, padding: 12 }]}
                >
                  <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: badgeColor + "20", justifyContent: "center", alignItems: "center", marginRight: 12 }}>
                    <Ionicons name={cat.icon as any} size={22} color={badgeColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: T.text, fontWeight: "900", fontSize: 15 }}>{cat.label}</Text>
                    <Text style={{ color: T.sub, fontSize: 12, marginTop: 2 }} numberOfLines={1}>{hints.at(idx)}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={T.sub} />
                </TouchableOpacity>
              );
            })}
          </View>

          `;
  c = c.slice(0, gridStart) + bridgeAndList + c.slice(gridEnd);
}

// 2. Поднимаем нижнюю панель вкладок выше системных кнопок телефона Android (paddingBottom: 38)
c = c.replace(
  'tabBar: { flexDirection: "row", borderTopWidth: 1, paddingBottom: 12, paddingTop: 4 }',
  'tabBar: { flexDirection: "row", borderTopWidth: 1, paddingBottom: 38, paddingTop: 6 }'
);

fs.writeFileSync("App.tsx", c);
console.log("STYLE PRIMORYE 2 (GOLDEN BRIDGE + 1-ROW LIST + TABBAR SAFE) OK!");
