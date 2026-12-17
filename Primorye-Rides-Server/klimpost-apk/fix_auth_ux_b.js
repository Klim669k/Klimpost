const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

const sAuth = c.indexOf('{authMode === "register" ? (');
const eAuth = c.indexOf(') : (\n            <View>\n              <View style={{ backgroundColor: T.card, padding: 14, borderRadius: 16');

if (sAuth !== -1 && eAuth !== -1) {
  const improvedAuth = `{authMode === "register" ? (
                <View>
                  <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: T.bg, borderWidth: 1, borderColor: T.border, borderRadius: 12, marginBottom: 10, paddingRight: 10 }}>
                    <TextInput value={inPass} onChangeText={setInPass} placeholder="Придумайте пароль (от 4 симв.)" secureTextEntry={!showPass} placeholderTextColor={T.sub} style={{ flex: 1, color: T.text, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15 }} />
                    <TouchableOpacity onPress={() => setShowPass(!showPass)} style={{ padding: 6 }}>
                      <Ionicons name={showPass ? "eye-off-outline" : "eye-outline"} size={22} color={T.sub} />
                    </TouchableOpacity>
                  </View>
                  {!smsSent ? (
                    <TouchableOpacity onPress={() => {
                      if (!inName.trim()) { Alert.alert("Укажите имя", "Введите ваше имя или ник"); return; }
                      if (inPass.trim().length < 4) { Alert.alert("Слабый пароль", "Придумайте пароль не короче 4 символов"); return; }
                      if (callCooldown > 0) { Alert.alert("Подождите", "Повторно через " + callCooldown + " сек."); return; }
                      setCallCooldown(60);
                      requestSms();
                    }} disabled={sending} style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 8 }}>
                      <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{sending ? "Звоним..." : "📞 Подтвердить номер звонком"}</Text>
                    </TouchableOpacity>
                  ) : (
                    <View>
                      <Text style={{ color: T.accent, fontSize: 13, fontWeight: "800", marginBottom: 6 }}>Введите последние 4 цифры звонка на {prettyPhone(inPhone)}:</Text>
                      <TextInput value={inCode} onChangeText={setInCode} onFocus={() => setTimeout(() => cabScrollRef.current?.scrollTo({ y: 240, animated: true }), 150)} placeholder="4 цифры" keyboardType="numeric" maxLength={4} placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.accent, borderWidth: 2, marginBottom: 10, textAlign: "center", fontSize: 20, fontWeight: "900", letterSpacing: 6 }]} />
                      <TouchableOpacity onPress={verifyCode} disabled={sending} style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 8 }}>
                        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{sending ? "Проверка..." : "Завершить регистрацию"}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setSmsSent(false)} style={{ alignItems: "center", padding: 6 }}>
                        <Text style={{ color: T.sub, fontSize: 12 }}>← Изменить номер или позвонить снова</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ) : !useSmsLogin ? (
                <View>
                  <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: T.bg, borderWidth: 1, borderColor: T.border, borderRadius: 12, marginBottom: 12, paddingRight: 10 }}>
                    <TextInput value={inPass} onChangeText={setInPass} placeholder="Ваш пароль" secureTextEntry={!showPass} placeholderTextColor={T.sub} style={{ flex: 1, color: T.text, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15 }} />
                    <TouchableOpacity onPress={() => setShowPass(!showPass)} style={{ padding: 6 }}>
                      <Ionicons name={showPass ? "eye-off-outline" : "eye-outline"} size={22} color={T.sub} />
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity onPress={loginWithPassword} disabled={sending} style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 10 }}>
                    <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{sending ? "Вход..." : "Войти по паролю"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => { setUseSmsLogin(true); setSmsSent(false); setInPass(""); }} style={{ alignItems: "center", padding: 6 }}>
                    <Text style={{ color: "#0284C7", fontWeight: "800", fontSize: 13 }}>🔑 Забыли пароль? Восстановить по звонку</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View>
                  <Text style={{ color: T.text, fontSize: 13, fontWeight: "800", marginBottom: 8 }}>Восстановление доступа по звонку:</Text>
                  <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: T.bg, borderWidth: 1, borderColor: T.border, borderRadius: 12, marginBottom: 10, paddingRight: 10 }}>
                    <TextInput value={inPass} onChangeText={setInPass} placeholder="Новый пароль (от 4 символов)" secureTextEntry={!showPass} placeholderTextColor={T.sub} style={{ flex: 1, color: T.text, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15 }} />
                    <TouchableOpacity onPress={() => setShowPass(!showPass)} style={{ padding: 6 }}>
                      <Ionicons name={showPass ? "eye-off-outline" : "eye-outline"} size={22} color={T.sub} />
                    </TouchableOpacity>
                  </View>
                  {!smsSent ? (
                    <View>
                      <TouchableOpacity onPress={() => {
                        if (inPass.trim().length < 4) { Alert.alert("Укажите новый пароль", "Придумайте новый пароль от 4 символов"); return; }
                        if (callCooldown > 0) { Alert.alert("Подождите", "Повторно через " + callCooldown + " сек."); return; }
                        setCallCooldown(60);
                        requestSms();
                      }} disabled={sending} style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 8 }}>
                        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{sending ? "Звоним..." : "📞 Получить звонок с кодом"}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setUseSmsLogin(false)} style={{ alignItems: "center", padding: 6 }}>
                        <Text style={{ color: T.sub, fontSize: 12 }}>← Вернуться ко входу по паролю</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View>
                      <TextInput value={inCode} onChangeText={setInCode} onFocus={() => setTimeout(() => cabScrollRef.current?.scrollTo({ y: 260, animated: true }), 150)} placeholder="4 цифры звонка" keyboardType="numeric" maxLength={4} placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.accent, borderWidth: 2, marginBottom: 10, textAlign: "center", fontSize: 20, fontWeight: "900", letterSpacing: 6 }]} />
                      <TouchableOpacity onPress={verifyCode} disabled={sending} style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 8 }}>
                        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>Сохранить новый пароль и войти</Text>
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
  c = c.slice(0, sAuth) + improvedAuth + c.slice(eAuth);
}

fs.writeFileSync("App.tsx", c);
console.log("PART 2B (EYE ICON + RECOVERY + CODE SCROLL) OK!");
