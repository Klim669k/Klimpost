const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Добавляем KeyboardAvoidingView в импорт react-native, если его там нет
if (!c.includes("KeyboardAvoidingView")) {
  c = c.replace(
    "ScrollView,",
    "ScrollView,\n  KeyboardAvoidingView,\n  Platform,"
  );
}

// 2. Добавляем ref для прокрутки экрана подачи объявления к полю описания
if (!c.includes("addScrollRef")) {
  c = c.replace(
    "const [showTopup, setShowTopup] = useState(false);",
    "const [showTopup, setShowTopup] = useState(false);\n  const addScrollRef = React.useRef<any>(null);"
  );
}

// 3. Оборачиваем экран подачи объявления в KeyboardAvoidingView и прокручиваем при фокусе на описание
c = c.replace(
  '{screen === "add" && (\n        <ScrollView style={{ flex: 1, padding: 14 }}>',
  `{screen === "add" && (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={80}>
        <ScrollView ref={addScrollRef} keyboardShouldPersistTaps="handled" style={{ flex: 1, padding: 14 }}>`
);

c = c.replace(
  'placeholder="Подробное описание..."',
  'placeholder="Подробное описание..." onFocus={() => setTimeout(() => addScrollRef.current?.scrollTo({ y: 260, animated: true }), 150)}'
);

c = c.replace(
  '<View style={{ height: 90 }} />\n        </ScrollView>\n      )}',
  '<View style={{ height: 220 }} />\n        </ScrollView>\n        </KeyboardAvoidingView>\n      )}'
);

fs.writeFileSync("App.tsx", c);
console.log("KEYBOARD SCROLL FIXED!");
