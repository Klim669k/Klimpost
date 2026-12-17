const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. В submitPost списываем 30 ₽ за все разделы, кроме "free" (Отдам даром)
const sSub = c.indexOf("const submitPost = async () => {");
const eSub = c.indexOf("const newPost = {", sSub);

if (sSub !== -1 && eSub !== -1) {
  const paidCheck = `const submitPost = async () => {
    if (!user) { Alert.alert("Нужен вход", "Войдите в кабинет, чтобы подать объявление."); setScreen("cabinet"); return; }
    if (!addTitle.trim()) { Alert.alert("Заполните заголовок", "Напишите, что вы предлагаете."); return; }
    const postFee = addCat.id === "free" ? 0 : 30;
    if (postFee > 0 && (user.balance || 0) < postFee) {
      Alert.alert("Недостаточно средств", "Публикация в этом разделе стоит 30 ₽ (раздел «Отдам даром» — бесплатно). Пополните баланс в кабинете.");
      setShowTopup(true);
      setScreen("cabinet");
      return;
    }
    `;
  c = c.slice(0, sSub) + paidCheck + c.slice(eSub);
}

// Списываем 30 ₽ с баланса после публикации (если postFee > 0)
c = c.replace(
  'setPosts(new Array(newPost).concat(posts));',
  'setPosts(new Array(newPost).concat(posts));\n    if (postFee > 0) {\n      const updBal = { ...user, balance: (user.balance || 0) - postFee };\n      setUser(updBal);\n      await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(updBal));\n      fetch(SERVER_URL + "/api/user/balance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: user.phone, delta: -postFee }) }).catch(() => {});\n    }'
);

// 2. На кнопке подачи пишем "Опубликовать бесплатно" для Отдам даром и "Опубликовать • 30 ₽" для остальных
c = c.replace(
  '{addCat.id === "free" ? "Опубликовать бесплатно" : "Опубликовать объявление"}',
  '{addCat.id === "free" ? "Опубликовать бесплатно" : "Опубликовать • 30 ₽"}'
);

// 3. Обновляем пункт в Правилах
c = c.replace(
  '• Бесплатная публикация без комиссий действует в разделе «Отдам даром / Возьму в дар».',
  '• Публикация в разделе «Отдам даром / Возьму в дар» бесплатна; размещение объявления в остальных разделах — 30 ₽.'
);

fs.writeFileSync("App.tsx", c);
console.log("30 RUB POST FEE + FREE ONLY FOR 'OTDAM DAROM' RESTORED!");
