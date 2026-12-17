const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(
  'const [cabTab, setCabTab] = useState<"active" | "archive">("active");',
  `const [cabTab, setCabTab] = useState<"active" | "archive">("active");
  const [editProfile, setEditProfile] = useState(false);
  const [showTopup, setShowTopup] = useState(false);
  const [topupAmt, setTopupAmt] = useState("200");
  const [editName, setEditName] = useState("");
  const [editCity, setEditCity] = useState("");
  const [pickerModal, setPickerModal] = useState<{ title: string; items: string[]; onSelect: (v: string) => void } | null>(null);`
);

c = c.replace(
  /img\.src='https:\/\/basemaps\.cartocdn' \+ '\.com\/rastertiles\/voyager\/'\+z\+'\/'\+wx\+'\/'\+y\+'\.png';/g,
  `img.src='https://server.arcgisonline' + '.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/'+z+'/'+y+'/'+wx;`
);

c = c.replace(
  `<Text style={{ color: T.text, fontWeight: "900", fontSize: 16 }}>{user.name}</Text>`,
  `<View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  {user.avatar ? <Image source={{ uri: user.avatar }} style={{ width: 38, height: 38, borderRadius: 19 }} /> : <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: T.accent, justifyContent: "center", alignItems: "center" }}><Text style={{ color: "#fff", fontWeight: "900" }}>{(user.name || "К")[0]}</Text></View>}
                  <View><Text style={{ color: T.text, fontWeight: "900", fontSize: 16 }}>{user.name}</Text>`
);
c = c.replace(
  `<Text style={{ color: T.accent, fontSize: 12, fontWeight: "700" }}>{prettyPhone(user.phone)} • Баланс: {user.balance} ₽</Text>`,
  `<Text style={{ color: T.accent, fontSize: 12, fontWeight: "700" }}>{prettyPhone(user.phone)} • Баланс: {user.balance} ₽</Text></View></View>`
);

fs.writeFileSync("App.tsx", c);
console.log("PART 1 OK");
