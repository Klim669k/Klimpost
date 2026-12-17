const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. В форме подачи объявления даём выбрать "Главное фото" нажатием на любую загруженную миниатюру
const oldPhotosList = `{addPhotos.map((uri, idx) => (
                <View key={idx} style={{ position: "relative" }}>
                  <Image source={{ uri }} style={{ width: 66, height: 66, borderRadius: 10 }} />
                  <TouchableOpacity onPress={() => setAddPhotos(addPhotos.filter((_, i) => i !== idx))} style={{ position: "absolute", top: -6, right: -6, backgroundColor: "#EF4444", width: 20, height: 20, borderRadius: 10, justifyContent: "center", alignItems: "center" }}>
                    <Text style={{ color: "#fff", fontSize: 11, fontWeight: "900" }}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}`;

const newPhotosList = `{addPhotos.map((uri, idx) => (
                <TouchableOpacity key={idx} onPress={() => {
                  if (idx > 0) {
                    const reordered = new Array(uri).concat(addPhotos.filter((_, i) => i !== idx));
                    setAddPhotos(reordered);
                  }
                }} style={{ position: "relative" }}>
                  <Image source={{ uri }} style={{ width: 74, height: 74, borderRadius: 10, borderWidth: idx === 0 ? 2 : 0, borderColor: "#F59E0B" }} />
                  {idx === 0 ? (
                    <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#F59E0B", borderBottomLeftRadius: 8, borderBottomRightRadius: 8, paddingVertical: 2 }}>
                      <Text style={{ color: "#fff", fontSize: 9, fontWeight: "900", textAlign: "center" }}>★ Главное</Text>
                    </View>
                  ) : (
                    <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "rgba(15,23,42,0.65)", borderBottomLeftRadius: 8, borderBottomRightRadius: 8, paddingVertical: 2 }}>
                      <Text style={{ color: "#fff", fontSize: 8, fontWeight: "700", textAlign: "center" }}>Сделать глав.</Text>
                    </View>
                  )}
                  <TouchableOpacity onPress={() => setAddPhotos(addPhotos.filter((_, i) => i !== idx))} style={{ position: "absolute", top: -6, right: -6, backgroundColor: "#EF4444", width: 20, height: 20, borderRadius: 10, justifyContent: "center", alignItems: "center" }}>
                    <Text style={{ color: "#fff", fontSize: 11, fontWeight: "900" }}>×</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}`;

c = c.replace(oldPhotosList, newPhotosList);

// 2. Показываем главное фото (и счётчик фото, если их несколько) прямо в карточках ленты объявлений
const feedPhotoBlock = `{Array.isArray(p.photos) && p.photos.length > 0 && (
                <View style={{ position: "relative", marginBottom: 8 }}>
                  <Image source={{ uri: p.photos.at(0) }} style={{ width: "100%", height: 165, borderRadius: 12, backgroundColor: "#CBD5E1" }} resizeMode="cover" />
                  {p.photos.length > 1 && (
                    <View style={{ position: "absolute", bottom: 8, right: 8, backgroundColor: "rgba(15,23,42,0.75)", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, flexDirection: "row", alignItems: "center", gap: 4 }}>
                      <Ionicons name="camera" size={12} color="#fff" />
                      <Text style={{ color: "#fff", fontSize: 11, fontWeight: "800" }}>{p.photos.length}</Text>
                    </View>
                  )}
                </View>
              )}
              `;

c = c.replaceAll(
  '<View style={st.rowBetween}>\n                <View style={{ flex: 1 }}>',
  feedPhotoBlock + '<View style={st.rowBetween}>\n                <View style={{ flex: 1 }}>'
);

c = c.replaceAll(
  '<View style={st.rowBetween}>\n                <Text style={{ color: p.highlight ? "#0F172A" : T.text, fontWeight: "900", fontSize: 15, flex: 1 }}>{p.title}</Text>',
  feedPhotoBlock + '<View style={st.rowBetween}>\n                <Text style={{ color: p.highlight ? "#0F172A" : T.text, fontWeight: "900", fontSize: 15, flex: 1 }}>{p.title}</Text>'
);

fs.writeFileSync("App.tsx", c);
console.log("FEED PHOTOS & MAIN PHOTO SELECTOR READY!");
