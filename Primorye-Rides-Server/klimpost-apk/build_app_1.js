const fs = require("fs");
const part1 = `import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  Alert,
  Linking,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  StatusBar
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";

const SERVER_URL = "https://onrender.com";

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
  { id: "rides", label: "Попутчики и поездки", icon: "car", color: "#0284C7", subs: ["Все", "Водитель (возьму попутчиков)", "Пассажир (нужно уехать)", "Передать посылку / груз"] },
  { id: "market", label: "Рынок и хозяйство", icon: "basket", color: "#16A34A", subs: ["Все", "Дрова, уголь, сено", "Фермерские продукты", "Животные и птица", "Стройматериалы"] },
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
  const tokens = q.split(/\\s+/).filter(Boolean);
  return tokens.every((tok: string) => {
    const stem = tok.length >= 4 ? tok.slice(0, -1) : tok;
    return text.includes(stem);
  });
}

function fmtPhone(raw: string) {
  let d = (raw || "").replace(/\\D/g, "");
  if (d.startsWith("8") && d.length === 11) d = "7" + d.slice(1);
  if (d.length === 10 && d.startsWith("9")) d = "7" + d;
  return d;
}

function prettyPhone(d: string) {
  const c = fmtPhone(d);
  if (c.length !== 11) return d;
  return "+7 (" + c.slice(1, 4) + ") " + c.slice(4, 7) + "-" + c.slice(7, 9) + "-" + c.slice(9, 11);
}
`;
fs.writeFileSync("App.tsx", part1);
console.log("PART 1 WRITTEN!");
