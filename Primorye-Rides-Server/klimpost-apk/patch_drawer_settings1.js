const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Исправляем карточку профиля в боковом меню (баланс на новой строке + кнопка Пополнить)
const oldInfo = `<View><Text style={{ color: T.text, fontWeight: "900", fontSize: 16 }}>{user.name}</Text>
                  <Text style={{ color: T.accent, fontSize: 12, fontWeight: "700" }}>{prettyPhone(user.phone)} • Баланс: {user.balance} ₽</Text></View>`;

const newInfo = `<View style={{ flex: 1 }}>
                    <Text style={{ color: T.text, fontWeight: "900", fontSize: 16 }} numberOfLines={1}>{user.name}</Text>
                    <Text style={{ color: T.sub, fontSize: 12, fontWeight: "700", marginTop: 2 }}>{prettyPhone(user.phone)}</Text>
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
                      <Text style={{ color: T.price, fontSize: 13, fontWeight: "900" }}>Баланс: {user.balance} ₽</Text>
                      <TouchableOpacity
                        onPress={() => { setDrawerOpen(false); setShowTopup(true); setScreen("cabinet"); }}
                        style={{ backgroundColor: T.accent, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}
                      >
                        <Text style={{ color: "#fff", fontSize: 11, fontWeight: "900" }}>+ Пополнить</Text>
                      </TouchableOpacity>
                    </View>
                  </View>`;

if (c.includes(oldInfo)) {
  c = c.replace(oldInfo, newInfo);
} else {
  c = c.replace(
    /\{prettyPhone\(user\.phone\)\} • Баланс: \{user\.balance\} ₽<\/Text><\/View>/,
    `{prettyPhone(user.phone)}</Text><View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}><Text style={{ color: T.price, fontSize: 13, fontWeight: "900" }}>Баланс: {user.balance} ₽</Text><TouchableOpacity onPress={() => { setDrawerOpen(false); setShowTopup(true); setScreen("cabinet"); }} style={{ backgroundColor: T.accent, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}><Text style={{ color: "#fff", fontSize: 11, fontWeight: "900" }}>+ Пополнить</Text></TouchableOpacity></View></View>`
  );
  c = c.replace(
    '<View><Text style={{ color: T.text, fontWeight: "900", fontSize: 16 }}>{user.name}</Text>',
    '<View style={{ flex: 1 }}><Text style={{ color: T.text, fontWeight: "900", fontSize: 16 }} numberOfLines={1}>{user.name}</Text>'
  );
}

// 2. Добавляем пункт "Настройки" в боковое меню и состояние уведомлений
c = c.replace(
  'const [showTopup, setShowTopup] = useState(false);',
  'const [showTopup, setShowTopup] = useState(false);\n  const [pushOn, setPushOn] = useState(true);'
);

const themeBtnStr = 'Включить светлую тему" : "Включить тёмную тему"}</Text>\n            </TouchableOpacity>';
if (c.includes(themeBtnStr) && !c.includes('>Настройки<')) {
  c = c.replace(
    themeBtnStr,
    themeBtnStr + `\n            <TouchableOpacity onPress={() => { setDrawerOpen(false); setScreen("settings" as any); }} style={[st.drawerItem, { borderBottomColor: T.border }]}>\n              <Ionicons name="settings-outline" size={21} color="#38BDF8" />\n              <Text style={[st.drawerTxt, { color: T.text }]}>Настройки</Text>\n            </TouchableOpacity>`
  );
}

fs.writeFileSync("App.tsx", c);
console.log("DRAWER PART 1 OK!");
