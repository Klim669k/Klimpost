const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(
  'const [inPass, setInPass] = useState("");',
  'const [inPass, setInPass] = useState("");\n  const [showPass, setShowPass] = useState(false);\n  const cabScrollRef = useRef<any>(null);'
);

c = c.replace(
  'await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(upd));',
  'await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(upd));\n                        if (upd.avatar) await AsyncStorage.setItem("klimpost_avatar_" + upd.phone, upd.avatar);'
);

c = c.replace(
  'setUser(d.user);',
  'const savedAv = await AsyncStorage.getItem("klimpost_avatar_" + d.user.phone).catch(() => null);\n        const mergedUser = { ...d.user, avatar: d.user.avatar || savedAv || "" };\n        setUser(mergedUser);'
);

c = c.replace(
  'await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(d.user));',
  'await AsyncStorage.setItem("klimpost_user_v5", JSON.stringify(mergedUser));'
);

c = c.replace(
  '{screen === "cabinet" && (\n        <ScrollView style={{ flex: 1, padding: 14 }}>',
  '{screen === "cabinet" && (\n        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={80}>\n        <ScrollView ref={cabScrollRef} keyboardShouldPersistTaps="handled" style={{ flex: 1, padding: 14 }}>'
);

c = c.replace(
  '<View style={{ height: 95 }} />\n        </ScrollView>\n      )}',
  '<View style={{ height: 220 }} />\n        </ScrollView>\n        </KeyboardAvoidingView>\n      )}'
);

fs.writeFileSync("App.tsx", c);
console.log("PART 2A (AVATAR + KEYBOARD SCROLL) OK!");
