const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Состояние для админ-статистики
c = c.replace(
  'const [showPass, setShowPass] = useState(false);',
  'const [showPass, setShowPass] = useState(false);\n  const [adminStats, setAdminStats] = useState<any>(null);'
);

// 2. Отправляем тихий пинг при запуске приложения (учёт установок и активных за сегодня)
c = c.replace(
  'const rawT = await AsyncStorage.getItem("klimpost_theme_v1");',
  'let devId = await AsyncStorage.getItem("klimpost_dev_id");\n        if (!devId) { devId = "dev_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8); await AsyncStorage.setItem("klimpost_dev_id", devId); }\n        fetch(SERVER_URL + "/api/stats/ping", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ deviceId: devId }) }).catch(() => {});\n        const rawT = await AsyncStorage.getItem("klimpost_theme_v1");'
);

// 3. Обновляем openPost: увеличиваем просмотры на сервере и в локальном списке
c = c.replace(
  'const openPost = (p: any) => {\n    setSelPost(p);\n    setScreen("detail");\n  };',
  'const openPost = (p: any) => {\n    const nextViews = (p.views || 0) + 1;\n    const updated = { ...p, views: nextViews };\n    setSelPost(updated);\n    setPosts(prev => prev.map(x => x.id === p.id ? updated : x));\n    setScreen("detail");\n    fetch(SERVER_URL + "/api/posts/view", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id }) }).catch(() => {});\n  };'
);

// 4. Добавляем глазок просмотров 👁 в карточки объявлений на главной и в детальном экране
c = c.replace(
  '<Text style={{ color: p.highlight ? "#334155" : T.sub, fontSize: 12, marginTop: 4 }}>📍 {p.district} • {p.village}</Text>',
  '<View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>\n                  <Text style={{ color: (p.highlight || p.vip) ? "#334155" : T.sub, fontSize: 12 }}>📍 {p.district} • {p.village}</Text>\n                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>\n                    <Ionicons name="eye-outline" size={14} color={(p.highlight || p.vip) ? "#334155" : T.sub} />\n                    <Text style={{ color: (p.highlight || p.vip) ? "#334155" : T.sub, fontSize: 12, fontWeight: "700" }}>{p.views || 1}</Text>\n                  </View>\n                </View>'
);

// 5. Добавляем кнопку "📊 Статистика сервиса (Админ)" в Кабинет только для вашего номера +79188928069
c = c.replace(
  '<View style={{ backgroundColor: T.card, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: T.border, marginBottom: 14 }}>\n              <Text style={{ color: T.sub, fontSize: 12 }}>Личный счёт</Text>',
  `{cleanPhone(user.phone) === "79188928069" && (
              <TouchableOpacity onPress={async () => {
                setScreen("admin_stats");
                try {
                  const r = await fetch(SERVER_URL + "/api/admin/stats");
                  const d = await r.json();
                  if (d.ok) setAdminStats(d);
                } catch (e) {}
              }} style={{ backgroundColor: "#0C4A6E", padding: 14, borderRadius: 14, marginBottom: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: "#0284C7" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <Ionicons name="stats-chart" size={22} color="#38BDF8" />
                  <View>
                    <Text style={{ color: "#FFFFFF", fontWeight: "900", fontSize: 15 }}>Статистика сервиса (Админ)</Text>
                    <Text style={{ color: "#BAE6FD", fontSize: 11 }}>Установки, активные за сегодня и просмотры</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#38BDF8" />
              </TouchableOpacity>
            )}
            <View style={{ backgroundColor: T.card, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: T.border, marginBottom: 14 }}>
              <Text style={{ color: T.sub, fontSize: 12 }}>Личный счёт</Text>`
);

// 6. Добавляем сам экран статистики администратора перед экраном rules
const adminScreenCode = `
      {screen === "admin_stats" && (
        <ScrollView style={{ flex: 1, padding: 14 }}>
          <TouchableOpacity onPress={() => setScreen("cabinet")} style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 14 }}>
            <Ionicons name="arrow-back" size={22} color={T.text} />
            <Text style={{ color: T.text, fontSize: 20, fontWeight: "900" }}>Аналитика Климпост</Text>
          </TouchableOpacity>
          {!adminStats ? (
            <ActivityIndicator size="large" color={T.accent} style={{ marginTop: 40 }} />
          ) : (
            <View style={{ gap: 10 }}>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1, backgroundColor: T.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: T.border }}>
                  <Text style={{ color: T.sub, fontSize: 12 }}>Скачали приложение</Text>
                  <Text style={{ color: T.accent, fontSize: 26, fontWeight: "900", marginTop: 4 }}>{adminStats.totalInstalls}</Text>
                  <Text style={{ color: T.sub, fontSize: 11, marginTop: 2 }}>уникальных устройств</Text>
                </View>
                <View style={{ flex: 1, backgroundColor: T.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: T.border }}>
                  <Text style={{ color: T.sub, fontSize: 12 }}>Пользуются сегодня</Text>
                  <Text style={{ color: "#0284C7", fontSize: 26, fontWeight: "900", marginTop: 4 }}>{adminStats.activeToday}</Text>
                  <Text style={{ color: T.sub, fontSize: 11, marginTop: 2 }}>сейчас онлайн: {adminStats.onlineNow}</Text>
                </View>
              </View>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1, backgroundColor: T.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: T.border }}>
                  <Text style={{ color: T.sub, fontSize: 12 }}>Аккаунтов в базе</Text>
                  <Text style={{ color: T.text, fontSize: 24, fontWeight: "900", marginTop: 4 }}>{adminStats.totalUsers}</Text>
                </View>
                <View style={{ flex: 1, backgroundColor: T.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: T.border }}>
                  <Text style={{ color: T.sub, fontSize: 12 }}>Всего просмотров</Text>
                  <Text style={{ color: "#D97706", fontSize: 24, fontWeight: "900", marginTop: 4 }}>{adminStats.totalViews}</Text>
                </View>
              </View>
              <View style={{ backgroundColor: T.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: T.border }}>
                <Text style={{ color: T.sub, fontSize: 12 }}>Объявления на площадке</Text>
                <Text style={{ color: T.text, fontSize: 16, fontWeight: "800", marginTop: 4 }}>Активных: {adminStats.activePosts} • В архиве: {adminStats.archivedPosts}</Text>
              </View>
            </View>
          )}
          <View style={{ height: 95 }} />
        </ScrollView>
      )}
`;

c = c.replace('{screen === "rules" && (', adminScreenCode + '\n      {screen === "rules" && (');

fs.writeFileSync("App.tsx", c);
console.log("APP VIEWS EYE + ADMIN ANALYTICS SCREEN READY!");
