const $=s=>document.querySelector(s), el=id=>$('#'+id)
const icons={
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',
share:'M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 11l8-5M8 13l8 5',
pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
gift:'M2 8h20v4H2zM4 12v9h16v-9M12 21V8Q3 8 5 4T12 8Q17 0 19 4T12 8',
reset:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5M12 18v5M1 12h5M18 12h5M12 12h.2',
list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
pause:'M9 6v12M15 6v12',start:'M7 5L19 12 7 19Z'}
function icon(k){return '<svg viewBox="0 0 24 24" fill="'+(k=='start'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k=='pause'?3.5:2)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
for(let k in icons)if(el(k))el(k).innerHTML=icon(k)
const stops=[
['北极',89,0],['奥克兰，新西兰',-37,175],['悉尼，澳大利亚',-34,151],['东京，日本',36,140],['北京，中国',40,116],['上海，中国',31,121],['新加坡',1,104],['新德里，印度',29,77],['迪拜，阿联酋',25,55],['开罗，埃及',30,31],['罗马，意大利',42,12],['柏林，德国',52,13],['巴黎，法国',49,2],['伦敦，英国',51.5,0],['雷克雅未克，冰岛',64,-22],['多伦多，加拿大',44,-79],['纽约，美国',41,-74],['里约热内卢，巴西',-23,-43],['利马，秘鲁',-12,-77],['墨西哥城，墨西哥',19,-99],['洛杉矶，美国',34,-118],['温哥华，加拿大',49,-123],['北极',89,0]]
const english=['North Pole','Auckland, New Zealand','Sydney, Australia','Tokyo, Japan','Beijing, China','Shanghai, China','Singapore','New Delhi, India','Dubai, United Arab Emirates','Cairo, Egypt','Rome, Italy','Berlin, Germany','Paris, France','London, United Kingdom','Reykjavík, Iceland','Toronto, Canada','New York, United States','Rio de Janeiro, Brazil','Lima, Peru','Mexico City, Mexico','Los Angeles, United States','Vancouver, Canada','North Pole']
let zh=false
try{zh=localStorage.getItem('language')==='zh'}catch{}
const t=(en,cn)=>zh?cn:en
const place=k=>t(english[k],stops[k][0])
const short=k=>place(k).split(/, |，/)[0]
const n=stops.length-1,range=$('input'),rad=Math.PI/180,{sin,cos,sqrt,atan2,asin,PI}=Math
// Every device follows the same continuous clock, including after background sleep.
const legMs=75000
const clockPosition=()=>Date.now()%(n*legMs)/legMs
let synced=true, time=clockPosition(),playing=true,speed=1,follow=true,lat=42,lon=10,zoom=1,size=0,texture,dirty=true,drag
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
function fit(canvas,w,h,d=1){canvas.width=w*d;canvas.height=h*d;let c=canvas.getContext('2d');c.scale(d,d);return c}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
function backdrop(){
 let w=innerWidth,h=innerHeight,c=fit(sky,w,h,2),seed=441
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<760;i++){
 let x=rand()*w,y=rand()*h,r=rand()**5*1.2+.25
 c.globalAlpha=rand()*.7+.25;dot(c,x,y,r,'#d7eeff')
 if(i%67==0){c.fillStyle='white';c.beginPath();c.moveTo(x-5,y);c.quadraticCurveTo(x,y,x,y-8);c.quadraticCurveTo(x,y,x+5,y);c.quadraticCurveTo(x,y,x,y+8);c.quadraticCurveTo(x,y,x-5,y);c.fill()}
 }
 dirty=true
}
onresize=backdrop;backdrop()
async function loadTexture(name){
 let img=new Image();img.src=name+'.jpg';await img.decode()
 let c=fit(document.createElement('canvas'),4096,2048);c.drawImage(img,0,0);return c.getImageData(0,0,4096,2048).data
}
Promise.all(['night','day'].map(loadTexture)).then(([a,b])=>{
 for(let i=0;i<a.length;i+=4){
 let light=Math.max(0,a[i]-a[i+2]*.55-6),land=b[i+1]
 a[i]=4+a[i]*.35+land*.21+light*3.7
 a[i+1]=22+a[i+1]*.6+land*.49+light*2.2
 a[i+2]=60+a[i+2]*.85+land*.6+light*.45
 }
 texture=new Uint32Array(a.buffer);dirty=true
})
function globe(){
 if(!texture)return
 let s=Math.round(Math.min(size*1.5,drag?390:1150)),c=fit(earth,s,s),img=c.createImageData(s,s),pixels=new Uint32Array(img.data.buffer)
 let a=sin(lat*rad),b=cos(lat*rad)
 for(let j=0;j<s;j++){
 let y=1-(2*j+1)/s
 for(let i=0;i<s;i++){
 let x=(2*i+1)/s-1,z=1-x*x-y*y;if(z<0)continue
 z=sqrt(z)
 let u=Math.floor(2048+lon*4096/360+atan2(x,z*b-y*a)*2048/PI)&4095,v=Math.floor(1024-asin(y*b+z*a)*2048/PI)
 pixels[j*s+i]=texture[v*4096+u]
 }}
 c.putImageData(img,0,0)
 let g=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2)
 for(let [p,col] of [[0,'#0864bc12'],[.78,'#016bef15'],[.93,'#218cff44'],[.985,'#43baffac'],[1,'#cbffff']])g.addColorStop(p,col)
 dot(c,s/2,s/2,s/2,g);dirty=false
}
function pos(t){
 let i=Math.min(n-1,Math.floor(t)),f=t-i,[,a,b]=stops[i],[,c,d]=stops[i+1]
 // At the pole, depart and arrive along the adjacent city's meridian.
 if(i===0)b=d
 if(i===n-1)d=b
 return [a+(c-a)*f,b+((d-b+540)%360-180)*f]
}
function project(t){
 let [a,b]=pos(t);a*=rad;b=(b-lon)*rad;let l=lat*rad,r=size/2
 return [r*cos(a)*sin(b),r*(sin(l)*cos(a)*cos(b)-cos(l)*sin(a)),sin(a)*sin(l)+cos(a)*cos(b)*cos(l)]
}
function draw(){
 let i=Math.min(n-1,Math.floor(time)),[a,b]=pos(time)
 if(follow&&(dirty||Math.abs(a-7-lat)>.55||Math.abs(b+7-lon)>.55)){lat=a-7;lon=b+7;dirty=true}
 if(dirty){world.style.width='';size=world.offsetWidth*zoom;world.style.width=size+'px';globe()}
 let c=fit(route,size*1.4,size*1.4,1.5);c.translate(size*.7,size*.7)
 let [x,y,z]=project(time)
 sleigh.hidden=z<0;sleigh.style.left=size/2+x+'px';sleigh.style.top=size/2+y+'px'
 c.lineWidth=2.6;c.lineCap='round';c.setLineDash([5,8])
 for(let k=0;k<n;k++){
 c.strokeStyle=k<=i?'#ffd267':'#ffffffa6';c.shadowColor='#ff9300';c.shadowBlur=k<=i?7:0
 c.beginPath()
 let visible=false
 for(let j=0;j<=36;j++){
  const [u,v,d]=project(k+j/36)
  if(d>0){if(visible)c.lineTo(u,v);else c.moveTo(u,v)}
  visible=d>0
 }
 c.stroke()
 }
 c.setLineDash([]);c.shadowBlur=0
 let labels=[];c.font='bold '+(innerWidth<700?11:13)+'px sans-serif';c.textAlign='center'
 for(let k of [i,i+1,...stops.map((_,k)=>k)]){
 let [u,v,d]=project(k);if(d<.08||labels.some(([l,m])=>Math.abs(l-u)<(zh?78:110)&&Math.abs(m-v)<39))continue
 labels.push([u,v]);dot(c,u,v,5,'white');dot(c,u,v,3,k<=i?'#ffaf16':'#307af9')
 if(Math.abs(u-x)<100&&v<y-10&&v>y-130)continue
 let name=short(k),w=c.measureText(name).width+20
 if(innerWidth<700&&u+size/2+w/2>size-28&&Math.abs(v)<90)continue
 c.fillStyle='#031430cc';c.beginPath();c.roundRect(u-w/2,v+10,w,25,12);c.fill();c.fillStyle='white';c.fillText(name,u,v+27)
 }
 if(z>=0){c.shadowColor='#ffae00';c.shadowBlur=14;dot(c,x,y,14,'#ffb60055');dot(c,x,y,7,'#ffbc29');dot(c,x,y,4,'white')}
 const seconds=Math.ceil((i+1-time)*legMs/1000/speed)
 const duration=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 upcoming.textContent=time===n?t('Complete','已完成'):t('Next stop','下一站')+(playing?' · '+duration:'')
 let k=time==n?n:i
 city.textContent=short(k)
 city.style.fontSize=short(k).length>7?'clamp(22px,3.5vw,60px)':''
 country.textContent=place(k).split(/, |，/)[1]||''
 next.textContent=time==n?t('Back home','旅程结束'):short(i+1)
 number.textContent=Math.floor(time/n*7682495230).toLocaleString('en-US')
 range.value=time/n*10000;percent.textContent=Math.round(time/n*100)+'%'
 const progress=short(k)+t(', ','，')+percent.textContent
 if(range.getAttribute('aria-valuetext')!==progress)range.setAttribute('aria-valuetext',progress)
 range.style.background='linear-gradient(to right,#ff4651 '+percent.textContent+',#516483 '+percent.textContent+')'
}
function tracking(f){
 follow=f;el('follow').innerHTML=icon('reset')+(f?t('Following Santa','跟随中'):t('Follow Santa','跟随圣诞老人'));el('follow').setAttribute('aria-pressed',f)
}
tracking(true)
el('follow').onclick=()=>{tracking(!follow);dirty=true;draw()}
function resizeByFactor(f){zoom=clamp(zoom*f,.6,2.6);dirty=true;draw()}
plus.onclick=()=>resizeByFactor(1.2);minus.onclick=()=>resizeByFactor(1/1.2)
reset.onclick=()=>{zoom=1;tracking(true);dirty=true;draw()}
world.onwheel=e=>{e.preventDefault();resizeByFactor(e.deltaY>0?.9:1.1)}
world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,lat,lon]}
world.onpointermove=e=>{
 if(!drag)return
 tracking(false);lat=clamp(drag[2]+(e.clientY-drag[1])*120/size,-89,89);lon=drag[3]-(e.clientX-drag[0])*120/size;dirty=true
}
world.onlostpointercapture=()=>{drag=null;dirty=true}
function toggle(run){
 playing=run;play.innerHTML=icon(run?'pause':'start');play.setAttribute('aria-label',run?t('Pause','暂停'):t('Play','播放'))
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function mode(){
 el('state').textContent=synced?t('Simulation · Last seen','模拟飞行 · 上一站'):playing?t('Replay · Last seen','回放 · 上一站'):t('Paused','已暂停')
 el('now').hidden=synced
 el('now').textContent=t('Back to now','返回当前')
 el('speed').textContent=speed+'×'
}
function replay(){
 synced=false
 if(location.hash.startsWith('#stop='))history.replaceState(null,'',location.pathname+location.search)
 mode()
}
function resumeClock(){
 if(location.hash.startsWith('#stop='))history.replaceState(null,'',location.pathname+location.search)
 synced=true;speed=1;time=clockPosition();toggle(true);mode();reset.click()
}
el('now').onclick=resumeClock
toggle(!reduced.matches)
synced=playing
play.onclick=()=>{if(time>=n)time=0;toggle(!playing);replay();draw()}
range.oninput=()=>{time=range.value*n/10000;replay();tracking(true);draw()}
el('speed').onclick=()=>{speed=speed==8?1:speed*2;replay();draw()}
let dialog=$('dialog')
function modal(title,body){$('article').innerHTML='<h2 id=heading>'+title+'</h2>'+body;dialog.showModal()}
el('close').onclick=()=>dialog.close()
info.onclick=()=>modal(t('About the flight','关于飞行'),t('Santa makes 21 stops on this imaginary trip. The simulated flight follows a shared clock. Santa reaches a new stop every 75 seconds and starts another lap after 27½ minutes. Gift counts reset each lap. Choose Back to now after exploring a stop.','这段模拟旅程途经 21 座城市。按统一时间每 75 秒抵达一站，每 27 分 30 秒飞完一圈，礼物计数随每圈重置。手动选择城市后，点“返回当前”可重新同步。位置和礼物数量均为模拟。')+'<p>'+t('Drag the globe to explore. Use the route list to visit a city, or press Follow Santa to return.','拖动地球自由探索，打开路线列表前往城市，点击跟随按钮返回。')+'</p>'+t('Earth imagery by NASA via three-globe. Independent of NORAD.','地球影像来自 NASA（经 three-globe）。本站与 NORAD 无关联。'))
el('share').onclick=()=>{
 const url=new URL(location.href);url.hash='stop='+Math.floor(time)
 modal(t('Share this stop','分享这一站'),'<p></p><button>'+t('Copy link','复制链接')+'</button>')
 $('article p').textContent=url.href
 $('article button').onclick=async e=>{
  const btn=e.currentTarget
  try{await navigator.clipboard.writeText(url.href);btn.textContent=t('Copied','已复制')}
  catch{
   if(!btn.isConnected)return
   const link=btn.closest('article').querySelector('p')
   window.getSelection()?.selectAllChildren(link)
   btn.textContent=t('Copy the link above manually','请手动复制上方链接')
  }
 }
}
list.onclick=()=>{
 modal(t('Flight route','飞行路线'),stops.map((_,k)=>'<button>'+String(k+1).padStart(2,'0')+'　'+place(k)+'</button>').join(''))
 document.querySelectorAll('article button').forEach((btn,k)=>{
  if(k==Math.floor(time)){btn.setAttribute('aria-current','step');btn.scrollIntoView({block:'center'})}
  btn.onclick=()=>{time=k;toggle(false);replay();reset.click();dialog.close()}
 })
}
function countdown(){
 const now=new Date(),year=now.getFullYear()
 // Compare local calendar dates on a uniform scale across daylight saving changes.
 const today=Date.UTC(year,now.getMonth(),now.getDate())
 let target=Date.UTC(year,11,25)
 if(today===target){el('countdown').textContent=t('Merry Christmas!','圣诞快乐！');return}
 if(today>target)target=Date.UTC(year+1,11,25)
 const days=(target-today)/86400000
 el('countdown').textContent=t(days+(days===1?' day':' days')+' until Christmas','距离圣诞节还有 '+days+' 天')
}
function translate(){
 document.documentElement.lang=t('en','zh-CN')
 document.title=brand.textContent=t('Where’s Santa?','圣诞老人在哪里？')
 language.textContent=t('中文','English')
 mode()
 upcoming.textContent=t('Next stop','下一站')
 gifts.textContent=t('Gifts delivered','已送出礼物')
 sleigh.alt=t('Santa’s sleigh','圣诞老人的雪橇')
 const labels={info:['About','关于'],share:['Share','分享'],list:['Flight route','飞行路线'],speed:['Playback speed','播放速度'],plus:['Zoom in','放大'],minus:['Zoom out','缩小'],reset:['Recenter','重置视角'],close:['Close','关闭']}
 for(const [key,pair] of Object.entries(labels)){el(key).title=t(...pair);el(key).setAttribute('aria-label',t(...pair))}
 range.setAttribute('aria-label',t('Flight progress','飞行进度'))
 tracking(follow);toggle(playing);countdown();draw()
}
language.onclick=()=>{zh=!zh;try{localStorage.setItem('language',t('en','zh'))}catch{}translate()}
function visit(){
 const m=location.hash.match(/^#stop=(\d+)$/)
 if(m&&+m[1]<=n){time=+m[1];synced=false;toggle(false);tracking(true);dirty=true;mode()}
 else if(!reduced.matches)resumeClock()
}
onhashchange=()=>{visit();draw()}
visit();translate();setInterval(countdown,30000)
function wake(){
 if(synced){time=clockPosition();dirty=true;draw()}
 countdown()
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()})
window.addEventListener('pageshow',wake)
let last=performance.now()
function frame(now){
 if(dirty||now-last>120){
 if(playing)time=synced?clockPosition():Math.min(n,time+(now-last)*speed/legMs)
 if(time==n&&playing){toggle(false);mode();dirty=true}
 last=now;if(playing||dirty)draw()
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
