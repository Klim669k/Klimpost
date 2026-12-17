const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

if (!c.includes("const [fullPhoto")) {
  c = c.replace(
    'const [pickerModal, setPickerModal] = useState<{ title: string; items: string[]; onSelect: (v: string) => void } | null>(null);',
    `const [pickerModal, setPickerModal] = useState<{ title: string; items: string[]; onSelect: (v: string) => void } | null>(null);
  const [fullPhoto, setFullPhoto] = useState<string | null>(null);`
  );
}

c = c.replace(
  /allowsMultipleSelection:\s*true,?/g,
  'allowsEditing: true, aspect: [4, 3],'
);

c = c.replace(
  `{fPhotos.map((uri, i) => (
                <Image key={i} source={{ uri }} style={{ width: 80, height: 80, borderRadius: 10, marginRight: 8 }} />
              ))}`,
  `{fPhotos.map((uri, i) => (
                <View key={i} style={{ marginRight: 10, position: "relative" }}>
                  <TouchableOpacity onPress={() => setFullPhoto(uri)}>
                    <Image source={{ uri }} style={{ width: 84, height: 84, borderRadius: 10, borderWidth: 1, borderColor: T.border }} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setFPhotos(fPhotos.filter((_, idx) => idx !== i))}
                    style={{ position: "absolute", top: -6, right: -6, backgroundColor: "#EF4444", width: 22, height: 22, borderRadius: 11, justifyContent: "center", alignItems: "center" }}
                  >
                    <Ionicons name="close" size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
              ))}`
);

c = c.replace(
  `const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.6 });`,
  `const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect:, quality: 0.7 });`
);

c = c.replace(
  `<View style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: T.accent, justifyContent: "center", alignItems: "center" }}>
                        <Ionicons name="camera" size={26} color="#fff" />
                      </View>`,
  `<View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: T.accent, justifyContent: "center", alignItems: "center", padding: 4 }}>
                        <Ionicons name="camera" size={22} color="#fff" />
                        <Text style={{ color: "#fff", fontSize: 9, fontWeight: "900", textAlign: "center", marginTop: 2 }}>Добавить{"\\n"}фото</Text>
                      </View>`
);

fs.writeFileSync("App.tsx", c);
console.log("PHOTO PART 1 OK");
