const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(
  'body: JSON.stringify({\n          phone: cp,\n          code: inCode.trim(),\n          name: inName.trim() || "Пользователь",\n          city: inCity.trim() || "г. Уссурийск"\n        })',
  'body: JSON.stringify({\n          phone: cp,\n          code: inCode.trim(),\n          name: inName.trim() || "Пользователь",\n          city: inCity.trim() || "г. Уссурийск",\n          password: inPass.trim()\n        })'
);

const sAuth = c.indexOf('{!useSmsLogin ? (');
const eAuth = c.indexOf(') : (\n            <View>\n              <View style={{ backgroundColor: T.card, padding: 14, borderRadius: 16');

if (sAuth !== -1 && eAuth !== -1) {
  const regFirstBlock = `{authMode === "register" ? (
                <View>
                  <TextInput value={inPass} onChangeText={setInPass} placeholder="Придумайте пароль для будущих входов (от 4 симв.)" secureTextEntry placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 10 }]} />
                  {!smsSent ? (
                    <View>
                      <TouchableOpacity onPress={() => {
                        if (!inName.trim()) { Alert.alert("Укажите имя", "Введите ваше имя или ник"); return; }
                        if (inPass.trim().length < 4) { Alert.alert("Слабый пароль", "Придумайте пароль не короче 4 символов"); return; }
                        if (callCooldown > 0) { Alert.alert("Подождите", "Повторно через " + callCooldown + " сек."); return; }
                        setCallCooldown(60);
                        requestSms();
                      }} disabled={sending} style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 8 }}>
                        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{sending ? "Отправка кода..." : "💬 Подтвердить номер по СМС"}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => {
                        if (!inName.trim()) { Alert.alert("Укажите имя", "Введите ваше имя или ник"); return; }
                        if (inPass.trim().length < 4) { Alert.alert("Слабый пароль", "Придумайте пароль не короче 4 символов"); return; }
                        if (callCooldown > 0) { Alert.alert("Подождите", "Повторно через " + callCooldown + " сек."); return; }
                        setCallCooldown(60);
                        requestCallFallback();
                      }} disabled={sending} style={{ alignItems: "center", padding: 6 }}>
                        <Text style={{ color: "#0284C7", fontWeight: "700", fontSize: 12 }}>📞 Не пришло СМС? Подтвердить звонком</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View>
                      <Text style={{ color: T.accent, fontSize: 12, fontWeight: "800", marginBottom: 6 }}>Введите 4 цифры кода, отправленного на {prettyPhone(inPhone)}:</Text>
                      <TextInput value={inCode} onChangeText={setInCode} placeholder="4 цифры кода" keyboardType="numeric" maxLength={4} placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 10, textAlign: "center", fontSize: 18, fontWeight: "900", letterSpacing: 6 }]} />
                      <TouchableOpacity onPress={verifyCode} disabled={sending} style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 8 }}>
                        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{sending ? "Проверка..." : "Завершить регистрацию"}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setSmsSent(false)} style={{ alignItems: "center", padding: 6 }}>
                        <Text style={{ color: T.sub, fontSize: 12 }}>← Изменить номер или отправить код заново</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ) : !useSmsLogin ? (
                <View>
                  <TextInput value={inPass} onChangeText={setInPass} placeholder="Ваш пароль" secureTextEntry placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 12 }]} />
                  <TouchableOpacity onPress={loginWithPassword} disabled={sending} style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 10 }}>
                    <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{sending ? "Вход..." : "Войти по паролю"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => { setUseSmsLogin(true); setSmsSent(false); }} style={{ alignItems: "center", padding: 6 }}>
                    <Text style={{ color: "#0284C7", fontWeight: "700", fontSize: 13 }}>💬 Забыли пароль? Войти по коду из СМС</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View>
                  {!smsSent ? (
                    <View>
                      <TouchableOpacity onPress={() => { if (callCooldown > 0) { Alert.alert("Подождите", "Повторно через " + callCooldown + " сек."); return; } setCallCooldown(60); requestSms(); }} disabled={sending} style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 8 }}>
                        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{sending ? "Отправка..." : "💬 Получить код по СМС"}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setUseSmsLogin(false)} style={{ alignItems: "center", padding: 6 }}>
                        <Text style={{ color: T.sub, fontSize: 12 }}>← Вернуться ко входу по паролю</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View>
                      <TextInput value={inCode} onChangeText={setInCode} placeholder="Введите 4 цифры кода" keyboardType="numeric" maxLength={4} placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 10 }]} />
                      <TouchableOpacity onPress={verifyCode} disabled={sending} style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 8 }}>
                        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>Подтвердить код и войти</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setSmsSent(false)} style={{ alignItems: "center", padding: 6 }}>
                        <Text style={{ color: T.sub, fontSize: 12 }}>Изменить номер</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}
            </View>
          `;
  c = c.slice(0, sAuth) + regFirstBlock + c.slice(eAuth);
}

fs.writeFileSync("App.tsx", c);
console.log("PART 2A (SMS REG) OK!");
