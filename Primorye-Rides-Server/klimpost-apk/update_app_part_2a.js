const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

if (!c.includes("sortOpen")) {
  c = c.replace(
    'const [sortMode, setSortMode] = useState<"new" | "cheap" | "expensive">("new");',
    'const [sortMode, setSortMode] = useState<"new" | "cheap" | "expensive">("new");\n  const [sortOpen, setSortOpen] = useState(false);\n  const [cabTab, setCabTab] = useState<"active" | "archive">("active");'
  );
}

c = c.replace('label: "Рынок и фермерство"', 'label: "Рынок"');
if (!c.includes('"Другое"')) {
  c = c.replace('"Стройматериалы"', '"Стройматериалы", "Другое"');
}

c = c.replace(
  /onPress=\{\(\) => \{\s*setSelSub\(sub\);\s*setScreen\("home"\);\s*\}\}/g,
  'onPress={() => { setSelSub(sub); setShowSubList(false); }}'
);

c = c.replace(
  /(<Image source=\{\{ uri: p\.photos\.at\(0\) \}\} style=\{\{ width: "100%", height: 155[^>]+\/>)([\s\S]{1,400}?)<Image source=\{\{ uri: p\.photos\.at\(0\) \}\}[^>]+height: 150[^>]+\/>/g,
  "$1$2"
);

const oldSortBar = /<View style=\{\{ flexDirection: "row", gap: 6, marginBottom: 10 \}\}>[\s\S]*?<\/View>\s*<Text style=\{\{ color: T\.text, fontSize: 16, fontWeight: "900", marginBottom: 8 \}\}>Свежие объявления/;
const farpostDropdownSort = `<View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8, zIndex: 20 }}>
            <Text style={{ color: T.text, fontSize: 16, fontWeight: "900" }}>Свежие объявления ({visiblePosts.length})</Text>
            <TouchableOpacity onPress={() => setSortOpen(!sortOpen)} style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: T.card, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: T.border }}>
              <Ionicons name="swap-vertical" size={14} color={T.accent} />
              <Text style={{ color: T.text, fontSize: 12, fontWeight: "800" }}>
                {sortMode === "new" ? "Сначала новые" : (sortMode === "cheap" ? "Дешевле" : "Дороже")}
              </Text>
              <Ionicons name={sortOpen ? "chevron-up" : "chevron-down"} size={14} color={T.sub} />
            </TouchableOpacity>
          </View>
          {sortOpen && (
            <View style={{ backgroundColor: T.card, borderRadius: 12, borderWidth: 1, borderColor: T.border, marginBottom: 10, overflow: "hidden" }}>
              {[
                { id: "new", label: "Сначала новые" },
                { id: "cheap", label: "Сначала дешевле" },
                { id: "expensive", label: "Сначала дороже" }
              ].map((opt: any) => (
                <TouchableOpacity key={opt.id} onPress={() => { setSortMode(opt.id); setSortOpen(false); }} style={{ paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: T.border, flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: sortMode === opt.id ? (dark ? "#134E4A" : "#F0FDFA") : "transparent" }}>
                  <Text style={{ color: sortMode === opt.id ? T.accent : T.text, fontWeight: sortMode === opt.id ? "900" : "700", fontSize: 13 }}>{opt.label}</Text>
                  {sortMode === opt.id && <Ionicons name="checkmark" size={16} color={T.accent} />}
                </TouchableOpacity>
              ))}
            </View>
          )}
          <Text style={{ display: "none" }}>`;

if (oldSortBar.test(c)) {
  c = c.replace(oldSortBar, farpostDropdownSort);
  c = c.replace(' ({visiblePosts.length})</Text>', '</Text>');
}

const adminBtnMatch = c.match(/\{String\(user\.phone \|\| ""\)\.replace\(\/\\D\/g, ""\) === "79188928069" && \([\s\S]*?<\/TouchableOpacity>\s*\)\}/);
if (adminBtnMatch) {
  const adminBtnCode = adminBtnMatch.at(0);
  c = c.replace(adminBtnCode, "");
  c = c.replace(
    '<View style={{ backgroundColor: T.card, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: T.border, marginBottom: 14 }}>\n              <Text style={{ color: T.sub, fontSize: 12 }}>Личный счёт</Text>',
    adminBtnCode + '\n            <View style={{ backgroundColor: T.card, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: T.border, marginBottom: 14 }}>\n              <Text style={{ color: T.sub, fontSize: 12 }}>Личный счёт</Text>'
  );
}

fs.writeFileSync("App.tsx", c);
console.log("PART 2A APPLIED!");
