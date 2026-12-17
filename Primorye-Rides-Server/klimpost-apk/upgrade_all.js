const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Импортируем WebView для настоящей интерактивной карты с метками цен
if (!c.includes("react-native-webview")) {
  c = c.replace('import AsyncStorage from "@react-native-async-storage/async-storage";', 'import AsyncStorage from "@react-native-async-storage/async-storage";\nimport { WebView } from "react-native-webview";');
}

// 2. Понятные деревенские названия разделов
const oldCat = c.slice(c.indexOf("const CATEGORIES"), c.indexOf("const INITIAL_POSTS"));
if (oldCat) {
  c = c.replace(oldCat, `const CATEGORIES = [
  { id: "rides", label: "Попутчики и поездки", icon: "car-sport", color: "#00A896" },
  { id: "daywork", label: "Подработка на день", icon: "hammer", color: "#F59E0B" },
  { id: "market", label: "Сельский рынок (продукты)", icon: "basket", color: "#16A34A" },
  { id: "wood", label: "Дрова, уголь и сено", icon: "flame", color: "#EA580C" },
  { id: "cargo", label: "Грузовик, трактор и вывоз", icon: "bus", color: "#0284C7" },
  { id: "realty", label: "Дома, дачи и участки", icon: "home", color: "#7C3AED" }
];

`);
}

// 3. Обновляем подпись в баннере
c = c.replace("ПРИМОРСКИЙ КРАЙ • ВЛАДИВОСТОК — УССУРИЙСК — СПАССК", "ПРИМОРСКИЙ КРАЙ • АРТЁМ — УССУРИЙСК — СПАССК — СЕВЕР");

// 4. При смене района в форме создания поста автоматически ставим первое село этого района + добавляем ₽ к цене
c = c.replace(/setFDist\(d\); setFVil\(DISTRICTS\[d\]\.villages\);/g, 'setFDist(d); setFVil(DISTRICTS[d].villages[1] || "Все пункты");');
c = c.replace(/price: fPrice\.trim\(\) \|\| "Договорная"/g, 'price: fPrice.trim() ? (fPrice.trim().includes("₽") ? fPrice.trim() : fPrice.trim() + " ₽") : "Договорная"');

// 5. Случайный 4-значный код для каждого нового пользователя при запасном входе
c = c.replace(/"0000"/g, 'String(Math.floor(1000 + Math.random() * 9000))');

// 6. Добавляем рабочие кнопки продвижения в карточку объявления (Поднять в топ за 100 ₽ и Выделить за 150 ₽)
const rateMarker = 'onPress={() => rateAuthor(selPost.id)}';
if (c.includes(rateMarker) && !c.includes("Поднять в топ")) {
  const targetBlock = c.slice(c.indexOf("</TouchableOpacity>", c.indexOf(rateMarker)) + 19, c.indexOf("</ScrollView>", c.indexOf(rateMarker)));
  const promoUI = `
              <View style={[st.card, { backgroundColor: T.card, borderColor: T.accent }]}>
                <Text style={{ color: T.text, fontSize: 15, fontWeight: "800", marginBottom: 8 }}>🚀 Продвижение объявления</Text>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <TouchableOpacity
                    style={[st.btn, { flex: 1, backgroundColor: T.accent }]}
                    onPress={() => {
                      if (!logged) { Alert.alert("Вход", "Сначала войдите в профиль."); return; }
                      if (!admin && bal < 100) { Alert.alert("Мало средств", "Пополните баланс в профиле."); return; }
                      if (!admin) setBal(b => b - 100);
                      const up = { ...selPost, badge: "🔥 В ТОПЕ" };
                      setPosts(p => [up].concat(p.filter(x => x.id !== selPost.id)));
                      setSelPost(up);
                      Alert.alert("Готово!", "Объявление поднято на 1-е место в ленте.");
                    }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>В топ • 100 ₽</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[st.btn, { flex: 1, backgroundColor: "#D97706" }]}
                    onPress={() => {
                      if (!logged) { Alert.alert("Вход", "Сначала войдите в профиль."); return; }
                      if (!admin && bal < 150) { Alert.alert("Мало средств", "Пополните баланс в профиле."); return; }
                      if (!admin) setBal(b => b - 150);
                      const up = { ...selPost, badge: "⭐ ВЫДЕЛЕНО" };
                      setPosts(p => p.map(x => x.id === selPost.id ? up : x));
                      setSelPost(up);
                      Alert.alert("Готово!", "Объявление выделено золотой меткой.");
                    }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>Выделить • 150 ₽</Text>
                  </TouchableOpacity>
                </View>
              </View>
            `;
  c = c.replace(targetBlock, promoUI);
}

// 7. Живая интерактивная карта на WebView + Leaflet с метками цен и названиями городов Приморья
const mapStart = c.indexOf("{screen === \"map\" && (");
const mapEnd = c.indexOf("{screen === \"cabinet\" && (");
if (mapStart > 0 && mapEnd > mapStart) {
  const newMapBlock = `{screen === "map" && (
        <View style={{ flex: 1 }}>
          <View style={[st.mapBar, { backgroundColor: T.card, borderBottomColor: T.border }]}>
            <TouchableOpacity onPress={() => setScreen("home")} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Ionicons name="arrow-back" size={20} color={T.text} /><Text style={{ color: T.text, fontWeight: "700", fontSize: 13 }}>Список</Text>
            </TouchableOpacity>
            <Text style={{ color: T.sub, fontSize: 12, flex: 1, marginHorizontal: 8 }} numberOfLines={1}>{gpsText}</Text>
            <TouchableOpacity style={[st.gpsBtn, { backgroundColor: T.accent }]} onPress={getGps}>
              <Ionicons name="locate" size={15} color="#fff" /><Text style={{ color: "#fff", fontSize: 12, fontWeight: "700" }}>GPS</Text>
            </TouchableOpacity>
          </View>
          <WebView
            style={{ flex: 1 }}
            originWhitelist={["*"]}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            mixedContentMode="always"
            onMessage={e => {
              const found = posts.find(x => x.id === e.nativeEvent.data);
              if (found) setMapPost(found);
            }}
            source={{ html: \`<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
              <link rel="stylesheet" href="https://unpkg.com"/>
              <script src="https://unpkg.com"></script>
              <style>html,body,#map{margin:0;padding:0;width:100%;height:100%;background:#dbe7e4}.pin{background:#009688;color:#fff;font-weight:800;font-size:12px;padding:4px 9px;border-radius:14px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);white-space:nowrap}</style>
              </head><body><div id="map"></div><script>
              var map = L.map('map').setView([\${coords.lat}, \${coords.lon}], 9);
              L.tileLayer('https://cartocdn.com{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(map);
              var items = \${JSON.stringify(posts.map(p => ({ id: p.id, price: p.price, lat: (DISTRICTS[p.district]?.lat || 43.93) + (p.dy * 0.0012), lon: (DISTRICTS[p.district]?.lon || 132.01) + (p.dx * 0.0018) })))};
              items.forEach(function(it){
                var icon = L.divIcon({ className: '', html: '<div class="pin">' + it.price + '</div>' });
                L.marker([it.lat, it.lon], { icon: icon }).addTo(map).on('click', function(){ window.ReactNativeWebView.postMessage(it.id); });
              });
              </script></body></html>\` }}
          />
          {mapPost && (
            <View style={[st.mapCard, { backgroundColor: T.card, borderColor: T.border }]}>
              <View style={st.rowBetween}><Text style={{ color: T.accent, fontWeight: "700", fontSize: 12 }}>📍 {mapPost.village}</Text><TouchableOpacity onPress={() => setMapPost(null)}><Ionicons name="close" size={20} color={T.sub} /></TouchableOpacity></View>
              <Text style={{ color: T.text, fontWeight: "800", fontSize: 15, marginTop: 4 }} numberOfLines={1}>{mapPost.title}</Text>
              <View style={[st.rowBetween, { marginTop: 8 }]}>
                <Text style={{ color: T.price, fontWeight: "800", fontSize: 17 }}>{mapPost.price}</Text>
                <TouchableOpacity style={{ backgroundColor: T.accent, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10 }} onPress={() => { const t = mapPost; setMapPost(null); openPost(t); }}>
                  <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>Открыть</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}

      `;
  c = c.slice(0, mapStart) + newMapBlock + c.slice(mapEnd);
}

fs.writeFileSync("App.tsx", c);
fs.writeFileSync("/home/runner/workspace/artifacts/district-rides-mobile/app/index.tsx", c);
console.log("ALL VILLAGE UPGRADES & LEAFLET MAP APPLIED!");
