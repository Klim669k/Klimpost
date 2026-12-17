const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(
  /Мои объявления и архив<\/Text>\s*<\/TouchableOpacity>/,
  `Мои объявления</Text>\n            </TouchableOpacity>\n            <TouchableOpacity onPress={() => { setMenuOpen(false); setCabTab("archive"); setScreen("cabinet"); }} style={[st.drawerItem, { borderBottomColor: T.border }]}>\n              <Ionicons name="archive-outline" size={21} color="#64748B" />\n              <Text style={[st.drawerTxt, { color: T.text }]}>Архив</Text>\n            </TouchableOpacity>`
);

const oldCatsHeader = `<Text style={{ color: T.sub, fontSize: 12, fontWeight: "800", marginTop: 14, marginBottom: 6 }}>РАЗДЕЛЫ</Text>`;
const newCatsHeader = `<Text style={{ color: T.sub, fontSize: 12, fontWeight: "800", marginTop: 14, marginBottom: 6 }}>РАЗДЕЛЫ</Text>
            <TouchableOpacity onPress={() => { setMenuOpen(false); setSelCat("all"); setSelSub("Все"); setScreen("home"); }} style={[st.drawerItem, { borderBottomColor: T.border }]}>
              <Ionicons name="apps-outline" size={20} color={T.accent} />
              <Text style={[st.drawerTxt, { color: T.text }]}>Все объявления</Text>
            </TouchableOpacity>`;

if (c.includes(oldCatsHeader) && !c.includes(">Все объявления<")) {
  c = c.replace(oldCatsHeader, newCatsHeader);
}

fs.writeFileSync("App.tsx", c);
console.log("ALL PHOTO & MENU UPDATES OK!");
