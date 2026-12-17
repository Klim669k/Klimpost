const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

const prof = `<View style={{ backgroundColor: T.card, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: T.border, marginBottom: 14 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <TouchableOpacity
                    onPress={async () => {
                      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.6 });
                      if (!res.canceled && res.assets && res.assets[0]) {
                        const upd = { ...user, avatar: res.assets[0].uri };
                        setUser(upd);
                        await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(upd));
                      }
                    }}
                  >
                    {user.avatar ? (
                      <Image source={{ uri: user.avatar }} style={{ width: 62, height: 62, borderRadius: 31 }} />
                    ) : (
                      <View style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: T.accent, justifyContent: "center", alignItems: "center" }}>
                        <Ionicons name="camera" size={26} color="#fff" />
                      </View>
                    )}
                  </TouchableOpacity>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: T.text, fontSize: 18, fontWeight: "900" }}>{user.name}</Text>
                    <Text style={{ color: T.accent, fontSize: 13, fontWeight: "700" }}>{prettyPhone(user.phone)}</Text>
                    <Text style={{ color: T.sub, fontSize: 12, marginTop: 2 }}>📍 {user.city || "Приморский край"}</Text>
                  </View>
                </View>

                <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
                  <TouchableOpacity
                    onPress={() => {
                      setEditName(user.name || "");
                      setEditCity(user.city || "г. Уссурийск");
                      setEditProfile(!editProfile);
                    }}
                    style={[st.topBtn, { backgroundColor: T.bg, borderColor: T.border }]}
                  >
                    <Ionicons name="create-outline" size={16} color={T.text} />
                    <Text style={{ color: T.text, fontWeight: "700", fontSize: 13 }}>Редактировать профиль</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={logoutUser} style={{ paddingHorizontal: 14, justifyContent: "center", borderRadius: 12, borderWidth: 1, borderColor: "#EF4444" }}>
                    <Text style={{ color: "#EF4444", fontWeight: "700", fontSize: 12 }}>Выйти</Text>
                  </TouchableOpacity>
                </View>

                {editProfile && (
                  <View style={{ backgroundColor: T.bg, padding: 12, borderRadius: 12, marginTop: 10 }}>
                    <Text style={{ color: T.sub, fontSize: 12, marginBottom: 4 }}>Имя или никнейм:</Text>
                    <TextInput value={editName} onChangeText={setEditName} placeholder="Введите имя/ник" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.card, color: T.text, borderColor: T.border, marginBottom: 8 }]} />
                    <Text style={{ color: T.sub, fontSize: 12, marginBottom: 4 }}>Ваш город или село:</Text>
                    <TextInput value={editCity} onChangeText={setEditCity} placeholder="Например: г. Уссурийск" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.card, color: T.text, borderColor: T.border, marginBottom: 10 }]} />
                    <TouchableOpacity
                      onPress={async () => {
                        const upd = { ...user, name: editName.trim() || user.name, city: editCity.trim() || user.city };
                        setUser(upd);
                        setEditProfile(false);
                        await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(upd));
                        Alert.alert("Сохранено", "Данные профиля обновлены.");
                      }}
                      style={{ backgroundColor: T.accent, padding: 11, borderRadius: 10, alignItems: "center" }}
                    >
                      <Text style={{ color: "#fff", fontWeight: "800" }}>Сохранить изменения</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <View style={{ backgroundColor: T.bg, padding: 12, borderRadius: 12, marginTop: 12 }}>
                  <View style={st.rowBetween}>
                    <View>
                      <Text style={{ color: T.sub, fontSize: 12 }}>Личный счёт</Text>
                      <Text style={{ color: T.price, fontSize: 20, fontWeight: "900" }}>{user.balance} ₽</Text>
                    </View>
                    <TouchableOpacity onPress={() => setShowTopup(!showTopup)} style={{ backgroundColor: T.accent, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10 }}>
                      <Text style={{ color: "#fff", fontWeight: "900", fontSize: 13 }}>{showTopup ? "Скрыть" : "Пополнить"}</Text>
                    </TouchableOpacity>
                  </View>

                  {showTopup && (
                    <View style={{ marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: T.border }}>
                      <Text style={{ color: T.sub, fontSize: 12, marginBottom: 6 }}>Введите сумму пополнения (минимум 50 ₽):</Text>
                      <TextInput
                        value={topupAmt}
                        onChangeText={(v) => setTopupAmt(v.replace(/\D/g, ""))}
                        placeholder="Сумма от 50 ₽"
                        keyboardType="numeric"
                        placeholderTextColor={T.sub}
                        style={[st.input, { backgroundColor: T.card, color: T.text, borderColor: T.border, marginBottom: 8 }]}
                      />
                      <View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
                        {["200", "300", "500"].map((preset) => (
                          <TouchableOpacity
                            key={preset}
                            onPress={() => setTopupAmt(preset)}
                            style={{ flex: 1, backgroundColor: T.card, paddingVertical: 8, borderRadius: 10, alignItems: "center", borderWidth: 1, borderColor: topupAmt === preset ? T.accent : T.border }}
                          >
                            <Text style={{ color: topupAmt === preset ? T.accent : T.text, fontWeight: "800", fontSize: 13 }}>+{preset} ₽</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                      <TouchableOpacity
                        onPress={() => {
                          const num = Number(topupAmt) || 0;
                          if (num < 50) { Alert.alert("Минимальная сумма", "Введите сумму от 50 ₽."); return; }
                          Alert.alert("ЮKassa СБП", "Счёт на " + num + " ₽ через СБП готов к подключению боевых ключей ЮKassa.");
                        }}
                        style={{ backgroundColor: "#0284C7", padding: 12, borderRadius: 10, alignItems: "center" }}
                      >
                        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 13 }}>Перейти к оплате {Number(topupAmt) || 0} ₽ (СБП)</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>`;

c = c.replace("{/* SLOT_PROFILE */}", prof);
fs.writeFileSync("App.tsx", c);
console.log("CAB 2 OK");
