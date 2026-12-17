const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

const myPosts = `<Text style={{ color: T.text, fontSize: 17, fontWeight: "900", marginBottom: 8 }}>Мои объявления</Text>
              <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
                <TouchableOpacity onPress={() => setCabTab("active")} style={[st.topBtn, { backgroundColor: cabTab === "active" ? T.accent : T.card, borderColor: T.border }]}>
                  <Text style={{ color: cabTab === "active" ? "#fff" : T.text, fontWeight: "800" }}>Активные ({posts.filter(p => p.phone === user.phone && !p.archived).length})</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setCabTab("archive")} style={[st.topBtn, { backgroundColor: cabTab === "archive" ? "#64748B" : T.card, borderColor: T.border }]}>
                  <Text style={{ color: cabTab === "archive" ? "#fff" : T.text, fontWeight: "800" }}>Архив ({posts.filter(p => p.phone === user.phone && p.archived).length})</Text>
                </TouchableOpacity>
              </View>
              {posts.filter(p => p.phone === user.phone && (cabTab === "archive" ? p.archived : !p.archived)).map(p => (
                <View key={p.id} style={[st.card, { backgroundColor: T.card, borderColor: T.border, borderWidth: 1 }]}>
                  <Text style={{ color: T.text, fontWeight: "800", fontSize: 15 }}>{p.title}</Text>
                  <Text style={{ color: T.price, fontWeight: "900", marginTop: 2 }}>{p.price}</Text>
                  {cabTab === "active" ? (
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
                      <TouchableOpacity onPress={() => postAction(p.id, "top")} style={{ backgroundColor: "#0284C7", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}>
                        <Text style={{ color: "#fff", fontSize: 11, fontWeight: "700" }}>В топ • 100 ₽</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => postAction(p.id, "highlight")} style={{ backgroundColor: "#D97706", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}>
                        <Text style={{ color: "#fff", fontSize: 11, fontWeight: "700" }}>Выделить • 150 ₽</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => postAction(p.id, "archive")} style={{ backgroundColor: "#475569", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}>
                        <Text style={{ color: "#fff", fontSize: 11, fontWeight: "700" }}>Неактуально (В архив)</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity onPress={() => postAction(p.id, "restore")} style={{ marginTop: 10, backgroundColor: T.accent, padding: 8, borderRadius: 8, alignItems: "center" }}>
                      <Text style={{ color: "#fff", fontWeight: "800", fontSize: 12 }}>Опубликовать снова</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}`;

c = c.replace("{/* SLOT_POSTS */}", myPosts);

if (!c.includes("pickerModal?.title")) {
  c = c.replace('</SafeAreaView>', `<Modal visible={!!pickerModal} transparent animationType="slide">
        <View style={{ flex: 1, backgroundColor: "#000000aa", justifyContent: "flex-end" }}>
          <View style={{ backgroundColor: T.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, maxHeight: "75%" }}>
            <View style={[st.rowBetween, { marginBottom: 12 }]}>
              <Text style={{ color: T.text, fontSize: 18, fontWeight: "900" }}>{pickerModal?.title}</Text>
              <TouchableOpacity onPress={() => setPickerModal(null)}><Ionicons name="close" size={24} color={T.sub} /></TouchableOpacity>
            </View>
            <ScrollView>
              {(pickerModal?.items || []).map((item) => (
                <TouchableOpacity key={item} onPress={() => { pickerModal?.onSelect(item); setPickerModal(null); }} style={{ paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: T.border }}>
                  <Text style={{ color: T.text, fontSize: 15, fontWeight: "700" }}>{item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>`);
}

if (!c.includes("selectBox:")) {
  c = c.replace(
    'drawerItem: {',
    'selectBox: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 12, marginBottom: 10 },\n  drawerItem: {'
  );
}

fs.writeFileSync("App.tsx", c);
console.log("CAB 3 OK");
