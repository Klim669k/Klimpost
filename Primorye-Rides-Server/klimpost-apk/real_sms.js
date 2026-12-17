const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(/\(inCode === genCode \|\| inCode === "0000"\)/g, "inCode === genCode");

const fnStart = c.indexOf("const callFallback");
const fnEnd = c.indexOf("const verifyCode");
if (fnStart > 0 && fnEnd > fnStart) {
  const realAuth = `const sendSmsReserve = (cp: string, code: string) => {
    fetch("https://sms.ru" + cp + "&msg=" + encodeURIComponent("Klimpost kod: " + code) + "&ip=-1&json=1")
      .then(r => r.json())
      .then(j => {
        if (j.status === "OK") Alert.alert("СМС отправлено", "Введите 4-значный код из СМС на +" + cp);
        else Alert.alert("Ошибка SMS.RU", j.status_text || "Проверьте настройки IP в кабинете SMS.RU");
      })
      .catch(() => Alert.alert("Нет связи", "Проверьте интернет на телефоне и повторите попытку."));
  };

  const sendCode = () => {
    const cp = fmtPhone(inPhone);
    if (cp.length < 11) { Alert.alert("Ошибка", "Введите 11 цифр номера (например: 89140000000)"); return; }
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setGenCode(code);
    setSmsSent(true);
    fetch("https://sms.ru" + cp + "&ip=-1&api_id=98849240-24EC-FEAF-97C1-4A5359D4A85F")
      .then(r => r.json())
      .then(j => {
        if (j.status === "OK" && j.code) {
          setGenCode(String(j.code));
          Alert.alert("Входящий звонок", "Сейчас поступит звонок на +" + cp + ". Отвечать не нужно — введите последние 4 цифры номера!");
        } else {
          sendSmsReserve(cp, code);
        }
      })
      .catch(() => sendSmsReserve(cp, code));
  };

  `;
  c = c.slice(0, fnStart) + realAuth + c.slice(fnEnd);
}

fs.writeFileSync("App.tsx", c);
fs.writeFileSync("/home/runner/workspace/artifacts/district-rides-mobile/app/index.tsx", c);
console.log("REAL CALL & SMS AUTH ACTIVATED!");
