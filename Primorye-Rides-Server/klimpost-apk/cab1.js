const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

const s = c.indexOf('{screen === "cabinet" && (');
const e = c.indexOf('{screen === "detail" && activePost && (');

const base = `{screen === "cabinet" && (
        <ScrollView style={{ flex: 1, padding: 14 }}>
          <Text style={{ color: T.text, fontSize: 20, fontWeight: "900", marginBottom: 12 }}>Личный кабинет</Text>
          {!user ? (
            <View style={{ backgroundColor: T.card, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: T.border }}>
              <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
                <TouchableOpacity onPress={() => { setAuthMode("login"); setSmsSent(false); }} style={[st.topBtn, { backgroundColor: authMode === "login" ? T.accent : T.bg, borderColor: T.border }]}>
                  <Text style={{ color: authMode === "login" ? "#fff" : T.text, fontWeight: "900" }}>Войти</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setAuthMode("register"); setSmsSent(false); }} style={[st.topBtn, { backgroundColor: authMode === "register" ? T.accent : T.bg, borderColor: T.border }]}>
                  <Text style={{ color: authMode === "register" ? "#fff" : T.text, fontWeight: "900" }}>Регистрация</Text>
                </TouchableOpacity>
              </View>
              {authMode === "register" && (
                <View>
                  <TextInput value={inName} onChangeText={setInName} placeholder="Ваше имя или ник" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 10 }]} />
                  <TextInput value={inCity} onChangeText={setInCity} placeholder="Ваш город или село" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 10 }]} />
                </View>
              )}
              <TextInput value={inPhone} onChangeText={setInPhone} placeholder="Номер телефона (+7 или 8...)" keyboardType="phone-pad" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 10 }]} />
              {!smsSent ? (
                <View>
                  <TouchableOpacity
                    onPress={() => {
                      const cp = fmtPhone(inPhone);
                      if (cp.length < 11) { Alert.alert("Ошибка", "Введите 11 цифр номера"); return; }
                      if (authMode === "register" && !inName.trim()) { Alert.alert("Укажите имя", "Введите ваше имя"); return; }
                      requestCallFallback();
                    }}
                    disabled={sending}
                    style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 8 }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{sending ? "Вызов..." : "📞 Подтвердить звонком (быстро)"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={requestSms} disabled={sending} style={{ alignItems: "center", padding: 8 }}>
                    <Text style={{ color: "#38BDF8", fontWeight: "700", fontSize: 13 }}>💬 Отправить код по СМС (запасной)</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View>
                  <TextInput value={inCode} onChangeText={setInCode} placeholder="Введите 4 цифры кода" keyboardType="numeric" maxLength={4} placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 10 }]} />
                  <TouchableOpacity onPress={verifyCode} disabled={sending} style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 8 }}>
                    <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>Подтвердить код</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setSmsSent(false)} style={{ alignItems: "center", padding: 6 }}>
                    <Text style={{ color: T.sub, fontSize: 12 }}>Изменить номер или способ</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ) : (
            <View>
              {/* SLOT_PROFILE */}
              {/* SLOT_POSTS */}
            </View>
          )}
          <View style={{ height: 90 }} />
        </ScrollView>
      )}

      `;

if (s !== -1 && e !== -1) {
  c = c.slice(0, s) + base + c.slice(e);
  fs.writeFileSync("App.tsx", c);
  console.log("CAB 1 OK");
}
