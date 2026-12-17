const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Подключаем кнопку оплаты в кабинете к новому /api/yookassa/create
c = c.replace(
  /fetch\(SERVER_URL \+ "\/api\/pay\/create"/g,
  'fetch(SERVER_URL + "/api/yookassa/create"'
);

// 2. Добавляем вывод фотографий (p.photos) в карточку объявления в ленте и внутри просмотра объявления
c = c.replace(
  '<View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>',
  `{Array.isArray(p.photos) && p.photos.length > 0 && (
                  <Image source={{ uri: p.photos.at(0) }} style={{ width: "100%", height: 155, borderRadius: 12, marginBottom: 10, backgroundColor: "#CBD5E1" }} resizeMode="cover" />
                )}
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>`
);

c = c.replace(
  '<Text style={{ color: T.text, fontSize: 20, fontWeight: "900" }}>{selPost.title}</Text>',
  `{Array.isArray(selPost.photos) && selPost.photos.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {selPost.photos.map((ph: string, idx: number) => (
                <Image key={idx} source={{ uri: ph }} style={{ width: 280, height: 200, borderRadius: 14, marginRight: 10, backgroundColor: "#CBD5E1" }} resizeMode="cover" />
              ))}
            </ScrollView>
          )}
          <Text style={{ color: T.text, fontSize: 20, fontWeight: "900" }}>{selPost.title}</Text>`
);

fs.writeFileSync("App.tsx", c);
console.log("FINAL RELEASE PATCH (YOOKASSA + CARD PHOTOS) APPLIED!");
