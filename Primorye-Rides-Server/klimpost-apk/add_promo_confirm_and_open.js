const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

if (!c.includes("Точно подключить услугу")) {
  c = c.replace(
    /const manageOwnPost = async \(postId: string, action: string, extra\?: any\) => \{/,
    `const manageOwnPost = async (postId: string, action: string, extra?: any) => {
    const paidMap: Record<string, number> = { bump: 100, color: 100, highlight: 100, vip: 150 };
    if (paidMap[action] && !(extra && extra._confirmed)) {
      Alert.alert(
        "Подтверждение оплаты",
        "Точно подключить услугу и списать " + paidMap[action] + " ₽ с личного счёта?",
        [
          { text: "Отмена", style: "cancel" },
          { text: "Подключить", onPress: () => manageOwnPost(postId, action, { ...(extra || {}), _confirmed: true }) }
        ]
      );
      return;
    }`
  );
  fs.writeFileSync("App.tsx", c);
}
console.log("CONFIRM DIALOG ADDED TO APP.TSX");
