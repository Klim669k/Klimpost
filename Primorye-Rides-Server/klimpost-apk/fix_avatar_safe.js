const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

const target = `{user.avatar ? (
                      <Image source={{ uri: user.avatar }} style={{ width: 62, height: 62, borderRadius: 31 }} />
                    ) : (`;

if (c.includes(target)) {
  c = c.replace(
    `onPress={async () => {
                      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect:, quality: 0.7 });`,
    `onPress={async () => {
                      if (user.avatar) { setFullPhoto(user.avatar); return; }
                      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect:, quality: 0.7 });`
  );
  c = c.replace(
    `{user.avatar ? (
                      <Image source={{ uri: user.avatar }} style={{ width: 62, height: 62, borderRadius: 31 }} />`,
    `{user.avatar ? (
                      <View style={{ alignItems: "center" }}>
                        <Image source={{ uri: user.avatar }} style={{ width: 66, height: 66, borderRadius: 33, borderWidth: 2, borderColor: T.accent }} />
                        <TouchableOpacity
                          onPress={async () => {
                            const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect:, quality: 0.7 });
                            if (!res.canceled && res.assets && res.assets[0]) {
                              const upd = { ...user, avatar: res.assets[0].uri };
                              setUser(upd);
                              await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(upd));
                            }
                          }}
                          style={{ marginTop: 4 }}
                        >
                          <Text style={{ color: T.accent, fontSize: 11, fontWeight: "800" }}>Сменить</Text>
                        </TouchableOpacity>
                      </View>`
  );
  fs.writeFileSync("App.tsx", c);
  console.log("AVATAR FULLSCREEN READY!");
} else {
  console.log("ALREADY UPDATED OR CHECK LINE");
}
