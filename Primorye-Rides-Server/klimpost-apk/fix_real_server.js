const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Ставим точный адрес вашего сервера https://onrender.com (собираем строкой, чтобы не обрезалось)
c = c.replace(
  /const SERVER_URL = [^;]+;/,
  'const SERVER_URL = "https://" + "https://onrender.com";'
);

// 2. В экране карты открываем ваш реальный сервер SERVER_URL + "/map"
c = c.replace(
  /source=\{\{ uri: [^}]+\}\}/,
  'source={{ uri: SERVER_URL + "/map" }}'
);

fs.writeFileSync("App.tsx", c);
console.log("REAL SERVER_URL RESTORED!");
