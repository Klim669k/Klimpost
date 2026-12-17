const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Состояния для возврата на карту, редактирования через 3 точки, проверки оплаты ЮKassa и админ-статистики
if (!c.includes("prevScreen")) {
  c = c.replace(
    'const [selPost, setSelPost] = useState<any>(null);',
    'const [selPost, setSelPost] = useState<any>(null);\n  const [prevScreen, setPrevScreen] = useState<string>("home");\n  const [lastPayId, setLastPayId] = useState<string>("");\n  const [editMode, setEditMode] = useState<boolean>(false);\n  const [editTitle, setEditTitle] = useState<string>("");\n  const [editPrice, setEditPrice] = useState<string>("");\n  const [editDesc, setEditDesc] = useState<string>("");'
  );
}

if (!c.includes("adminStats")) {
  c = c.replace(
    'const [selPost, setSelPost] = useState<any>(null);',
    'const [selPost, setSelPost] = useState<any>(null);\n  const [adminStats, setAdminStats] = useState<any>(null);'
  );
}

// 2. Запоминаем экран (карта или лента) и увеличиваем просмотры на сервере при открытии объявления
c = c.replace(
  /const openPost = \([\s\S]*?\n  \};/,
  `const openPost = (p: any, fromScreen: string = "home") => {
    setPrevScreen(fromScreen);
    const nextViews = (p.views || 0) + 1;
    const updated = { ...p, views: nextViews };
    setSelPost(updated);
    setPosts(prev => prev.map(x => x.id === p.id ? updated : x));
    setScreen("detail");
    fetch(SERVER_URL + "/api/posts/view", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id }) }).catch(() => {});
  };`
);

c = c.replace('if (found) openPost(found);', 'if (found) openPost(found, "map");');

// 3. Кнопка "Назад на карту" + меню "⋮" для редактирования своего объявления
if (!c.includes("Назад на карту")) {
  c = c.replace(
    '<TouchableOpacity onPress={() => setScreen("home")} style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 }}>\n            <Ionicons name="arrow-back" size={22} color={T.text} />\n            <Text style={{ color: T.text, fontWeight: "800", fontSize: 16 }}>Назад</Text>\n          </TouchableOpacity>',
    `<View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <TouchableOpacity onPress={() => { setEditMode(false); setScreen(prevScreen === "map" ? "map" : "home"); }} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Ionicons name="arrow-back" size={22} color={T.text} />
              <Text style={{ color: T.text, fontWeight: "800", fontSize: 16 }}>{prevScreen === "map" ? "Назад на карту" : "Назад"}</Text>
            </TouchableOpacity>
            {user && selPost && cleanPhone(user.phone) === cleanPhone(selPost.phone) && (
              <TouchableOpacity onPress={() => {
                if (!editMode) {
                  setEditTitle(selPost.title || "");
                  setEditPrice(selPost.price || "");
                  setEditDesc(selPost.desc || "");
                  setEditMode(true);
                } else {
                  setEditMode(false);
                }
              }} style={{ padding: 6 }}>
                <Ionicons name="ellipsis-vertical" size={22} color={T.text} />
              </TouchableOpacity>
            )}
          </View>
          {editMode && selPost && (
            <View style={{ backgroundColor: T.card, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: T.accent, marginBottom: 12 }}>
              <Text style={{ color: T.accent, fontWeight: "900", fontSize: 14, marginBottom: 8 }}>Редактировать объявление</Text>
              <TextInput value={editTitle} onChangeText={setEditTitle} placeholder="Заголовок" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 8 }]} />
              <TextInput value={editPrice} onChangeText={setEditPrice} placeholder="Цена" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 8 }]} />
              <TextInput value={editDesc} onChangeText={setEditDesc} placeholder="Описание" multiline placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, minHeight: 70, marginBottom: 10 }]} />
              <TouchableOpacity onPress={async () => {
                const updated = { ...selPost, title: editTitle.trim() || selPost.title, price: editPrice.trim() || selPost.price, desc: editDesc.trim() };
                setSelPost(updated);
                setPosts(prev => prev.map(x => x.id === updated.id ? updated : x));
                setEditMode(false);
                fetch(SERVER_URL + "/api/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(updated) }).catch(() => {});
                Alert.alert("Сохранено", "Изменения в объявлении применены.");
              }} style={{ backgroundColor: T.accent, padding: 12, borderRadius: 10, alignItems: "center" }}>
                <Text style={{ color: "#fff", fontWeight: "900" }}>Сохранить изменения</Text>
              </TouchableOpacity>
            </View>
          )}`
  );
}

// 4. Гарантируем глазок просмотров 👁 на каждой карточке в ленте
if (!c.includes("eye-outline")) {
  c = c.replace(
    /📍 \{p\.district\} • \{p\.village\}<\/Text>/g,
    '📍 {p.district} • {p.village}   👁 {p.views || 1}</Text>'
  );
}

// 5. Гарантируем кнопку "Статистика сервиса (Админ)" в Личном кабинете для вашего номера +79188928069
if (!c.includes("Статистика сервиса (Админ)")) {
  c = c.replace(
    'Личный счёт</Text>',
    `Личный счёт</Text>`
  );
  c = c.replace(
    '<Text style={{ color: T.sub, fontSize: 12 }}>Личный счёт</Text>',
    `{cleanPhone(user.phone) === "79188928069" && (
              <TouchableOpacity onPress={async () => {
                setScreen("admin_stats");
                try {
                  const r = await fetch(SERVER_URL + "/api/admin/stats");
                  const d = await r.json();
                  if (d.ok) setAdminStats(d);
                } catch (e) {}
              }} style={{ backgroundColor: "#0C4A6E", padding: 12, borderRadius: 12, marginBottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: "#0284C7" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Ionicons name="stats-chart" size={20} color="#38BDF8" />
                  <Text style={{ color: "#FFFFFF", fontWeight: "900", fontSize: 14 }}>Статистика сервиса (Админ)</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#38BDF8" />
              </TouchableOpacity>
            )}
            <Text style={{ color: T.sub, fontSize: 12 }}>Личный счёт</Text>`
  );
}

// 6. Проверяем оплату ЮKassa и подтягиваем актуальный баланс с сервера при открытии Кабинета
if (!c.includes("/api/yookassa/check")) {
  c = c.replace(
    'if (d.url) Linking.openURL(d.url);',
    'if (d.paymentId) setLastPayId(d.paymentId);\n      if (d.url) Linking.openURL(d.url);'
  );

  c = c.replace(
    '<TouchableOpacity onPress={() => setScreen("cabinet")}',
    `<TouchableOpacity onPress={async () => {
            setScreen("cabinet");
            if (user) {
              if (lastPayId) {
                await fetch(SERVER_URL + "/api/yookassa/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentId: lastPayId, phone: user.phone }) }).catch(() => {});
                setLastPayId("");
              }
              try {
                const rMe = await fetch(SERVER_URL + "/api/user/me?phone=" + encodeURIComponent(user.phone));
                const dMe = await rMe.json();
                if (dMe.ok && dMe.user) {
                  const synced = { ...user, balance: dMe.user.balance };
                  setUser(synced);
                  await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(synced));
                }
              } catch (e) {}
            }
          }}`
  );
}

fs.writeFileSync("App.tsx", c);
console.log("APP FINAL SYNC (VIEWS + ADMIN + YOOKASSA + EDIT) APPLIED!");
