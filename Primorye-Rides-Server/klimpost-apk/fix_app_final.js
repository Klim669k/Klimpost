const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(
  /source=\{\{ html: mapHtml[^}]*\}\}/,
  'source={{ uri: SERVER_URL + "/map" }}'
);

c = c.replaceAll('💬 Подтвердить номер по СМС', '📞 Подтвердить номер звонком');
c = c.replaceAll('📞 Не пришло СМС? Подтвердить звонком', '🔄 Повторить звонок');
c = c.replaceAll('💬 Забыли пароль? Войти по коду из СМС', '📞 Забыли пароль? Войти по звонку');
c = c.replaceAll('💬 Получить код по СМС', '📞 Получить звонок с кодом');

fs.writeFileSync("App.tsx", c);
console.log("APP FINAL MAP URI + CALL TEXT OK!");
