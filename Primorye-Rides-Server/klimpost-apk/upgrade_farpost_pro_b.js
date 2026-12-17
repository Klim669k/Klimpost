const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. В карточке объявления добавляем кнопку "Подписаться на автора"
if (!c.includes("toggleSubAuthor(activePost.phone")) {
  c = c.replace(
    'Автор: {activePost.author}',
    'Автор: {activePost.author}'
  );
  c = c.replace(
    /(<Text style=\{\{ color: T\.sub, fontSize: 13, marginBottom: 10 \}\}>Автор: \{activePost\.author\}[^<]*<\/Text>)/,
    `$1
              <TouchableOpacity onPress={() => toggleSubAuthor(activePost.phone, activePost.author)} style={{ flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 6, backgroundColor: subPhones.some((x: any) => x.phone === String(activePost.phone || "").replace(/\\D/g, "")) ? T.accent : T.bg, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: T.border, marginBottom: 10 }}>
                <Ionicons name={subPhones.some((x: any) => x.phone === String(activePost.phone || "").replace(/\\D/g, "")) ? "notifications" : "notifications-outline"} size={15} color={subPhones.some((x: any) => x.phone === String(activePost.phone || "").replace(/\\D/g, "")) ? "#fff" : T.text} />
                <Text style={{ color: subPhones.some((x: any) => x.phone === String(activePost.phone || "").replace(/\\D/g, "")) ? "#fff" : T.text, fontSize: 12, fontWeight: "800" }}>
                  {subPhones.some((x: any) => x.phone === String(activePost.phone || "").replace(/\\D/g, "")) ? "Вы подписаны" : "Подписаться на продавца"}
                </Text>
              </TouchableOpacity>`
  );
}

// 2. Добавляем пункт "Подписки" в боковое меню и в Кабинет + экран "subs"
if (!c.includes('screen === "subs"')) {
  const subsScreen = `
      {screen === "subs" && (
        <ScrollView style={{ flex: 1, padding: 14 }}>
          <TouchableOpacity onPress={() => setScreen("cabinet")} style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 14 }}>
            <Ionicons name="arrow-back" size={22} color={T.text} />
            <Text style={{ color: T.text, fontSize: 20, fontWeight: "900" }}>Мои подписки ({subPhones.length})</Text>
          </TouchableOpacity>
          {subPhones.length === 0 ? (
            <View style={{ backgroundColor: T.card, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: T.border, alignItems: "center" }}>
              <Text style={{ color: T.sub, fontSize: 14, textAlign: "center" }}>У вас пока нет подписок. Откройте любое объявление и нажмите «Подписаться на продавца».</Text>
            </View>
          ) : (
            subPhones.map((sItem: any) => {
              const authorPosts = posts.filter((p: any) => !p.archived && String(p.phone || "").replace(/\\D/g, "") === sItem.phone);
              return (
                <View key={sItem.phone} style={{ backgroundColor: T.card, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: T.border, marginBottom: 10 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ color: T.text, fontSize: 16, fontWeight: "900" }}>{sItem.name}</Text>
                    <TouchableOpacity onPress={() => toggleSubAuthor(sItem.phone, sItem.name)} style={{ padding: 4 }}>
                      <Ionicons name="close" size={20} color={T.sub} />
                    </TouchableOpacity>
                  </View>
                  <Text style={{ color: "#D97706", fontSize: 12, fontWeight: "800", marginTop: 4 }}>Активных объявлений: {authorPosts.length}</Text>
                </View>
              );
            })
          )}
          <View style={{ height: 95 }} />
        </ScrollView>
      )}
`;
  c = c.replace('{screen === "rules" && (', subsScreen + '\n      {screen === "rules" && (');

  c = c.replace(
    '<Text style={{ color: T.sub, fontSize: 12 }}>Личный счёт</Text>',
    `<TouchableOpacity onPress={() => setScreen("subs")} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: T.bg, padding: 11, borderRadius: 12, borderWidth: 1, borderColor: T.border, marginBottom: 10 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Ionicons name="notifications-outline" size={18} color={T.accent} />
                <Text style={{ color: T.text, fontWeight: "800", fontSize: 14 }}>Мои подписки ({subPhones.length})</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={T.sub} />
            </TouchableOpacity>
            <Text style={{ color: T.sub, fontSize: 12 }}>Личный счёт</Text>`
  );
}

// 3. Добавляем шторку действий в стиле Farpost для своих объявлений (Поднять, Выделить, Супер VIP, Вернуть на публикацию, Удалить)
const farpostActionSheet = `
      <Modal visible={!!managePost} transparent animationType="slide" onRequestClose={() => setManagePost(null)}>
        <TouchableOpacity activeOpacity={1} onPress={() => setManagePost(null)} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" }}>
          <View style={{ backgroundColor: T.card, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 18 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <Text style={{ color: T.text, fontSize: 17, fontWeight: "900", flex: 1 }} numberOfLines={1}>{managePost?.title}</Text>
              <TouchableOpacity onPress={() => setManagePost(null)}><Ionicons name="close" size={24} color={T.sub} /></TouchableOpacity>
            </View>
            <Text style={{ color: T.sub, fontSize: 12, marginBottom: 12 }}>👁 Просмотров: {managePost?.views || 1} • {managePost?.archived ? "Устарело (в архиве)" : "Опубликовано"}</Text>

            <TouchableOpacity onPress={() => { const p = managePost; setManagePost(null); setActivePost(p); setEditMode(true); setScreen("detail"); }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: T.border, flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Ionicons name="pencil-outline" size={20} color={T.text} />
              <Text style={{ color: T.text, fontSize: 15, fontWeight: "700" }}>Редактировать</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => {
              const updated = posts.map((x: any) => x.id === managePost.id ? { ...x, archived: !x.archived, createdAt: Date.now() } : x);
              setPosts(updated);
              AsyncStorage.setItem("klimpost_posts_v5", JSON.stringify(updated)).catch(() => {});
              setManagePost(null);
              Alert.alert("Готово", managePost.archived ? "Объявление возвращено на публикацию!" : "Объявление снято в архив.");
            }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: T.border, flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Ionicons name="time-outline" size={20} color="#0284C7" />
              <Text style={{ color: "#0284C7", fontSize: 15, fontWeight: "800" }}>{managePost?.archived ? "Вернуть на публикацию" : "Снять с публикации (в архив)"}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => { const p = managePost; setManagePost(null); promotePost(p, "top"); }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: T.border, flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Ionicons name="arrow-up-circle-outline" size={20} color={T.accent} />
              <Text style={{ color: T.text, fontSize: 15, fontWeight: "700" }}>Поднять в ТОП • 100 ₽</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => { const p = managePost; setManagePost(null); promotePost(p, "hl"); }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: T.border, flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Ionicons name="color-wand-outline" size={20} color="#D97706" />
              <Text style={{ color: T.text, fontSize: 15, fontWeight: "700" }}>Выделить цветом • 100 ₽</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => { const p = managePost; setManagePost(null); promotePost(p, "vip"); }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: T.border, flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Ionicons name="ribbon-outline" size={20} color="#0F766E" />
              <Text style={{ color: "#0F766E", fontSize: 15, fontWeight: "800" }}>Супер VIP (приклеить вверх) • 150 ₽</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => {
              const updated = posts.filter((x: any) => x.id !== managePost.id);
              setPosts(updated);
              AsyncStorage.setItem("klimpost_posts_v5", JSON.stringify(updated)).catch(() => {});
              setManagePost(null);
              Alert.alert("Удалено", "Объявление удалено.");
            }} style={{ paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
              <Text style={{ color: "#EF4444", fontSize: 15, fontWeight: "700" }}>Удалить объявление</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
`;

if (!c.includes("managePost")) {
  c = c.replace("</SafeAreaView>", farpostActionSheet + "\n    </SafeAreaView>");
}

// Подключаем открытие этой шторки при нажатии на карточку своего объявления в Кабинете
c = c.replace(
  /onPress=\{\(\) => promotePost\(p, "top"\)\}/g,
  'onPress={() => setManagePost(p)}'
);

fs.writeFileSync("App.tsx", c);
console.log("PART 2B (SUBSCRIPTIONS + FARPOST ACTION SHEET) OK!");
