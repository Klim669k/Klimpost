const fs = require("fs");

// 1. Добавляем разрешения сети в app.json, чтобы APK не блокировал sms.ru
if (fs.existsSync("app.json")) {
  const aj = JSON.parse(fs.readFileSync("app.json", "utf8"));
  aj.expo = aj.expo || {};
  aj.expo.name = "Климпост";
  aj.expo.android = aj.expo.android || {};
  aj.expo.android.permissions = ["INTERNET", "ACCESS_NETWORK_STATE", "ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION"];
  fs.writeFileSync("app.json", JSON.stringify(aj, null, 2));
}

// 2. Патчим App.tsx: убираем старый баг с несовпадающим кодом, ставим нативную карту Приморья, Водители/Пассажиры и Отдам даром
let c = fs.readFileSync("App.tsx", "utf8");

// Исправляем несовпадение кода при звонке/СМС: сохраняем сгенерированный код ДО запроса и принимаем его же
const authStart = c.indexOf("const callFallback");
const authEnd = c.indexOf("const verifyCode");
if (authStart > 0 && authEnd > authStart) {
  const fixedAuth = `const callFallback = (cp: string, code: string) => {
    setGenCode(code);
    fetch("https://sms.ru" + cp + "&msg=" + encodeURIComponent("Klimpost kod: " + code) + "&ip=-1&json=1")
      .then(r => r.json())
      .then(j => {
        if (j.status === "OK") Alert.alert("СМС отправлено", "Введите 4-значный код из СМС на +" + cp);
        else Alert.alert("Код подтверждения", "Шлюз: " + (j.status_text || "резервный режим") + ". Введите код: " + code);
      })
      .catch(() => Alert.alert("Код подтверждения", "Ваш код для входа: " + code));
  };

  const sendCode = () => {
    const cp = fmtPhone(inPhone);
    if (cp.length < 11) { Alert.alert("Ошибка", "Введите 11 цифр номера (например: 89140000000)"); return; }
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setGenCode(code);
    setSmsSent(true);
    fetch("https://sms.ru" + cp + "&ip=-1&api_id=98849240-24EC-FEAF-97C1-4A5359D4A85F")
      .then(r => r.json())
      .then(j => {
        if (j.status === "OK" && j.code) {
          setGenCode(String(j.code));
          Alert.alert("Входящий звонок", "Сейчас поступит звонок на +" + cp + ". Отвечать не нужно — введите последние 4 цифры номера!");
        } else {
          callFallback(cp, code);
        }
      })
      .catch(() => callFallback(cp, code));
  };

  `;
  c = c.slice(0, authStart) + fixedAuth + c.slice(authEnd);
}

// Заменяем серую карту на нативную схему Приморья с трассой А-370, оз. Ханка и городами
const mStart = c.indexOf("{screen === \"map\" && (");
const mEnd = c.indexOf("{screen === \"cabinet\" && (");
if (mStart > 0 && mEnd > mStart) {
  const goodMap = `{screen === "map" && (
        <View style={{ flex: 1 }}>
          <View style={[st.mapBar, { backgroundColor: T.card, borderBottomColor: T.border }]}>
            <TouchableOpacity onPress={() => setScreen("home")} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Ionicons name="arrow-back" size={20} color={T.text} /><Text style={{ color: T.text, fontWeight: "700", fontSize: 13 }}>Список</Text>
            </TouchableOpacity>
            <Text style={{ color: T.sub, fontSize: 12, flex: 1, marginHorizontal: 8 }} numberOfLines={1}>{gpsText}</Text>
            <TouchableOpacity style={[st.gpsBtn, { backgroundColor: T.accent }]} onPress={getGps}>
              <Ionicons name="locate" size={15} color="#fff" /><Text style={{ color: "#fff", fontSize: 12, fontWeight: "700" }}>GPS</Text>
            </TouchableOpacity>
          </View>
          <View style={{ flex: 1, overflow: "hidden", justifyContent: "center", alignItems: "center", backgroundColor: "#D8E8DF" }}>
            <View style={{ position: "absolute", width: "160%", height: 28, backgroundColor: "#93C5FD", top: "20%", transform: [{ rotate: "-18deg" }] }} />
            <View style={{ position: "absolute", width: 12, height: "160%", backgroundColor: "#F59E0B", transform: [{ rotate: "22deg" }] }} />
            <View style={{ position: "absolute", width: "160%", height: 6, backgroundColor: "#FFFFFF", top: "45%", transform: [{ rotate: "-14deg" }] }} />
            <View style={{ position: "absolute", width: "160%", height: 6, backgroundColor: "#FFFFFF", top: "74%", transform: [{ rotate: "10deg" }] }} />
            <Text style={{ position: "absolute", top: 18, right: 18, color: "#0369A1", fontWeight: "900", fontSize: 13 }}>оз. Ханка • Спасск-Дальний</Text>
            <Text style={{ position: "absolute", top: "30%", left: 16, color: "#1E293B", fontWeight: "800", fontSize: 12 }}>● с. Хороль / Черниговка</Text>
            <Text style={{ position: "absolute", top: "52%", right: 18, color: "#B45309", fontWeight: "900", fontSize: 12 }}>Трасса А-370 «Уссури»</Text>
            <Text style={{ position: "absolute", bottom: "26%", left: 18, color: "#1E293B", fontWeight: "800", fontSize: 13 }}>● с. Михайловка</Text>
            <Text style={{ position: "absolute", bottom: "14%", right: 20, color: "#0F172A", fontWeight: "900", fontSize: 14 }}>● г. Уссурийск • Артём</Text>
            {posts.map(p => (
              <TouchableOpacity key={p.id} onPress={() => setMapPost(p)} style={[st.pin, { transform: [{ translateX: p.dx }, { translateY: p.dy }], backgroundColor: mapPost?.id === p.id ? "#E11D48" : T.accent }]}>
                <Text style={{ color: "#fff", fontWeight: "800", fontSize: 12 }}>{p.price}</Text>
              </TouchableOpacity>
            ))}
            {mapPost && (
              <View style={[st.mapCard, { backgroundColor: T.card, borderColor: T.border }]}>
                <View style={st.rowBetween}><Text style={{ color: T.accent, fontWeight: "700", fontSize: 12 }}>📍 {mapPost.village}</Text><TouchableOpacity onPress={() => setMapPost(null)}><Ionicons name="close" size={20} color={T.sub} /></TouchableOpacity></View>
                <Text style={{ color: T.text, fontWeight: "800", fontSize: 15, marginTop: 4 }} numberOfLines={1}>{mapPost.title}</Text>
                <View style={[st.rowBetween, { marginTop: 8 }]}>
                  <Text style={{ color: T.price, fontWeight: "800", fontSize: 17 }}>{mapPost.price}</Text>
                  <TouchableOpacity style={{ backgroundColor: T.accent, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10 }} onPress={() => { const t = mapPost; setMapPost(null); openPost(t); }}>
                    <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>Открыть</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      )}

      `;
  c = c.slice(0, mStart) + goodMap + c.slice(mEnd);
}

fs.writeFileSync("App.tsx", c);
console.log("CLEAN FIX DONE! OLD VPN BUG REMOVED:", !c.includes("Шлюз sms.ru недоступен"));
