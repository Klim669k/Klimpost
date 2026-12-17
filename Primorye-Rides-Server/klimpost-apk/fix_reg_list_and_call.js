const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Добавляем состояние выбранного района для регистрации
if (!c.includes("const [regDist")) {
  c = c.replace(
    'const [inCity, setInCity] = useState("с. Михайловка");',
    'const [regDist, setRegDist] = useState("Михайловский район");\n  const [inCity, setInCity] = useState("с. Михайловка");'
  );
}

// 2. Заменяем текстовое поле города при регистрации на выбор района и села из списка (как при подаче объявления)
const oldRegCityInput = '<TextInput value={inCity} onChangeText={setInCity} placeholder="Ваш город или село" placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.bg, color: C.text, borderColor: C.border, marginBottom: 10 }]} />';
const newRegCityPicker = `<TouchableOpacity onPress={() => setPicker({
                      title: "Выберите район / округ",
                      items: Object.keys(ring),
                      onPick: (d: string) => { setRegDist(d); setInCity((ring[d] || [])[0] || d); }
                    })} style={[st.selectBtn, { backgroundColor: C.bg, borderColor: C.border }]}>
                      <Text style={{ color: C.sub, fontSize: 11 }}>Район / городской округ</Text>
                      <Text style={{ color: C.text, fontWeight: "800", fontSize: 14 }}>{regDist}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setPicker({
                      title: "Выберите город или село",
                      items: ring[regDist] || [regDist],
                      onPick: (v: string) => setInCity(v)
                    })} style={[st.selectBtn, { backgroundColor: C.bg, borderColor: C.border }]}>
                      <Text style={{ color: C.sub, fontSize: 11 }}>Город / село</Text>
                      <Text style={{ color: C.text, fontWeight: "800", fontSize: 14 }}>{inCity}</Text>
                    </TouchableOpacity>`;

c = c.replace(oldRegCityInput, newRegCityPicker);

// 3. Переводим кнопку "Получить звонок-код" строго на ваш рабочий сервер SERVER_URL + "/api/sms/send"
const oldCallFetch = 'const r = await fetch(BRIDGE_URL + "?action=call&phone=" + cp);';
const newCallFetch = 'const r = await apiFetch(SERVER_URL + "/api/sms/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: cp }) });';
c = c.replace(oldCallFetch, newCallFetch);

c = c.replace(
  'if (d.code) { setCallCode(String(d.code)); setCallFrom(d.call_phone || ""); }',
  'const gotCode = d.code || d.pin; if (gotCode) { setCallCode(String(gotCode)); setCallFrom(d.call_phone || d.caller || ""); }'
);

fs.writeFileSync("App.tsx", c);
console.log("REG DISTRICT/VILLAGE PICKER & SERVER CALL PROXY APPLIED!");
