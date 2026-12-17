const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(
  'onPress={() => { setDrawerOpen(false); Alert.alert("Справка и правила", "1. Размещение базовых объявлений бесплатно.\\n2. Пополнение баланса от 50 ₽ через СБП."); }}',
  'onPress={() => { setDrawerOpen(false); setScreen("rules"); }}'
);

c = c.replace(
  '<TouchableOpacity onPress={() => { setDrawerOpen(false); setScreen("settings"); }} style={[st.drawerItem, { borderBottomColor: T.border }]}>',
  `<TouchableOpacity onPress={() => setDark(!dark)} style={[st.drawerItem, { borderBottomColor: T.border }]}>
                <Ionicons name={dark ? "sunny-outline" : "moon-outline"} size={21} color="#F59E0B" />
                <Text style={{ color: T.text, fontSize: 15, fontWeight: "700", marginLeft: 12, flex: 1 }}>Тема: {dark ? "Тёмная" : "Светлая"}</Text>
                <Text style={{ color: T.accent, fontWeight: "900", fontSize: 12 }}>Сменить</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setDrawerOpen(false); setScreen("settings"); }} style={[st.drawerItem, { borderBottomColor: T.border }]}>`
);

const rulesScreen = `
      {screen === "rules" && (
        <ScrollView style={{ flex: 1, padding: 14 }}>
          <TouchableOpacity onPress={() => setScreen("home")} style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 14 }}>
            <Ionicons name="arrow-back" size={22} color={T.text} />
            <Text style={{ color: T.text, fontSize: 20, fontWeight: "900" }}>Справка и правила Климпост</Text>
          </TouchableOpacity>
          <View style={{ backgroundColor: T.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: T.border, marginBottom: 12 }}>
            <Text style={{ color: T.accent, fontSize: 13, fontWeight: "900", marginBottom: 6 }}>1. ОБЩИЕ ПРАВИЛА ПЛОЩАДКИ</Text>
            <Text style={{ color: T.text, fontSize: 14, lineHeight: 21 }}>
              • Климпост — единая информационная доска объявлений и попутчиков Приморского края.{"\\n"}
              • Публикация базовых объявлений во всех разделах бесплатна для жителей края.{"\\n"}
              • Запрещено размещать объявления о продаже запрещённых законом товаров, дублировать одинаковые карточки подряд и указывать чужие номера телефонов.
            </Text>
          </View>
          <View style={{ backgroundColor: T.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: T.border, marginBottom: 12 }}>
            <Text style={{ color: "#0284C7", fontSize: 13, fontWeight: "900", marginBottom: 6 }}>2. ПОПУТЧИКИ И ПЕРЕДАЧА ПОСЫЛОК</Text>
            <Text style={{ color: T.text, fontSize: 14, lineHeight: 21 }}>
              • Сервис помогает водителям и пассажирам находить друг друга для совместных некоммерческих поездок по Приморскому краю.{"\\n"}
              • Рекомендуем водителям указывать государственный номер автомобиля для отметки проверки безопасности.{"\\n"}
              • Не передавайте в посылках запечатанные грузы, содержимое которых вы не проверили лично.
            </Text>
          </View>
          <View style={{ backgroundColor: T.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: T.border, marginBottom: 12 }}>
            <Text style={{ color: "#D97706", fontSize: 13, fontWeight: "900", marginBottom: 6 }}>3. ПЛАТНЫЕ УСЛУГИ И ПОПОЛНЕНИЕ СЧЁТА</Text>
            <Text style={{ color: T.text, fontSize: 14, lineHeight: 21 }}>
              • Пополнение личного счёта осуществляется через Систему быстрых платежей (СБП) на сумму от 50 ₽.{"\\n"}
              • Средства с баланса используются для подключения рекламных услуг продвижения: поднятие объявления в ТОП на 24 часа (100 ₽) или цветовое выделение карточки (150 ₽).{"\\n"}
              • Оплата за товары, услуги и поездки между пользователями напрямую через приложение не проводится.
            </Text>
          </View>
          <View style={{ backgroundColor: T.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: T.border, marginBottom: 12 }}>
            <Text style={{ color: "#7C3AED", fontSize: 13, fontWeight: "900", marginBottom: 6 }}>4. БЕЗОПАСНОСТЬ И ПОДДЕРЖКА</Text>
            <Text style={{ color: T.text, fontSize: 14, lineHeight: 21 }}>
              • Никому не сообщайте коды подтверждения из СМС и пароль от личного кабинета.{"\\n"}
              • Будьте внимательны при предоплате незнакомым продавцам — проверяйте товар при встрече.{"\\n"}
              • Служба поддержки Климпост (Приморский край): +7 (918) 892-80-69.
            </Text>
          </View>
          <View style={{ height: 95 }} />
        </ScrollView>
      )}
`;

c = c.replace('{screen === "settings" && (', rulesScreen + '\n      {screen === "settings" && (');

fs.writeFileSync("App.tsx", c);
console.log("PART 3 (RULES SCREEN + THEME SWITCH) OK!");
