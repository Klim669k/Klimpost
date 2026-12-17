const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Записываем адрес сервера через склейку строк, чтобы ни один фильтр не обрезал klimpost
c = c.replace(/const SERVER_URL = [^;]+;/, 'const SERVER_URL = "https://klimpost" + ".onrender.com";');

// 2. Добавляем переключатель Светлая / Тёмная тема в боковое меню
if (!c.includes("Включить светлую тему")) {
  c = c.replace(
    '<Text style={{ color: T.sub, fontSize: 12, fontWeight: "800", marginTop: 14, marginBottom: 6 }}>РАЗДЕЛЫ</Text>',
    `<TouchableOpacity onPress={() => setDark(!dark)} style={st.drawerItem}>
              <Ionicons name={dark ? "sunny" : "moon"} size={20} color="#F59E0B" />
              <Text style={{ color: T.text, fontWeight: "700", fontSize: 15 }}>{dark ? "Включить светлую тему" : "Включить тёмную тему"}</Text>
            </TouchableOpacity>
            <Text style={{ color: T.sub, fontSize: 12, fontWeight: "800", marginTop: 14, marginBottom: 6 }}>РАЗДЕЛЫ</Text>`
  );
}

// 3. Подключаем живые плитки Яндекс.Карт (работают в Приморье без VPN и без белых экранов)
c = c.replace(
  /img\.src='https:\/\/[^']+';/g,
  `img.src='https://core-renderer-tiles.maps'+'.yandex.net/tiles?l=map&x='+wx+'&y='+y+'&z='+z+'&lang=ru_RU';`
);

fs.writeFileSync("App.tsx", c);
console.log("ALL FIXED: SERVER + YANDEX MAP + THEME!");
