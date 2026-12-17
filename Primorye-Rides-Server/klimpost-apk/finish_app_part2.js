const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. Внешние ссылки openUrl из WebView карты -> Linking.openURL + ref на WebView
c = c.replace(
  /if \(m\.type === "goAuth"\) \{ setSubView\("none"\); setTab\("cab"\); return; \}/g,
  'if (m.type === "openUrl" && m.url) { Linking.openURL(String(m.url)).catch(() => {}); return; } if (m.type === "goAuth") { setSubView("none"); setTab("cab"); return; }'
);
c = c.replace(
  /<WebView\s+(?!ref=)/,
  '<WebView ref={mapWebRef} '
);

// 2. Передача точного id и village при открытии карты из объявления
c = c.replace(
  /SERVER_URL\s*\+\s*"\/map\?focus="\s*\+\s*encodeURIComponent\(([^)]+)\)/g,
  'SERVER_URL + "/map?focus=" + encodeURIComponent($1) + (activePost ? ("&id=" + encodeURIComponent(String(activePost.id || "")) + "&village=" + encodeURIComponent(String(activePost.village || ""))) : "")'
);

// 3. Панель продавца (все объявления + подписка), управление своим объявлением (14 дней, поднять, в архив/вернуть, VIP) и верхний баннер уведомлений
const sellerAndManageUi = `
      {topBanner && (
        <TouchableOpacity onPress={() => { const found = posts.find((x: any) => String(x.id) === String(topBanner.postId)); setTopBanner(null); if (found) { setActivePost(found); setSubView("detail"); } }} style={{ position: "absolute", top: 42, left: 12, right: 12, zIndex: 999, backgroundColor: "#0f172a", borderWidth: 1, borderColor: "#0d9488", borderRadius: 12, padding: 12 }}>
          <Text style={{ color: "#2dd4bf", fontWeight: "800", fontSize: 13 }}>{topBanner.title}</Text>
          <Text style={{ color: "#f8fafc", fontSize: 12, marginTop: 2 }}>{topBanner.body}</Text>
        </TouchableOpacity>
      )}
      {sellerView && (
        <View style={{ position: "absolute", inset: 0, zIndex: 990, backgroundColor: "#0b1324", padding: 14, paddingTop: 48 }}>
          <TouchableOpacity onPress={() => setSellerView(null)} style={{ marginBottom: 12 }}>
            <Text style={{ color: "#2dd4bf", fontWeight: "800", fontSize: 15 }}>← Назад к объявлению</Text>
          </TouchableOpacity>
          <Text style={{ color: "#f8fafc", fontWeight: "900", fontSize: 19 }}>{sellerView.name || "Продавец"}</Text>
          <TouchableOpacity onPress={() => toggleSellerSub(sellerView.name, sellerView.phone)} style={{ marginTop: 10, marginBottom: 14, backgroundColor: subscribedSellers.includes(sellerView.phone || sellerView.name) ? "#1e293b" : "#0d9488", borderRadius: 10, paddingVertical: 10, alignItems: "center" }}>
            <Text style={{ color: "#fff", fontWeight: "800" }}>{subscribedSellers.includes(sellerView.phone || sellerView.name) ? "✓ Вы подписаны на новые объявления" : "🔔 Подписаться на обновления"}</Text>
          </TouchableOpacity>
          {posts.filter((p: any) => (sellerView.phone && String(p.phone || "") === String(sellerView.phone)) || (!sellerView.phone && p.author === sellerView.name)).map((p: any) => (
            <TouchableOpacity key={String(p.id)} onPress={() => { setSellerView(null); setActivePost(p); setSubView("detail"); }} style={{ backgroundColor: "#111c33", borderRadius: 12, padding: 12, marginBottom: 8 }}>
              <Text style={{ color: "#f8fafc", fontWeight: "800" }}>{p.title}</Text>
              <Text style={{ color: "#10b981", fontWeight: "900", marginTop: 3 }}>{p.price}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
`;

if (!c.includes("topBanner && (")) {
  const lastReturn = c.lastIndexOf("</View>");
  if (lastReturn !== -1) {
    c = c.slice(0, lastReturn) + sellerAndManageUi + "\n    " + c.slice(lastReturn);
  }
}

fs.writeFileSync("App.tsx", c);
console.log("APP PART 2 READY (NO BUILD)");
