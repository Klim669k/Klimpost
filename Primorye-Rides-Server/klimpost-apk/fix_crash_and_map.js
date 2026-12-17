const fs = require("fs");
let c = fs.readFileSync("App.tsx", "utf8");

c = c.replace(
  'import MapView, { Marker } from "react-native-maps";',
  'import { WebView } from "react-native-webview";'
);

const startIdx = c.indexOf('{screen === "map" && (');
const endIdx = c.indexOf('{screen === "add" && (');

if (startIdx !== -1 && endIdx !== -1) {
  const safeMapBlock = `{screen === "map" && (
        <View style={{ flex: 1 }}>
          <View style={[st.rowBetween, { backgroundColor: T.card, paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: T.border }]}>
            <TouchableOpacity onPress={() => setScreen("home")} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Ionicons name="arrow-back" size={20} color={T.text} />
              <Text style={{ color: T.text, fontWeight: "800" }}>Список</Text>
            </TouchableOpacity>
            <Text style={{ color: T.sub, fontSize: 12, fontWeight: "700" }}>Карта Приморья ({filteredPosts.length})</Text>
          </View>
          <WebView
            style={{ flex: 1 }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            mixedContentMode="always"
            originWhitelist={["*"]}
            onMessage={(e) => {
              const found = posts.find(x => x.id === e.nativeEvent.data);
              if (found) { setActivePost(found); setScreen("detail"); }
            }}
            source={{
              baseUrl: "https://klimpost" + ".onrender.com",
              html: \`<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=5"><style>html,body{margin:0;padding:0;height:100%;overflow:hidden;background:#e2e8f0;font-family:sans-serif}#box{width:100%;height:100%;position:relative;touch-action:none}#layer{position:absolute;top:0;left:0}.tile{position:absolute;width:256px;height:256px}.pin{position:absolute;transform:translate(-50%,-100%);background:#10B981;color:#fff;font-weight:800;font-size:12px;padding:5px 9px;border-radius:14px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);white-space:nowrap}</style></head><body><div id="box"><div id="layer"></div></div><script>var z=8,cx=132.4,cy=44.1,ox=0,oy=0,sx=0,sy=0,drag=false;var layer=document.getElementById('layer');var items=\${JSON.stringify(filteredPosts.map(p => ({ id: p.id, lat: p.lat, lng: p.lng, price: p.price })))};function lng2x(l,zm){return(l+180)/360*Math.pow(2,zm)*256}function lat2y(l,zm){var r=l*Math.PI/180;return(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*Math.pow(2,zm)*256}function render(){layer.innerHTML='';var w=window.innerWidth,h=window.innerHeight,px=lng2x(cx,z),py=lat2y(cy,z);var tx0=Math.floor((px-w/2)/256)-1,ty0=Math.floor((py-h/2)/256)-1,tx1=Math.floor((px+w/2)/256)+1,ty1=Math.floor((py+h/2)/256)+1,maxT=Math.pow(2,z);for(var x=tx0;x<=tx1;x++){for(var y=ty0;y<=ty1;y++){if(y<0||y>=maxT)continue;var wx=((x%maxT)+maxT)%maxT;var img=document.createElement('img');img.className='tile';img.style.left=(x*256-px+w/2)+'px';img.style.top=(y*256-py+h/2)+'px';img.src='https://basemaps.cartocdn' + '.com/rastertiles/voyager/'+z+'/'+wx+'/'+y+'.png';layer.appendChild(img);}}items.forEach(function(p){var ix=lng2x(p.lng,z)-px+w/2,iy=lat2y(p.lat,z)-py+h/2,d=document.createElement('div');d.className='pin';d.style.left=ix+'px';d.style.top=iy+'px';d.innerText=p.price;d.onclick=function(ev){ev.stopPropagation();window.ReactNativeWebView.postMessage(p.id);};layer.appendChild(d);});}var box=document.getElementById('box');box.onpointerdown=function(e){drag=true;sx=e.clientX;sy=e.clientY;ox=lng2x(cx,z);oy=lat2y(cy,z);};box.onpointermove=function(e){if(!drag)return;var nx=ox-(e.clientX-sx),ny=oy-(e.clientY-sy);cx=nx/(Math.pow(2,z)*256)*360-180;var n=Math.PI-2*Math.PI*ny/(Math.pow(2,z)*256);cy=180/Math.PI*Math.atan(0.5*(Math.exp(n)-Math.exp(-n)));render();};box.onpointerup=function(){drag=false;};render();</script><div style="position:fixed;right:12px;top:12px;display:flex;flex-direction:column;gap:8px"><button onclick="if(z<16){z++;render()}" style="width:40px;height:40px;border-radius:20px;border:none;background:#1E293B;color:#fff;font-size:22px;font-weight:bold">+</button><button onclick="if(z>6){z--;render()}" style="width:40px;height:40px;border-radius:20px;border:none;background:#1E293B;color:#fff;font-size:22px;font-weight:bold">−</button></div></body></html>\`
            }}
          />
          <View style={{ position: "absolute", bottom: 12, left: 0, right: 0 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12 }}>
              {filteredPosts.map(p => (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => { setActivePost(p); setScreen("detail"); }}
                  style={{ width: 250, backgroundColor: T.card, padding: 12, borderRadius: 14, marginRight: 10, borderWidth: 1, borderColor: T.border }}
                >
                  <Text style={{ color: T.accent, fontSize: 11, fontWeight: "700" }} numberOfLines={1}>{p.village} • {p.sub}</Text>
                  <Text style={{ color: T.text, fontSize: 14, fontWeight: "800", marginTop: 2 }} numberOfLines={1}>{p.title}</Text>
                  <Text style={{ color: T.price, fontSize: 16, fontWeight: "900", marginTop: 4 }}>{p.price}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      )}

      `;
  c = c.slice(0, startIdx) + safeMapBlock + c.slice(endIdx);
  fs.writeFileSync("App.tsx", c);
  console.log("SAFE MAP WITH CARTO + CAROUSEL READY!");
}
