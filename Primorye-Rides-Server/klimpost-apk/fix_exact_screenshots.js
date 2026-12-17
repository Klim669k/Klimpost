const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Возвращаем точный верхний отступ от часов/статус-бара на Android (как на скриншоте 17:02)
c = c.replace(
  'paddingHorizontal: 14, paddingTop: 10, paddingBottom: 10, backgroundColor: C.card',
  'paddingHorizontal: 14, paddingTop: (StatusBar.currentHeight || 30) + 8, paddingBottom: 10, backgroundColor: C.card'
);

// 2. Заменяем боковое меню на точный макет из ваших скриншотов (image_hHgxOw.png / image_29m_Wp.png)
const oldDrawerStart = c.indexOf("{/* БОКОВОЕ МЕНЮ");
const oldDrawerEnd = c.indexOf("{/* ШТОРКА УПРАВЛЕНИЯ");
if (oldDrawerStart !== -1 && oldDrawerEnd !== -1) {
  const exactDrawer = `{/* БОКОВОЕ МЕНЮ 1-В-1 КАК НА ВАШЕМ СКРИНШОТЕ */}
      <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={() => setDrawerOpen(false)}>
        <View style={{ flex: 1, flexDirection: "row", backgroundColor: "rgba(0,0,0,0.5)" }}>
          <View {...swipeLeft.panHandlers} style={{ width: 285, backgroundColor: C.card, paddingTop: (StatusBar.currentHeight || 30) + 14, paddingHorizontal: 16 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: C.border }}>
              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("none"); setTab("cab"); }} style={{ flexDirection: "row", alignItems: "center", gap: 11, flex: 1 }}>
                {user && user.avatar ? (
                  <Image source={{ uri: user.avatar }} style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 1.5, borderColor: C.teal }} />
                ) : (
                  <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.teal, alignItems: "center", justifyContent: "center" }}>
                    <Ionicons name="person" size={24} color="#fff" />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={{ color: C.text, fontSize: 16, fontWeight: "900" }} numberOfLines={1}>{user ? (user.name || "Пользователь") : "Войти в кабинет"}</Text>
                  <Text style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>{user ? prettyPhone(user.phone) : "Нажмите для входа"}</Text>
                </View>
              </TouchableOpacity>
              {user && (
                <TouchableOpacity onPress={async () => { setUser(null); setDrawerOpen(false); await AsyncStorage.removeItem("kp_user"); }} style={{ padding: 6 }}>
                  <Ionicons name="log-out-outline" size={22} color={C.sub} />
                </TouchableOpacity>
              )}
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("none"); setTab("cab"); setShowTopup(true); }} style={{ flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="wallet-outline" size={21} color={C.green} />
                <View>
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Пополнить счёт</Text>
                  <Text style={{ color: C.green, fontSize: 12, fontWeight: "800" }}>Баланс: {user ? (user.balance || 0) : 0} ₽</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("none"); setTab("cab"); }} style={{ flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="list-outline" size={21} color="#38BDF8" />
                <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Мои объявления</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("subs"); }} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 13 }}>
                  <Ionicons name="notifications-outline" size={21} color={C.green} />
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Мои подписки</Text>
                </View>
                {subPhones.length > 0 && <Text style={{ color: C.sub, fontWeight: "800", fontSize: 13 }}>{subPhones.length}</Text>}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("favs"); }} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 13 }}>
                  <Ionicons name="star-outline" size={21} color="#F59E0B" />
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Избранное</Text>
                </View>
                {favIds.length > 0 && <Text style={{ color: C.sub, fontWeight: "800", fontSize: 13 }}>{favIds.length}</Text>}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("none"); setTab("feed"); }} style={{ flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="search-outline" size={21} color="#38BDF8" />
                <Text style={{ color: "#38BDF8", fontSize: 15, fontWeight: "800" }}>Искать объявления</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("none"); setTab("add"); }} style={{ flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="add-circle-outline" size={21} color={C.sub} />
                <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Добавить объявление</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setStepDist(null); setLocSearch(""); setLocModal(true); }} style={{ flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="location-outline" size={21} color={C.green} />
                <View>
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Изменить город или район</Text>
                  <Text style={{ color: C.sub, fontSize: 12 }}>{selVil ? selVil : (selDist === "Все районы" ? "Весь Приморский край" : selDist)}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); Alert.alert("Поддержка Климпост", "По всем вопросам работы сервиса: +7 (918) 892-80-69 (WhatsApp / Telegram)"); }} style={{ flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="chatbox-ellipses-outline" size={21} color="#818CF8" />
                <View>
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Написать разработчикам</Text>
                  <Text style={{ color: C.sub, fontSize: 11 }}>Версия 1.2.0 • Приморский край</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("rules"); }} style={{ flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="help-circle-outline" size={21} color={C.sub} />
                <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Справка и правила</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { const next = !dark; setDark(next); AsyncStorage.setItem("kp_theme", next ? "dark" : "light").catch(() => {}); }} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 14 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 13 }}>
                  <Ionicons name={dark ? "sunny-outline" : "moon-outline"} size={21} color="#F59E0B" />
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>{dark ? "Тема: Тёмная" : "Тема: Светлая"}</Text>
                </View>
                <Text style={{ color: C.green, fontWeight: "900", fontSize: 13 }}>Сменить</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setDrawerOpen(false)} />
        </View>
      </Modal>

      `;
  c = c.slice(0, oldDrawerStart) + exactDrawer + c.slice(oldDrawerEnd);
}

fs.writeFileSync("App.tsx", c);
console.log("EXACT HEADER SPACING & DRAWER RESTORED!");
