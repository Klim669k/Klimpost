const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Заменяем старый API_URL на ваш рабочий сервер https://onrender.com
c = c.replace(/const API_URL\s*=\s*["'][^"']+["'];/, 'const API_URL = "https://onrender.com";');
c = c.replace(/https:\/\/primorye-rides[^"'\s]+/g, "https://onrender.com");

// 2. Возвращаем 3 вкладки в Личном кабинете: Вход | Регистрация | Восстановление + вход по звонку
const oldAuthTabs = `<View style={{ flexDirection: "row", gap: 6, marginBottom: 12 }}>
                  <TouchableOpacity onPress={() => { setAuthMode("login"); setCallCode(""); }} style={{ flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: authMode === "login" ? C.teal : C.bg, alignItems: "center" }}>
                    <Text style={{ color: authMode === "login" ? "#fff" : C.text, fontWeight: "800", fontSize: 13 }}>Вход</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => { setAuthMode("reg"); setCallCode(""); }} style={{ flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: authMode === "reg" ? C.teal : C.bg, alignItems: "center" }}>
                    <Text style={{ color: authMode === "reg" ? "#fff" : C.text, fontWeight: "800", fontSize: 13 }}>Регистрация</Text>
                  </TouchableOpacity>
                </View>`;

const newAuthTabs = `<View style={{ flexDirection: "row", gap: 6, marginBottom: 12 }}>
                  {[
                    { id: "login", label: "Вход" },
                    { id: "reg", label: "Регистрация" },
                    { id: "reset", label: "Пароль" }
                  ].map((m: any) => (
                    <TouchableOpacity key={m.id} onPress={() => { setAuthMode(m.id); setCallCode(""); }} style={{ flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: authMode === m.id ? C.teal : C.bg, alignItems: "center" }}>
                      <Text style={{ color: authMode === m.id ? "#fff" : C.text, fontWeight: "800", fontSize: 12 }}>{m.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>`;

c = c.replace(oldAuthTabs, newAuthTabs);

// 3. Обновляем placeholder пароля и логику для режима "reset" (Восстановление пароля по звонку)
c = c.replace(
  'placeholder="Пароль (от 4 символов)"',
  'placeholder={authMode === "reset" ? "Новый пароль (от 4 символов)" : "Пароль (от 4 символов)"}'
);

c = c.replace(
  'const r = await fetch(API_URL + "/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: cp, name: inName.trim() || "Пользователь", city: inCity.trim(), password: inPass }) });',
  'const ep = authMode === "reset" ? "/api/auth/reset" : "/api/auth/register";\n                        const r = await fetch(API_URL + ep, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: cp, name: inName.trim() || "Пользователь", city: inCity.trim(), password: inPass }) });'
);

// 4. Добавляем кнопку "Войти по звонку (без пароля)" под кнопкой входа
c = c.replace(
  '</TouchableOpacity>\n              </View>\n            )}',
  `</TouchableOpacity>
                {authMode === "login" && (
                  <TouchableOpacity onPress={() => { setAuthMode("reset"); setCallCode(""); }} style={{ marginTop: 12, alignItems: "center" }}>
                    <Text style={{ color: C.teal, fontWeight: "800", fontSize: 13 }}>Забыли пароль или войти по звонку?</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}`
);

fs.writeFileSync("App.tsx", c);
console.log("SERVER URL (https://onrender.com) & PASSWORD RECOVERY RESTORED!");
