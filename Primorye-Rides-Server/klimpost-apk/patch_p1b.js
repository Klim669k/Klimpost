const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

const sBridge = c.indexOf('<View style={{ width: 92, height: 58');
const eBridge = c.indexOf('</View>\n            </View>\n          </View>', sBridge);
if (sBridge !== -1 && eBridge !== -1) {
  const realGoldenBridge = `<View style={{ width: 122, height: 68, justifyContent: "flex-end", alignItems: "center" }}>
                <View style={{ position: "absolute", top: 2, left: 50, width: 18, height: 18, borderRadius: 9, backgroundColor: "#FBBF24", opacity: 0.9 }} />
                <View style={{ position: "absolute", bottom: 13, left: 26, width: 3.5, height: 46, backgroundColor: "#FFFFFF", borderRadius: 2, transform: new Array({ rotate: "-13deg" }) }} />
                <View style={{ position: "absolute", bottom: 13, left: 36, width: 3.5, height: 46, backgroundColor: "#FFFFFF", borderRadius: 2, transform: new Array({ rotate: "13deg" }) }} />
                <View style={{ position: "absolute", bottom: 32, left: 27, width: 12, height: 2.5, backgroundColor: "#FFFFFF" }} />
                <View style={{ position: "absolute", bottom: 25, left: 9, width: 24, height: 1.5, backgroundColor: "#FDE68A", transform: new Array({ rotate: "-40deg" }) }} />
                <View style={{ position: "absolute", bottom: 25, left: 32, width: 24, height: 1.5, backgroundColor: "#FDE68A", transform: new Array({ rotate: "40deg" }) }} />
                <View style={{ position: "absolute", bottom: 13, right: 36, width: 3.5, height: 46, backgroundColor: "#FFFFFF", borderRadius: 2, transform: new Array({ rotate: "-13deg" }) }} />
                <View style={{ position: "absolute", bottom: 13, right: 26, width: 3.5, height: 46, backgroundColor: "#FFFFFF", borderRadius: 2, transform: new Array({ rotate: "13deg" }) }} />
                <View style={{ position: "absolute", bottom: 32, right: 27, width: 12, height: 2.5, backgroundColor: "#FFFFFF" }} />
                <View style={{ position: "absolute", bottom: 25, right: 32, width: 24, height: 1.5, backgroundColor: "#FDE68A", transform: new Array({ rotate: "-40deg" }) }} />
                <View style={{ position: "absolute", bottom: 25, right: 9, width: 24, height: 1.5, backgroundColor: "#FDE68A", transform: new Array({ rotate: "40deg" }) }} />
                <View style={{ width: 118, height: 3.5, backgroundColor: "#F59E0B", borderRadius: 2, marginBottom: 3 }} />
                <View style={{ width: 118, height: 3.5, backgroundColor: "#38BDF8", borderRadius: 2, marginBottom: 2 }} />
                <View style={{ width: 98, height: 2.5, backgroundColor: "#0284C7", borderRadius: 2 }} />
              </View>`;
  c = c.slice(0, sBridge) + realGoldenBridge + c.slice(eBridge + 7);
}

fs.writeFileSync("App.tsx", c);
console.log("PART 2B (GOLDEN BRIDGE) OK!");
