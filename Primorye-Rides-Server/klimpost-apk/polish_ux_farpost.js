const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. При возврате с экрана подразделов на главную сбрасываем фильтр на "Все объявления"
c = c.replace(
  '<TouchableOpacity onPress={() => setScreen("home")} style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 }}>',
  '<TouchableOpacity onPress={() => { setSelCat(CATEGORIES.at(0)); setSelSub("Все"); setScreen("home"); }} style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 }}>'
);

// 2. Добавляем состояния для адреса (улица/дом) и состояния товара (Новое / Б/у)
c = c.replace(
  'const [addCarNum, setAddCarNum] = useState("");',
  'const [addCarNum, setAddCarNum] = useState("");\n  const [addStreet, setAddStreet] = useState("");\n  const [addCond, setAddCond] = useState("Б/у");'
);

// 3. Передаём улицу и состояние при публикации объявления (чтобы карта ставила пин точно на улицу)
c = c.replace(
  'village: addVillage,',
  'village: addVillage,\n      street: addStreet.trim(),'
);

c = c.replace(
  'desc: addDesc.trim(),',
  'desc: (addStreet.trim() ? ("Адрес: " + addStreet.trim() + ". ") : "") + (addCat.id === "market" ? ("Состояние: " + addCond + ". ") : "") + addDesc.trim(),'
);

c = c.replace(
  'setAddTitle(""); setAddPrice(""); setAddDesc(""); setAddCarNum("");',
  'setAddTitle(""); setAddPrice(""); setAddDesc(""); setAddCarNum(""); setAddStreet("");'
);

// 4. Добавляем поле "Улица, дом или ориентир" и выбор "Новое / Б/у" в форму подачи объявления
c = c.replace(
  '<TextInput value={addTitle}',
  `<TextInput value={addStreet} onChangeText={setAddStreet} placeholder="Улица, дом или ориентир для карты (необязательно)" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 10 }]} />
            {addCat.id === "market" && (
              <View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
                {new Array("Б/у", "Новое").map(cond => (
                  <TouchableOpacity key={cond} onPress={() => setAddCond(cond)} style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center", backgroundColor: addCond === cond ? T.accent : T.bg, borderWidth: 1, borderColor: addCond === cond ? T.accent : T.border }}>
                    <Text style={{ color: addCond === cond ? "#fff" : T.text, fontWeight: "800", fontSize: 13 }}>{cond}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            <TextInput value={addTitle}`
);

fs.writeFileSync("App.tsx", c);
console.log("FARPOST FIELDS (STREET + CONDITION) & HOME RESET READY!");
