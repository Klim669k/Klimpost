const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(
  /<Image key=\{i\} source=\{\{ uri: ph \}\} style=\{\{ width: 260, height: 190, borderRadius: 14, marginRight: 10 \}\} \/>/g,
  `<TouchableOpacity key={i} onPress={() => setFullPhoto(ph)}><Image source={{ uri: ph }} style={{ width: 260, height: 190, borderRadius: 14, marginRight: 10 }} /></TouchableOpacity>`
);

if (!c.includes("visible={!!fullPhoto}")) {
  c = c.replace('</SafeAreaView>', `<Modal visible={!!fullPhoto} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: "#000000ee", justifyContent: "center", alignItems: "center" }}>
          <TouchableOpacity
            onPress={() => setFullPhoto(null)}
            style={{ position: "absolute", top: 44, right: 20, zIndex: 10, backgroundColor: "#1E293B", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, flexDirection: "row", alignItems: "center", gap: 6 }}
          >
            <Ionicons name="close" size={22} color="#fff" />
            <Text style={{ color: "#fff", fontWeight: "800" }}>Закрыть</Text>
          </TouchableOpacity>
          {fullPhoto && (
            <Image source={{ uri: fullPhoto }} style={{ width: "96%", height: "80%", resizeMode: "contain" }} />
          )}
        </View>
      </Modal>
    </SafeAreaView>`);
}

fs.writeFileSync("App.tsx", c);
console.log("PHOTO PART 2 OK");
