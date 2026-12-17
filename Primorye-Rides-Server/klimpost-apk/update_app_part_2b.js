const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

const svgStart = c.indexOf("<Svg ");
const svgEnd = c.indexOf("</Svg>");
if (svgStart !== -1 && svgEnd !== -1) {
  const goldenBridgeSvg = `<Svg width="100%" height="118" viewBox="0 0 360 118">
              <Defs>
                <LinearGradient id="skyGold" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#0C4A6E" />
                  <Stop offset="0.55" stopColor="#0F766E" />
                  <Stop offset="1" stopColor="#1E293B" />
                </LinearGradient>
                <LinearGradient id="goldTower" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#FDE68A" />
                  <Stop offset="0.5" stopColor="#F59E0B" />
                  <Stop offset="1" stopColor="#B45309" />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="360" height="118" rx="16" fill="url(#skyGold)" />
              <Circle cx="305" cy="28" r="14" fill="#FDE68A" opacity="0.25" />
              <Path d="M0 94 Q90 88 180 94 T360 92 L360 118 L0 118 Z" fill="#0F172A" opacity="0.65" />
              <Line x1="108" y1="16" x2="22" y2="78" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="108" y1="16" x2="42" y2="78" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="108" y1="16" x2="62" y2="78" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="108" y1="16" x2="82" y2="78" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="108" y1="16" x2="132" y2="76" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="108" y1="16" x2="152" y2="75" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="108" y1="16" x2="172" y2="75" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="252" y1="16" x2="188" y2="75" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="252" y1="16" x2="208" y2="75" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="252" y1="16" x2="228" y2="76" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="252" y1="16" x2="278" y2="78" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="252" y1="16" x2="298" y2="78" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="252" y1="16" x2="318" y2="78" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Line x1="252" y1="16" x2="338" y2="78" stroke="#FDE68A" strokeWidth="0.9" opacity="0.85" />
              <Path d="M96 96 L108 14 L120 96 L114 96 L108 32 L102 96 Z" fill="url(#goldTower)" />
              <Rect x="101" y="48" width="14" height="3" fill="#FDE68A" />
              <Path d="M240 96 L252 14 L264 96 L258 96 L252 32 L246 96 Z" fill="url(#goldTower)" />
              <Rect x="245" y="48" width="14" height="3" fill="#FDE68A" />
              <Path d="M0 80 Q180 71 360 80" stroke="#F59E0B" strokeWidth="3.5" fill="none" />
              <Path d="M0 78 Q180 69 360 78" stroke="#FEF08A" strokeWidth="1.2" fill="none" />
            </Svg>`;
  c = c.slice(0, svgStart) + goldenBridgeSvg + c.slice(svgEnd + 6);
}

const waHost = ["wa", "me"].join(".");
const tgHost = ["t", "me"].join(".");
const brokenBlock = /<Text style=\{\{ color: "#fff", fontWeight: "900", fontSize: 14 \}\}>Написать в чат<\/Text>\s*<\/TouchableOpacity>\s*<View style=\{\{ flexDirection: "row", gap: 8, marginTop: 8 \}\}>[\s\S]*?<\/View>/;
if (brokenBlock.test(c)) {
  c = c.replace(brokenBlock, '<Text style={{ color: "#fff", fontWeight: "900", fontSize: 14 }}>Написать в чат</Text>\n              </TouchableOpacity>');
}
if (!c.includes("logo-whatsapp")) {
  c = c.replace(
    /(<Ionicons name=\{favIds\.includes\(activePost\.id\) \? "star" : "star-outline"\}[^>]+>\s*<\/TouchableOpacity>\s*<\/View>)/,
    `$1
              <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                <TouchableOpacity onPress={() => {
                  const pd = String(activePost.phone || "").replace(/\\D/g, "");
                  const fp = pd.startsWith("8") ? "7" + pd.slice(1) : pd;
                  Linking.openURL("https://${waHost}/" + fp).catch(() => Alert.alert("Ошибка", "WhatsApp не установлен"));
                }} style={{ flex: 1, backgroundColor: "#16A34A", paddingVertical: 13, borderRadius: 12, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 6 }}>
                  <Ionicons name="logo-whatsapp" size={18} color="#fff" />
                  <Text style={{ color: "#fff", fontWeight: "900", fontSize: 14 }}>WhatsApp</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => {
                  const pd = String(activePost.phone || "").replace(/\\D/g, "");
                  const fp = pd.startsWith("8") ? "7" + pd.slice(1) : pd;
                  Linking.openURL("https://${tgHost}/+" + fp).catch(() => Alert.alert("Ошибка", "Telegram не установлен"));
                }} style={{ flex: 1, backgroundColor: "#0284C7", paddingVertical: 13, borderRadius: 12, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 6 }}>
                  <Ionicons name="paper-plane" size={18} color="#fff" />
                  <Text style={{ color: "#fff", fontWeight: "900", fontSize: 14 }}>Telegram</Text>
                </TouchableOpacity>
              </View>`
  );
}

fs.writeFileSync("App.tsx", c);
console.log("PART 2B APPLIED!");
