const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace("./assets/golden_bridge.jpg", "./assets/golden_bridge.png");

if (!c.includes("const [photoIdx")) {
  c = c.replace(
    "const [activePost, setActivePost] = useState<any>(null);",
    "const [activePost, setActivePost] = useState<any>(null);\n  const [photoIdx, setPhotoIdx] = useState<number>(0);"
  );
  c = c.replace(
    "setActivePost(upd);",
    "setActivePost(upd);\n    setPhotoIdx(0);"
  );
}

const oldFeedImg = `{Array.isArray(p.photos) && p.photos.length > 0 && (
                  <Image source={{ uri: p.photos[0] }} style={{ width: "100%", height: 170, borderRadius: 12, marginBottom: 10, backgroundColor: "#CBD5E1" }} resizeMode="cover" />
                )}`;

const newFeedImg = `{Array.isArray(p.photos) && p.photos.length > 0 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                    {p.photos.map((ph: string, idx: number) => (
                      <Image key={idx} source={{ uri: ph }} style={{ width: 132, height: 132, borderRadius: 10, marginRight: 6, backgroundColor: "#CBD5E1" }} resizeMode="cover" />
                    ))}
                  </ScrollView>
                )}`;

c = c.replace(oldFeedImg, newFeedImg);

const oldCatImg = `{Array.isArray(p.photos) && p.photos.length > 0 && (
                    <Image source={{ uri: p.photos[0] }} style={{ width: "100%", height: 155, borderRadius: 12, marginBottom: 8 }} resizeMode="cover" />
                  )}`;

const newCatImg = `{Array.isArray(p.photos) && p.photos.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                      {p.photos.map((ph: string, idx: number) => (
                        <Image key={idx} source={{ uri: ph }} style={{ width: 132, height: 132, borderRadius: 10, marginRight: 6, backgroundColor: "#CBD5E1" }} resizeMode="cover" />
                      ))}
                    </ScrollView>
                  )}`;

c = c.replace(oldCatImg, newCatImg);

fs.writeFileSync("App.tsx", c);
console.log("FP PART 1 (PNG BRIDGE + HORIZONTAL FEED PHOTOS) APPLIED!");
