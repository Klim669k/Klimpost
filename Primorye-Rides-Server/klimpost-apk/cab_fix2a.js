const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");
const sq = String.fromCharCode(91) + "1, 1" + String.fromCharCode(93);
const p2a = `<View style={{ backgroundColor: T.card, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: T.border, marginBottom: 12 }}>
  <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 }}>
    <TouchableOpacity onPress={async () => {
      if (user.avatar) { setFullPhoto(user.avatar); return; }
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: ${sq} as any, quality: 0.4, base64: true });
      if (!res.canceled && res.assets && res.assets) {
        const imgData = res.assets.base64 ? ("data:image/jpeg;base64," + res.assets.base64) : res.assets.uri;
        const upd = { ...user, avatar: imgData };
        setUser(upd);
        await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(upd));
        fetch(SERVER_URL + "/api/user/update", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: user.phone, name: upd.name, city: upd.city, avatar: imgData }) }).catch(() => {});
      }
    }}>
      {user.avatar ? (
        <View style={{ alignItems: "center" }}>
          <Image source={{ uri: user.avatar }} style={{ width: 66, height: 66, borderRadius: 33, borderWidth: 2, borderColor: T.accent }} />
          <TouchableOpacity onPress={async () => {
            const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: ${sq} as any, quality: 0.4, base64: true });
            if (!res.canceled && res.assets && res.assets) {
              const imgData = res.assets.base64 ? ("data:image/jpeg;base64," + res.assets.base64) : res.assets.uri;
              const upd = { ...user, avatar: imgData };
              setUser(upd);
              await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(upd));
              fetch(SERVER_URL + "/api/user/update", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: user.phone, name: upd.name, city: upd.city, avatar: imgData }) }).catch(() => {});
            }
          }} style={{ marginTop: 4, backgroundColor: T.bg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
            <Text style={{ color: T.accent, fontSize: 11, fontWeight: "800" }}>Сменить</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: T.accent, justifyContent: "center", alignItems: "center", padding: 4 }}>
          <Ionicons name="camera" size={22} color="#fff" />
          <Text style={{ color: "#fff", fontSize: 9, fontWeight: "900", textAlign: "center", marginTop: 2 }}>Добавить{"\\n"}фото</Text>
        </View>
      )}
    </TouchableOpacity>
    <View style={{ flex: 1 }}>
      <Text style={{ color: T.text, fontWeight: "900", fontSize: 17 }}>{user.name}</Text>
      <Text style={{ color: T.accent, fontWeight: "700", fontSize: 13 }}>{prettyPhone(user.phone)}</Text>
      <Text style={{ color: T.sub, fontSize: 12 }}>📍 {user.city || "Приморский край"}</Text>
    </View>
  </View>
  <View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
    <TouchableOpacity onPress={() => { setEditName(user.name); setEditCity(user.city || "г. Уссурийск"); setEditProfile(!editProfile); }} style={{ flex: 1, backgroundColor: T.bg, borderWidth: 1, borderColor: T.border, padding: 10, borderRadius: 10, alignItems: "center" }}>
      <Text style={{ color: T.text, fontWeight: "800", fontSize: 13 }}>✏️ Редактировать профиль</Text>
    </TouchableOpacity>
    <TouchableOpacity onPress={logoutUser} style={{ backgroundColor: "#EF444422", borderWidth: 1, borderColor: "#EF4444", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, alignItems: "center" }}>
      <Text style={{ color: "#EF4444", fontWeight: "900", fontSize: 13 }}>Выйти</Text>
    </TouchableOpacity>
  </View>
  {editProfile && (
    <View style={{ backgroundColor: T.bg, padding: 10, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: T.border }}>
      <TextInput value={editName} onChangeText={setEditName} placeholder="Ваше имя или ник" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.card, color: T.text, borderColor: T.border, marginBottom: 8 }]} />
      <TextInput value={editCity} onChangeText={setEditCity} placeholder="Ваш город или село" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.card, color: T.text, borderColor: T.border, marginBottom: 8 }]} />
      <TouchableOpacity onPress={async () => {
        const upd = { ...user, name: editName.trim() || user.name, city: editCity.trim() || user.city };
        setUser(upd);
        await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(upd));
        fetch(SERVER_URL + "/api/user/update", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: user.phone, name: upd.name, city: upd.city, avatar: upd.avatar }) }).catch(() => {});
        setEditProfile(false);
        Alert.alert("Сохранено", "Данные профиля обновлены.");
      }} style={{ backgroundColor: T.accent, padding: 11, borderRadius: 10, alignItems: "center" }}>
        <Text style={{ color: "#fff", fontWeight: "900" }}>Сохранить профиль</Text>
      </TouchableOpacity>
    </View>
  )}
  <View style={[st.rowBetween, { backgroundColor: T.bg, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: T.border }]}>
    <View><Text style={{ color: T.sub, fontSize: 12 }}>Личный счёт</Text><Text style={{ color: T.price, fontSize: 20, fontWeight: "900" }}>{user.balance} ₽</Text></View>
    <TouchableOpacity onPress={() => setShowTopup(!showTopup)} style={{ backgroundColor: T.accent, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 }}>
      <Text style={{ color: "#fff", fontWeight: "900" }}>{showTopup ? "Скрыть" : "Пополнить"}</Text>
    </TouchableOpacity>
  </View>
  {showTopup && (
    <View style={{ marginTop: 10, backgroundColor: T.bg, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: T.border }}>
      <Text style={{ color: T.text, fontWeight: "800", marginBottom: 6 }}>Пополнение баланса (от 50 ₽)</Text>
      <TextInput value={topupAmt} onChangeText={setTopupAmt} keyboardType="numeric" placeholder="Введите сумму (минимум 50 ₽)" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.card, color: T.text, borderColor: T.border, marginBottom: 8 }]} />
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
        {["200", "300", "500"].map(v => (
          <TouchableOpacity key={v} onPress={() => setTopupAmt(v)} style={[st.topBtn, { backgroundColor: topupAmt === v ? T.accent : T.card, borderColor: T.border }]}>
            <Text style={{ color: topupAmt === v ? "#fff" : T.text, fontWeight: "900" }}>+{v} ₽</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity onPress={startTopup} style={{ backgroundColor: "#0284C7", padding: 13, borderRadius: 10, alignItems: "center" }}>
        <Text style={{ color: "#fff", fontWeight: "900" }}>Перейти к оплате (СБП) • {topupAmt || 0} ₽</Text>
      </TouchableOpacity>
    </View>
  )}
</View>/*CAB_PART_2B*/`;
c = c.replace("/*CAB_PART_B*/", p2a);
fs.writeFileSync("App.tsx", c);
console.log("CAB FIX 2A OK!");
