const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(
  'import { WebView } from "react-native-webview";',
  'import MapView, { Marker } from "react-native-maps";'
);

const startIdx = c.indexOf('{screen === "map" && (');
const endIdx = c.indexOf('{screen === "add" && (');

if (startIdx !== -1 && endIdx !== -1) {
  const nativeMapBlock = `{screen === "map" && (
        <View style={{ flex: 1 }}>
          <View style={[st.rowBetween, { backgroundColor: T.card, paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: T.border }]}>
            <TouchableOpacity onPress={() => setScreen("home")} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Ionicons name="arrow-back" size={20} color={T.text} />
              <Text style={{ color: T.text, fontWeight: "800" }}>Список</Text>
            </TouchableOpacity>
            <Text style={{ color: T.sub, fontSize: 12, fontWeight: "700" }}>Карта Приморья ({filteredPosts.length})</Text>
          </View>
          <MapView
            style={{ flex: 1 }}
            initialRegion={{ latitude: 44.1, longitude: 132.35, latitudeDelta: 2.4, longitudeDelta: 2.4 }}
          >
            {filteredPosts.map(p => (
              <Marker
                key={p.id}
                coordinate={{ latitude: Number(p.lat) || 43.9, longitude: Number(p.lng) || 132.0 }}
                onPress={() => { setActivePost(p); setScreen("detail"); }}
              >
                <View style={{ backgroundColor: "#10B981", paddingHorizontal: 9, paddingVertical: 5, borderRadius: 12, borderWidth: 2, borderColor: "#fff" }}>
                  <Text style={{ color: "#fff", fontWeight: "900", fontSize: 12 }}>{p.price}</Text>
                </View>
              </Marker>
            ))}
          </MapView>
          <View style={{ position: "absolute", bottom: 12, left: 0, right: 0 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12 }}>
              {filteredPosts.map(p => (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => { setActivePost(p); setScreen("detail"); }}
                  style={{ width: 250, backgroundColor: T.card, padding: 12, borderRadius: 14, marginRight: 10, borderWidth: 1, borderColor: T.border }}
                >
                  <Text style={{ color: T.accent, fontSize: 11, fontWeight: "700" }} numberOfLines={1}>{p.village} • {p.sub}</Text>
                  <Text style={{ color: T.text, fontSize: 14, fontWeight: "800", marginTop: 2 }} numberOfLines={1}>{p.title}</Text>
                  <Text style={{ color: T.price, fontSize: 16, fontWeight: "900", marginTop: 4 }}>{p.price}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      )}

      `;
  c = c.slice(0, startIdx) + nativeMapBlock + c.slice(endIdx);
  fs.writeFileSync("App.tsx", c);
  console.log("NATIVE FARPOST-STYLE MAP READY!");
} else {
  console.log("BLOCK NOT FOUND");
}
