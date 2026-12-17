const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Импортируем PanResponder из react-native
if (!c.includes("PanResponder")) {
  c = c.replace("Alert,", "Alert,\n  PanResponder,");
}

// 2. Создаём два обработчика жестов:
//    - swipeDownClose: смахивание вниз закрывает модальное окно выбора города/района
//    - swipeLeftDrawer: смахивание влево закрывает боковое меню
if (!c.includes("swipeDownClose")) {
  const panCode = `
  const swipeDownClose = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 12 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderRelease: (_, g) => { if (g.dy > 45) setLocModal(false); }
    })
  ).current;

  const swipeLeftDrawer = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dx < -12 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderRelease: (_, g) => { if (g.dx < -45) setDrawerOpen(false); }
    })
  ).current;
`;
  c = c.replace('const [locModal, setLocModal] = useState(false);', 'const [locModal, setLocModal] = useState(false);\n' + panCode);
}

// 3. Привязываем свайп влево к боковой панели меню
c = c.replace(
  '<View style={{ width: 270, backgroundColor: T.card, paddingTop: 48, paddingHorizontal: 14 }}>',
  '<View {...swipeLeftDrawer.panHandlers} style={{ width: 270, backgroundColor: T.card, paddingTop: 48, paddingHorizontal: 14 }}>'
);

// 4. Добавляем ручку свайпа и закрытие проведением вниз в окно выбора города/района
c = c.replace(
  '<Text style={{ color: T.text, fontSize: 18, fontWeight: "900" }}>Выберите город, район или село</Text>',
  '<View {...swipeDownClose.panHandlers} style={{ paddingBottom: 6 }}><View style={{ width: 42, height: 4.5, borderRadius: 3, backgroundColor: T.sub, opacity: 0.45, alignSelf: "center", marginBottom: 10 }} /><Text style={{ color: T.text, fontSize: 18, fontWeight: "900" }}>Выберите город, район или село</Text></View>'
);

fs.writeFileSync("App.tsx", c);
console.log("SWIPE DOWN & SWIPE LEFT GESTURES ADDED!");
