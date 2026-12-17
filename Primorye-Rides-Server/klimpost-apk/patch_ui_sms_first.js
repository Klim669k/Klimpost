const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

const oldBlock = `{!smsSent ? (
                <View>
                  <TouchableOpacity
                    onPress={() => {
                      const cp = fmtPhone(inPhone);
                      if (cp.length < 11) { Alert.alert("Ошибка", "Введите 11 цифр номера"); return; }
                      if (authMode === "register" && !inName.trim()) { Alert.alert("Укажите имя", "Введите ваше имя"); return; }
                      if (callCooldown > 0) { Alert.alert("Подождите", "Повторный звонок доступен через " + callCooldown + " сек. Если звонок не прошёл из-за спам-фильтра, нажмите СМС ниже."); return; } setCallCooldown(60); requestCallFallback();
                    }}
                    disabled={sending}
                    style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 8 }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{sending ? "Вызов..." : callCooldown > 0 ? ("Повторный звонок через " + callCooldown + " сек") : "💬 Получить код по СМС"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={requestSms} disabled={sending} style={{ alignItems: "center", padding: 8 }}>
                    <Text style={{ color: "#38BDF8", fontWeight: "700", fontSize: 13 }}>💬 Отправить код по СМС (запасной)</Text>
                  </TouchableOpacity>
                </View>
              ) : (`;

const newBlock = `{!smsSent ? (
                <View>
                  <TouchableOpacity
                    onPress={() => {
                      if (callCooldown > 0) { Alert.alert("Подождите", "Повторная отправка доступна через " + callCooldown + " сек."); return; }
                      setCallCooldown(60);
                      requestSms();
                    }}
                    disabled={sending}
                    style={{ backgroundColor: T.accent, padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 8 }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{sending ? "Отправка..." : callCooldown > 0 ? ("Повторно через " + callCooldown + " сек") : "💬 Получить код по СМС"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      const cp = fmtPhone(inPhone);
                      if (cp.length < 11) { Alert.alert("Ошибка", "Введите 11 цифр номера"); return; }
                      if (authMode === "register" && !inName.trim()) { Alert.alert("Укажите имя", "Введите ваше имя"); return; }
                      if (callCooldown > 0) { Alert.alert("Подождите", "Повторный запрос доступен через " + callCooldown + " сек."); return; }
                      setCallCooldown(60);
                      requestCallFallback();
                    }}
                    disabled={sending}
                    style={{ alignItems: "center", padding: 8 }}
                  >
                    <Text style={{ color: "#38BDF8", fontWeight: "700", fontSize: 13 }}>📞 Подтвердить звонком (запасной вариант)</Text>
                  </TouchableOpacity>
                </View>
              ) : (`;

if (c.includes(oldBlock)) {
  c = c.replace(oldBlock, newBlock);
  fs.writeFileSync("App.tsx", c);
  console.log("UI: SMS PRIMARY + CALL BACKUP READY!");
} else {
  console.log("CHECK BLOCK");
}
