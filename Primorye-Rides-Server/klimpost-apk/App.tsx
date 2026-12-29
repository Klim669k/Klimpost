const _LOCAL_STREETS = [
  "ул. Тургенева", "ул. Пушкина", "ул. Некрасова", "ул. Октябрьская",
  "ул. Ленина", "ул. Калинина", "ул. Чичерина", "ул. Краснознамённая",
  "ул. Комсомольская", "ул. Плеханова", "ул. Советская", "ул. Агеева",
  "ул. Воровского", "ул. Горького", "ул. Суханова", "ул. Тимирязева",
  "ул. Ленинградская", "ул. Владивостокское шоссе", "ул. Михайловское шоссе"
];

function _makePublicId(raw: string): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "KP-10000";
  let h = 2166136261;
  for (let i = 0; i < digits.length; i++) { h ^= digits.charCodeAt(i); h = Math.imul(h, 16777619); }
  return "KP-" + String(10000 + (Math.abs(h >>> 0) % 90000));
}

import React, { useState, useEffect, useRef } from "react";
import {SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  Alert,
  Share,
  BackHandler,
  PanResponder,
  Linking,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  StatusBar, RefreshControl } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";

const SERVER_URL = "https://klimpost.onrender.com";

const DISTRICTS_MAP: Record<string, Array<string>> = {
  "г. Уссурийск и округ": ["г. Уссурийск", "с. Борисовка", "с. Воздвиженка", "с. Новоникольск", "с. Раковка", "с. Корсаковка", "с. Пуциловка", "с. Алексей-Никольское"],
  "г. Владивосток и округ": ["г. Владивосток", "п. Трудовое", "о. Русский", "с. Береговое"],
  "г. Артём и округ": ["г. Артём", "п. Заводской", "с. Кневичи", "с. Кролевцы", "с. Олений"],
  "Михайловский район": ["с. Михайловка", "пгт. Новошахтинский", "с. Ляличи", "с. Ивановка", "с. Кремово", "с. Осиновка", "с. Первомайское", "с. Абрамовка"],
  "Черниговский район": ["с. Черниговка", "пгт. Сибирцево", "с. Дмитриевка", "с. Монастырище", "с. Алтыновка", "с. Вассиановка", "с. Снегуровка"],
  "Хорольский район": ["с. Хороль", "пгт. Ярославский", "с. Благодатное", "с. Лучки", "с. Вознесенка", "с. Новодевица"],
  "г. Спасск-Дальний и район": ["г. Спасск-Дальний", "с. Спасское", "с. Чкаловское", "с. Красный Кут", "с. Прохоры", "с. Хвалынка"],
  "Октябрьский район": ["с. Покровка", "пгт. Липовцы", "с. Галенки", "с. Новогеоргиевка", "с. Синельниково-2"],
  "Надеждинский район": ["с. Вольно-Надеждинское", "п. Новый", "с. Кипарисово", "с. Раздольное", "с. Прохладное"],
  "г. Находка и округ": ["г. Находка", "п. Врангель", "п. Ливадия", "с. Анна"],
  "Ханкайский район": ["с. Камень-Рыболов", "с. Астраханка", "с. Комиссарово", "с. Ильинка"],
  "Пограничный район": ["пгт. Пограничный", "с. Сергеевка", "с. Барабаш-Левада"],
  "Анучинский район": ["с. Анучино", "с. Чернышевка", "с. Староварваровка"],
  "г. Арсеньев": ["г. Арсеньев"],
  "Шкотовский район": ["пгт. Смоляниново", "пгт. Шкотово", "с. Романовка", "с. Многоудобное"],
  "Партизанский район": ["г. Партизанск", "с. Владимиро-Александровское", "с. Екатериновка"]
};

const CATEGORIES = [
  { id: "all", label: "Все разделы", icon: "grid", color: "#10B981", subs: ["Все"] },
  { id: "rides", label: "Попутчики и поездки", icon: "build", color: "#0284C7", subs: ["Все", "Водитель (возьму попутчиков)", "Пассажир (нужно уехать)", "Передать посылку / груз"] },
  { id: "autoparts", title: "Автозапчасти", label: "Автозапчасти", subTitle: "Двигатели, ходовая, кузов, шины и разбор", desc: "Двигатели, ходовая, кузов, шины и разбор", icon: "settings", color: "#0284C7", bg: "#E0F2FE", subs: ["Все", "Двигатель и трансмиссия", "Ходовая часть и тормоза", "Кузов и оптика", "Электрика и электроника", "Шины и диски", "Салон и расходники", "Авто в разбор"] },
  { id: "market", label: "Рынок и хозяйство", icon: "basket", color: "#16A34A", subs: ["Все", "Дрова, уголь, сено", "Фермерские продукты", "Животные и птица", "Стройматериалы", "Мебель"] },
  { id: "services", label: "Услуги и работа", icon: "construct", color: "#D97706", subs: ["Все", "Грузоперевозки и спецтехника", "Ремонт авто и выезд", "Подработка и разнорабочие", "Мастера и бытовые услуги"] },
  { id: "realty", label: "Недвижимость", icon: "home", color: "#7C3AED", subs: ["Все", "Дома и участки", "Аренда жилья", "Гаражи и базы"] },
  { id: "free", label: "Отдам даром", icon: "gift", color: "#EC4899", subs: ["Все"] }
];

const KEYWORD_MAP = [
  { words: ["попут", "уехат", "водител", "пассажир", "подвез", "трасс", "посылк", "рейс", "авто", "машин"], catId: "rides", sub: "Все" },
  { words: ["дров", "берез", "дуб", "угол", "сен", "топлив", "опил"], catId: "market", sub: "Дрова, уголь, сено" },
  { words: ["карто", "мед", "мёд", "овощ", "ягод", "молоч", "мяс", "яйц", "фермер", "продукт"], catId: "market", sub: "Фермерские продукты" },
  { words: ["кур", "бройлер", "порос", "коров", "коз", "кролик", "птиц", "животн", "корм"], catId: "market", sub: "Животные и птица" },
  { words: ["профнастил", "доск", "кирпич", "цемент", "забор", "кровл", "строй", "брус"], catId: "market", sub: "Стройматериалы" },
  { words: ["грузовик", "переезд", "доставк", "экскаватор", "трактор", "манипулятор", "спецтех", "грузчик"], catId: "services", sub: "Грузоперевозки и спецтехника" },
  { words: ["диагност", "автоэлектр", "ремонт авто", "шиномонтаж", "запуск"], catId: "services", sub: "Ремонт авто и выезд" },
  { words: ["вспашк", "огород", "покос", "разнорабоч", "подработ", "уборк"], catId: "services", sub: "Подработка и разнорабочие" },
  { words: ["дом", "участ", "дач", "коттедж", "ижс", "земл"], catId: "realty", sub: "Дома и участки" },
  { words: ["квартир", "сдам", "аренд", "комнат", "жиль"], catId: "realty", sub: "Аренда жилья" },
  { words: ["даром", "бесплатн", "отдам", "котят", "щенк"], catId: "free", sub: "Все" }
];

function detectCategoryByQuery(query: string) {
  const q = (query || "").toLowerCase().trim();
  if (q.length < 2) return null;
  for (let i = 0; i < KEYWORD_MAP.length; i++) {
    const item = KEYWORD_MAP[i];
    for (let j = 0; j < item.words.length; j++) {
      if (q.includes(item.words[j])) return item;
    }
  }
  return null;
}

function smartMatchText(haystack: string, query: string) {
  const q = (query || "").toLowerCase().trim();
  if (!q) return true;
  const text = (haystack || "").toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);
  return tokens.every((tok: string) => {
    const stem = tok.length >= 4 ? tok.slice(0, -1) : tok;
    return text.includes(stem);
  });
}

function fmtPhone(raw: string) {
  let d = (raw || "").replace(/\D/g, "");
  if (d.startsWith("8") && d.length === 11) d = "7" + d.slice(1);
  if (d.length === 10 && d.startsWith("9")) d = "7" + d;
  return d;
}

function prettyPhone(d: string) {
  const c = fmtPhone(d);
  if (c.length !== 11) return d;
  return "+7 (" + c.slice(1, 4) + ") " + c.slice(4, 7) + "-" + c.slice(7, 9) + "-" + c.slice(9, 11);
}


const ADMIN_PHONE = "79188928069";
const BRIDGE_URL = "https://google.com";

const CATS = [
  { id: "rides", title: "Попутчики и поездки", subTitle: "Водители, пассажиры и передача пос...", icon: "build", color: "#0284C7", bg: "#E0F2FE", subs: ["Все", "Водитель (ищу пассажиров)", "Пассажир (ищу авто)", "Передача посылок"] },
  { id: "market", title: "Рынок", subTitle: "Дрова, уголь, мебель, продукты и строй...", icon: "basket", color: "#D97706", bg: "#FEF3C7", subs: ["Все", "Дрова, уголь, сено", "Фермерские продукты", "Животные и птица", "Стройматериалы", "Мебель", "Другое"] },
  { id: "autoparts", title: "Автозапчасти", label: "Автозапчасти", subTitle: "Двигатели, ходовая, кузов, шины и разбор", desc: "Двигатели, ходовая, кузов, шины и разбор", icon: "settings", color: "#0284C7", bg: "#E0F2FE", subs: ["Все", "Двигатель и трансмиссия", "Ходовая часть и тормоза", "Кузов и оптика", "Электрика и электроника", "Шины и диски", "Салон и расходники", "Авто в разбор"] },
  { id: "services", title: "Услуги и техника", subTitle: "Спецтехника, грузовики, авторемонт и ...", icon: "construct", color: "#7C3AED", bg: "#EDE9FE", subs: ["Все", "Спецтехника и грузовики", "Ремонт и стройка", "Авторемонт и услуги"] },
  { id: "realty", title: "Недвижимость и земля", subTitle: "Дома, участки, дачи и аренда жилья", icon: "home", color: "#DC2626", bg: "#FEE2E2", subs: ["Все", "Дома и участки", "Квартиры (аренда/продажа)", "Гаражи и бани"] },
  { id: "free", title: "Отдам даром", subTitle: "Бесплатные вещи, животные и находки", icon: "gift", color: "#059669", bg: "#D1FAE5", subs: ["Все", "Отдам даром", "Возьму в дар"] }
];

const ring: Record<string, string[]> = require("./districts.json");


async function apiFetch(url: string, opts?: any) {
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, opts);
      if (r.ok) return r;
    } catch (e) {}
    await new Promise(res => setTimeout(res, 2500));
  }
  return fetch(url, opts);
}


function _suggestCategoryByText(title: string) {
  const t = String(title || "").toLowerCase();
  if (!t || t.length < 3) return null;
  if (/диван|кресл|стол|стул|шкаф|кровать|комод|мебел|матрас|тумб|кухн/.test(t))
    return { cat: "market", sub: "Мебель", label: "Рынок → Мебель" };
  if (/дров|угол|сено|зерн|мёд|мед|картоф|мясо|молок|яйц|саженц|рассад/.test(t))
    return { cat: "market", sub: "Продукты и фермерство", label: "Рынок" };
  if (/двигат|мотор|акпп|мкпп|коробк|стойк|амортиз|бампер|фар[аыу]|крыл|капот|двер[ьи]|генератор|стартер|аккумулятор|шин[аы]|резин|диск|запчаст|разбор|привод|ступиц|колодк|радиатор/.test(t))
    return { cat: "autoparts", sub: "Двигатель и трансмиссия", label: "Автозапчасти" };
  if (/попутчик|подвез|доех|еду в|еду до|переда[мть] посылк|такси|межгород|пассажир/.test(t))
    return { cat: "rides", sub: "Попутчики", label: "Попутчики и поездки" };
  if (/экскаватор|трактор|манипулятор|эвакуатор|грузоперевоз|ремонт|сантех|электрик|вспаш|бурен|услуг/.test(t))
    return { cat: "services", sub: "Спецтехника и грузовики", label: "Услуги и техника" };
  if (/дом|участ|дач|квартир|гараж|аренд|сдам|сниму|земл|коттедж/.test(t))
    return { cat: "realty", sub: "Дома и участки", label: "Недвижимость и земля" };
  if (/даром|бесплатно|отдам|подарю|в добрые руки|котят|щенк/.test(t))
    return { cat: "free", sub: "Отдам даром", label: "Отдам даром" };
  return null;
}

export default function App() {
  const [dark, setDark] = useState(true);
  const [tab, setTab] = useState<"feed" | "map" | "add" | "cab">("feed");
  const [subView, setSubView] = useState<"none" | "cat" | "detail" | "favs" | "subs" | "rules" | "admin">("none");
  const [prevView, setPrevView] = useState<string>("feed");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  useEffect(() => {
    AsyncStorage.getItem("klimpost_cached_posts_v1").then((raw) => {
      if (raw) {
        try {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr) && arr.length) setPosts((prev) => (prev && prev.length ? prev : arr));
        } catch (e) {}
      }
    }).catch(() => {});
  }, []);
  const [favIds, setFavIds] = useState<string[]>([]);
  const [subPhones, setSubPhones] = useState<any[]>([]);
  const [lastPayId, setLastPayId] = useState("");
  const [adminStats, setAdminStats] = useState<any>(null);

  const [selCat, setSelCat] = useState<any>(CATS[0]);
  const [selSub, setSelSub] = useState("Все");
  const [showSubList, setShowSubList] = useState(true);
  const [searchQ, setSearchQ] = useState("");
  const [catSearchQ, setCatSearchQ] = useState("");
  const [sortMode, setSortMode] = useState<"new" | "cheap" | "expensive">("new");
  const [sortOpen, setSortOpen] = useState(false);

  const [selDist, setSelDist] = useState("Все районы");
  const [selVil, setSelVil] = useState("");
  const [locModal, setLocModal] = useState(false);
  const [stepDist, setStepDist] = useState<string | null>(null);
  const [locSearch, setLocSearch] = useState("");

  const [activePost, setActivePost] = useState<any>(null);
  const [photoIdx, setPhotoIdx] = useState<number>(0);
  const [editPostMode, setEditPostMode] = useState(false);
  const [edTitle, setEdTitle] = useState("");
  const [edPrice, setEdPrice] = useState("");
  const [edDesc, setEdDesc] = useState("");
  const [managePost, setManagePost] = useState<any>(null);
  const [mapFilter, setMapFilter] = useState<{ cat: string; sub: string; title: string } | null>(null);

  const [addCat, setAddCat] = useState<any>(CATS[0]);
  const [addSub, setAddSub] = useState("Водитель (ищу пассажиров)");
  const [addTitle, setAddTitle] = useState("");
  const [addPrice, setAddPrice] = useState("");
  const [addDesc, setAddDesc] = useState("");
  const [addDist, setAddDist] = useState("Михайловский район");
  const [addVil, setAddVil] = useState("с. Михайловка");
  const [addStreet, setAddStreet] = useState("");
  const [addPromo, setAddPromo] = useState<"none" | "top" | "color" | "vip">("none");

  const returnPostRef = useRef<any>(null);
  const openedFromMapRef = useRef<boolean>(false);
  const [sellerTab, setSellerTab] = useState<"posts" | "reviews">("posts");
  const [sellerReviews, setSellerReviews] = useState<Record<string, { author: string; rating: number; text: string; date: string }[]>>({});
  const [revStars, setRevStars] = useState<number>(5);
  const [revText, setRevText] = useState<string>("");
  const [rideDoc, setRideDoc] = useState<string>("");
  const [addrQuery, setAddrQuery] = useState<string>("");
  const [addrHints, setAddrHints] = useState<string[]>([]);
  const [regDistOpen, setRegDistOpen] = useState<boolean>(false);
  const [zoomPhoto, setZoomPhoto] = useState<string>("");
  const [pickedCoords, setPickedCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [admPayPhone, setAdmPayPhone] = useState<string>("79188928069");
  const [admPaySum, setAdmPaySum] = useState<string>("500");
  const [mapCat, setMapCat] = useState<string>("");
  const [sellerView, setSellerView] = useState<{ name: string; phone: string } | null>(null);
  const [subscribedSellers, setSubscribedSellers] = useState<string[]>([]);
  const [topBanner, setTopBanner] = useState<{ title: string; body: string; postId?: string } | null>(null);
  const [navStack, setNavStack] = useState<Array<{ tab: string; subView: string }>>([]);
  const mapWebRef = React.useRef<any>(null);

  const manageOwnPost = async (postId: string, action: string, extra?: any) => {
    const paidMap: Record<string, number> = { bump: 100, color: 100, highlight: 100, vip: 150 };
    if (paidMap[action] && !(extra && extra._confirmed)) {
      Alert.alert(
        "Подтверждение оплаты",
        "Точно подключить услугу и списать " + paidMap[action] + " ₽ с личного счёта?",
        [
          { text: "Отмена", style: "cancel" },
          { text: "Подключить", onPress: () => manageOwnPost(postId, action, { ...(extra || {}), _confirmed: true }) }
        ]
      );
      return;
    }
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

  const [pickCoords, setPickCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [addCar, setAddCar] = useState("");
  const [addPhotos, setAddPhotos] = useState<string[]>([]);
  const [picker, setPicker] = useState<any>(null);

  const [cabTab, setCabTab] = useState<"active" | "archive" | "stats">("active");
  const [cabSearch, setCabSearch] = useState("");
  const [showTopup, setShowTopup] = useState(false);
  const [topupSum, setTopupSum] = useState("200");
  const [editProfile, setEditProfile] = useState(false);
  const [profName, setProfName] = useState("");
  const [profCity, setProfCity] = useState("");

  const [authMode, setAuthMode] = useState<"login" | "reg" | "reset">("login");
  const [inPhone, setInPhone] = useState("");
  const [inPass, setInPass] = useState("");
  const [inName, setInName] = useState("");
  const [regDist, setRegDist] = useState("Михайловский район");
  const [inCity, setInCity] = useState("с. Михайловка");
  const [showPass, setShowPass] = useState(false);
  const [callCode, setCallCode] = useState("");
  const [inCode, setInCode] = useState("");
  const [callFrom, setCallFrom] = useState("");

  const feedRef = useRef<any>(null);
  const feedY = useRef<number>(0);

  const C = dark
    ? { bg: "#0F172A", card: "#1E293B", text: "#F8FAFC", sub: "#94A3B8", border: "#334155", teal: "#0D9488", green: "#10B981", pill: "#1E293B" }
    : { bg: "#E2E8F0", card: "#FFFFFF", text: "#0F172A", sub: "#64748B", border: "#CBD5E1", teal: "#0F766E", green: "#059669", pill: "#F1F5F9" };

  const swipeDown = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > 12 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderRelease: (_, g) => { if (g.dy > 45) { setLocModal(false); setStepDist(null); setLocSearch(""); } }
  })).current;

  const swipeLeft = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dx < -12 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderRelease: (_, g) => { if (g.dx < -45) setDrawerOpen(false); }
  })).current;

  useEffect(() => {
    (async () => {
      try {
        const th = await AsyncStorage.getItem("kp_theme");
        if (th === "light") setDark(false);
        const fv = await AsyncStorage.getItem("kp_favs");
        if (fv) setFavIds(JSON.parse(fv));
        const sb = await AsyncStorage.getItem("kp_subs");
        if (sb) setSubPhones(JSON.parse(sb));
        const us = await AsyncStorage.getItem("kp_user");
        if (us) {
          const pu = JSON.parse(us);
          setUser(pu);
          fetch(SERVER_URL + "/api/user/me?phone=" + encodeURIComponent(pu.phone))
            .then(r => r.json())
            .then(d => {
              if (d.ok && d.user) {
                const synced = { ...pu, balance: d.user.balance, avatar: pu.avatar || d.user.avatar };
                setUser(synced);
                AsyncStorage.setItem("kp_user", JSON.stringify(synced)).catch(() => {});
              }
            }).catch(() => {});
        }
      } catch (e) {}
      loadPosts();
    })();
  }, []);

  useEffect(() => {
    const bh = BackHandler.addEventListener("hardwareBackPress", () => {
      if (subView === "detail" && openedFromMapRef.current) { openedFromMapRef.current = false; setSubView("none"); setTab("map"); return true; }
      if (subView === "detail" && openedFromMapRef.current) { openedFromMapRef.current = false; setSubView("none"); setTab("map"); return true; }
      if (tab === "map" && returnPostRef.current) {
        const prev = returnPostRef.current;
        returnPostRef.current = null;
        setActivePost(prev);
        setTab("feed");
        setSubView("detail");
        return true;
      }
      if (drawerOpen) { setDrawerOpen(false); return true; }
      if (locModal) { setLocModal(false); setStepDist(null); return true; }
      if (picker) { setPicker(null); return true; }
      if (managePost) { setManagePost(null); return true; }
      if (subView === "detail") {
        setEditPostMode(false);
        if (prevView === "cat") setSubView("cat");
        else if (prevView === "favs") setSubView("favs");
        else if (prevView === "map") { setSubView("none"); setTab("map"); }
        else { setSubView("none"); setTab("feed"); setTimeout(() => feedRef.current?.scrollTo({ y: feedY.current, animated: false }), 30); }
        return true;
      }
      if (subView === "cat" && !showSubList) { setShowSubList(true); return true; }
      if (subView !== "none") { setSubView("none"); return true; }
      if (tab !== "feed") { setTab("feed"); return true; }
      return false;
    });
    return () => bh.remove();
  }, [drawerOpen, locModal, picker, managePost, subView, prevView, showSubList, tab]);

  const loadPosts = async () => {
    try {
      const r = await fetch(SERVER_URL + "/api/posts");
      const d = await r.json();
      const list = Array.isArray(d) ? d : (d.posts || []);
      if (list.length > 0) setPosts(list);
    } catch (e) {}
  };

  const openPost = (p: any, from: string) => {
    setPrevView(from);
    const upd = { ...p, views: (p.views || 0) + 1 };
    setActivePost(upd);
    setPhotoIdx(0);
    setPosts(prev => prev.map(x => x.id === p.id ? upd : x));
    setSubView("detail");
    fetch(SERVER_URL + "/api/posts/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id })
    }).catch(() => {});
  };

  const toggleFav = async (id: string) => {
    const next = favIds.includes(id) ? favIds.filter(x => x !== id) : [id, ...favIds];
    setFavIds(next);
    await AsyncStorage.setItem("kp_favs", JSON.stringify(next));
  };

  const toggleSubAuthor = async (phone: string, name: string) => {
    const d = String(phone || "").replace(/\D/g, "");
    if (!d) return;
    const exists = subPhones.some(x => x.phone === d);
    const next = exists ? subPhones.filter(x => x.phone !== d) : [{ phone: d, name: name || "Продавец" }, ...subPhones];
    setSubPhones(next);
    await AsyncStorage.setItem("kp_subs", JSON.stringify(next));
  };

  const promotePost = async (p: any, mode: "top" | "hl" | "vip") => {
    if (!user) return Alert.alert("Вход", "Войдите в кабинет.");
    const cost = mode === "vip" ? 150 : 100;
    if ((user.balance || 0) < cost) return Alert.alert("Недостаточно средств", `Нужно ${cost} ₽.`);
    const updU = { ...user, balance: user.balance - cost };
    setUser(updU);
    await AsyncStorage.setItem("kp_user", JSON.stringify(updU));
    const updP = {
      ...p,
      topUntil: mode === "top" ? Date.now() + 3 * 86400000 : p.topUntil,
      highlight: mode === "hl" ? true : p.highlight,
      vip: mode === "vip" ? true : p.vip
    };
    setPosts(prev => prev.map(x => x.id === p.id ? updP : x));
    fetch(SERVER_URL + "/api/posts/promote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, phone: user.phone, mode, cost })
    }).catch(() => {});
    Alert.alert("Готово", `Услуга подключена (−${cost} ₽).`);
  };

  const startTopup = async () => {
    if (!user) return;
    const amt = Math.max(50, parseInt(topupSum, 10) || 50);
    try {
      const r = await fetch(SERVER_URL + "/api/yookassa/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: user.phone, amount: amt })
      });
      const d = await r.json();
      if (d.paymentId) setLastPayId(d.paymentId);
      if (d.url) Linking.openURL(d.url);
      else Alert.alert("Ошибка", d.error || "Не удалось создать платёж");
    } catch (e) {
      Alert.alert("Ошибка сети", "Нет связи с сервером");
    }
  };

  const feedPosts = posts
    .filter(p => !p.archived)
    .filter(p => selDist === "Все районы" || p.district === selDist)
    .filter(p => !selVil || p.village === selVil)
    .filter(p => smartMatchText((p.title || "") + " " + (p.desc || "") + " " + (p.village || ""), searchQ))
    .sort((a, b) => {
      const rA = (a.vip ? 3 : 0) + (a.topUntil && a.topUntil > Date.now() ? 2 : 0) + (a.highlight ? 1 : 0);
      const rB = (b.vip ? 3 : 0) + (b.topUntil && b.topUntil > Date.now() ? 2 : 0) + (b.highlight ? 1 : 0);
      if (rB !== rA) return rB - rA;
      const nA = parseInt(String(a.price || "").replace(/\D/g, ""), 10) || 0;
      const nB = parseInt(String(b.price || "").replace(/\D/g, ""), 10) || 0;
      if (sortMode === "cheap") return nA - nB;
      if (sortMode === "expensive") return nB - nA;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

  const catPosts = posts
    .filter(p => !p.archived && (selCat.id === "all" || p.cat === selCat.id))
    .filter(p => selSub === "Все" || p.sub === selSub)
    .filter(p => selDist === "Все районы" || p.district === selDist)
    .filter(p => !selVil || p.village === selVil)
    .filter(p => smartMatchText((p.title || "") + " " + (p.desc || ""), catSearchQ))
    .sort((a, b) => {
      const nA = parseInt(String(a.price || "").replace(/\D/g, ""), 10) || 0;
      const nB = parseInt(String(b.price || "").replace(/\D/g, ""), 10) || 0;
      if (sortMode === "cheap") return nA - nB;
      if (sortMode === "expensive") return nB - nA;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

  const waHost = ["wa", "me"].join(".");
  const tgHost = ["t", "me"].join(".");

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle={dark ? "light-content" : "dark-content"} />

      {/* ВЕРХНЯЯ ШАПКА 1-В-1 КАК НА ВАШЕМ СКРИНШОТЕ */}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 14, paddingTop: (StatusBar.currentHeight || 30) + 8, paddingBottom: 36, backgroundColor: C.card, borderBottomWidth: 1, borderBottomColor: C.border }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity onPress={() => setDrawerOpen(true)} style={{ padding: 2 }}>
            <Ionicons name="menu" size={26} color={C.text} />
          </TouchableOpacity>
          <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: C.teal, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ color: "#fff", fontWeight: "900", fontSize: 19, fontStyle: "italic" }}>K</Text>
          </View>
          <View>
            <Text style={{ color: C.text, fontWeight: "900", fontSize: 17, lineHeight: 19 }}>Климпост</Text>
            <Text style={{ color: C.teal, fontSize: 11, fontWeight: "700" }}>Приморский край</Text>
          </View>
        </View>

        <TouchableOpacity onPress={() => { setStepDist(null); setLocSearch(""); setLocModal(true); }} style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.bg, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: C.border, maxWidth: 165 }}>
          <Ionicons name="location" size={14} color={C.teal} />
          <Text style={{ color: C.text, fontSize: 12, fontWeight: "800" }} numberOfLines={1}>
            {selVil ? selVil : selDist}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ГЛАВНАЯ ЛЕНТА */}
      {subView === "none" && tab === "feed" && (
        <ScrollView ref={feedRef} refreshControl={<RefreshControl refreshing={false} tintColor="#2dd4bf" colors={["#2dd4bf"]} onRefresh={() => { fetch(SERVER_URL + "/api/posts").then(r => r.json()).then(d => { const arr = Array.isArray(d) ? d : (d && Array.isArray(d.posts) ? d.posts : null); if (arr && typeof setPosts === "function") setPosts(arr); }).catch(() => {}); }} />} onScroll={e => { feedY.current = e.nativeEvent.contentOffset.y; }} scrollEventThrottle={16} style={{ flex: 1 }}>
          <View style={{ padding: 14 }}>
            <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.border, paddingHorizontal: 12, marginBottom: 12 }}>
              <Ionicons name="search" size={18} color={C.sub} />
              <TextInput value={searchQ} onChangeText={setSearchQ} placeholder="Поиск по Приморью..." placeholderTextColor={C.sub} style={{ flex: 1, color: C.text, paddingVertical: 10, paddingHorizontal: 8, fontSize: 14 }} />
              {searchQ.length > 0 && <TouchableOpacity onPress={() => setSearchQ("")}><Ionicons name="close-circle" size={18} color={C.sub} /></TouchableOpacity>}
            </View>

            {/* БАННЕР ВЛАДИВОСТОК • ПРИМОРЬЕ С КАРТИНКОЙ ЗОЛОТОГО МОСТА */}
            <View style={{ borderRadius: 18, overflow: "hidden", marginBottom: 14, borderWidth: 1, borderColor: "#0284C7", height: 138, backgroundColor: "#0C4A6E" }}>
              <Image
                source={require("./assets/golden_bridge.png")}
                style={{ position: "absolute", width: "100%", height: "100%" }}
                resizeMode="cover"
              />
              <View style={{ flex: 1, backgroundColor: "rgba(11, 17, 32, 0.42)", padding: 14, justifyContent: "center" }}>
                <Text style={{ color: "#38BDF8", fontSize: 11, fontWeight: "900", letterSpacing: 0.7 }}>ВЛАДИВОСТОК • ПРИМОРЬЕ</Text>
                <Text style={{ color: "#FFFFFF", fontSize: 20, fontWeight: "900", marginTop: 2 }}>Единая доска края</Text>
                <Text style={{ color: "#F1F5F9", fontSize: 12, lineHeight: 16, marginTop: 4, maxWidth: "78%" }}>
                  Попутчики, фермеры, техника и услуги от города до каждого села
                </Text>
              </View>
            </View>

            <Text style={{ color: C.text, fontSize: 18, fontWeight: "900", marginBottom: 10 }}>Разделы объявлений</Text>

            <View style={{ marginBottom: 16 }}>
              <TouchableOpacity
                onPress={() => { setSelCat({ id: "all", title: "Все объявления", subs: ["Все"] }); setSelSub("Все"); setCatSearchQ(""); setShowSubList(false); setSubView("cat"); }}
                style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.card, padding: 12, borderRadius: 16, borderWidth: 1.5, borderColor: C.teal }}
              >
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: dark ? "#0F172A" : "#D1FAE5", alignItems: "center", justifyContent: "center", marginRight: 12 }}>
                  <Ionicons name="apps" size={22} color={C.teal} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: C.text, fontWeight: "900", fontSize: 15 }}>Все объявления</Text>
                  <Text style={{ color: C.sub, fontSize: 12, marginTop: 2 }} numberOfLines={1}>Общая лента по всему Приморью</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={C.sub} />
              </TouchableOpacity>
              {CATS.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => { setSelCat(cat); setSelSub("Все"); setCatSearchQ(""); setShowSubList(true); setSubView("cat"); }}
                  style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.card, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: C.border }}
                >
                  <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: dark ? "#0F172A" : cat.bg, alignItems: "center", justifyContent: "center", marginRight: 12 }}>
                    <Ionicons name={cat.icon as any} size={22} color={cat.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: C.text, fontWeight: "900", fontSize: 15 }}>{cat.title}</Text>
                    <Text style={{ color: C.sub, fontSize: 12, marginTop: 2 }} numberOfLines={1}>{cat.subTitle}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={C.sub} />
                </TouchableOpacity>
              ))}
            </View>

            {/* ЗАГОЛОВОК И ВЫПАДАЮЩАЯ СОРТИРОВКА КАК НА FARPOST */}
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <Text style={{ color: C.text, fontSize: 17, fontWeight: "900" }}>Свежие объявления ({feedPosts.length})</Text>
              <TouchableOpacity onPress={() => setSortOpen(!sortOpen)} style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.card, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: C.border }}>
                <Ionicons name="swap-vertical" size={14} color={C.teal} />
                <Text style={{ color: C.text, fontSize: 12, fontWeight: "800" }}>
                  {sortMode === "new" ? "Сначала новые" : (sortMode === "cheap" ? "Дешевле" : "Дороже")}
                </Text>
                <Ionicons name={sortOpen ? "chevron-up" : "chevron-down"} size={14} color={C.sub} />
              </TouchableOpacity>
            </View>

            {sortOpen && (
              <View style={{ backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.border, marginBottom: 10, overflow: "hidden" }}>
                {[
                  { id: "new", label: "Сначала новые" },
                  { id: "cheap", label: "По цене, сначала дешёвые" },
                  { id: "expensive", label: "По цене, сначала дорогие" }
                ].map((opt: any) => (
                  <TouchableOpacity key={opt.id} onPress={() => { setSortMode(opt.id); setSortOpen(false); }} style={{ paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ color: sortMode === opt.id ? C.teal : C.text, fontWeight: sortMode === opt.id ? "900" : "600", fontSize: 13 }}>{opt.label}</Text>
                    {sortMode === opt.id && <Ionicons name="checkmark" size={16} color={C.teal} />}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {feedPosts.map(p => (
              <TouchableOpacity key={p.id} onPress={() => openPost(p, "feed")} style={[st.card, { backgroundColor: p.vip ? "#CCFBF1" : (p.highlight ? "#FEF3C7" : C.card), borderColor: p.vip ? C.teal : C.border, borderWidth: p.vip ? 2 : 1 }]}>
                {Array.isArray(p.photos) && p.photos.length > 0 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                    {p.photos.map((ph: string, idx: number) => (
                      <Image key={idx} source={{ uri: ph }} style={{ width: 132, height: 132, borderRadius: 10, marginRight: 6, backgroundColor: "#CBD5E1" }} resizeMode="cover" />
                    ))}
                  <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
                )}
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <Text style={{ color: (p.highlight || p.vip) ? "#0F172A" : C.text, fontWeight: "900", fontSize: 16, flex: 1 }}>{p.title}</Text>
                  <TouchableOpacity onPress={() => toggleFav(p.id)}>
                    <Ionicons name={favIds.includes(p.id) ? "star" : "star-outline"} size={22} color={favIds.includes(p.id) ? "#F59E0B" : C.sub} />
                  </TouchableOpacity>
                </View>
                <Text style={{ color: C.green, fontWeight: "900", fontSize: 17, marginVertical: 4 }}>{p.price}</Text>
                <Text style={{ color: (p.highlight || p.vip) ? "#334155" : C.sub, fontSize: 12 }}>📍 {p.district} • {p.village}   👁 {p.views || 1}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ height: 90 }} />
        <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
      )}

      {/* ЭКРАН ВЫБРАННОГО РАЗДЕЛА */}
      {subView === "cat" && (
        <ScrollView style={{ flex: 1, padding: 14 }} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => { if (!showSubList) setShowSubList(true); else setSubView("none"); }} style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <Ionicons name="arrow-back" size={22} color={C.text} />
            <Text style={{ color: C.text, fontSize: 16, fontWeight: "800" }}>Назад</Text>
          </TouchableOpacity>

          <Text style={{ color: C.text, fontSize: 21, fontWeight: "900", marginBottom: 10 }}>
            {selCat.title}{!showSubList && selSub !== "Все" ? (" • " + selSub) : ""}
          </Text>

          {showSubList ? (
            <View style={{}}>
              {(selCat.subs || ["Все"]).map((sub: string) => (
                <TouchableOpacity key={sub} onPress={() => { setSelSub(sub); setShowSubList(false); }} style={{ backgroundColor: C.card, padding: 15, borderRadius: 14, borderWidth: 1, borderColor: C.border, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>{sub}</Text>
                  <Ionicons name="chevron-forward" size={18} color={C.sub} />
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View>
              <TextInput value={catSearchQ} onChangeText={setCatSearchQ} placeholder={"Что будем искать в «" + (selSub !== "Все" ? selSub : selCat.title) + "»?"} placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.card, color: C.text, borderColor: C.border, marginBottom: 10 }]} />

              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <TouchableOpacity onPress={() => setSortOpen(!sortOpen)} style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.card, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: C.border }}>
                  <Ionicons name={sortOpen ? "chevron-up" : "chevron-down"} size={15} color={C.teal} />
                  <Text style={{ color: C.text, fontSize: 12, fontWeight: "800" }}>
                    {sortMode === "new" ? "По актуальности" : (sortMode === "cheap" ? "Сначала дешёвые" : "Сначала дорогие")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => { setMapCat(selCat ? String(selCat.id || "") : "");  setMapFilter({ cat: selCat.id, sub: selSub, title: selSub !== "Все" ? (selCat.title + " • " + selSub) : selCat.title }); setSubView("none"); setTab("map"); }} style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.card, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: C.teal }}>
                  <Ionicons name="location-outline" size={16} color={C.teal} />
                  <Text style={{ color: C.teal, fontSize: 13, fontWeight: "900" }}>На карте</Text>
                </TouchableOpacity>
              </View>

              {sortOpen && (
                <View style={{ backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.border, marginBottom: 10, overflow: "hidden" }}>
                  {[
                    { id: "new", label: "По актуальности" },
                    { id: "cheap", label: "По цене, сначала дешёвые" },
                    { id: "expensive", label: "По цене, сначала дорогие" }
                  ].map((opt: any) => (
                    <TouchableOpacity key={opt.id} onPress={() => { setSortMode(opt.id); setSortOpen(false); }} style={{ paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border }}>
                      <Text style={{ color: sortMode === opt.id ? C.teal : C.text, fontWeight: sortMode === opt.id ? "900" : "600", fontSize: 13 }}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {catPosts.map(p => (
                <TouchableOpacity key={p.id} onPress={() => openPost(p, "cat")} style={[st.card, { backgroundColor: C.card, borderColor: C.border, borderWidth: 1 }]}>
                  {Array.isArray(p.photos) && p.photos.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                      {p.photos.map((ph: string, idx: number) => (
                        <Image key={idx} source={{ uri: ph }} style={{ width: 132, height: 132, borderRadius: 10, marginRight: 6, backgroundColor: "#CBD5E1" }} resizeMode="cover" />
                      ))}
                    <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
                  )}
                  <Text style={{ color: C.text, fontWeight: "900", fontSize: 15 }}>{p.title}</Text>
                  <Text style={{ color: C.green, fontWeight: "900", fontSize: 16, marginVertical: 4 }}>{p.price}</Text>
                  <Text style={{ color: C.sub, fontSize: 12 }}>📍 {p.district} • {p.village}   👁 {p.views || 1}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          <View style={{ height: 90 }} />
        <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
      )}

      {/* КАРТА ПРИМОРСКОГО КРАЯ С ФИЛЬТРОМ ПО РАЗДЕЛУ */}
      {subView === "none" && tab === "map" && (
        <View style={{ flex: 1 }}>
          {mapFilter && (
            <View style={{ backgroundColor: C.card, paddingHorizontal: 14, paddingVertical: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: C.border }}>
              <Text style={{ color: C.text, fontSize: 13, fontWeight: "800", flex: 1 }}>Раздел: {({rides:"Попутчики",market:"Рынок",autoparts:"Автозапчасти",services:"Услуги и техника",realty:"Недвижимость",free:"Отдам даром",jobs:"Работа",lost:"Бюро находок",pets:"Животные",news:"Новости"} as any)[mapCat] || mapCat}</Text>
              <TouchableOpacity onPress={() => setMapFilter(null)} style={{ backgroundColor: C.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: C.border }}>
                <Text style={{ color: C.teal, fontSize: 12, fontWeight: "800" }}>Показать все на карте</Text>
              </TouchableOpacity>
            </View>
          )}
          <WebView ref={mapWebRef} onMessage={(e) => { try { const m = JSON.parse(e.nativeEvent.data); if (m.type === "openUrl" && m.url) { Linking.openURL(String(m.url)).catch(() => {}); return; } if (m.type === "pickedPointDone") { if (m.lat && (m.lon || m.lng)) setPickedCoords({ lat: Number(m.lat), lon: Number(m.lon || m.lng) }); if (typeof setAddDesc === "function" && m.address) { setAddDesc((prev: string) => (String(prev || "").replace(/\n?Адрес на карте:.*$/, "") + "\nАдрес на карте: " + m.address).trim()); } setTab("add"); return; } if (m.type === "pickedPoint") { if (m.lat && (m.lon || m.lng)) setPickedCoords({ lat: Number(m.lat), lon: Number(m.lon || m.lng) }); if (typeof setAddDesc === "function" && m.address) { setAddDesc((prev: string) => (String(prev || "").replace(/\n?Адрес на карте:.*$/, "") + "\nАдрес на карте: " + m.address).trim()); } Alert.alert("Точка выбрана", String(m.address || "")); return; } if (m.type === "goAuth") { setSubView("none"); setTab("cab"); return; } const pid = m.id || m.postId; if (pid) { const found = posts.find(x => String(x.id) === String(pid)); if (found) { openedFromMapRef.current = true; setActivePost(found); setSubView("detail"); } } } catch (err) {} }} source={{ uri: SERVER_URL + "/map" + (mapFilter ? ("?cat=" + encodeURIComponent(mapFilter.cat) + "&sub=" + encodeURIComponent(mapFilter.sub)) : "") + ((mapFilter as any)?.postId ? ("&id=" + encodeURIComponent(String((mapFilter as any)?.postId))) : "") + ((mapFilter as any)?.village || (mapFilter as any)?.focus ? ("&village=" + encodeURIComponent(String((mapFilter as any)?.village || (mapFilter as any)?.focus)) + "&focus=" + encodeURIComponent(String((mapFilter as any)?.focus || (mapFilter as any)?.village)) + ((mapFilter as any)?.pick ? "&pick=1" : "")) : "") }}
            style={{ flex: 1 }}
            geolocationEnabled
            
          />
        </View>
      )}

      {/* ДЕТАЛЬНАЯ КАРТОЧКА ОБЪЯВЛЕНИЯ */}
      {subView === "detail" && activePost && (
        <ScrollView style={{ flex: 1, padding: 14 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <TouchableOpacity onPress={() => {
              setEditPostMode(false);
              if (prevView === "cat") setSubView("cat");
              else if (prevView === "favs") setSubView("favs");
              else if (prevView === "map") { setSubView("none"); setTab("map"); }
              else { setSubView("none"); setTab("feed"); setTimeout(() => feedRef.current?.scrollTo({ y: feedY.current, animated: false }), 30); }
            }} style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="arrow-back" size={22} color={C.text} />
              <Text style={{ color: C.text, fontWeight: "800", fontSize: 16 }}>{prevView === "map" ? "Назад на карту" : "Назад"}</Text>
            </TouchableOpacity>
            {user && String(user.phone || "").replace(/\D/g, "") === String(activePost.phone || "").replace(/\D/g, "") && (
              <TouchableOpacity onPress={() => {
                if (!editPostMode) {
                  setEdTitle(activePost.title || "");
                  setEdPrice(activePost.price || "");
                  setEdDesc(activePost.desc || "");
                  setEditPostMode(true);
                } else setEditPostMode(false);
              }} style={{ padding: 6 }}>
                <Ionicons name="ellipsis-vertical" size={22} color={C.text} />
              </TouchableOpacity>
            )}
          </View>

          {editPostMode && (
            <View style={{ backgroundColor: C.card, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: C.teal, marginBottom: 12 }}>
              <Text style={{ color: C.teal, fontWeight: "900", fontSize: 14, marginBottom: 8 }}>Редактировать объявление</Text>
              <TextInput value={edTitle} onChangeText={setEdTitle} placeholder="Заголовок" placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.bg, color: C.text, borderColor: C.border, marginBottom: 8 }]} />
              <TextInput value={edPrice} onChangeText={setEdPrice} placeholder="Цена" placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.bg, color: C.text, borderColor: C.border, marginBottom: 8 }]} />
              <TextInput value={edDesc} onChangeText={setEdDesc} placeholder="Описание" multiline placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.bg, color: C.text, borderColor: C.border, minHeight: 70, marginBottom: 10 }]} />
              <TouchableOpacity onPress={() => {
                const upd = { ...activePost, title: edTitle.trim() || activePost.title, price: edPrice.trim() || activePost.price, desc: edDesc.trim() };
                setActivePost(upd);
                setPosts(prev => prev.map(x => x.id === upd.id ? upd : x));
                setEditPostMode(false);
                fetch(SERVER_URL + "/api/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(upd) }).catch(() => {});
                Alert.alert("Сохранено", "Изменения применены.");
              }} style={{ backgroundColor: C.teal, padding: 12, borderRadius: 10, alignItems: "center" }}>
                <Text style={{ color: "#fff", fontWeight: "900" }}>Сохранить изменения</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={{ backgroundColor: C.card, padding: 16, borderRadius: 18, borderWidth: 1, borderColor: C.border }}>
            <Text style={{ color: C.text, fontSize: 21, fontWeight: "900", lineHeight: 26 }}>{activePost.title}</Text>

            <View style={{ flexDirection: "row", marginTop: 10, marginBottom: 12 }}>
              <TouchableOpacity onPress={() => toggleFav(activePost.id)} style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: C.bg, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: C.border }}>
                <Ionicons name={favIds.includes(activePost.id) ? "star" : "star-outline"} size={17} color={favIds.includes(activePost.id) ? "#F59E0B" : C.text} />
                <Text style={{ color: C.text, fontSize: 12, fontWeight: "800" }}>{favIds.includes(activePost.id) ? "В избранном" : "Избранное"}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => Share.share({ message: activePost.title + " — " + activePost.price + " (" + activePost.village + ") в Климпост" })} style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: C.bg, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: C.border }}>
                <Ionicons name="share-social-outline" size={17} color={C.text} />
                <Text style={{ color: C.text, fontSize: 12, fontWeight: "800" }}>Поделиться</Text>
              </TouchableOpacity>
            </View>

            {Array.isArray(activePost.photos) && activePost.photos.length > 0 && (
              <View style={{ marginBottom: 12 }}>
                <View style={{ position: "relative", borderRadius: 14, overflow: "hidden", backgroundColor: "#0B1120" }}>
                  <Image source={{ uri: activePost.photos[photoIdx] || activePost.photos[0] }} style={{ width: "100%", height: 240 }} resizeMode="cover" />
                  {activePost.photos.length > 1 && (
                    <View style={{ position: "absolute", top: 100, left: 8, right: 8, flexDirection: "row", justifyContent: "space-between" }}>
                      <TouchableOpacity onPress={() => setPhotoIdx(i => (i > 0 ? i - 1 : activePost.photos.length - 1))} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center" }}>
                        <Ionicons name="chevron-back" size={20} color="#fff" />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setPhotoIdx(i => (i + 1) % activePost.photos.length)} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center" }}>
                        <Ionicons name="chevron-forward" size={20} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
                {activePost.photos.length > 1 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                    {activePost.photos.map((ph: string, i: number) => (
                      <TouchableOpacity key={i} onPress={() => setPhotoIdx(i)}>
                        <Image source={{ uri: ph }} style={{ width: 62, height: 62, borderRadius: 8, marginRight: 6, borderWidth: 2, borderColor: photoIdx === i ? C.teal : "transparent" }} resizeMode="cover" />
                      </TouchableOpacity>
                    ))}
                  <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
                )}
              </View>
            )}

            <Text style={{ color: C.green, fontSize: 25, fontWeight: "900", marginBottom: 8 }}>{activePost.price}</Text>

            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.border, marginBottom: 12 }}>
              <View style={{ flex: 1 }}>
<TouchableOpacity onPress={() => setSellerView({ name: String(activePost?.author || "Местный житель"), phone: String(activePost?.phone || "") })}>                <Text style={{ color: C.teal, fontSize: 16, fontWeight: "900" }}>{activePost.author || "Житель Приморья"}</Text></TouchableOpacity>
                <Text style={{ color: C.sub, fontSize: 13, marginTop: 2 }}>{activePost.district} • {activePost.village}</Text>
                <Text style={{ color: C.green, fontSize: 12, fontWeight: "800", marginTop: 2 }}>● Просмотров: {activePost.views || 1}</Text>
              </View>
              <TouchableOpacity onPress={() => toggleSubAuthor(activePost.phone, activePost.author)} style={{ backgroundColor: subPhones.some(x => x.phone === String(activePost.phone || "").replace(/\D/g, "")) ? C.teal : C.bg, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: C.border }}>
                <Text style={{ color: subPhones.some(x => x.phone === String(activePost.phone || "").replace(/\D/g, "")) ? "#fff" : C.text, fontSize: 12, fontWeight: "800" }}>
                  {subPhones.some(x => x.phone === String(activePost.phone || "").replace(/\D/g, "")) ? "Подписан" : "+ Подписаться"}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: "row" }}>
                <Text style={{ color: C.sub, width: 125, fontSize: 13 }}>Подраздел</Text>
                <Text style={{ color: C.text, flex: 1, fontSize: 13, fontWeight: "700" }}>{activePost.sub || "Общее"}</Text>
              </View>
              <View style={{ flexDirection: "row" }}>
                <Text style={{ color: C.sub, width: 125, fontSize: 13 }}>Населённый пункт</Text>
                <Text style={{ color: C.text, flex: 1, fontSize: 13, fontWeight: "700" }}>{activePost.village}</Text>
              </View>
              {activePost.street ? (
                <View style={{ flexDirection: "row" }}>
                  <Text style={{ color: C.sub, width: 125, fontSize: 13 }}>Адрес</Text>
                  <Text style={{ color: C.text, flex: 1, fontSize: 13, fontWeight: "700" }}>{activePost.street}</Text>
                </View>
              ) : null}
              {activePost.carNum ? (
                <View style={{ flexDirection: "row" }}>
                  <Text style={{ color: C.sub, width: 125, fontSize: 13 }}>Госномер</Text>
                  <Text style={{ color: C.green, flex: 1, fontSize: 13, fontWeight: "800" }}>✅ {activePost.carNum}</Text>
                </View>
              ) : null}
            </View>

            <Text style={{ color: C.text, fontSize: 15, lineHeight: 22, marginBottom: 14 }}>{activePost.desc || "Подробности по телефону."}</Text>

            <TouchableOpacity onPress={() => { if (!user) { setSubView("none"); setTab("cab"); return; } Linking.openURL("tel:+" + fmtPhone(activePost.phone)); }} style={{ backgroundColor: C.green, paddingVertical: 14, borderRadius: 12, alignItems: "center", flexDirection: "row", justifyContent: "center" }}>
              <Ionicons name="call" size={18} color="#fff" />
              <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{user ? ("Позвонить • " + prettyPhone(activePost.phone)) : "Показать телефон"}</Text>
            </TouchableOpacity>

            <View style={{ flexDirection: "row", marginTop: 8, marginBottom: 14 }}>
              <TouchableOpacity onPress={() => { if (!user) { setSubView("none"); setTab("cab"); return; } Linking.openURL("https://" + waHost + "/" + fmtPhone(activePost.phone)).catch(() => Alert.alert("Ошибка", "WhatsApp не установлен")); }} style={{ flex: 1, backgroundColor: "#16A34A", paddingVertical: 13, borderRadius: 12, alignItems: "center", flexDirection: "row", justifyContent: "center" }}>
                <Ionicons name="logo-whatsapp" size={18} color="#fff" />
                <Text style={{ color: "#fff", fontWeight: "900", fontSize: 14 }}>WhatsApp</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { if (!user) { setSubView("none"); setTab("cab"); return; } Linking.openURL("https://" + tgHost + "/+" + fmtPhone(activePost.phone)).catch(() => Alert.alert("Ошибка", "Telegram не установлен")); }} style={{ flex: 1, backgroundColor: "#0284C7", paddingVertical: 13, borderRadius: 12, alignItems: "center", flexDirection: "row", justifyContent: "center" }}>
                <Ionicons name="paper-plane" size={18} color="#fff" />
                <Text style={{ color: "#fff", fontWeight: "900", fontSize: 14 }}>Telegram</Text>
              </TouchableOpacity>
            </View>

            <View style={{ borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: C.border, backgroundColor: C.bg }}>
              <View style={{ height: 150 }}>
                <WebView
                  source={{ uri: SERVER_URL + "/map?cat=" + encodeURIComponent(mapCat || "") + (selDistrict && selDistrict !== "all" ? "&district=" + encodeURIComponent(String(selDistrict)) : "") + (selVillage && selVillage !== "all" ? "&village=" + encodeURIComponent(String(selVillage)) : "") + "&focus=" + encodeURIComponent(activePost.village + (activePost.street ? (", " + activePost.street) + (activePost ? ("&id=" + encodeURIComponent(String(activePost.id || "")) + "&village=" + encodeURIComponent(String(activePost.village || ""))) : "") : "")) }}
                  style={{ flex: 1 }}
                  scrollEnabled={false}
                />
              </View>
              <View style={{ padding: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ color: C.sub, fontSize: 12, flex: 1 }} numberOfLines={1}>📍 {activePost.village}{activePost.street ? (", " + activePost.street) : ""}</Text>
                <TouchableOpacity onPress={() => { returnPostRef.current = activePost; setMapFilter({ cat: activePost.cat || "all", sub: activePost.sub || "Все", title: activePost.village, focus: String(activePost.village || ""), postId: String(activePost.id || ""), village: String(activePost.village || "") } as any); setSubView("none"); setTab("map"); }} style={{ backgroundColor: C.card, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: C.teal }}>
                  <Text style={{ color: C.teal, fontSize: 12, fontWeight: "900" }}>Показать на карте</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <TouchableOpacity onPress={() => {
            Alert.alert("Пожаловаться на объявление", "Выберите причину:", [
              { text: "Отмена", style: "cancel" },
              { text: "Неактуально / Продано", onPress: () => { fetch(SERVER_URL + "/api/posts/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postId: activePost.id, title: activePost.title, reason: "Неактуально", reporterPhone: user ? user.phone : "Гость" }) }).catch(() => {}); Alert.alert("Спасибо", "Жалоба отправлена."); } },
              { text: "Спам / Мошенники", onPress: () => { fetch(SERVER_URL + "/api/posts/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postId: activePost.id, title: activePost.title, reason: "Спам / Мошенники", reporterPhone: user ? user.phone : "Гость" }) }).catch(() => {}); Alert.alert("Спасибо", "Жалоба отправлена."); } }
            ]);
          }} style={{ marginTop: 16, alignItems: "center", flexDirection: "row", justifyContent: "center" }}>
            <Ionicons name="flag-outline" size={15} color={C.sub} />
            <Text style={{ color: C.sub, fontSize: 13 }}>Пожаловаться на объявление</Text>
          </TouchableOpacity>
{user&&String(user.phone||"").replace(/\D/g,"")==="79188928069"&&activePost?(<View style={{marginTop:12,padding:12,borderRadius:12,backgroundColor:"#1f1216",borderWidth:1,borderColor:"#7f1d1d"}}><Text style={{color:"#fca5a5",fontWeight:"900",fontSize:12,marginBottom:8}}>ПАНЕЛЬ АДМИНИСТРАТОРА</Text><TouchableOpacity onPress={()=>Alert.alert("Удалить?","Удалить объявление навсегда?",[{text:"Отмена",style:"cancel"},{text:"Удалить",style:"destructive",onPress:async()=>{try{await fetch(SERVER_URL+"/api/posts/manage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({postId:activePost.id,action:"delete",adminPhone:"79188928069"})});setPosts((prev:any[])=>prev.filter((x:any)=>String(x.id)!==String(activePost.id)));setActivePost(null);Alert.alert("Готово","Удалено.");}catch(e){Alert.alert("Ошибка","Нет связи.");}}}])} style={{backgroundColor:"#991b1b",paddingVertical:10,borderRadius:9,alignItems:"center",marginBottom:8}}><Text style={{color:"#fff",fontWeight:"800",fontSize:13}}>Удалить объявление</Text></TouchableOpacity>{activePost.phone?(<View style={{flexDirection:"row"}}><TouchableOpacity onPress={()=>Alert.alert("Заморозить?","Скрыть посты автора на проверку?",[{text:"Отмена",style:"cancel"},{text:"Заморозить",onPress:async()=>{try{await fetch(SERVER_URL+"/api/admin/blacklist",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({adminPhone:"79188928069",targetPhone:String(activePost.phone),mode:"freeze"})});setPosts((prev:any[])=>prev.filter((x:any)=>String(x.phone||"").replace(/\D/g,"")!==String(activePost.phone).replace(/\D/g,"")));setActivePost(null);Alert.alert("Заморожено","Аккаунт заморожен.");}catch(e){Alert.alert("Ошибка","Нет связи.");}}}])} style={{flex:1,marginRight:8,backgroundColor:"#92400e",paddingVertical:10,borderRadius:9,alignItems:"center"}}><Text style={{color:"#fef3c7",fontWeight:"800",fontSize:12}}>Заморозить</Text></TouchableOpacity><TouchableOpacity onPress={()=>Alert.alert("Заблокировать?","Заблокировать навсегда?",[{text:"Отмена",style:"cancel"},{text:"Заблокировать",style:"destructive",onPress:async()=>{try{await fetch(SERVER_URL+"/api/admin/blacklist",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({adminPhone:"79188928069",targetPhone:String(activePost.phone),mode:"ban"})});setPosts((prev:any[])=>prev.filter((x:any)=>String(x.phone||"").replace(/\D/g,"")!==String(activePost.phone).replace(/\D/g,"")));setActivePost(null);Alert.alert("Заблокировано","Аккаунт заблокирован.");}catch(e){Alert.alert("Ошибка","Нет связи.");}}}])} style={{flex:1,backgroundColor:"#7f1d1d",paddingVertical:10,borderRadius:9,alignItems:"center"}}><Text style={{color:"#fecaca",fontWeight:"800",fontSize:12}}>Заблокировать</Text></TouchableOpacity></View>):null}</View>):null}
            {user && String(user.phone || "").replace(/\D/g, "") === "79188928069" && activePost ? (
              <View style={{ marginTop: 12, padding: 12, borderRadius: 12, backgroundColor: "#1f1216", borderWidth: 1, borderColor: "#7f1d1d" }}>
                <Text style={{ color: "#fca5a5", fontWeight: "900", fontSize: 12, marginBottom: 8 }}>ПАНЕЛЬ АДМИНИСТРАТОРА</Text>
                <TouchableOpacity
                  onPress={() => {
                    Alert.alert("Удалить?", "Удалить объявление навсегда?", [
                      { text: "Отмена", style: "cancel" },
                      { text: "Удалить", style: "destructive", onPress: async () => {
                        try {
                          await fetch(SERVER_URL + "/api/posts/manage", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ postId: activePost.id, action: "delete", adminPhone: "79188928069" })
                          });
                          setPosts((prev: any[]) => prev.filter((x: any) => String(x.id) !== String(activePost.id)));
                          setActivePost(null);
                          Alert.alert("Готово", "Объявление удалено.");
                        } catch (e) {
                          Alert.alert("Ошибка", "Нет связи с сервером.");
                        }
                      }}
                    ]);
                  }}
                  style={{ backgroundColor: "#991b1b", paddingVertical: 10, borderRadius: 9, alignItems: "center", marginBottom: 8 }}
                >
                  <Text style={{ color: "#ffffff", fontWeight: "800", fontSize: 13 }}>Удалить объявление</Text>
                </TouchableOpacity>
                {activePost.phone ? (
                  <View style={{ flexDirection: "row" }}>
                    <TouchableOpacity
                      onPress={() => {
                        Alert.alert("Заморозить?", "Скрыть объявления автора (" + activePost.phone + ") на проверку?", [
                          { text: "Отмена", style: "cancel" },
                          { text: "Заморозить", onPress: async () => {
                            try {
                              await fetch(SERVER_URL + "/api/admin/blacklist", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ adminPhone: "79188928069", targetPhone: String(activePost.phone), mode: "freeze" })
                              });
                              setPosts((prev: any[]) => prev.filter((x: any) => String(x.phone || "").replace(/\D/g, "") !== String(activePost.phone).replace(/\D/g, "")));
                              setActivePost(null);
                              Alert.alert("Заморожено", "Аккаунт заморожен на проверку.");
                            } catch (e) {
                              Alert.alert("Ошибка", "Нет связи с сервером.");
                            }
                          }}
                        ]);
                      }}
                      style={{ flex: 1, marginRight: 8, backgroundColor: "#92400e", paddingVertical: 10, borderRadius: 9, alignItems: "center" }}
                    >
                      <Text style={{ color: "#fef3c7", fontWeight: "800", fontSize: 12 }}>Заморозить аккаунт</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        Alert.alert("Заблокировать?", "Заблокировать аккаунт " + activePost.phone + " навсегда?", [
                          { text: "Отмена", style: "cancel" },
                          { text: "Заблокировать", style: "destructive", onPress: async () => {
                            try {
                              await fetch(SERVER_URL + "/api/admin/blacklist", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ adminPhone: "79188928069", targetPhone: String(activePost.phone), mode: "ban" })
                              });
                              setPosts((prev: any[]) => prev.filter((x: any) => String(x.phone || "").replace(/\D/g, "") !== String(activePost.phone).replace(/\D/g, "")));
                              setActivePost(null);
                              Alert.alert("Заблокировано", "Аккаунт заблокирован.");
                            } catch (e) {
                              Alert.alert("Ошибка", "Нет связи с сервером.");
                            }
                          }}
                        ]);
                      }}
                      style={{ flex: 1, backgroundColor: "#7f1d1d", paddingVertical: 10, borderRadius: 9, alignItems: "center" }}
                    >
                      <Text style={{ color: "#fecaca", fontWeight: "800", fontSize: 12 }}>Заблокировать</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
</ScrollView>
      )}

      {/* ПОДАТЬ ОБЪЯВЛЕНИЕ */}
      {subView === "none" && tab === "add" && (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={80}>
          <ScrollView keyboardShouldPersistTaps="handled" style={{ flex: 1, padding: 14 }}>
            <Text style={{ color: C.text, fontSize: 21, fontWeight: "900", marginBottom: 12 }}>Подать объявление</Text>

            <TouchableOpacity onPress={() => setPicker({
              title: "Выберите раздел",
              items: CATS.map(x => x.title),
              onPick: (lbl: string) => {
                const found = CATS.find(x => x.title === lbl);
                if (found) { setAddCat(found); setAddSub(found.subs[1] || "Все"); }
              }
            })} style={[st.selectBtn, { backgroundColor: C.card, borderColor: C.border }]}>
              <Text style={{ color: C.sub, fontSize: 11 }}>Раздел</Text>
              <Text style={{ color: C.text, fontWeight: "800", fontSize: 15 }}>{addCat.title}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setPicker({
              title: "Выберите подраздел",
              items: (addCat.subs || []).filter((x: string) => x !== "Все"),
              onPick: (s: string) => setAddSub(s)
            })} style={[st.selectBtn, { backgroundColor: C.card, borderColor: C.border }]}>
              <Text style={{ color: C.sub, fontSize: 11 }}>Подраздел</Text>
              <Text style={{ color: C.text, fontWeight: "800", fontSize: 15 }}>{addSub}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setPicker({
              title: "Район / городской округ",
              items: Object.keys(DISTRICTS_MAP),
              onPick: (d: string) => { setAddDist(d); setAddVil((Array.isArray(DISTRICTS_MAP[d]) ? DISTRICTS_MAP[d] : [])[0] || d); }
            })} style={[st.selectBtn, { backgroundColor: C.card, borderColor: C.border }]}>
              <Text style={{ color: C.sub, fontSize: 11 }}>Район / город</Text>
              <Text style={{ color: C.text, fontWeight: "800", fontSize: 15 }}>{addDist}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setPicker({
              title: "Населённый пункт",
              items: (Array.isArray(DISTRICTS_MAP[addDist]) ? DISTRICTS_MAP[addDist] : []) || [addDist],
              onPick: (v: string) => setAddVil(v)
            })} style={[st.selectBtn, { backgroundColor: C.card, borderColor: C.border }]}>
              <Text style={{ color: C.sub, fontSize: 11 }}>Город / село</Text>
              <Text style={{ color: C.text, fontWeight: "800", fontSize: 15 }}>{addVil}</Text>
            </TouchableOpacity>

            
            <TextInput value={addTitle} onChangeText={setAddTitle} placeholder="Заголовок объявления..." placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.card, color: C.text, borderColor: C.border, marginBottom: 10 }]} />
          {(() => {
            const sg = _suggestCategoryByText(addTitle);
            if (!sg || sg.cat === addCat) return null;
            return (
              <TouchableOpacity
                onPress={() => { setAddCat(sg.cat); if (sg.sub) setAddSub(sg.sub); }}
                style={{ backgroundColor: "rgba(14,165,233,0.14)", borderColor: "#0284C7", borderWidth: 1, borderRadius: 10, padding: 10, marginTop: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
              >
                <Text style={{ color: "#38BDF8", fontSize: 12, flex: 1, paddingRight: 8 }}>
                  Похоже, это подходит в раздел «{sg.label}». Переключить?
                </Text>
                <Text style={{ color: "#fff", backgroundColor: "#0284C7", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, fontSize: 12, fontWeight: "700" }}>
                  Да
                </Text>
              </TouchableOpacity>
            );
          })()}

            {addCat.id !== "free" && (
              <TextInput value={addPrice} onChangeText={setAddPrice} placeholder="Цена в рублях (например: 500)" keyboardType="numeric" placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.card, color: C.text, borderColor: C.border, marginBottom: 10 }]} />
            )}

            {addCat.id === "rides" && (
              <TextInput value={addCar} onChangeText={setAddCar} placeholder="Госномер авто (обязательно для безопасности)" placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.card, color: C.text, borderColor: C.border, marginBottom: 10 }]} />
            )}

            <TextInput value={addDesc} onChangeText={setAddDesc} placeholder="Подробное описание..." multiline placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.card, color: C.text, borderColor: C.border, minHeight: 85, marginBottom: 10 }]} />

            <TouchableOpacity onPress={async () => {
              const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsMultipleSelection: true, selectionLimit: 5, quality: 0.5, base64: true });
              if (!res.canceled && res.assets) {
                const uris = res.assets.map(a => a.base64 ? ("data:image/jpeg;base64," + a.base64) : a.uri);
                setAddPhotos(prev => [...prev, ...uris].slice(0, 5));
              }
            }} style={{ backgroundColor: C.card, borderWidth: 1, borderColor: C.teal, borderStyle: "dashed", borderRadius: 12, padding: 12, alignItems: "center", marginBottom: 10 }}>
              <Text style={{ color: C.teal, fontWeight: "800" }}>📷 Добавить фото ({addPhotos.length}/5)</Text>
            </TouchableOpacity>

<View style={{ marginBottom: 10 }}>
        <TextInput
          value={addrQuery}
          onChangeText={(txt) => {
            setAddrQuery(txt);
            const q = txt.trim();
            if (q.length < 2) { setAddrHints([]); return; }
            const ql = q.toLowerCase();
            const numMatch = q.match(/(\d+[а-яА-Яa-zA-Z\/\-]*)$/);
            const houseTail = numMatch ? (" " + numMatch[1]) : "";
            const wordPart = ql.replace(/\d+[а-яА-Яa-zA-Z\/\-]*$/, "").trim();
            const localHits = _LOCAL_STREETS
              .filter((st) => wordPart && st.toLowerCase().includes(wordPart))
              .slice(0, 5)
              .map((st) => st + houseTail);
            if (localHits.length) setAddrHints(localHits);
            const city = String((typeof addVil !== "undefined" && addVil) || (typeof addDist !== "undefined" && addDist) || "Приморский край");
            const url = "https://" + ["nominatim", "openstreetmap", "org"].join(".") + "/search?format=jsonv2&limit=5&accept-language=ru&q=" + encodeURIComponent(city + ", " + q);
            fetch(url).then((r) => r.json()).then((arr) => {
              if (!Array.isArray(arr)) { setAddrHints([]); return; }
              setAddrHints(arr.map((it: any) => String(it.display_name || "").split(",").slice(0, 3).join(",").trim()).filter(Boolean));
            }).catch(() => setAddrHints([]));
          }}
          placeholder="Улица и дом (например: Пушкина 32)"
          placeholderTextColor="#64748b"
          style={{ backgroundColor: "#111827", color: "#f8fafc", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: "#334155" }}
        />
        {addrHints.map((h, i) => (
          <TouchableOpacity key={i} onPress={() => { setAddrQuery(h); setAddrHints([]);
  const _cCity = String((typeof addVil !== "undefined" && addVil) || (typeof addDist !== "undefined" && addDist) || "Уссурийск");
  fetch("https://" + ["nominatim", "openstreetmap", "org"].join(".") + "/search?format=jsonv2&limit=1&accept-language=ru&q=" + encodeURIComponent(_cCity + ", " + h + (addDist ? (", " + addDist) : "") + ", Приморский край"))
    .then((r) => r.json())
    .then((a) => { if (Array.isArray(a) && a[0] && a[0].lat && a[0].lon) setPickedCoords({ lat: Number(a[0].lat), lon: Number(a[0].lon) }); })
    .catch(() => {}); if (typeof setAddDesc === "function") setAddDesc((prev: string) => (String(prev || "").replace(/\n?Адрес на карте:.*$/, "") + "\nАдрес на карте: " + h).trim()); }} style={{ backgroundColor: "#1e293b", padding: 9, borderRadius: 8, marginTop: 4 }}>
            <Text style={{ color: "#e2e8f0", fontSize: 13 }}>{h}</Text>
          </TouchableOpacity>
        ))}
        {addrQuery.trim().length >= 3 ? (
          <TouchableOpacity onPress={() => { const raw = addrQuery.trim(); setAddrHints([]); if (typeof setAddDesc === "function") setAddDesc((prev: string) => (String(prev || "").replace(/\n?Адрес на карте:.*$/, "") + "\nАдрес на карте: " + raw).trim()); }} style={{ backgroundColor: "#0f172a", padding: 8, borderRadius: 8, marginTop: 4, borderWidth: 1, borderColor: "#334155" }}>
            <Text style={{ color: "#94a3b8", fontSize: 12 }}>Нет такого адреса — оставить как есть</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      
      <TouchableOpacity onPress={() => { const _chosen = String((typeof addVil !== "undefined" && addVil) || (typeof addDist !== "undefined" && addDist) || "Уссурийск"); setMapFilter({ cat: "all", sub: "Все", title: _chosen, focus: _chosen, village: _chosen, pick: 1 } as any); setTab("map"); }} style={{ backgroundColor: "#1e293b", borderWidth: 1, borderColor: "#2dd4bf", borderRadius: 12, paddingVertical: 11, alignItems: "center", marginBottom: 10 }}>
        <Text style={{ color: "#2dd4bf", fontWeight: "700", fontSize: 14 }}>📍 Указать точку на карте</Text>
      </TouchableOpacity>

            <View style={{ backgroundColor: "#0f172a", borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: "#1e293b" }}>
              <Text style={{ color: "#e2e8f0", fontWeight: "800", fontSize: 13, marginBottom: 8 }}>Продвижение при публикации (по желанию):</Text>
              {[
                { id: "none", label: "Обычное размещение", price: 0, color: "#94a3b8" },
                { id: "top", label: "Поднять в ТОП", price: 100, color: "#38bdf8" },
                { id: "color", label: "Выделить цветом", price: 100, color: "#f59e0b" },
                { id: "vip", label: "Супер VIP (приклеить вверх)", price: 150, color: "#fbbf24" }
              ].map((opt: any) => {
                const active = addPromo === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    onPress={() => setAddPromo(opt.id)}
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      paddingVertical: 9,
                      paddingHorizontal: 10,
                      borderRadius: 9,
                      marginBottom: 5,
                      backgroundColor: active ? "#1e293b" : "transparent",
                      borderWidth: 1,
                      borderColor: active ? opt.color : "#1e293b"
                    }}
                  >
                    <Text style={{ color: active ? "#ffffff" : "#cbd5e1", fontSize: 13, fontWeight: active ? "800" : "600" }}>
                      {active ? "● " : "○ "}{opt.label}
                    </Text>
                    <Text style={{ color: opt.color, fontSize: 13, fontWeight: "800" }}>
                      {opt.price > 0 ? "+" + opt.price + " ₽" : "0 ₽"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity onPress={async () => {
              if (!user) return Alert.alert("Нужен вход", "Сначала войдите в Личный кабинет.");
              if (!addTitle.trim()) return Alert.alert("Заполните заголовок", "Укажите название объявления.");
              const promoCost = addPromo === "vip" ? 150 : (addPromo === "top" || addPromo === "color" ? 100 : 0);
            const cost = (addCat.id === "free" ? 0 : 30) + promoCost;
              if ((user.balance || 0) < cost) return Alert.alert("Недостаточно средств", `Для публикации нужно ${cost} ₽ (на балансе ${user.balance || 0} ₽).`);
              const updUser = { ...user, balance: user.balance - cost };
              setUser(updUser);
              await AsyncStorage.setItem("kp_user", JSON.stringify(updUser));
              const newPost = {
                id: "kp_" + Date.now(),
                cat: addCat.id,
                sub: addSub,
                title: addTitle.trim(),
                price: addCat.id === "free" ? "Бесплатно" : ((addPrice.trim() || "Договорная") + (/\d/.test(addPrice) ? " ₽" : "")),
                desc: (addDesc.trim() + (addCat && addCat.id === "rides" && rideDoc.trim() ? ("\nАвто / права: " + rideDoc.trim()) : "")),
                district: addDist,
                village: addVil, street: addStreet.trim(),
        lat: pickCoords ? pickCoords.lat : undefined,
        lon: pickCoords ? pickCoords.lon : undefined,
        exactPin: Boolean(pickCoords),
        isVip: addPromo === "vip",
        vip: addPromo === "vip",
        pinned: addPromo === "vip",
        isHighlighted: addPromo === "color" || addPromo === "vip",
        highlighted: addPromo === "color" || addPromo === "vip",
        boostedAt: addPromo === "top" || addPromo === "vip" ? Date.now() : undefined,
                carNum: addCar.trim(),
                photos: addPhotos,
                author: user.name || "Пользователь",
                phone: user.phone,
                views: 1,
                createdAt: Date.now()
              };
              const nextPosts = [newPost, ...posts];
              setPosts(nextPosts);
              await AsyncStorage.setItem("kp_posts", JSON.stringify(nextPosts));
              fetch(SERVER_URL + "/api/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newPost) }).catch(() => {});
              setAddTitle(""); setAddPrice(""); setAddDesc(""); setAddStreet(""); setPickCoords(null); setAddPromo("none"); setShowMapPicker(false); setAddPhotos([]);
              setTab("feed");
              Alert.alert("Опубликовано!", cost > 0 ? `Списано ${cost} ₽.` : "Размещено бесплатно.");
            }} style={{ backgroundColor: C.teal, paddingVertical: 15, borderRadius: 14, alignItems: "center" }}>
              <Text style={{ color: "#fff", fontWeight: "900", fontSize: 16 }}>
                {(() => { const total = (addCat.id === "free" ? 0 : 30) + (addPromo === "vip" ? 150 : (addPromo === "top" || addPromo === "color" ? 100 : 0)); return total === 0 ? "Опубликовать бесплатно" : `Опубликовать за ${total} ₽`; })()}
              </Text>
            </TouchableOpacity>
            <View style={{ height: 200 }} />
          <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
        </KeyboardAvoidingView>
      )}

      {/* ИЗБРАННОЕ С ФОТО */}
      {subView === "favs" && (
        <ScrollView style={{ flex: 1, padding: 14 }}>
          <TouchableOpacity onPress={() => setSubView("none")} style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <Ionicons name="arrow-back" size={22} color={C.text} />
            <Text style={{ color: C.text, fontSize: 20, fontWeight: "900" }}>Избранное ({favIds.length})</Text>
          </TouchableOpacity>
          {posts.filter(p => favIds.includes(p.id)).length === 0 ? (
            <Text style={{ color: C.sub }}>В избранном пока пусто.</Text>
          ) : (
            posts.filter(p => favIds.includes(p.id)).map(p => (
              <TouchableOpacity key={p.id} onPress={() => openPost(p, "favs")} style={[st.card, { backgroundColor: C.card, borderColor: C.border, borderWidth: 1 }]}>
                {Array.isArray(p.photos) && p.photos.length > 0 && (
                  <Image source={{ uri: p.photos[0] }} style={{ width: "100%", height: 155, borderRadius: 12, marginBottom: 8 }} resizeMode="cover" />
                )}
                <Text style={{ color: C.text, fontWeight: "900", fontSize: 15 }}>{p.title}</Text>
                <Text style={{ color: C.green, fontWeight: "900", marginTop: 4 }}>{p.price}</Text>
                <Text style={{ color: C.sub, fontSize: 12, marginTop: 4 }}>📍 {p.district} • {p.village}   👁 {p.views || 1}</Text>
              </TouchableOpacity>
            ))
          )}
          <View style={{ height: 90 }} />
        <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
      )}

      {/* ПОДПИСКИ */}
      {subView === "subs" && (
        <ScrollView style={{ flex: 1, padding: 14 }}>
          <TouchableOpacity onPress={() => setSubView("none")} style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
            <Ionicons name="arrow-back" size={22} color={C.text} />
            <Text style={{ color: C.text, fontSize: 20, fontWeight: "900" }}>Мои подписки ({subPhones.length})</Text>
          </TouchableOpacity>
          {subPhones.length === 0 ? (
            <View style={{ backgroundColor: C.card, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: C.border }}>
              <Text style={{ color: C.sub, fontSize: 14 }}>Откройте любое объявление и нажмите «Подписаться на продавца».</Text>
            </View>
          ) : (
            subPhones.map(sItem => (
              <View key={sItem.phone} style={{ backgroundColor: C.card, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: C.border, marginBottom: 10 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ color: C.text, fontSize: 16, fontWeight: "900" }}>{sItem.name}</Text>
                  <TouchableOpacity onPress={() => toggleSubAuthor(sItem.phone, sItem.name)}>
                    <Ionicons name="close" size={20} color={C.sub} />
                  </TouchableOpacity>
                </View>
                <Text style={{ color: "#D97706", fontSize: 12, fontWeight: "800", marginTop: 4 }}>
                  Активных объявлений: {posts.filter(p => !p.archived && String(p.phone || "").replace(/\D/g, "") === sItem.phone).length}
                    <TouchableOpacity onPress={() => { const _sp = String((typeof sItem === "string" ? sItem : (sItem && sItem.phone)) || ""); const _fp = (posts || []).find((x: any) => String(x.phone || "").replace(/\D/g, "") === _sp.replace(/\D/g, "")); setSellerView({ name: String((_fp && _fp.author) || "Местный житель"), phone: _sp }); }} style={{ alignSelf: "flex-start", marginTop: 6, backgroundColor: "#1e293b", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}><Text style={{ color: "#2dd4bf", fontSize: 12, fontWeight: "700" }}>Открыть профиль</Text></TouchableOpacity>
                </Text>
              </View>
            ))
          )}
          <View style={{ height: 90 }} />
        <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
      )}

      {/* ПРАВИЛА СЕРВИСА */}
      {subView === "rules" && (
        <ScrollView style={{ flex: 1, padding: 14 }}>
          <TouchableOpacity onPress={() => setSubView("none")} style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <Ionicons name="arrow-back" size={22} color={C.text} />
            <Text style={{ color: C.text, fontSize: 20, fontWeight: "900" }}>Правила Климпост</Text>
          </TouchableOpacity>
          <View style={{ backgroundColor: C.card, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: C.border }}>
            <Text style={{ color: C.text, fontSize: 14, lineHeight: 22 }}>
              1. В разделе «Отдам даром» объявления размещаются бесплатно.{"\n"}
              2. Размещение в остальных разделах — 30 ₽ на 30 дней (Попутчики — на 3 дня).{"\n"}
              3. Запрещены мошенничество, дубли и запрещённые товары.
            </Text>
          </View>
          <View style={{ height: 90 }} />
        <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
      )}

      {/* ЛИЧНЫЙ КАБИНЕТ 1-В-1 КАК НА ВАШЕМ СКРИНШОТЕ */}
      {subView === "none" && tab === "cab" && (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={80}>
          <ScrollView keyboardShouldPersistTaps="handled" style={{ flex: 1, padding: 14 }}>
            <Text style={{ color: C.text, fontSize: 22, fontWeight: "900", marginBottom: 12 }}>Личный кабинет</Text>

            {user ? (
              <View style={{ backgroundColor: C.card, padding: 14, borderRadius: 20, borderWidth: 1, borderColor: C.border, marginBottom: 14 }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={{ alignItems: "center" }}>
                    {user.avatar ? (
                      <Image source={{ uri: user.avatar }} style={{ width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: C.teal }} />
                    ) : (
                      <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: C.teal, alignItems: "center", justifyContent: "center" }}>
                        <Ionicons name="person" size={32} color="#fff" />
                      </View>
                    )}
                    <TouchableOpacity onPress={async () => {
                      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.4, base64: true });
                      if (!res.canceled && res.assets && res.assets[0]) {
                        const av = res.assets[0].base64 ? ("data:image/jpeg;base64," + res.assets[0].base64) : res.assets[0].uri;
                        const upd = { ...user, avatar: av };
                        setUser(upd);
                        await AsyncStorage.setItem("kp_user", JSON.stringify(upd));
                        fetch(SERVER_URL + "/api/user/avatar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: user.phone, avatar: av }) }).catch(() => {});
                      }
                    }} style={{ backgroundColor: dark ? "#064E3B" : "#D1FAE5", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginTop: 6 }}>
                      <Text style={{ color: C.green, fontSize: 11, fontWeight: "800" }}>Сменить</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={{ color: C.text, fontSize: 19, fontWeight: "900" }}>{user.name || "Пользователь"}</Text>
                    <Text style={{ color: C.teal, fontSize: 14, fontWeight: "800", marginTop: 2 }}>{prettyPhone(user.phone)}</Text>
                    <Text style={{ color: C.sub, fontSize: 12, marginTop: 3 }}>📍 {user.city || "Приморский край"}</Text>
                  </View>
                </View>

                <View style={{ flexDirection: "row", marginTop: 14 }}>
                  <TouchableOpacity onPress={() => { setProfName(user.name || ""); setProfCity(user.city || ""); setEditProfile(!editProfile); }} style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: C.bg, paddingVertical: 11, borderRadius: 12, borderWidth: 1, borderColor: C.border }}>
                    <Ionicons name="pencil" size={15} color="#F59E0B" />
                    <Text style={{ color: C.text, fontWeight: "800", fontSize: 14 }}>Редактировать</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={async () => { setUser(null); await AsyncStorage.removeItem("kp_user"); }} style={{ paddingHorizontal: 18, justifyContent: "center", borderRadius: 12, borderWidth: 1, borderColor: "#EF4444" }}>
                    <Text style={{ color: "#EF4444", fontWeight: "800", fontSize: 14 }}>Выйти</Text>
                  </TouchableOpacity>
                </View>
            <TouchableOpacity
              onPress={() => { setSellerTab("posts"); setSellerView({ name: "Ник", phone: "79188928069" }); }}
              style={{ backgroundColor: "#0f766e", borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14, alignItems: "center", marginTop: 10 }}
            >
              <Text style={{ color: "#ffffff", fontWeight: "800", fontSize: 13 }}>Мой профиль (как видят другие)</Text>
            </TouchableOpacity>

  {user && String((user as any).phone || "").replace(/\D/g, "") === "79188928069" ? (
    <View style={{ backgroundColor: "#111827", borderRadius: 12, padding: 12, marginTop: 10, borderWidth: 1, borderColor: "#334155" }}>
      <Text style={{ color: "#fbbf24", fontWeight: "800", fontSize: 13, marginBottom: 6 }}>Админ: начислить баланс по номеру</Text>
      <TextInput value={admPayPhone} onChangeText={setAdmPayPhone} keyboardType="phone-pad" placeholder="Номер (79...)" placeholderTextColor="#64748b" style={{ backgroundColor: "#0b1220", color: "#f8fafc", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderColor: "#334155", marginBottom: 6 }} />
      <TextInput value={admPaySum} onChangeText={setAdmPaySum} keyboardType="numeric" placeholder="Сумма в рублях" placeholderTextColor="#64748b" style={{ backgroundColor: "#0b1220", color: "#f8fafc", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderColor: "#334155", marginBottom: 8 }} />
      <TouchableOpacity
        onPress={async () => {
          try {
            const r = await fetch(SERVER_URL + "/api/admin/balance", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ adminPhone: "79188928069", targetPhone: admPayPhone, amount: Number(admPaySum) })
            });
            const d = await r.json();
            Alert.alert(d && d.ok ? "Готово" : "Ошибка", d && d.ok ? ("Новый баланс " + d.target + ": " + d.balance + " ₽") : ((d && d.error) || "Не удалось начислить."));
          } catch (e) {
            Alert.alert("Ошибка", "Нет связи с сервером.");
          }
        }}
        style={{ backgroundColor: "#d97706", borderRadius: 10, paddingVertical: 9, alignItems: "center" }}
      >
        <Text style={{ color: "#ffffff", fontWeight: "800", fontSize: 13 }}>Начислить на счёт</Text>
      </TouchableOpacity>
    </View>
  ) : null}

                {editProfile && (
                  <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10 }}>
                    <TextInput value={profName} onChangeText={setProfName} placeholder="Ваше имя" placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.bg, color: C.text, borderColor: C.border, marginBottom: 8 }]} />
                    <TextInput value={profCity} onChangeText={setProfCity} placeholder="Ваш город или село" placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.bg, color: C.text, borderColor: C.border, marginBottom: 8 }]} />
      <TouchableOpacity onPress={() => setRegDistOpen((v) => !v)} style={{ backgroundColor: "#1e293b", paddingVertical: 8, paddingHorizontal: 10, borderRadius: 8, marginTop: 6, marginBottom: 6 }}>
        <Text style={{ color: "#2dd4bf", fontSize: 12, fontWeight: "700" }}>Выбрать район / село из списка</Text>
      </TouchableOpacity>
      {regDistOpen ? (
        <ScrollView style={{ maxHeight: 160, backgroundColor: "#0f172a", borderRadius: 8, padding: 6, marginBottom: 8 }}>
          {Object.keys(DISTRICTS_MAP || {}).map((d) => (
            <TouchableOpacity key={d} onPress={() => { try { setProfName(d); } catch (e) {} setRegDistOpen(false); }} style={{ paddingVertical: 7, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: "#1e293b" }}>
              <Text style={{ color: "#e2e8f0", fontSize: 13 }}>{d}</Text>
            </TouchableOpacity>
          ))}
        <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
      ) : null}
                    <TouchableOpacity onPress={async () => {
                      const upd = { ...user, name: profName.trim() || user.name, city: profCity.trim() || user.city };
                      setUser(upd);
                      setEditProfile(false);
                      await AsyncStorage.setItem("kp_user", JSON.stringify(upd));
                    }} style={{ backgroundColor: C.teal, paddingVertical: 10, borderRadius: 10, alignItems: "center" }}>
                      <Text style={{ color: "#fff", fontWeight: "900" }}>Сохранить профиль</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <View style={{ marginTop: 14, backgroundColor: C.bg, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: C.border }}>
                  {String(user.phone || "").replace(/\D/g, "") === ADMIN_PHONE && (
                    <TouchableOpacity onPress={async () => {
                      setSubView("admin");
                      try {
                        const r = await fetch(SERVER_URL + "/api/admin/stats");
                        const d = await r.json();
                        if (d.ok) setAdminStats(d);
                      } catch (e) {}
                    }} style={{ backgroundColor: "#0C4A6E", padding: 13, borderRadius: 12, marginBottom: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: "#0284C7" }}>
                      <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <Ionicons name="stats-chart" size={18} color="#38BDF8" />
                        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 14 }}>Статистика сервиса (Админ)</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color="#38BDF8" />
                    </TouchableOpacity>
                  )}

                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <View>
                      <Text style={{ color: C.sub, fontSize: 12 }}>Личный счёт</Text>
                      <Text style={{ color: C.green, fontSize: 22, fontWeight: "900", marginTop: 2 }}>{user.balance || 0} ₽</Text>
                    </View>
                    <TouchableOpacity onPress={() => setShowTopup(!showTopup)} style={{ backgroundColor: C.teal, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10 }}>
                      <Text style={{ color: "#fff", fontWeight: "900", fontSize: 13 }}>{showTopup ? "Скрыть" : "Пополнить"}</Text>
                    </TouchableOpacity>
                  </View>

                  {showTopup && (
                    <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10 }}>
                      <Text style={{ color: C.text, fontWeight: "800", fontSize: 13, marginBottom: 8 }}>Пополнение баланса (от 50 ₽)</Text>
                      <TextInput value={topupSum} onChangeText={setTopupSum} keyboardType="numeric" placeholder="200" placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.card, color: C.text, borderColor: C.border, marginBottom: 8 }]} />
                      <View style={{ flexDirection: "row", marginBottom: 8 }}>
                        {["200", "300", "500"].map(s => (
                          <TouchableOpacity key={s} onPress={() => setTopupSum(s)} style={{ flex: 1, paddingVertical: 9, borderRadius: 9, backgroundColor: topupSum === s ? C.teal : C.card, alignItems: "center", borderWidth: 1, borderColor: C.border }}>
                            <Text style={{ color: topupSum === s ? "#fff" : C.text, fontWeight: "800", fontSize: 13 }}>+{s} ₽</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                      <TouchableOpacity onPress={startTopup} style={{ backgroundColor: "#0284C7", paddingVertical: 13, borderRadius: 11, alignItems: "center" }}>
                        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 14 }}>Перейти к оплате (СБП) • {topupSum || 200} ₽</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            ) : null}

            {user ? (
              <View>
                <Text style={{ color: C.text, fontSize: 19, fontWeight: "900", marginBottom: 10 }}>Мои объявления</Text>

                <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.border, paddingHorizontal: 12, marginBottom: 10 }}>
                  <Ionicons name="search" size={17} color={C.sub} />
                  <TextInput value={cabSearch} onChangeText={setCabSearch} placeholder="Найти в кабинете..." placeholderTextColor={C.sub} style={{ flex: 1, color: C.text, paddingVertical: 10, paddingHorizontal: 8, fontSize: 14 }} />
                </View>

                <View style={{ flexDirection: "row", marginBottom: 12 }}>
                  {[
                    { id: "active", label: `Активные (${posts.filter(p => String(p.phone || "").replace(/\D/g, "") === String(user.phone || "").replace(/\D/g, "") && !p.archived).length})` },
                    { id: "archive", label: `Архив (${posts.filter(p => String(p.phone || "").replace(/\D/g, "") === String(user.phone || "").replace(/\D/g, "") && p.archived).length})` },
                    { id: "stats", label: "Статистика" }
                  ].map((tItem: any) => (
                    <TouchableOpacity key={tItem.id} onPress={() => setCabTab(tItem.id)} style={{ flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: cabTab === tItem.id ? C.teal : C.card, alignItems: "center", borderWidth: 1, borderColor: C.border }}>
                      <Text style={{ color: cabTab === tItem.id ? "#fff" : C.text, fontWeight: "800", fontSize: 12 }}>{tItem.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {cabTab === "stats" ? (
                  <View style={{ backgroundColor: C.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: C.border }}>
                    <Text style={{ color: C.text, fontSize: 16, fontWeight: "900", marginBottom: 6 }}>Ваша статистика</Text>
                    <Text style={{ color: C.sub, fontSize: 14 }}>
                      Всего объявлений: {posts.filter(p => String(p.phone || "").replace(/\D/g, "") === String(user.phone || "").replace(/\D/g, "")).length}{"\n"}
                      Суммарно просмотров: {posts.filter(p => String(p.phone || "").replace(/\D/g, "") === String(user.phone || "").replace(/\D/g, "")).reduce((s, p) => s + (p.views || 1), 0)} 👁
                    </Text>
                  </View>
                ) : (
                  posts
                    .filter(p => String(p.phone || "").replace(/\D/g, "") === String(user.phone || "").replace(/\D/g, ""))
                    .filter(p => cabTab === "archive" ? p.archived : !p.archived)
                    .filter(p => !cabSearch.trim() || (p.title || "").toLowerCase().includes(cabSearch.trim().toLowerCase()))
                    .map(p => (
                      <TouchableOpacity key={p.id} onPress={() => setManagePost(p)} style={[st.card, { backgroundColor: C.card, borderColor: C.border, borderWidth: 1, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
                        <View style={{ flex: 1, paddingRight: 8 }}>
                          <Text style={{ color: C.text, fontWeight: "900", fontSize: 15 }}>{p.title}</Text>
                          <Text style={{ color: C.green, fontWeight: "800", fontSize: 13, marginTop: 2 }}>{p.price} • 👁 {p.views || 1}</Text>
              {p && p.photos && p.photos[0] ? <Image source={{ uri: p.photos[0] }} style={{ width: 54, height: 54, borderRadius: 10, marginTop: 6, marginBottom: 4 }} /> : null}
              <TouchableOpacity onPress={() => { setActivePost(p); setSubView("detail"); }} style={{ alignSelf: "flex-start", backgroundColor: "#1e293b", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, marginTop: 4, marginBottom: 4 }}><Text style={{ color: "#2dd4bf", fontWeight: "800", fontSize: 12 }}>Открыть объявление</Text></TouchableOpacity>
                          <Text style={{ color: p.archived ? "#EF4444" : C.sub, fontSize: 11, marginTop: 2 }}>{p.archived ? "Устарело (в архиве)" : "Нажмите для управления"}</Text>
                        </View>
                        <Ionicons name="ellipsis-vertical" size={20} color={C.sub} />
                      </TouchableOpacity>
                    ))
                )}
              </View>
            ) : (
              <View style={{ backgroundColor: C.card, padding: 16, borderRadius: 18, borderWidth: 1, borderColor: C.border }}>
                <View style={{ flexDirection: "row", marginBottom: 12 }}>
                  {[
                    { id: "login", label: "Вход" },
                    { id: "reg", label: "Регистрация" },
                    { id: "reset", label: "Восстановить" }
                  ].map((m: any) => (
                    <TouchableOpacity key={m.id} onPress={() => { setAuthMode(m.id); setCallCode(""); }} style={{ flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: authMode === m.id ? C.teal : C.bg, alignItems: "center" }}>
                      <Text style={{ color: authMode === m.id ? "#fff" : C.text, fontWeight: "800", fontSize: 12 }}>{m.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {authMode === "reg" && (
                  <View>
                    <TextInput value={inName} onChangeText={setInName} placeholder="Ваше имя" placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.bg, color: C.text, borderColor: C.border, marginBottom: 10 }]} />
                    <TouchableOpacity onPress={() => setPicker({
                      title: "Выберите район / округ",
                      items: Object.keys(DISTRICTS_MAP),
                      onPick: (d: string) => { setRegDist(d); setInCity((Array.isArray(DISTRICTS_MAP[d]) ? DISTRICTS_MAP[d] : [])[0] || d); }
                    })} style={[st.selectBtn, { backgroundColor: C.bg, borderColor: C.border }]}>
                      <Text style={{ color: C.sub, fontSize: 11 }}>Район / городской округ</Text>
                      <Text style={{ color: C.text, fontWeight: "800", fontSize: 14 }}>{regDist}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setPicker({
                      title: "Выберите город или село",
                      items: DISTRICTS_MAP[regDist] || [regDist],
                      onPick: (v: string) => setInCity(v)
                    })} style={[st.selectBtn, { backgroundColor: C.bg, borderColor: C.border }]}>
                      <Text style={{ color: C.sub, fontSize: 11 }}>Город / село</Text>
                      <Text style={{ color: C.text, fontWeight: "800", fontSize: 14 }}>{inCity}</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <TextInput value={inPhone} onChangeText={v => setInPhone(prettyPhone(v))} placeholder="+7 (___) ___-__-__" keyboardType="phone-pad" placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.bg, color: C.text, borderColor: C.border, marginBottom: 10 }]} />

                <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.bg, borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingRight: 10, marginBottom: 10 }}>
                  <TextInput value={inPass} onChangeText={setInPass} placeholder={authMode === "reset" ? "Введите новый пароль" : "Пароль"} secureTextEntry={!showPass} placeholderTextColor={C.sub} style={{ flex: 1, color: C.text, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15 }} />
                  <TouchableOpacity onPress={() => setShowPass(!showPass)}><Ionicons name={showPass ? "eye-off" : "eye"} size={20} color={C.sub} /></TouchableOpacity>
                </View>

                {callCode.length > 0 && (
                  <View style={{ marginBottom: 10 }}>
                    {callFrom.length > 0 && <Text style={{ color: C.teal, fontSize: 12, fontWeight: "800", marginBottom: 6 }}>Звонок с номера {callFrom} — введите последние 4 цифры:</Text>}
                    <TextInput value={inCode} onChangeText={setInCode} placeholder="Последние 4 цифры" keyboardType="numeric" maxLength={4} placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.bg, color: C.text, borderColor: C.teal }]} />
                  </View>
                )}

                <TouchableOpacity onPress={async () => {
                  const cp = fmtPhone(inPhone);
                  if (cp.length < 11) return Alert.alert("Ошибка", "Введите корректный номер телефона.");
                  if (inPass.length < 4) return Alert.alert("Ошибка", "Пароль от 4 символов.");
                  if (authMode === "login") {
                    try {
                      const r = await fetch(SERVER_URL + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: cp, password: inPass }) });
                      const d = await r.json();
                      if (d.ok && d.user) { setUser(d.user); await AsyncStorage.setItem("kp_user", JSON.stringify(d.user)); }
                      else Alert.alert("Ошибка входа", d.error || "Неверный номер или пароль");
                    } catch (e) { Alert.alert("Ошибка сети", "Нет связи с сервером"); }
                  } else {
                    if (!callCode) {
                      try {
                        const r = await apiFetch(SERVER_URL + "/api/sms/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: cp }) });
                        const d = await r.json();
                        const gotCode = d.code || d.pin; if (gotCode) { setCallCode(String(gotCode)); setCallFrom(d.call_phone || d.caller || ""); }
                        else Alert.alert("Ошибка", "Не удалось заказать звонок");
                      } catch (e) { Alert.alert("Ошибка сети", "Попробуйте ещё раз"); }
                    } else {
                      if (inCode.trim() !== callCode) return Alert.alert("Неверный код", "Введите последние 4 цифры номера.");
                      try {
                        const r = await fetch(SERVER_URL + "/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: cp, name: inName.trim() || "Пользователь", city: inCity.trim(), password: inPass }) });
                        const d = await r.json();
                        if (d.ok && d.user) { setUser(d.user); await AsyncStorage.setItem("kp_user", JSON.stringify(d.user)); setCallCode(""); setInCode(""); }
                        else Alert.alert("Ошибка", d.error || "Ошибка регистрации");
                      } catch (e) { Alert.alert("Ошибка сети", "Нет связи с сервером"); }
                    }
                  }
                }} style={{ backgroundColor: C.teal, paddingVertical: 14, borderRadius: 12, alignItems: "center" }}>
                  <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>
                    {authMode === "login" ? "Войти" : (callCode ? "Подтвердить" : "Получить звонок-код")}
                  </Text>
                </TouchableOpacity>
                {authMode === "login" && (
                  <TouchableOpacity onPress={() => { setAuthMode("reset"); setCallCode(""); }} style={{ marginTop: 12, alignItems: "center" }}>
                    <Text style={{ color: C.teal, fontWeight: "800", fontSize: 13 }}>Забыли пароль или войти по звонку?</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
            <View style={{ height: 180 }} />
          <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
        </KeyboardAvoidingView>
      )}

      {/* СТАТИСТИКА АДМИНИСТРАТОРА */}
      {subView === "admin" && user && String(user.phone || "").replace(/\D/g, "") === ADMIN_PHONE && (
        <ScrollView style={{ flex: 1, padding: 14 }}>
          <TouchableOpacity onPress={() => setSubView("none")} style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
            <Ionicons name="arrow-back" size={22} color={C.text} />
            <Text style={{ color: C.text, fontSize: 20, fontWeight: "900" }}>Статистика сервиса</Text>
          </TouchableOpacity>
          {!adminStats ? (
            <Text style={{ color: C.sub }}>Загрузка данных...</Text>
          ) : (
            <View style={{}}>
              <View style={{ backgroundColor: C.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: C.border }}>
                <Text style={{ color: C.sub, fontSize: 12 }}>Всего пользователей</Text>
                <Text style={{ color: C.text, fontSize: 24, fontWeight: "900", marginTop: 2 }}>{adminStats.totalUsers || 0}</Text>
              </View>
              <View style={{ backgroundColor: C.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: C.border }}>
                <Text style={{ color: C.sub, fontSize: 12 }}>Объявления на сервисе</Text>
                <Text style={{ color: C.text, fontSize: 16, fontWeight: "800", marginTop: 4 }}>Активных: {adminStats.activePosts || 0} • В архиве: {adminStats.archivedPosts || 0}</Text>
              </View>
              <View style={{ backgroundColor: C.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: C.border }}>
                <Text style={{ color: C.sub, fontSize: 12 }}>Суммарный баланс пользователей</Text>
                <Text style={{ color: C.green, fontSize: 22, fontWeight: "900", marginTop: 2 }}>{adminStats.totalBalance || 0} ₽</Text>
              </View>
              <View style={{ backgroundColor: C.card, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: C.border }}>
                <Text style={{ color: "#EF4444", fontSize: 13, fontWeight: "900", marginBottom: 8 }}>🚩 Жалобы пользователей ({(adminStats.reports || []).length})</Text>
                {(adminStats.reports || []).length === 0 ? (
                  <Text style={{ color: C.sub, fontSize: 13 }}>Новых жалоб нет</Text>
                ) : (
                  (adminStats.reports || []).map((rep: any) => (
                    <View key={rep.id} style={{ borderTopWidth: 1, borderTopColor: C.border, paddingTop: 8, marginTop: 8 }}>
                      <Text style={{ color: C.text, fontWeight: "800", fontSize: 13 }}>{rep.title}</Text>
                      <Text style={{ color: "#EF4444", fontSize: 12, fontWeight: "700" }}>Причина: {rep.reason}</Text>
                      <Text style={{ color: C.sub, fontSize: 11 }}>От: {rep.reporterPhone} • {rep.date}</Text>
                    </View>
                  ))
                )}
              </View>
            </View>
          )}
          <View style={{ height: 90 }} />
        <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
      )}

      {/* НИЖНЯЯ ПАНЕЛЬ НА 4 ВКЛАДКИ 1-В-1 КАК НА ВАШЕМ СКРИНШОТЕ */}
      <View style={[st.tabBar, { backgroundColor: C.card, borderTopColor: C.border }]}>
        {[
          { id: "feed", label: "Лента", icon: "grid" },
          { id: "map", label: "Карта", icon: "map" },
          { id: "add", label: "Подать", icon: "add-circle" },
          { id: "cab", label: "Кабинет", icon: "person" }
        ].map(tItem => (
          <TouchableOpacity
            key={tItem.id}
            onPress={async () => {
              setSubView("none");
              if (tItem.id === "map") setMapFilter(null);
              setTab(tItem.id as any);
              if (tItem.id === "cab" && user) {
                if (lastPayId) {
                  await fetch(SERVER_URL + "/api/yookassa/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentId: lastPayId, phone: user.phone }) }).catch(() => {});
                  setLastPayId("");
                }
                try {
                  const rMe = await fetch(SERVER_URL + "/api/user/me?phone=" + encodeURIComponent(user.phone));
                  const dMe = await rMe.json();
                  if (dMe.ok && dMe.user) {
                    const synced = { ...user, balance: dMe.user.balance };
                    setUser(synced);
                    await AsyncStorage.setItem("kp_user", JSON.stringify(synced));
                  }
                } catch (e) {}
              }
            }}
            style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
          >
            <Ionicons name={(subView === "none" && tab === tItem.id ? tItem.icon : (tItem.icon + "-outline")) as any} size={22} color={subView === "none" && tab === tItem.id ? C.teal : C.sub} />
            <Text style={{ color: subView === "none" && tab === tItem.id ? C.teal : C.sub, fontSize: 11, fontWeight: "800", marginTop: 2 }}>{tItem.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* БОКОВОЕ МЕНЮ 1-В-1 КАК НА ВАШЕМ СКРИНШОТЕ */}
      <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={() => setDrawerOpen(false)}>
        <View style={{ flex: 1, flexDirection: "row", backgroundColor: "rgba(0,0,0,0.5)" }}>
          <View {...swipeLeft.panHandlers} style={{ width: 285, backgroundColor: C.card, paddingTop: (StatusBar.currentHeight || 30) + 14, paddingHorizontal: 16 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: C.border }}>
              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("none"); setTab("cab"); }} style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                {user && user.avatar ? (
                  <Image source={{ uri: user.avatar }} style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 1.5, borderColor: C.teal }} />
                ) : (
                  <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.teal, alignItems: "center", justifyContent: "center" }}>
                    <Ionicons name="person" size={24} color="#fff" />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={{ color: C.text, fontSize: 16, fontWeight: "900" }} numberOfLines={1}>{user ? (user.name || "Пользователь") : "Войти в кабинет"}</Text>
                  <Text style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>{user ? prettyPhone(user.phone) : "Нажмите для входа"}</Text>
                </View>
              </TouchableOpacity>
              {user && (
                <TouchableOpacity onPress={async () => { setUser(null); setDrawerOpen(false); await AsyncStorage.removeItem("kp_user"); }} style={{ padding: 6 }}>
                  <Ionicons name="log-out-outline" size={22} color={C.sub} />
                </TouchableOpacity>
              )}
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("none"); setTab("cab"); setShowTopup(true); }} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="wallet-outline" size={21} color={C.green} />
                <View>
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Пополнить счёт</Text>
                  <Text style={{ color: C.green, fontSize: 12, fontWeight: "800" }}>Баланс: {user ? (user.balance || 0) : 0} ₽</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("none"); setTab("cab"); }} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="list-outline" size={21} color="#38BDF8" />
                <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Мои объявления</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("subs"); }} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="notifications-outline" size={21} color={C.green} />
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Мои подписки</Text>
                </View>
                {subPhones.length > 0 && <Text style={{ color: C.sub, fontWeight: "800", fontSize: 13 }}>{subPhones.length}</Text>}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("favs"); }} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="star-outline" size={21} color="#F59E0B" />
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Избранное</Text>
                </View>
                {favIds.length > 0 && <Text style={{ color: C.sub, fontWeight: "800", fontSize: 13 }}>{favIds.length}</Text>}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("none"); setTab("feed"); }} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="search-outline" size={21} color="#38BDF8" />
                <Text style={{ color: "#38BDF8", fontSize: 15, fontWeight: "800" }}>Искать объявления</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("none"); setTab("add"); }} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="add-circle-outline" size={21} color={C.sub} />
                <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Добавить объявление</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setStepDist(null); setLocSearch(""); setLocModal(true); }} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="location-outline" size={21} color={C.green} />
                <View>
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Изменить город или район</Text>
                  <Text style={{ color: C.sub, fontSize: 12 }}>{selVil ? selVil : (selDist === "Все районы" ? "Весь Приморский край" : selDist)}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); Alert.alert("Поддержка Климпост", "По всем вопросам работы сервиса: +7 (918) 892-80-69 (WhatsApp / Telegram)"); }} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="chatbox-ellipses-outline" size={21} color="#818CF8" />
                <View>
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Написать разработчикам</Text>
                  <Text style={{ color: C.sub, fontSize: 11 }}>Версия 1.2.0 • Приморский край</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setDrawerOpen(false); setSubView("rules"); }} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Ionicons name="help-circle-outline" size={21} color={C.sub} />
                <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>Справка и правила</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { const next = !dark; setDark(next); AsyncStorage.setItem("kp_theme", next ? "dark" : "light").catch(() => {}); }} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 14 }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name={dark ? "sunny-outline" : "moon-outline"} size={21} color="#F59E0B" />
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "800" }}>{dark ? "Тема: Тёмная" : "Тема: Светлая"}</Text>
                </View>
                <Text style={{ color: C.green, fontWeight: "900", fontSize: 13 }}>Сменить</Text>
              </TouchableOpacity>
            <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
          </View>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setDrawerOpen(false)} />
        </View>
      </Modal>

      {/* ШТОРКА УПРАВЛЕНИЯ ОБЪЯВЛЕНИЕМ В КАБИНЕТЕ */}
      <Modal visible={!!managePost} transparent animationType="slide" onRequestClose={() => setManagePost(null)}>
        <TouchableOpacity activeOpacity={1} onPress={() => setManagePost(null)} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" }}>
          <View style={{ backgroundColor: C.card, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 18 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <Text style={{ color: C.text, fontSize: 17, fontWeight: "900", flex: 1 }} numberOfLines={1}>{managePost?.title}</Text>
              <TouchableOpacity onPress={() => setManagePost(null)}><Ionicons name="close" size={24} color={C.sub} /></TouchableOpacity>
            </View>
            <Text style={{ color: C.sub, fontSize: 12, marginBottom: 12 }}>👁 Просмотров: {managePost?.views || 1} • {managePost?.archived ? "Устарело (в архиве)" : "Опубликовано"}</Text>

            <TouchableOpacity onPress={() => { const p = managePost; setManagePost(null); setActivePost(p); setEdTitle(p.title || ""); setEdPrice(p.price || ""); setEdDesc(p.desc || ""); setEditPostMode(true); setSubView("detail"); }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border, flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="pencil-outline" size={20} color={C.text} />
              <Text style={{ color: C.text, fontSize: 15, fontWeight: "700" }}>Редактировать</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => {
              const updated = posts.map(x => x.id === managePost.id ? { ...x, archived: !x.archived, createdAt: Date.now() } : x);
              setPosts(updated);
              AsyncStorage.setItem("kp_posts", JSON.stringify(updated)).catch(() => {});
              setManagePost(null);
              Alert.alert("Готово", managePost.archived ? "Объявление возвращено на публикацию!" : "Объявление снято в архив.");
            }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border, flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="time-outline" size={20} color="#0284C7" />
              <Text style={{ color: "#0284C7", fontSize: 15, fontWeight: "800" }}>{managePost?.archived ? "Вернуть на публикацию" : "Снять с публикации (в архив)"}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => Alert.alert("Подтверждение оплаты", "Точно подключить «Поднять в ТОП • 100 ₽» и списать 100 ₽?", [{ text: "Отмена", style: "cancel" }, { text: "Подтвердить", onPress: () => {  const p = managePost; setManagePost(null); promotePost(p, "top");  } }])} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border, flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="arrow-up-circle-outline" size={20} color={C.teal} />
              <Text style={{ color: C.text, fontSize: 15, fontWeight: "700" }}>Поднять в ТОП • 100 ₽</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => Alert.alert("Подтверждение оплаты", "Точно подключить «Выделить цветом • 100 ₽» и списать 100 ₽?", [{ text: "Отмена", style: "cancel" }, { text: "Подтвердить", onPress: () => {  const p = managePost; setManagePost(null); promotePost(p, "hl");  } }])} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border, flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="color-wand-outline" size={20} color="#D97706" />
              <Text style={{ color: C.text, fontSize: 15, fontWeight: "700" }}>Выделить цветом • 100 ₽</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => Alert.alert("Подтверждение оплаты", "Точно подключить «Супер VIP (приклеить вверх) • 150 ₽» и списать 150 ₽?", [{ text: "Отмена", style: "cancel" }, { text: "Подтвердить", onPress: () => {  const p = managePost; setManagePost(null); promotePost(p, "vip");  } }])} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border, flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="ribbon-outline" size={20} color="#0F766E" />
              <Text style={{ color: "#fbbf24", fontSize: 15, fontWeight: "800" }}>Супер VIP (приклеить вверх) • 150 ₽</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => {
              const updated = posts.filter(x => x.id !== managePost.id);
              setPosts(updated);
              AsyncStorage.setItem("kp_posts", JSON.stringify(updated)).catch(() => {});
              setManagePost(null);
              Alert.alert("Удалено", "Объявление удалено.");
            }} style={{ paddingVertical: 12, flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
              <Text style={{ color: "#EF4444", fontSize: 15, fontWeight: "700" }}>Удалить объявление</Text>
            </TouchableOpacity><View style={{ height: 72 }} /><View style={{ height: 48 }} />
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ВЫБОР ГОРОДА, РАЙОНА ИЛИ СЕЛА */}
      <Modal visible={locModal} transparent animationType="slide" onRequestClose={() => setLocModal(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" }}>
          <View style={{ backgroundColor: C.card, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 16, maxHeight: "78%" }}>
            <View {...swipeDown.panHandlers} style={{ paddingBottom: 8 }}>
              <View style={{ width: 42, height: 4.5, borderRadius: 3, backgroundColor: C.sub, opacity: 0.45, alignSelf: "center", marginBottom: 10 }} />
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ color: C.text, fontSize: 18, fontWeight: "900" }}>{stepDist ? stepDist : "Выберите город, район или село"}</Text>
                <TouchableOpacity onPress={() => { setLocModal(false); setStepDist(null); }}><Ionicons name="close" size={24} color={C.sub} /></TouchableOpacity>
              </View>
            </View>

            <TextInput value={locSearch} onChangeText={setLocSearch} placeholder="Введите город, район или село..." placeholderTextColor={C.sub} style={[st.input, { backgroundColor: C.bg, color: C.text, borderColor: C.border, marginBottom: 10 }]} />

            <ScrollView keyboardShouldPersistTaps="handled">
              {!stepDist ? (
                <View>
                  <TouchableOpacity onPress={() => { setSelDist("Все районы"); setSelVil(""); setLocModal(false); }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border }}>
                    <Text style={{ color: C.green, fontWeight: "900", fontSize: 15 }}>Весь Приморский край</Text>
                  </TouchableOpacity>
                  {Object.keys(DISTRICTS_MAP)
                    .filter(d => !locSearch.trim() || d.toLowerCase().includes(locSearch.trim().toLowerCase()) || (Array.isArray(DISTRICTS_MAP[d]) ? DISTRICTS_MAP[d] : []).some((v: string) => v.toLowerCase().includes(locSearch.trim().toLowerCase())))
                    .map(d => (
                      <TouchableOpacity key={d} onPress={() => { setStepDist(d); setLocSearch(""); }} style={{ paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border, flexDirection: "row", justifyContent: "space-between" }}>
                        <Text style={{ color: C.text, fontWeight: "800", fontSize: 15 }}>{d}</Text>
                        <Ionicons name="chevron-forward" size={18} color={C.sub} />
                      </TouchableOpacity>
                    ))}
                </View>
              ) : (
                <View>
                  <TouchableOpacity onPress={() => { setSelDist(stepDist); setSelVil(""); setStepDist(null); setLocModal(false); }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border }}>
                    <Text style={{ color: C.green, fontWeight: "900", fontSize: 15 }}>Весь {stepDist}</Text>
                  </TouchableOpacity>
                  {((Array.isArray(DISTRICTS_MAP[stepDist]) ? DISTRICTS_MAP[stepDist] : []) || [])
                    .filter((v: string) => !locSearch.trim() || v.toLowerCase().includes(locSearch.trim().toLowerCase()))
                    .map((v: string) => (
                      <TouchableOpacity key={v} onPress={() => { setSelDist(stepDist); setSelVil(v); setStepDist(null); setLocModal(false); }} style={{ paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
                        <Text style={{ color: C.text, fontWeight: "700", fontSize: 15 }}>{v}</Text>
                      </TouchableOpacity>
                    ))}
                </View>
              )}
            <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
          </View>
        </View>
      </Modal>

      {/* УНИВЕРСАЛЬНЫЙ ВЫБОР ДЛЯ ЭКРАНА ПОДАЧИ */}
      <Modal visible={!!picker} transparent animationType="fade" onRequestClose={() => setPicker(null)}>
        <TouchableOpacity activeOpacity={1} onPress={() => setPicker(null)} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", padding: 20 }}>
          <View style={{ backgroundColor: C.card, borderRadius: 18, padding: 16, maxHeight: "70%" }}>
            <Text style={{ color: C.text, fontSize: 17, fontWeight: "900", marginBottom: 10 }}>{picker?.title}</Text>
            <ScrollView>
              {(picker?.items || []).map((it: string) => (
                <TouchableOpacity key={it} onPress={() => { picker.onPick(it); setPicker(null); }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border }}>
                  <Text style={{ color: C.text, fontSize: 15, fontWeight: "700" }}>{it}</Text>
                </TouchableOpacity>
              ))}
            <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
          
      {topBanner && (
        <TouchableOpacity onPress={() => { const found = posts.find((x: any) => String(x.id) === String(topBanner.postId)); setTopBanner(null); if (found) { openedFromMapRef.current = true; setActivePost(found); setSubView("detail"); } }} style={{ position: "absolute", top: 42, left: 12, right: 12, zIndex: 999, backgroundColor: "#0f172a", borderWidth: 1, borderColor: "#0d9488", borderRadius: 12, padding: 12 }}>
          <Text style={{ color: "#2dd4bf", fontWeight: "800", fontSize: 13 }}>{topBanner.title}</Text>
          <Text style={{ color: "#f8fafc", fontSize: 12, marginTop: 2 }}>{topBanner.body}</Text>
        </TouchableOpacity>
      )}
      {false && sellerView && (
        <View style={{ position: "absolute", inset: 0, zIndex: 9999, elevation: 50, backgroundColor: "#0b1324", padding: 14, paddingTop: 48 }}>
          <TouchableOpacity onPress={() => setSellerView(null)} style={{ marginBottom: 12 }}>
            <Text style={{ color: "#2dd4bf", fontWeight: "800", fontSize: 15 }}>← Назад к объявлению</Text>
          </TouchableOpacity>
          <Text style={{ color: "#f8fafc", fontWeight: "900", fontSize: 19 }}>{(sellerView as any)?.name || "Продавец"}</Text>
          <TouchableOpacity onPress={() => toggleSellerSub((sellerView as any)?.name, (sellerView as any)?.phone)} style={{ marginTop: 10, marginBottom: 14, backgroundColor: subscribedSellers.includes((sellerView as any)?.phone || (sellerView as any)?.name) ? "#1e293b" : "#0d9488", borderRadius: 10, paddingVertical: 10, alignItems: "center" }}>
            <Text style={{ color: "#fff", fontWeight: "800" }}>{subscribedSellers.includes((sellerView as any)?.phone || (sellerView as any)?.name) ? "✓ Вы подписаны на новые объявления" : "🔔 Подписаться на обновления"}</Text>
          </TouchableOpacity>
          {posts.filter((p: any) => ((sellerView as any)?.phone && String(p.phone || "") === String((sellerView as any)?.phone)) || (!(sellerView as any)?.phone && p.author === (sellerView as any)?.name)).map((p: any) => (
            <TouchableOpacity key={String(p.id)} onPress={() => { setSellerView(null); setActivePost(p); setSubView("detail"); }} style={{ backgroundColor: "#111c33", borderRadius: 12, padding: 12, marginBottom: 8 }}>
              <Text style={{ color: "#f8fafc", fontWeight: "800" }}>{p.title}</Text>
              <Text style={{ color: "#10b981", fontWeight: "900", marginTop: 3 }}>{p.price}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

    
      


      
    </View>
        </TouchableOpacity>
      </Modal>
    
      
    
      {sellerView ? (<View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 99999, elevation: 999, backgroundColor: "#0b1220" }}>
        <View style={{ flex: 1, backgroundColor: "#0b1220", paddingTop: 42, paddingHorizontal: 14 }}>
          <TouchableOpacity
            onPress={() => setSellerView(null)}
            style={{ alignSelf: "flex-start", backgroundColor: "#1e293b", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, marginBottom: 14 }}
          >
            <Text style={{ color: "#2dd4bf", fontWeight: "800", fontSize: 14 }}>← Назад</Text>
          </TouchableOpacity>
          {(() => {
            if (!sellerView) return null;
            const sPhone = String(sellerView.phone || "").replace(/\D/g, "");
            const sName = String(sellerView.name || "Местный житель");
            const sKey = sPhone || sName.toLowerCase();
            const sPublicId = _makePublicId(sKey);
            const sPosts = (posts || []).filter((p: any) => {
              if (!p || p.archived || p.archive) return false;
              const pp = String(p.phone || "").replace(/\D/g, "");
              if (sPhone && pp) return pp === sPhone;
              return String(p.author || "Местный житель") === sName;
            });
            const sCity = (sPosts[0] && sPosts[0].village) || "Приморский край";
            const revs = sellerReviews[sKey] || [];
            const avgRating = revs.length
              ? (revs.reduce((acc, r) => acc + r.rating, 0) / revs.length).toFixed(1)
              : null;
            const isSub = Array.isArray(subPhones) && sPhone
              ? subPhones.some((x: any) => String((typeof x === "string" ? x : (x && x.phone)) || "").replace(/\D/g, "") === sPhone)
              : false;
            const subsCount = isSub ? 1 : 0;
            return (
              <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 32 }}>
                <View style={{ backgroundColor: "#111827", borderRadius: 16, padding: 16, borderWidth: 1, borderColor: "#1f2937", marginBottom: 12 }}>
                  {(() => {
  const av = (sPosts[0] && (sPosts[0].authorAvatar || sPosts[0].avatar)) || ((typeof user !== "undefined" && user && sPhone === "79188928069") ? (user as any).avatar : "") || "";
  return av ? (
    <TouchableOpacity onPress={() => setZoomPhoto(String(av))} style={{ marginBottom: 8, alignSelf: "flex-start" }}>
      <Image source={{ uri: String(av) }} style={{ width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderColor: "#2dd4bf" }} />
    </TouchableOpacity>
  ) : null;
})()}
                  <Text style={{ color: "#f8fafc", fontSize: 20, fontWeight: "800" }}>{sName}</Text>
                  <Text style={{ color: "#64748b", fontSize: 12, fontWeight: "700", marginTop: 2 }}>ID: {sPublicId}</Text>
                  <View style={{ flexDirection: "row", marginTop: 8 }}>
                    <TouchableOpacity onPress={async () => { try { await fetch(SERVER_URL + "/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ targetId: sPublicId, targetPhone: sPhone, reason: "Жалоба из профиля" }) }); Alert.alert("Отправлено", "Жалоба на " + sPublicId + " сохранена."); } catch (e) { Alert.alert("Ошибка", "Нет связи с сервером."); } }} style={{ backgroundColor: "#334155", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}>
                      <Text style={{ color: "#fca5a5", fontSize: 12, fontWeight: "700" }}>Пожаловаться</Text>
                    </TouchableOpacity>
                    {sPhone ? (
                      <TouchableOpacity onPress={() => Alert.alert("Блокировка", "Скрыть все объявления " + sPublicId + "?", [{ text: "Отмена", style: "cancel" }, { text: "Заблокировать", onPress: async () => { try { const r = await fetch(SERVER_URL + "/api/admin/blacklist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ adminPhone: "79188928069", targetPhone: sPhone }) }); const d = await r.json(); Alert.alert(d && d.ok ? "Готово" : "Доступ", d && d.ok ? ("Аккаунт " + sPublicId + " заблокирован.") : "Только для администратора."); } catch (e) {} } }])} style={{ backgroundColor: "#7f1d1d", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}>
                        <Text style={{ color: "#fecaca", fontSize: 12, fontWeight: "700" }}>Заблокировать</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                  <Text style={{ color: "#94a3b8", fontSize: 13, marginTop: 4 }}>{sCity}</Text>
                  <Text style={{ color: "#fbbf24", fontSize: 13, fontWeight: "700", marginTop: 6 }}>
                    {avgRating ? ("Рейтинг доверия: " + avgRating + " ★ (" + revs.length + ")") : "Рейтинг доверия: пока нет отзывов"}
                  </Text>
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
                    <Text style={{ color: "#cbd5e1", fontSize: 13 }}>Подписчиков: {subsCount}</Text>
                    {sPhone ? (
                      <TouchableOpacity
                        onPress={() => { try { setSubPhones((prev: any) => { const arr = Array.isArray(prev) ? prev : []; const exists = arr.some((x: any) => String((typeof x === "string" ? x : (x && x.phone)) || "").replace(/\D/g, "") === sPhone); return exists ? arr.filter((x: any) => String((typeof x === "string" ? x : (x && x.phone)) || "").replace(/\D/g, "") !== sPhone) : [...arr, sPhone]; }); } catch (e) {} }}
                        style={{ backgroundColor: isSub ? "#1e293b" : "#0d9488", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 }}
                      >
                        <Text style={{ color: "#ffffff", fontWeight: "700", fontSize: 13 }}>{isSub ? "Вы подписаны" : "Подписаться"}</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
                <View style={{ flexDirection: "row", marginBottom: 12 }}>
                  <TouchableOpacity onPress={() => setSellerTab("posts")} style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center", backgroundColor: sellerTab === "posts" ? "#0d9488" : "#1e293b" }}>
                    <Text style={{ color: "#ffffff", fontWeight: "700", fontSize: 13 }}>Объявления ({sPosts.length})</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setSellerTab("reviews")} style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center", backgroundColor: sellerTab === "reviews" ? "#0d9488" : "#1e293b" }}>
                    <Text style={{ color: "#ffffff", fontWeight: "700", fontSize: 13 }}>Отзывы ({revs.length})</Text>
                  </TouchableOpacity>
                </View>
                {sellerTab === "posts" ? (
                  sPosts.length ? sPosts.map((p: any) => (
                    <TouchableOpacity
                      key={String(p.id)}
                      onPress={() => { setSellerView(null); setActivePost(p); setSubView("detail"); }}
                      style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#111827", borderRadius: 12, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: "#1f2937" }}
                    >
                      {p.photos && p.photos[0] ? (
                        <TouchableOpacity onPress={(ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); setZoomPhoto(String(p.photos[0])); }}><Image source={{ uri: p.photos[0] }} style={{ width: 56, height: 56, borderRadius: 8, marginRight: 10 }} /></TouchableOpacity>
                      ) : null}
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: "#f8fafc", fontWeight: "700", fontSize: 14 }}>{p.title}</Text>
                        <Text style={{ color: "#2dd4bf", fontWeight: "800", fontSize: 13, marginTop: 2 }}>{p.price ? (String(p.price).replace(/\s*₽+/g, "").trim() + " ₽") : "Договорная"}</Text>
                      </View>
                    </TouchableOpacity>
                  )) : (
                    <Text style={{ color: "#94a3b8", fontSize: 13, marginTop: 8 }}>Активных объявлений пока нет.</Text>
                  )
                ) : (
                  <View>
                    <View style={{ backgroundColor: "#111827", borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: "#1f2937" }}>
                      <Text style={{ color: "#f8fafc", fontWeight: "700", fontSize: 14, marginBottom: 8 }}>Оставить отзыв</Text>
                      <View style={{ flexDirection: "row", marginBottom: 8 }}>
                        {[1, 2, 3, 4, 5].map((st) => (
                          <TouchableOpacity key={st} onPress={() => setRevStars(st)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: revStars >= st ? "#d97706" : "#1e293b" }}>
                            <Text style={{ color: "#ffffff", fontWeight: "800" }}>{st} ★</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                      <TextInput value={revText} onChangeText={setRevText} placeholder="Напишите короткий отзыв о продавце..." placeholderTextColor="#64748b" style={{ backgroundColor: "#0b1220", color: "#f8fafc", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: "#334155", marginBottom: 8 }} />
                      <TouchableOpacity
                        onPress={() => {
                          const txt = revText.trim();
                          if (!txt) return;
                          const item = { author: "Покупатель", rating: revStars, text: txt, date: new Date().toLocaleDateString("ru-RU") };
                          setSellerReviews((prev) => ({ ...prev, [sKey]: [item, ...(prev[sKey] || [])] }));
                          setRevText("");
                        }}
                        style={{ backgroundColor: "#0d9488", paddingVertical: 9, borderRadius: 8, alignItems: "center" }}
                      >
                        <Text style={{ color: "#ffffff", fontWeight: "700", fontSize: 13 }}>Отправить отзыв</Text>
                      </TouchableOpacity>
                    </View>
                    {revs.map((rv, idx) => (
                      <View key={idx} style={{ backgroundColor: "#111827", borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: "#1f2937" }}>
                        <Text style={{ color: "#fbbf24", fontWeight: "800", fontSize: 13 }}>{rv.rating} ★ • {rv.date}</Text>
                        <Text style={{ color: "#e2e8f0", fontSize: 13, marginTop: 4 }}>{rv.text}</Text>
                      </View>
                    ))}
                  </View>
                )}
              <View style={{ height: 96 }} />{/* BOTTOM_SAFE_PAD */}</ScrollView>
            );
          })()}
        </View>
      </View>) : null}
      {zoomPhoto ? (
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setZoomPhoto("")}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 100000, elevation: 1000, backgroundColor: "rgba(0,0,0,0.94)", justifyContent: "center", alignItems: "center", padding: 12 }}
        >
          <Image source={{ uri: zoomPhoto }} style={{ width: "100%", height: "80%", resizeMode: "contain" }} />
          <Text style={{ color: "#e2e8f0", marginTop: 14, fontSize: 13, fontWeight: "700" }}>Нажмите в любом месте, чтобы закрыть</Text>
        </TouchableOpacity>
      ) : null}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  card: { borderRadius: 16, padding: 13, marginBottom: 10 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15 },
  selectBtn: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10 },
  tabBar: { flexDirection: "row", borderTopWidth: 1, paddingTop: 8, paddingBottom: 38 }
});
