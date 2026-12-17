const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

// 1. В разделе "Отдам даром" оставляем только "Отдам даром" и "Возьму в дар"
c = c.replace(
  /\{ id: "free", label: "Отдам даром", icon: "gift", subs: new Array\([^\)]*\) \}/,
  '{ id: "free", label: "Отдам даром", icon: "gift", subs: new Array("Все", "Отдам даром", "Возьму в дар") }'
);

// 2. Помечаем "Отдам даром" как единственный полностью бесплатный раздел при подаче и в кабинете
c = c.replace(
  '<Text style={{ color: "#fff", fontWeight: "900", fontSize: 16 }}>Опубликовать бесплатно</Text>',
  '<Text style={{ color: "#fff", fontWeight: "900", fontSize: 16 }}>{addCat.id === "free" ? "Опубликовать бесплатно" : "Опубликовать объявление"}</Text>'
);

c = c.replace(
  '{!p.archived && (',
  '{!p.archived && p.cat !== "free" && ('
);

c = c.replace(
  '<TouchableOpacity onPress={() => toggleArchive(p)}',
  '{p.cat === "free" && <View style={{ backgroundColor: "#10B98122", paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8 }}><Text style={{ color: "#059669", fontSize: 12, fontWeight: "900" }}>🎁 Бесплатный раздел</Text></View>}\n                    <TouchableOpacity onPress={() => toggleArchive(p)}'
);

// 3. Возвращаем ту самую русскую карту Приморья с кнопками +/- и мгновенной отрисовкой без блокировок
const sMap = c.indexOf("const mapHtml = `");
const eMap = c.indexOf("return (\n    <SafeAreaView");
if (sMap !== -1 && eMap !== -1) {
  const russianMapCode = `const mapHtml = \`<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/><style>html,body,#m{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#dce7f2;font-family:sans-serif}.pin{position:absolute;transform:translate(-50%,-100%);background:#0f766e;color:#fff;padding:5px 9px;border-radius:12px;font-size:12px;font-weight:bold;white-space:nowrap;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);z-index:5}.zoom{position:fixed;right:14px;bottom:24px;display:flex;flex-direction:column;gap:8px;z-index:10}.zbtn{width:42px;height:42px;border-radius:12px;background:#fff;border:1px solid #cbd5e1;font-size:22px;font-weight:bold;color:#0f172a;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.2)}</style></head><body><div id="m"></div><div class="zoom"><div class="zbtn" onclick="z=Math.min(16,z+1);draw()">+</div><div class="zbtn" onclick="z=Math.max(6,z-1);draw()">−</div></div><script>
  var lat=44.05,lng=132.15,z=8,m=document.getElementById('m');
  var pts=\${JSON.stringify(visiblePosts.slice(0, 30).map(p => ({ id: p.id, title: p.title, price: p.price, lat: p.lat || 43.9, lng: p.lng || 132.0 })))};
  function draw(){
    m.innerHTML='';
    var w=m.clientWidth||360,h=m.clientHeight||540,n=Math.pow(2,z);
    var cx=(lng+180)/360*n*256,cy=(1-Math.log(Math.tan(lat*Math.PI/180)+1/Math.cos(lat*Math.PI/180))/Math.PI)/2*n*256;
    var tx0=Math.floor((cx-w/2)/256),ty0=Math.floor((cy-h/2)/256),tx1=Math.floor((cx+w/2)/256),ty1=Math.floor((cy+h/2)/256);
    for(var x=tx0;x<=tx1;x++){for(var y=ty0;y<=ty1;y++){
      if(y<0||y>=n)continue;
      var wx=((x%n)+n)%n;
      var img=document.createElement('img');
      img.src='https://yandex.net';
      img.onerror=function(){this.onerror=null;this.src='https://openstreetmap.org';};
      img.style.cssText='position:absolute;width:256px;height:256px;left:'+(x*256-(cx-w/2))+'px;top:'+(y*256-(cy-h/2))+'px';
      m.appendChild(img);
    }}
    pts.forEach(function(p){
      var px=(p.lng+180)/360*n*256-(cx-w/2);
      var py=(1-Math.log(Math.tan(p.lat*Math.PI/180)+1/Math.cos(p.lat*Math.PI/180))/Math.PI)/2*n*256-(cy-h/2);
      var d=document.createElement('div');d.className='pin';d.style.left=px+'px';d.style.top=py+'px';d.innerText=p.price;
      d.onclick=function(){window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(p.id);};
      m.appendChild(d);
    });
  }
  var sx=0,sy=0;
  m.ontouchstart=function(e){if(e.touches.length===1){sx=e.touches.item(0).clientX;sy=e.touches.item(0).clientY;}};
  m.ontouchmove=function(e){if(e.touches.length===1){var dx=e.touches.item(0).clientX-sx,dy=e.touches.item(0).clientY-sy;sx=e.touches.item(0).clientX;sy=e.touches.item(0).clientY;var n=Math.pow(2,z);lng-=dx/(256*n)*360;lat=Math.max(-80,Math.min(80,lat+dy/(256*n)*180));draw();}};
  draw();
  </script></body></html>\`;

  `;
  c = c.slice(0, sMap) + russianMapCode + c.slice(eMap);
}

c = c.replace(
  /source=\{\{ html: mapHtml[^}]*\}\}/,
  'source={{ html: mapHtml }}'
);

c = c.replace(
  '<WebView\n            originWhitelist={new Array("*")}',
  '<WebView\n            originWhitelist={new Array("*")}\n            userAgent="Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"'
);

fs.writeFileSync("App.tsx", c);
console.log("RUSSIAN MAP & FREE SECTION UPDATED!");
