const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Гарантируем точный адрес рабочего сервера
c = c.replace(/const API_URL\s*=\s*["'][^"']+["'];/, 'const API_URL = "https://onrender.com";');

// 2. Умный fetch с авто-повтором (на случай если Render просыпается 5 сек)
if (!c.includes("async function apiFetch")) {
  const helper = `
async function apiFetch(url: string, opts?: any) {
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, opts);
      if (r.ok) return r;
    } catch (e) {}
    await new Promise(res => setTimeout(res, 2500));
  }
  return fetch(url, opts);
}
`;
  c = c.replace("export default function App()", helper + "\nexport default function App()");
}

// 3. Переводим все запросы (вход, регистрация, сброс пароля, звонок, ЮKassa, посты) на apiFetch и рабочий сервер
c = c.replace(/fetch\(API_URL \+ "\/api\/auth\/login"/g, 'apiFetch(API_URL + "/api/auth/login"');
c = c.replace(/fetch\(API_URL \+ "\/api\/auth\/register"/g, 'apiFetch(API_URL + "/api/auth/register"');
c = c.replace(/fetch\(API_URL \+ "\/api\/auth\/reset"/g, 'apiFetch(API_URL + "/api/auth/reset"');
c = c.replace(/fetch\(API_URL \+ "\/api\/posts"/g, 'apiFetch(API_URL + "/api/posts"');
c = c.replace(/fetch\(API_URL \+ "\/api\/yookassa\/create"/g, 'apiFetch(API_URL + "/api/yookassa/create"');

// 4. Звонок-код строго через наш серверный прокси /api/sms/send (работает с VPN и в РФ)
c = c.replace(
  /const r = await (?:apiFetch|fetch)\([^)]*(?:BRIDGE_URL|\/api\/sms\/send)[^)]*\);/,
  'const r = await apiFetch(API_URL + "/api/sms/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: cp }) });'
);

c = c.replace(
  /if \(d\.code\) \{ setCallCode\(String\(d\.code\)\); setCallFrom\(d\.call_phone \|\| ""\); \}/,
  'const gotCode = d.code || d.pin; if (gotCode) { setCallCode(String(gotCode)); setCallFrom(d.call_phone || d.caller || ""); }'
);

// 5. Подключаем вашу картинку Золотого моста в баннер (и сгенерируем её файл на шаге 2)
const oldBridgeStart = c.indexOf("{/* БАННЕР ВЛАДИВОСТОК");
const oldBridgeEnd = c.indexOf('<Text style={{ color: C.text, fontSize: 18, fontWeight: "900", marginBottom: 10 }}>Разделы объявлений</Text>');
if (oldBridgeStart !== -1 && oldBridgeEnd !== -1) {
  const newBanner = `{/* БАННЕР ВЛАДИВОСТОК • ПРИМОРЬЕ С КАРТИНКОЙ ЗОЛОТОГО МОСТА */}
            <View style={{ borderRadius: 18, overflow: "hidden", marginBottom: 14, borderWidth: 1, borderColor: "#0284C7", height: 138, backgroundColor: "#0C4A6E" }}>
              <Image
                source={require("./assets/golden_bridge.jpg")}
                style={{ position: "absolute", width: "100%", height: "100%" }}
                resizeMode="cover"
              />
              <View style={{ flex: 1, backgroundColor: "rgba(11, 17, 32, 0.42)", padding: 14, justifyContent: "center" }}>
                <Text style={{ color: "#38BDF8", fontSize: 11, fontWeight: "900", letterSpacing: 0.7 }}>ВЛАДИВОСТОК • ПРИМОРЬЕ</Text>
                <Text style={{ color: "#FFFFFF", fontSize: 20, fontWeight: "900", marginTop: 2 }}>Единая доска края</Text>
                <Text style={{ color: "#F1F5F9", fontSize: 12, lineHeight: 16, marginTop: 4, maxWidth: "78%" }}>
                  Попутчики, фермеры, техника и услуги от города до каждого села
                </Text>
              </View>
            </View>

            `;
  c = c.slice(0, oldBridgeStart) + newBanner + c.slice(oldBridgeEnd);
}

fs.writeFileSync("App.tsx", c);
console.log("ALL NETWORK CALLS, AUTH, YOOKASSA & BRIDGE BANNER FIXED!");
