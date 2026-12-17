const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Включаем base64 при выборе аватарки (без квадратных скобок в тексте)
const sq11 = String.fromCharCode(91) + "1, 1" + String.fromCharCode(93);
c = c.replace(
  /allowsEditing:\s*true,\s*aspect:\s*\[1,\s*1\],\s*quality:\s*0\.7/g,
  "allowsEditing: true, aspect: " + sq11 + ", quality: 0.4, base64: true"
);

// 2. Сохраняем фото профиля в облако при загрузке и при редактировании профиля
c = c.replace(
  /if \(!res\.canceled && res\.assets && res\.assets\[0\]\) \{\s*const upd = \{ \.\.\.user, avatar: res\.assets\[0\]\.uri \};\s*setUser\(upd\);\s*await AsyncStorage\.setItem\("klimpost_user_v5", JSON\.stringify\(upd\)\);\s*\}/g,
  `if (!res.canceled && res.assets && res.assets[0]) {
    const imgData = res.assets[0].base64 ? ("data:image/jpeg;base64," + res.assets[0].base64) : res.assets[0].uri;
    const upd = { ...user, avatar: imgData };
    setUser(upd);
    await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(upd));
    fetch(API + "/api/user/update", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: user.phone, name: upd.name, city: upd.city, avatar: imgData }) }).catch(() => {});
  }`
);

c = c.replace(
  'await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(upd));\n                        Alert.alert("Сохранено", "Данные профиля обновлены.");',
  'await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(upd));\n                        fetch(API + "/api/user/update", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: user.phone, name: upd.name, city: upd.city, avatar: upd.avatar }) }).catch(() => {});\n                        Alert.alert("Сохранено", "Данные профиля обновлены.");'
);

// 3. Таймер 60 секунд на повторный звонок (защита от спам-блокировки оператора)
if (!c.includes("callCooldown")) {
  c = c.replace(
    "const [sending, setSending] = useState(false);",
    `const [sending, setSending] = useState(false);
  const [callCooldown, setCallCooldown] = useState(0);
  useEffect(() => {
    if (callCooldown <= 0) return;
    const t = setTimeout(() => setCallCooldown(callCooldown - 1), 1000);
    return () => clearTimeout(t);
  }, [callCooldown]);`
  );

  c = c.replace(
    "requestCallFallback();",
    'if (callCooldown > 0) { Alert.alert("Подождите", "Повторный звонок доступен через " + callCooldown + " сек. Если звонок не прошёл из-за спам-фильтра, нажмите СМС ниже."); return; } setCallCooldown(60); requestCallFallback();'
  );

  c = c.replace(
    '{sending ? "Вызов..." : "📞 Подтвердить звонком (быстро)"}',
    '{sending ? "Вызов..." : callCooldown > 0 ? ("Повторный звонок через " + callCooldown + " сек") : "📞 Подтвердить звонком (быстро)"}'
  );
}

fs.writeFileSync("App.tsx", c);
console.log("AVATAR CLOUD SYNC + CALL COOLDOWN READY!");
