const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(
  'Alert.alert("СМС отправлено", "Введите 4-значный код из сообщения на номер " + prettyPhone(cp));',
  'Alert.alert("Код отправлен", d.method === "call" ? ("Сейчас поступит звонок-сброс на " + prettyPhone(cp) + ". Введите последние 4 цифры номера!") : ("Введите 4-значный код из СМС на номер " + prettyPhone(cp)));'
);

fs.writeFileSync("App.tsx", c);
console.log("APP CALL/SMS PROMPT UPDATED!");
