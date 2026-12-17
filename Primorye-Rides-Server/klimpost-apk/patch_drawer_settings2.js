const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

if (!c.includes('screen === ("settings" as any)')) {
  const settingsScreen = `{screen === ("settings" as any) && (
        <ScrollView style={{ flex: 1, padding: 14 }}>
          <View style={[st.rowBetween, { marginBottom: 14 }]}>
            <TouchableOpacity onPress={() => setScreen("home")} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Ionicons name="arrow-back" size={22} color={T.text} />
              <Text style={{ color: T.text, fontSize: 20, fontWeight: "900" }}>Настройки</Text>
            </TouchableOpacity>
          </View>

          <View style={{ backgroundColor: T.card, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: T.border, marginBottom: 12 }}>
            <Text style={{ color: T.sub, fontSize: 12, fontWeight: "800", marginBottom: 8 }}>ОФОРМЛЕНИЕ И УВЕДОМЛЕНИЯ</Text>
            <TouchableOpacity onPress={() => setDark(!dark)} style={[st.rowBetween, { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: T.border }]}>
              <Text style={{ color: T.text, fontSize: 15, fontWeight: "700" }}>Тёмная тема оформления</Text>
              <Text style={{ color: T.accent, fontWeight: "900" }}>{dark ? "Вкл" : "Выкл"}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setPushOn(!pushOn)} style={[st.rowBetween, { paddingVertical: 10 }]}>
              <Text style={{ color: T.text, fontSize: 15, fontWeight: "700" }}>Уведомления о новых откликах</Text>
              <Text style={{ color: pushOn ? T.accent : T.sub, fontWeight: "900" }}>{pushOn ? "Вкл" : "Выкл"}</Text>
            </TouchableOpacity>
          </View>

          <View style={{ backgroundColor: T.card, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: T.border, marginBottom: 12 }}>
            <Text style={{ color: T.sub, fontSize: 12, fontWeight: "800", marginBottom: 8 }}>РЕГИОН И ДАННЫЕ</Text>
            <TouchableOpacity onPress={() => setDistrictModal(true)} style={[st.rowBetween, { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: T.border }]}>
              <Text style={{ color: T.text, fontSize: 15, fontWeight: "700" }}>Основной район поиска</Text>
              <Text style={{ color: "#38BDF8", fontWeight: "800", fontSize: 13 }}>{selDistrict}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={async () => {
                await AsyncStorage.clear();
                Alert.alert("Кэш очищен", "Локальные временные данные очищены.");
              }}
              style={{ paddingVertical: 12 }}
            >
              <Text style={{ color: "#EF4444", fontSize: 15, fontWeight: "800" }}>Очистить кэш приложения</Text>
            </TouchableOpacity>
          </View>

          <View style={{ backgroundColor: T.card, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: T.border }}>
            <Text style={{ color: T.text, fontWeight: "800", fontSize: 14 }}>Климпост — Приморский край</Text>
            <Text style={{ color: T.sub, fontSize: 12, marginTop: 4 }}>Версия 1.0 • Поддержка: +7 (918) 892-80-69</Text>
          </View>
          <View style={{ height: 90 }} />
        </ScrollView>
      )}

      `;
  c = c.replace('{screen === "cabinet" && (', settingsScreen + '{screen === "cabinet" && (');
  fs.writeFileSync("App.tsx", c);
  console.log("SETTINGS SCREEN OK!");
}
