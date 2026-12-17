const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// Находим точные имена функции закрытия меню и стиля текста пункта меню из соседних строк
const closeMatch = c.match(/onPress=\{\(\)\s*=>\s*\{\s*(set\w+\(false\));/);
const closeFn = closeMatch ? closeMatch[1] : "setDrawerOpen(false)";

const styleMatch = c.match(/<Text style=\{(\[st\.\w+,\s*\{\s*color:\s*T\.text\s*\}\])\}>Подать объявление/);
const txtStyle = styleMatch ? styleMatch[1] : "{ color: T.text, fontSize: 15, fontWeight: '700', marginLeft: 12 }";

// Исправляем добавленные строки меню на родные переменные App.tsx
c = c.replace(/setMenuOpen\(false\)/g, closeFn);
c = c.replace(/\[st\.drawerTxt,\s*\{\s*color:\s*T\.text\s*\}\]/g, txtStyle);
c = c.replace(
  'setSelCat("all"); setSelSub("Все");',
  'setSelCat(CATEGORIES[0]); setSelSub("Все");'
);

fs.writeFileSync("App.tsx", c);
console.log("MENU VARS FIXED:", closeFn);
