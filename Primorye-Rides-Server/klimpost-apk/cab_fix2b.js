const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");
const p2b = `<Text style={{ color: T.text, fontSize: 17, fontWeight: "900", marginBottom: 8 }}>Мои объявления</Text>
<TextInput value={cabSearch} onChangeText={setCabSearch} placeholder="🔍 Найти в кабинете..." placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.card, color: T.text, borderColor: T.border, marginBottom: 10 }]} />
<View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
  <TouchableOpacity onPress={() => setCabTab("active")} style={[st.topBtn, { backgroundColor: cabTab === "active" ? T.accent : T.card, borderColor: T.border }]}>
    <Text style={{ color: cabTab === "active" ? "#fff" : T.text, fontWeight: "800" }}>Активные ({posts.filter(p => p.phone === user.phone && !p.archived).length})</Text>
  </TouchableOpacity>
  <TouchableOpacity onPress={() => setCabTab("archive")} style={[st.topBtn, { backgroundColor: cabTab === "archive" ? "#64748B" : T.card, borderColor: T.border }]}>
    <Text style={{ color: cabTab === "archive" ? "#fff" : T.text, fontWeight: "800" }}>Архив ({posts.filter(p => p.phone === user.phone && p.archived).length})</Text>
  </TouchableOpacity>
  <TouchableOpacity onPress={() => setCabTab("stats" as any)} style={[st.topBtn, { backgroundColor: cabTab === ("stats" as any) ? "#0284C7" : T.card, borderColor: T.border }]}>
    <Text style={{ color: cabTab === ("stats" as any) ? "#fff" : T.text, fontWeight: "800" }}>Статистика</Text>
  </TouchableOpacity>
</View>
{cabTab === ("stats" as any) ? (
  <View style={{ backgroundColor: T.card, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: T.border }}>
    <Text style={{ color: T.text, fontWeight: "900", fontSize: 16, marginBottom: 10 }}>Статистика объявлений</Text>
    <View style={[st.rowBetween, { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: T.border }]}>
      <Text style={{ color: T.sub }}>Всего размещено:</Text>
      <Text style={{ color: T.text, fontWeight: "900" }}>{posts.filter(p => p.phone === user.phone).length} шт.</Text>
    </View>
    <View style={[st.rowBetween, { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: T.border }]}>
      <Text style={{ color: T.sub }}>Актуальных:</Text>
      <Text style={{ color: T.accent, fontWeight: "900" }}>{posts.filter(p => p.phone === user.phone && !p.archived).length} шт.</Text>
    </View>
    <View style={[st.rowBetween, { paddingVertical: 8 }]}>
      <Text style={{ color: T.sub }}>Всего просмотров:</Text>
      <Text style={{ color: "#38BDF8", fontWeight: "900" }}>{posts.filter(p => p.phone === user.phone).reduce((acc, x) => acc + (x.views || 1), 0)} просм.</Text>
    </View>
  </View>
) : posts.filter(p => p.phone === user.phone && (cabTab === "archive" ? p.archived : !p.archived) && (!cabSearch.trim() || p.title.toLowerCase().includes(cabSearch.trim().toLowerCase()))).map(p => (
  <View key={p.id} style={[st.card, { backgroundColor: T.card, borderColor: T.border, borderWidth: 1 }]}>
    <Text style={{ color: T.text, fontWeight: "800", fontSize: 15 }}>{p.title}</Text>
    <Text style={{ color: T.price, fontWeight: "900", marginVertical: 4 }}>{p.price}</Text>
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
      {!p.archived && (
        <>
          <TouchableOpacity onPress={() => promotePost(p, "top")} style={{ backgroundColor: "#0284C7", paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8 }}>
            <Text style={{ color: "#fff", fontSize: 12, fontWeight: "800" }}>В топ • 100 ₽</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => promotePost(p, "hl")} style={{ backgroundColor: "#D97706", paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8 }}>
            <Text style={{ color: "#fff", fontSize: 12, fontWeight: "800" }}>Выделить • 150 ₽</Text>
          </TouchableOpacity>
        </>
      )}
      <TouchableOpacity onPress={() => toggleArchive(p)} style={{ backgroundColor: "#475569", paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8 }}>
        <Text style={{ color: "#fff", fontSize: 12, fontWeight: "800" }}>{p.archived ? "Вернуть из архива" : "Неактуально (В архив)"}</Text>
      </TouchableOpacity>
    </View>
  </View>
))}`;
c = c.replace("/*CAB_PART_2B*/", p2b);
fs.writeFileSync("App.tsx", c);
console.log("CAB FIX 2B OK!");
