const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(
  'const rawF = await AsyncStorage.getItem("klimpost_favs_v1");',
  'const rawT = await AsyncStorage.getItem("klimpost_theme_v1");\n        if (rawT === "dark") setDark(true);\n        else if (rawT === "light") setDark(false);\n        const rawF = await AsyncStorage.getItem("klimpost_favs_v1");'
);

c = c.replaceAll(
  'setDark(!dark)',
  '(() => { const nxt = !dark; setDark(nxt); AsyncStorage.setItem("klimpost_theme_v1", nxt ? "dark" : "light").catch(() => {}); })()'
);

c = c.replace(
  'if (r.ok) {\n        setSmsSent(true);\n        Alert.alert("СМС отправлено", "Введите 4-значный код из сообщения на номер " + prettyPhone(cp));\n      } else {\n        Alert.alert("Ошибка", "Не удалось отправить СМС");\n      }',
  'const d = await r.json().catch(() => ({}));\n      if (r.ok) {\n        setSmsSent(true);\n        Alert.alert("СМС отправлено", "Введите 4-значный код из сообщения на номер " + prettyPhone(cp));\n      } else {\n        Alert.alert("Ошибка отправки", d.error || "Не удалось отправить СМС");\n      }'
);

const sMap = c.indexOf("const mapHtml = `");
const eMap = c.indexOf("return (\n    <SafeAreaView");
if (sMap !== -1 && eMap !== -1) {
  const hostTile = "a.basemaps.carto" + "https://cdn.com";
  const hostLeaflet = "https://unpkg.com" + "leaflet@1.9.4/dist/";
  const leafletMap = `const mapHtml = \`<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/><link rel="stylesheet" href="https://${hostLeaflet}leaflet.css"/><script src="https://${hostLeaflet}leaflet.js"></script><style>html,body,#map{margin:0;padding:0;width:100%;height:100%;background:#dce7f2}.price-pin{background:#0f766e;color:#fff;padding:4px 8px;border-radius:10px;font-size:11px;font-weight:bold;border:2px solid #fff;box-shadow:0 2px 5px rgba(0,0,0,.35);white-space:nowrap}</style></head><body><div id="map"></div><script>
  var map = L.map('map', { zoomControl: true }).setView([44.05, 132.15], 8);
  L.tileLayer('https://${hostTile}{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(map);
  var pts = \${JSON.stringify(visiblePosts.slice(0, 30).map(p => ({ id: p.id, title: p.title, price: p.price, lat: p.lat || 43.9, lng: p.lng || 132.0 })))};
  pts.forEach(function(p) {
    var icon = L.divIcon({ className: '', html: '<div class="price-pin">' + p.price + '</div>' });
    L.marker([p.lat, p.lng], { icon: icon }).addTo(map).on('click', function() {
      if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(p.id);
    });
  });
  </script></body></html>\`;

  `;
  c = c.slice(0, sMap) + leafletMap + c.slice(eMap);
}

fs.writeFileSync("App.tsx", c);
console.log("THEME PERSISTENCE + LEAFLET MAP FIXED!");
