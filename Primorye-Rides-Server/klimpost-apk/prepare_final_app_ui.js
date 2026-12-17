const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Вкладка "Пароль" -> "Восстановить"
c = c.replace(/>Пароль<\/Text>/g, ">Восстановить</Text>");
c = c.replace(/"Пароль"/g, '"Восстановить"');

// 2. Плейсхолдер поля пароля в режиме восстановления -> "Введите новый пароль"
c = c.replace(
  /placeholder=\{authMode === "reset" \? "[^"]+" : "[^"]+"\}/g,
  'placeholder={authMode === "reset" ? "Введите новый пароль" : "Пароль"}'
);
c = c.replace(
  'placeholder="Пароль"',
  'placeholder={authMode === "reset" ? "Введите новый пароль" : "Пароль"}'
);

// 3. Состояния для выбора точки на карте в форме подачи
if (!c.includes("pickCoords")) {
  c = c.replace(
    'const [addStreet, setAddStreet] = useState("");',
    'const [addStreet, setAddStreet] = useState("");\n  const [pickCoords, setPickCoords] = useState<{ lat: number; lon: number } | null>(null);\n  const [showMapPicker, setShowMapPicker] = useState(false);'
  );
  c = c.replace(
    'street: addStreet.trim(),',
    'street: addStreet.trim(),\n      lat: pickCoords ? pickCoords.lat : undefined,\n      lon: pickCoords ? pickCoords.lon : undefined,'
  );
  c = c.replace(
    'setAddStreet("");',
    'setAddStreet(""); setPickCoords(null); setShowMapPicker(false);'
  );
}

// 4. Кнопка "📍 Указать точку на карте / Моё местоположение" в форме подачи
const streetInputAnchor = 'placeholder="Улица, дом или ориентир (необязательно)"';
const idxAnchor = c.indexOf(streetInputAnchor);
if (idxAnchor !== -1 && !c.includes("Указать точку на карте")) {
  const endTag = c.indexOf("/>", idxAnchor);
  if (endTag !== -1) {
    const pickerUi = `/>
            <TouchableOpacity onPress={() => setShowMapPicker(!showMapPicker)} style={{ marginTop: 10, backgroundColor: pickCoords ? "rgba(16,185,129,0.16)" : C.card, borderWidth: 1, borderColor: pickCoords ? C.green : C.teal, borderRadius: 12, paddingVertical: 11, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Ionicons name="location" size={18} color={pickCoords ? C.green : C.teal} />
                <Text style={{ color: C.text, fontWeight: "800", fontSize: 13 }}>{pickCoords ? ("✅ Точка выбрана: " + pickCoords.lat + ", " + pickCoords.lon) : "📍 Указать точку на карте / Моё местоположение"}</Text>
              </View>
              <Ionicons name={showMapPicker ? "chevron-up" : "chevron-down"} size={16} color={C.sub} />
            </TouchableOpacity>
            {showMapPicker && (
              <View style={{ height: 220, borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: C.teal, marginTop: 8 }}>
                <WebView
                  source={{ uri: SERVER_URL + "/map?pick=1&focus=" + encodeURIComponent(addVillage || "с. Михайловка") }}
                  style={{ flex: 1 }}
                  javaScriptEnabled={true}
                  geolocationEnabled={true}
                  onMessage={(e) => {
                    try {
                      const msg = JSON.parse(e.nativeEvent.data);
                      if (msg.type === "pickCoords" && msg.lat && msg.lon) {
                        setPickCoords({ lat: Number(msg.lat), lon: Number(msg.lon) });
                      }
                    } catch (err) {}
                  }}
                />
              </View>
            )}`;
    c = c.slice(0, endTag) + pickerUi + c.slice(endTag + 2);
  }
}

// 5. Обработчик клика по карточке объявления на карте
if (!c.includes("const pid = m.id || m.postId")) {
  c = c.replace(
    /source=\{\{\s*uri:\s*SERVER_URL\s*\+\s*"\/map"/g,
    `onMessage={(e) => { try { const m = JSON.parse(e.nativeEvent.data); if (m.type === "goAuth") { setSubView("none"); setTab("cab"); return; } const pid = m.id || m.postId; if (pid) { const found = posts.find(x => String(x.id) === String(pid)); if (found) { setActivePost(found); setSubView("detail"); } } } catch (err) {} }} source={{ uri: SERVER_URL + "/map"`
  );
}

fs.writeFileSync("App.tsx", c);
console.log("APP.TSX FINAL UI READY (NO APK BUILD STARTED)!");
