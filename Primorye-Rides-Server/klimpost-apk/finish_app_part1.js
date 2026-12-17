const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

if (!c.includes("BackHandler")) {
  c = c.replace(
    /import\s*\{([^}]+)\}\s*from\s*"react-native";/,
    (m, inner) => 'import { ' + inner.trim() + ', BackHandler, Linking } from "react-native";'
  );
}

const helperCode = `
  const [sellerView, setSellerView] = useState<{ name: string; phone: string } | null>(null);
  const [subscribedSellers, setSubscribedSellers] = useState<string[]>([]);
  const [topBanner, setTopBanner] = useState<{ title: string; body: string; postId?: string } | null>(null);
  const [navStack, setNavStack] = useState<Array<{ tab: string; subView: string }>>([]);
  const mapWebRef = React.useRef<any>(null);

  const manageOwnPost = async (postId: string, action: string, extra?: any) => {
    try {
      const r = await fetch(SERVER_URL + "/api/posts/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, action, ...(extra || {}) })
      });
      const d = await r.json();
      if (d && d.ok && d.post) {
        setPosts((prev: any[]) => prev.map((x: any) => String(x.id) === String(postId) ? { ...x, ...d.post } : x));
        if (activePost && String(activePost.id) === String(postId)) {
          setActivePost({ ...activePost, ...d.post });
        }
      }
    } catch (e) {}
  };

  const toggleSellerSub = async (sellerName: string, sellerPhone: string) => {
    const key = sellerPhone || sellerName;
    if (!key) return;
    try {
      const r = await fetch(SERVER_URL + "/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriberPhone: (user && user.phone) || "", sellerPhone, sellerName })
      });
      const d = await r.json();
      if (d && d.ok) {
        setSubscribedSellers((prev) => d.subscribed ? [...new Set([...prev, key])] : prev.filter((k) => k !== key));
      }
    } catch (e) {}
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (sellerView) { setSellerView(null); return true; }
      if (tab === "map" && mapWebRef.current && mapWebRef.current.goBack) {
        mapWebRef.current.goBack();
      }
      if (subView && subView !== "none") { setSubView("none"); return true; }
      if (navStack.length > 0) {
        const last = navStack[navStack.length - 1];
        setNavStack((s) => s.slice(0, -1));
        setTab(last.tab as any);
        setSubView(last.subView as any);
        return true;
      }
      if (tab !== "feed") { setTab("feed" as any); return true; }
      return false;
    });
    return () => sub.remove();
  }, [sellerView, subView, tab, navStack]);

  useEffect(() => {
    const myPhone = user && user.phone ? String(user.phone) : "";
    if (!myPhone) return;
    let alive = true;
    const poll = async () => {
      try {
        const r = await fetch(SERVER_URL + "/api/notifications?phone=" + encodeURIComponent(myPhone));
        const d = await r.json();
        const first = d && Array.isArray(d.notifications) ? d.notifications[0] : null;
        if (alive && first && first.title) {
          setTopBanner({ title: first.title, body: first.body || "", postId: first.postId });
        }
      } catch (e) {}
    };
    const timer = setInterval(poll, 25000);
    return () => { alive = false; clearInterval(timer); };
  }, [user]);
`;

if (!c.includes("const manageOwnPost =")) {
  c = c.replace('const [addStreet, setAddStreet] = useState("");', 'const [addStreet, setAddStreet] = useState("");\n' + helperCode);
}

fs.writeFileSync("App.tsx", c);
console.log("APP PART 1 READY (NO BUILD)");
