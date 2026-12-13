const $=s=>document.querySelector(s),params=new URLSearchParams(location.search);
const zh=params.get("lang")==="zh",L=(en,cn)=>zh?cn:en;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
if(zh){
  document.documentElement.lang="zh";
  document.title="Moss · 住在 Mac 上的小毛怪";
  document.querySelectorAll("[data-z]").forEach(e=>e.innerHTML=e.dataset.z);
  $("#lang").textContent="English";$("#close").ariaLabel="关闭";$("#pet").ariaLabel="摸摸 Moss";
}
$(".bottom").append($(".primary").cloneNode(true));
const modal=$("dialog"),film=$("dialog video");
document.querySelectorAll(".film").forEach(b=>b.onclick=()=>{
  if(!film.src)film.src=L("film-en.mp4","film-zh.mp4");
  modal.showModal(); film.play().catch(()=>{});
});
$("#close").onclick=()=>modal.close();
modal.onclose=()=>film.pause();
const pet=$("#pet"),intro=$("#pet video"),eyes=$("#pet img");
pet.onclick=()=>{intro.currentTime=0;intro.play().catch(()=>{})};
intro.onplaying=()=>pet.classList.add("playing");
intro.onended=()=>pet.classList.remove("playing");
let target="3-2",current=target;
if(!reduced){
  document.addEventListener("pointermove",e=>{
    const r=pet.getBoundingClientRect();
    if(r.bottom<0||e.pointerType==="touch")return;
    const clamp=(n,m)=>Math.min(m,Math.max(0,Math.round(n)));
    target=clamp(3+(e.clientX-r.x-r.width*.5)*7/r.width,6)+"-"+clamp(2+(e.clientY-r.y-r.height*.42)*5/r.height,4);
  });
  setInterval(()=>{if(current===target)return;
    const img=new Image(),id=target;current=id;
    img.onload=()=>{if(current===id)eyes.src=img.src};img.src="eyes/"+id+".jpg";
  },75);
}
const names=[
 L(["Fur","Natural","Ice","Honey","Lilac","Candy"],["毛发","原色","冰蓝","蜂蜜杏","淡紫","粉青"]),
 L(["Head","None","Beret","Flower","Newsboy","Bucket"],["头饰","无","贝雷帽","花夹","报童帽","渔夫帽"]),
 L(["Accessories","None","Scarf","Satchel","Varsity"],["配饰","无","领巾","方包","学院围巾"]),
 L(["Glasses","None","Round","Square","Cat eye"],["眼镜","无","圆框","方框","猫眼"])];
const parse=()=>/^[0-4][0-4][0-3][0-3]$/.test(params.get('look'))?params.get('look'):'2111';
let state=parse().split('').map(Number),request=0;
const shareLabel=L('Copy look link','复制搭配链接');
function refresh(change){
 const key=state.join(''),id=++request;
 const im=new Image();
 im.onload=()=>{if(id===request){$("#look").src=im.src;$("#look").alt="Moss · "+state.map((v,i)=>names[i][v+1]).join(" / ")}};
 im.onerror=()=>{if(id===request)$('#share').textContent=L('Preview unavailable','加载失败')};
 im.src="styles/"+Number(key)+".jpg";
 $("#share").textContent=shareLabel;
 document.querySelectorAll("#choices>div").forEach((g,i)=>g.querySelectorAll("button").forEach((b,j)=>b.setAttribute("aria-pressed",state[i]===j)));
 if(change)params.set('look',key);
 const url=new URL(location.href);url.search=params.toString();
 if(change)history.replaceState(null,'',url);
 url.searchParams.set('lang',zh?'en':'zh');$('#lang').href=url;
}
names.forEach(([label,...items],i)=>{
 const group=document.createElement("div");group.setAttribute("role","group");group.ariaLabel=label;
 group.append(document.createElement("b"));group.firstChild.textContent=label;
 items.forEach((title,j)=>{const b=document.createElement("button");b.textContent=title;b.onclick=()=>{state[i]=j;refresh(true)};group.append(b)});
 $("#choices").append(group);
});
refresh(false);
$("#roll").onclick=()=>{const prev=state.join('');do{state=names.map(row=>Math.floor(Math.random()*(row.length-1)))}while(prev===state.join(''));refresh(true)};
$("#share").onclick=async()=>{
 const url=new URL(location.href);url.searchParams.set('look',state.join(''));url.hash='style';
 try{await navigator.clipboard.writeText(url.href);$("#share").textContent=L('Copied ✓','已复制 ✓')}catch{prompt(shareLabel,url.href)}
};
const demo=$("#tools video"),data=[
 ["shelf","Hold my files","帮我拿一下文件","Drop up to three files on Moss. Switch windows, click the folder to pick one, or drag the whole stack to copy it. Quit Moss to clear the list. Your originals stay put.","拖入最多三个文件。换好窗口后，点开文件夹挑一个，或整叠拖走复制。退出 Moss 后列表清空，原文件仍在原处。","Simulated desktop","模拟桌面演示"],
 [L("alert-en","alert-zh"),"Give me a heads-up","到点叫我","A 14:30 meeting? Choose five minutes early and Moss shows up at 14:25. You can also set a reminder to take a break. Keep Moss running for reminders.","14:30 开会，提前 5 分钟，Moss 就会在 14:25 提醒你。还可以单独开启休息提醒。请保持应用运行。","Scheduled alerts and breaks","定时与休息提醒"],
 ["timer","Help me focus","陪我专注一会儿","Start a Bloom timer and a sprout peeks out of the fur. When your session ends, it flowers. Try the ten-second demo in Alerts.","启动开花计时，头顶就会冒出嫩芽。等到专注结束，花也开了。可以先在「提醒」里试种 10 秒。","25 minutes in 8 seconds","25 分钟计时加速演示"]];
function tab(k){
 const d=data[k];demo.src='clips/'+d[0]+'.mp4';demo.ariaLabel=L(d[1],d[2]);
 $("#tools figcaption").textContent=L(d[5],d[6]);
 document.querySelectorAll('#tabs button').forEach((b,i)=>{b.setAttribute('aria-expanded',k===i);b.nextElementSibling.hidden=i!==k});
 if(k!==0||demo.dataset.seen){demo.play().catch(()=>{});if(innerWidth<851&&!reduced)demo.scrollIntoView({block:"nearest",behavior:"smooth"})}
 demo.dataset.seen="1";
}
data.forEach((d,i)=>{const b=document.createElement("button"),p=document.createElement("p");b.textContent=L(d[1],d[2]);p.textContent=L(d[3],d[4]);b.onclick=()=>tab(i);$("#tabs").append(b,p)});
tab(0);
for(const [key,en,cn] of [["bubbles","Chase a bubble","追泡泡"],["found","Bring home an acorn","带颗橡果回来"],["sleep","Steal a sleepy peek","偷偷睁眼"]]){
 const f=document.createElement("figure");
 f.innerHTML='<video playsinline muted loop controls preload="none" src="clips/'+key+'.mp4" aria-label="'+L(en,cn)+'"></video><figcaption>'+L(en,cn)+'</figcaption>';
 $(".stories").append(f);
}
const watch=new IntersectionObserver(entries=>entries.forEach(({target:v,isIntersecting:visible})=>{
 if(visible&&!reduced&&!modal.open)v.play().catch(()=>{});
 else if(!visible)v.pause();
}),{threshold:0.18});
document.querySelectorAll("section video").forEach(v=>{v.muted=true;v.preload="metadata";watch.observe(v)});
for(const v of document.querySelectorAll("section video")){
 v.controls=false;
 const b=document.createElement("button");b.className="playback";
 const update=()=>b.textContent=v.paused?L("Play","播放"):L("Pause","暂停");
 b.onclick=()=>v.paused?v.play():v.pause();
 v.onplay=v.onpause=update;update();v.parentElement.append(b);
}
if(location.hash==="#film")$(".film").click();
if(location.hash==="#timer"){
 tab(2);$("#tools").scrollIntoView();
}
