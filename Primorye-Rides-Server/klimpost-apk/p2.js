const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

const addStart = c.indexOf('{screen === "add" && (');
const addEnd = c.indexOf('{screen === "cabinet" && (');
if (addStart !== -1 && addEnd !== -1) {
  const newAdd = `{screen === "add" && (
        <ScrollView style={{ flex: 1, padding: 14 }}>
          <Text style={{ color: T.text, fontSize: 20, fontWeight: "900", marginBottom: 12 }}>Новое объявление</Text>

          <Text style={{ color: T.sub, fontSize: 12, fontWeight: "700", marginBottom: 4 }}>Раздел</Text>
          <TouchableOpacity
            onPress={() => setPickerModal({
              title: "Выберите раздел",
              items: CATEGORIES.map(x => x.label),
              onSelect: (lbl) => {
                const found = CATEGORIES.find(x => x.label === lbl) || CATEGORIES[0];
                setFCat(found.id);
                setFSub(found.subs[0]);
              }
            })}
            style={[st.selectBox, { backgroundColor: T.card, borderColor: T.border }]}
          >
            <Text style={{ color: T.text, fontWeight: "800", fontSize: 15 }}>{CATEGORIES.find(x => x.id === fCat)?.label}</Text>
            <Ionicons name="chevron-down" size={20} color={T.accent} />
          </TouchableOpacity>

          <Text style={{ color: T.sub, fontSize: 12, fontWeight: "700", marginBottom: 4 }}>Подраздел</Text>
          <TouchableOpacity
            onPress={() => setPickerModal({
              title: "Выберите подраздел",
              items: CATEGORIES.find(x => x.id === fCat)?.subs || [],
              onSelect: (s) => setFSub(s)
            })}
            style={[st.selectBox, { backgroundColor: T.card, borderColor: T.border }]}
          >
            <Text style={{ color: T.text, fontWeight: "800", fontSize: 15 }}>{fSub}</Text>
            <Ionicons name="chevron-down" size={20} color={T.accent} />
          </TouchableOpacity>

          {fCat === "rides" && fSub.includes("Водитель") && (
            <View style={{ backgroundColor: T.card, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: T.border, marginBottom: 10 }}>
              <Text style={{ color: "#38BDF8", fontSize: 12, fontWeight: "800", marginBottom: 6 }}>Данные водителя для безопасности пассажиров</Text>
              <TextInput value={fCarNum} onChangeText={setFCarNum} placeholder="Госномер авто (например: А 742 МР 125)" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border, marginBottom: 8 }]} />
              <TextInput value={fLicense} onChangeText={setFLicense} placeholder="Серия и номер ВУ (скрыто, даст значок проверки)" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.bg, color: T.text, borderColor: T.border }]} />
            </View>
          )}

          <Text style={{ color: T.sub, fontSize: 12, fontWeight: "700", marginBottom: 4 }}>Город или район</Text>
          <TouchableOpacity
            onPress={() => setPickerModal({
              title: "Выберите город или район",
              items: Object.keys(DISTRICTS).filter(d => d !== "Весь Приморский край"),
              onSelect: (d) => { setFDistrict(d); setFVillage(DISTRICTS[d][0]); }
            })}
            style={[st.selectBox, { backgroundColor: T.card, borderColor: T.border }]}
          >
            <Text style={{ color: T.text, fontWeight: "800", fontSize: 15 }}>{fDistrict}</Text>
            <Ionicons name="chevron-down" size={20} color={T.accent} />
          </TouchableOpacity>

          <Text style={{ color: T.sub, fontSize: 12, fontWeight: "700", marginBottom: 4 }}>Населённый пункт (село / город)</Text>
          <TouchableOpacity
            onPress={() => setPickerModal({
              title: "Выберите населённый пункт",
              items: DISTRICTS[fDistrict] || [],
              onSelect: (v) => setFVillage(v)
            })}
            style={[st.selectBox, { backgroundColor: T.card, borderColor: T.border }]}
          >
            <Text style={{ color: T.text, fontWeight: "800", fontSize: 15 }}>{fVillage}</Text>
            <Ionicons name="chevron-down" size={20} color={T.accent} />
          </TouchableOpacity>

          <TextInput value={fTitle} onChangeText={setFTitle} placeholder="Заголовок объявления" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.card, color: T.text, borderColor: T.border, marginBottom: 10 }]} />
          {fCat !== "free" && <TextInput value={fPrice} onChangeText={setFPrice} placeholder="Цена в рублях" keyboardType="numeric" placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.card, color: T.text, borderColor: T.border, marginBottom: 10 }]} />}
          <TextInput value={fDesc} onChangeText={setFDesc} placeholder="Подробное описание..." multiline placeholderTextColor={T.sub} style={[st.input, { backgroundColor: T.card, color: T.text, borderColor: T.border, height: 85, marginBottom: 10 }]} />

          <TouchableOpacity onPress={pickPhotos} style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 13, borderRadius: 12, borderWidth: 1.5, borderStyle: "dashed", borderColor: T.accent, marginBottom: 10 }}>
            <Ionicons name="camera" size={20} color={T.accent} />
            <Text style={{ color: T.accent, fontWeight: "800" }}>
              {fCat === "rides" && fSub.includes("Водитель") ? "Добавить фото машины и салона (до 5 шт.)" : "Добавить фото товара (до 5 шт.)"} • {fPhotos.length}
            </Text>
          </TouchableOpacity>
          {fPhotos.length > 0 && (
            <ScrollView horizontal style={{ marginBottom: 12 }}>
              {fPhotos.map((uri, i) => (
                <Image key={i} source={{ uri }} style={{ width: 80, height: 80, borderRadius: 10, marginRight: 8 }} />
              ))}
            </ScrollView>
          )}
          <TouchableOpacity onPress={publishPost} style={{ backgroundColor: T.accent, padding: 15, borderRadius: 14, alignItems: "center" }}>
            <Text style={{ color: "#fff", fontWeight: "900", fontSize: 16 }}>Опубликовать объявление</Text>
          </TouchableOpacity>
          <View style={{ height: 90 }} />
        </ScrollView>
      )}

      `;
  c = c.slice(0, addStart) + newAdd + c.slice(addEnd);
  fs.writeFileSync("App.tsx", c);
  console.log("PART 2 OK");
}
