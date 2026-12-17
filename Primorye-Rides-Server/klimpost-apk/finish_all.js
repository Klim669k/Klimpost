const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

if (!c.includes("Отдам даром")) {
  c = c.replace(
    '{ id: "realty", label: "Дома, дачи и участки", icon: "home", color: "#7C3AED" }',
    '{ id: "realty", label: "Дома, дачи и участки", icon: "home", color: "#7C3AED" },\n  { id: "free", label: "Отдам даром", icon: "gift", color: "#EC4899" }'
  );
}

if (!c.includes("rideRole")) {
  c = c.replace(
    'const [fCat, setFCat] = useState("rides");',
    'const [fCat, setFCat] = useState("rides");\n  const [rideRole, setRideRole] = useState("driver");\n  const [carNum, setCarNum] = useState("");\n  const [carModel, setCarModel] = useState("");\n  const [drvLic, setDrvLic] = useState("");'
  );
}

c = c.replace(
  /price: fPrice\.trim\(\) \? \(fPrice\.trim\(\)\.includes\("₽"\) \? fPrice\.trim\(\) : fPrice\.trim\(\) \+ " ₽"\) : "Договорная"/g,
  'price: fCat === "free" ? "Бесплатно" : (fPrice.trim() ? (fPrice.trim().includes("₽") ? fPrice.trim() : fPrice.trim() + " ₽") : "Договорная")'
);

fs.writeFileSync("App.tsx", c);
console.log("ALL FINAL FEATURES APPLIED!");
