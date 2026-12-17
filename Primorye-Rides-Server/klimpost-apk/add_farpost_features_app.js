const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Добавляем кнопку Telegram рядом с WhatsApp в детальном просмотре объявления
const waButtonRegex = /<TouchableOpacity[^>]*onPress=\{\(\)\s*=>\s*Linking\.openURL\([^)]*wa\.me[^)]*\)\}[^>]*>[\s\S]*?<\/TouchableOpacity>/;
const matchWa = c.match(waButtonRegex);

if (matchWa && !c.includes("tg://resolve")) {
  const waBtn = matchWa.at(0);
  const tgBtn = `
              <TouchableOpacity
                onPress={() => {
                  const pDigits = String(selPost.phone || "").replace(/\\D/g, "");
                  const fmtP = pDigits.startsWith("8") ? "7" + pDigits.slice(1) : pDigits;
                  Linking.openURL("https://t.me+" + fmtP).catch(() => Alert.alert("Ошибка", "Не удалось открыть Telegram"));
                }}
                style={{ flex: 1, backgroundColor: "#0284C7", paddingVertical: 13, borderRadius: 12, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 6 }}
              >
                <Ionicons name="paper-plane" size={18} color="#fff" />
                <Text style={{ color: "#fff", fontWeight: "900", fontSize: 14 }}>Telegram</Text>
              </TouchableOpacity>`;

  const combinedRow = `<View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
              ${waBtn.replace('marginTop: 8', 'flex: 1')}
              ${tgBtn}
            </View>`;
  c = c.replace(waBtn, combinedRow);
}

// 2. Добавляем кнопку "Пожаловаться на объявление" внизу детальной карточки
if (!c.includes("Пожаловаться на объявление")) {
  const reportBtn = `
          <TouchableOpacity
            onPress={() => {
              Alert.alert("Пожаловаться на объявление", "Выберите причину жалобы:", [
                { text: "Отмена", style: "cancel" },
                { text: "Неактуально / Продано", onPress: () => sendReport("Неактуально / Продано") },
                { text: "Спам / Мошенники", onPress: () => sendReport("Спам / Мошенники") },
                { text: "Неверная цена или рубрика", onPress: () => sendReport("Неверная цена / рубрика") }
              ]);
            }}
            style={{ marginTop: 18, paddingVertical: 10, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 6 }}
          >
            <Ionicons name="flag-outline" size={16} color={T.sub} />
            <Text style={{ color: T.sub, fontSize: 13, fontWeight: "700" }}>Пожаловаться на объявление</Text>
          </TouchableOpacity>`;

  const sendReportFunc = `
  const sendReport = (reason: string) => {
    if (!selPost) return;
    fetch(SERVER_URL + "/api/posts/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId: selPost.id, title: selPost.title, reason, reporterPhone: user ? user.phone : "Гость" })
    }).catch(() => {});
    Alert.alert("Спасибо", "Ваша жалоба отправлена администратору Климпост.");
  };
`;

  c = c.replace('const openPost =', sendReportFunc + '\n  const openPost =');
  c = c.replace('<View style={{ height: 95 }} />\n        </ScrollView>\n      )}\n\n      {screen === "add"', reportBtn + '\n          <View style={{ height: 95 }} />\n        </ScrollView>\n      )}\n\n      {screen === "add"');
}

// 3. Выводим список жалоб от пользователей в админ-панели
if (!c.includes("Жалобы пользователей")) {
  const adminReportsBlock = `
              <View style={{ backgroundColor: T.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: T.border }}>
                <Text style={{ color: "#EF4444", fontSize: 13, fontWeight: "900", marginBottom: 8 }}>🚩 Жалобы пользователей ({(adminStats.reports || []).length})</Text>
                {(adminStats.reports || []).length === 0 ? (
                  <Text style={{ color: T.sub, fontSize: 13 }}>Новых жалоб нет</Text>
                ) : (
                  (adminStats.reports || []).map((rep: any) => (
                    <View key={rep.id} style={{ borderTopWidth: 1, borderTopColor: T.border, paddingTop: 8, marginTop: 8 }}>
                      <Text style={{ color: T.text, fontWeight: "800", fontSize: 13 }}>{rep.title}</Text>
                      <Text style={{ color: "#EF4444", fontSize: 12, fontWeight: "700" }}>Причина: {rep.reason}</Text>
                      <Text style={{ color: T.sub, fontSize: 11 }}>От: {rep.reporterPhone} • {rep.date}</Text>
                    </View>
                  ))
                )}
              </View>`;

  c = c.replace(
    '<Text style={{ color: T.text, fontSize: 16, fontWeight: "800", marginTop: 4 }}>Активных: {adminStats.activePosts} • В архиве: {adminStats.archivedPosts}</Text>\n              </View>',
    '<Text style={{ color: T.text, fontSize: 16, fontWeight: "800", marginTop: 4 }}>Активных: {adminStats.activePosts} • В архиве: {adminStats.archivedPosts}</Text>\n              </View>\n' + adminReportsBlock
  );
}

fs.writeFileSync("App.tsx", c);
console.log("TELEGRAM + REPORT BUTTON + ADMIN REPORTS ADDED!");
