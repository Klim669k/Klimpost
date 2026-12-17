const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(
  '<TouchableOpacity onPress={() => Linking.openURL("tel:+" + fmtPhone(activePost.phone))} style={{ backgroundColor: C.green, paddingVertical: 14, borderRadius: 12, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8 }}>\n              <Ionicons name="call" size={18} color="#fff" />\n              <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>Позвонить • {prettyPhone(activePost.phone)}</Text>\n            </TouchableOpacity>',
  '<TouchableOpacity onPress={() => { if (!user) { setSubView("none"); setTab("cab"); return; } Linking.openURL("tel:+" + fmtPhone(activePost.phone)); }} style={{ backgroundColor: C.green, paddingVertical: 14, borderRadius: 12, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8 }}>\n              <Ionicons name="call" size={18} color="#fff" />\n              <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{user ? ("Позвонить • " + prettyPhone(activePost.phone)) : "Показать телефон"}</Text>\n            </TouchableOpacity>'
);

c = c.replace(
  'onPress={() => Linking.openURL("https://" + waHost + "/" + fmtPhone(activePost.phone)).catch(() => Alert.alert("Ошибка", "WhatsApp не установлен"))}',
  'onPress={() => { if (!user) { setSubView("none"); setTab("cab"); return; } Linking.openURL("https://" + waHost + "/" + fmtPhone(activePost.phone)).catch(() => Alert.alert("Ошибка", "WhatsApp не установлен")); }}'
);

c = c.replace(
  'onPress={() => Linking.openURL("https://" + tgHost + "/+" + fmtPhone(activePost.phone)).catch(() => Alert.alert("Ошибка", "Telegram не установлен"))}',
  'onPress={() => { if (!user) { setSubView("none"); setTab("cab"); return; } Linking.openURL("https://" + tgHost + "/+" + fmtPhone(activePost.phone)).catch(() => Alert.alert("Ошибка", "Telegram не установлен")); }}'
);

fs.writeFileSync("App.tsx", c);
console.log("GUEST PHONE PROTECTION APPLIED!");
