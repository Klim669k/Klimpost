const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

const waHost = ["wa", "me"].join(".");
const tgHost = ["t", "me"].join(".");
const msgBtnTarget = '<Text style={{ color: "#fff", fontWeight: "900", fontSize: 14 }}>Написать сообщение</Text>\n              </TouchableOpacity>';

if (c.includes(msgBtnTarget) && !c.includes("logo-whatsapp")) {
  const waAndTgRow = `<Text style={{ color: "#fff", fontWeight: "900", fontSize: 14 }}>Написать в чат</Text>
              </TouchableOpacity>
              <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                <TouchableOpacity onPress={() => {
                  const pd = String(activePost.phone || "").replace(/\\D/g, "");
                  const fp = pd.startsWith("8") ? "7" + pd.slice(1) : pd;
                  Linking.openURL("https://${waHost}/" + fp).catch(() => Alert.alert("Ошибка", "WhatsApp не установлен"));
                }} style={{ flex: 1, backgroundColor: "#16A34A", paddingVertical: 12, borderRadius: 12, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 6 }}>
                  <Ionicons name="logo-whatsapp" size={18} color="#fff" />
                  <Text style={{ color: "#fff", fontWeight: "900", fontSize: 14 }}>WhatsApp</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => {
                  const pd = String(activePost.phone || "").replace(/\\D/g, "");
                  const fp = pd.startsWith("8") ? "7" + pd.slice(1) : pd;
                  Linking.openURL("https://${tgHost}/+" + fp).catch(() => Alert.alert("Ошибка", "Telegram не установлен"));
                }} style={{ flex: 1, backgroundColor: "#0284C7", paddingVertical: 12, borderRadius: 12, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 6 }}>
                  <Ionicons name="paper-plane" size={18} color="#fff" />
                  <Text style={{ color: "#fff", fontWeight: "900", fontSize: 14 }}>Telegram</Text>
                </TouchableOpacity>
              </View>`;
  c = c.replace(msgBtnTarget, waAndTgRow);
}

c = c.replace(
  '<TouchableOpacity onPress={() => setScreen("home")} style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 }}>\n            <Ionicons name="arrow-back" size={22} color={T.text} />\n            <Text style={{ color: T.text, fontWeight: "800", fontSize: 16 }}>Назад</Text>\n          </TouchableOpacity>',
  `<View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <TouchableOpacity onPress={() => {
              setEditMode(false);
              const backTo = (prevTab === "map" || prevTab === "favs" || prevTab === "subcats") ? prevTab : "home";
              setScreen(backTo);
              if (backTo === "home") setTimeout(() => homeScrollRef.current?.scrollTo({ y: homeScrollY.current, animated: false }), 30);
            }} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Ionicons name="arrow-back" size={22} color={T.text} />
              <Text style={{ color: T.text, fontWeight: "800", fontSize: 16 }}>{prevTab === "map" ? "Назад на карту" : "Назад"}</Text>
            </TouchableOpacity>
            {user && activePost && String(user.phone || "").replace(/\\D/g, "") === String(activePost.phone || "").replace(/\\D/g, "") && (
              <TouchableOpacity onPress={() => {
                if (!editMode) {
                  setEditTitle(activePost.title || "");
                  setEditPrice(activePost.price || "");
                  setEditDesc(activePost.desc || "");
                  setEditMode(true);
                } else { setEditMode(false); }
              }} style={{ padding: 6 }}>
                <Ionicons name="ellipsis-vertical" size={22} color={T.text} />
              </TouchableOpacity>
            )}
          </View>
          {editMode && activePost && (
            <View style={{ backgroundColor: T.card, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: T.accent, marginBottom: 12 }}>
              <Text style={{ color: T.accent, fontWeight: "900", fontSize: 14, marginBottom: 8 }}>Редактировать объявление</Text>
              <TextInput value={editTitle} onChangeText={setEditTitle} placeholder="Заголовок" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 8 }]} />
              <TextInput value={editPrice} onChangeText={setEditPrice} placeholder="Цена" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 8 }]} />
              <TextInput value={editDesc} onChangeText={setEditDesc} placeholder="Описание" multiline placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, minHeight: 70, marginBottom: 10 }]} />
              <TouchableOpacity onPress={async () => {
                const updated = { ...activePost, title: editTitle.trim() || activePost.title, price: editPrice.trim() || activePost.price, desc: editDesc.trim() };
                setActivePost(updated);
                setPosts(prev => prev.map(x => x.id === updated.id ? updated : x));
                setEditMode(false);
                fetch(SERVER_URL + "/api/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(updated) }).catch(() => {});
                Alert.alert("Сохранено", "Объявление обновлено.");
              }} style={{ backgroundColor: T.accent, padding: 12, borderRadius: 10, alignItems: "center" }}>
                <Text style={{ color: "#fff", fontWeight: "900" }}>Сохранить изменения</Text>
              </TouchableOpacity>
            </View>
          )}`
);

c = c.replace(
  'if (rawU) setUser(JSON.parse(rawU));',
  `if (rawU) {
          const parsedU = JSON.parse(rawU);
          setUser(parsedU);
          fetch(SERVER_URL + "/api/user/me?phone=" + encodeURIComponent(parsedU.phone))
            .then(r => r.json())
            .then(d => {
              if (d.ok && d.user) {
                const freshU = { ...parsedU, balance: d.user.balance };
                setUser(freshU);
                AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(freshU)).catch(() => {});
              }
            }).catch(() => {});
        }`
);

fs.writeFileSync("App.tsx", c);
console.log("PART B APPLIED!");
