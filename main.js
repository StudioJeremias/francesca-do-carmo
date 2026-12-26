// Dados que podem mudar
const ZAP="5554999588900",IG="https://www.instagram.com/fc_dancaemovimento/"; // telefone do Wellhub; se não tiver WhatsApp, deixe ZAP="" e os botões abrem o Instagram
const AULAS=[[1080,1130],[1170,1220]],DIAS=[1,3,5]; // seg, qua e sex, 18h às 18h50 e 19h30 às 20h20 (Wellhub, 25/12/2026)
const FERIADO=["01-01","04-21","05-01","09-07","09-20","10-12","11-02","11-15","11-20","12-25"];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],CALMO=matchMedia("(prefers-reduced-motion:reduce)").matches,NS="http://www.w3.org/2000/svg";
const zap=(a,m)=>{a.href=ZAP?`https://wa.me/${ZAP}?text=${encodeURIComponent(m)}`:IG;a.target="_blank";a.rel="noopener"};
$$("[data-zap]").forEach(a=>zap(a,a.dataset.zap));
const SEM=["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"],hm=m=>`${m/60|0}h${m%60?String(m%60).padStart(2,"0"):""}`;

// ---- próxima aula ----
function agora(d=new Date){
 const f=x=>Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Sao_Paulo",month:"2-digit",day:"2-digit",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(x).map(p=>[p.type,p.value]));
 const w0=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(f(d).weekday);
 for(let i=0;i<15;i++){const p=f(new Date(+d+i*864e5)),w=(w0+i)%7,m=i?-1:p.hour*60+ +p.minute;if(!DIAS.includes(w)||FERIADO.includes(p.month+"-"+p.day))continue;
  for(const[a,b]of AULAS){if(m>=a&&m<b)return{t:"Aula agora",s:`Até as ${hm(b)}`,w0};if(m<a)return{t:"Próxima aula",s:`${i==0?"Hoje":i==1?"Amanhã":i<7?SEM[w]:SEM[w]+`, ${p.day}/${p.month}`}, às ${hm(a)}`,w0}}}
}
window.__agora=agora;

// ---- manchas de tinta ----
const sorte=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function mancha(seed,r=100,pingos=4){ // borrão com braços e pingos, sempre o mesmo para a mesma semente
 const R=sorte(seed*7919+13),n=11,pt=[];for(let i=0;i<n;i++){const a=(i+R()*.5)/n*6.283,l=r*(.8+R()**2*1.05),w=.14+R()*.1;pt.push([a-w*1.7,r*.72],[a-w*.55,l],[a+w*.55,l],[a+w*1.7,r*.72])}
 const xy=([a,l])=>[Math.cos(a)*l,Math.sin(a)*l],q=pt.map(xy),k=q.length;let d="";
 for(let i=0;i<k;i++){const a=q[i],b=q[(i+1)%k],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];d+=i?`Q${a.map(v=>v.toFixed(1))} ${m.map(v=>v.toFixed(1))}`:`M${m.map(v=>v.toFixed(1))}`}
 const a=q[0],b=q[1];d+=`Q${a.map(v=>v.toFixed(1))} ${[(a[0]+b[0])/2,(a[1]+b[1])/2].map(v=>v.toFixed(1))}Z`;
 for(let i=0;i<pingos;i++){const a=R()*6.283,l=r*(1.45+R()*.35),c=r*(.05+R()*.08),x=Math.cos(a)*l,y=Math.sin(a)*l;d+=`M${(x-c).toFixed(1)} ${y.toFixed(1)}a${c.toFixed(1)} ${c.toFixed(1)} 0 1 0 ${(2*c).toFixed(1)} 0a${c.toFixed(1)} ${c.toFixed(1)} 0 1 0 ${(-2*c).toFixed(1)} 0Z`}
 return d}
const TINTAS=[
 {n:"FitDance",c:"#c5252c",x:[560,560]},{n:"Zumba",c:"#efbf2c",x:[410,515]},{n:"Danças urbanas",c:"#688247",x:[425,455]},{n:"Dança do ventre",c:"#509d8a",x:[540,260]},
 {n:"Stiletto",c:"#d9626e",x:[655,480]},{n:"Dança de salão",c:"#6b3249",x:[470,255]},{n:"Vogue",c:"#6b5270",x:[590,290]},{n:"Nunca dancei",c:"#1c9ad5",x:[400,540]}];
const sai=x=>1-(1-x)**3,lim=x=>Math.max(0,Math.min(1,x));
class Figura{ // a silhueta e suas oito tintas; cada tinta cresce a partir do ponto em que caiu
 constructor(svg){this.s=svg;this.m=[...svg.querySelectorAll(".mancha")];this.voo=svg.querySelector(".voo");this.corpo=[...svg.querySelectorAll(".corpo")];
  this.m.forEach((p,i)=>p.setAttribute("d",mancha(i+3)));this.g=TINTAS.map((t,i)=>{const p=document.createElementNS(NS,"path");p.setAttribute("d",mancha(i+31,17));p.setAttribute("fill",t.c);p.style.display="none";this.voo.append(p);return p});this.ang=0;this.v=0;this.y=0;this.vy=0}
 cobre(i,k,x=TINTAS[i].x){this.m[i].setAttribute("transform",`translate(${x[0]} ${x[1]}) rotate(${40*k}) scale(${(k*11).toFixed(3)})`)}
 pingo(i,k,de,x=TINTAS[i].x){const g=this.g[i];if(k<=0||k>=1){g.style.display="none";return}g.style.display="";const X=de[0]+(x[0]-de[0])*k,Y=de[1]+(x[1]-de[1])*k-Math.sin(k*Math.PI)*90;g.setAttribute("transform",`translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${k*420}) scale(${1.5-.4*k})`)}
 bate(f=1){this.v+=1.05*f;this.vy-=3.2*Math.abs(f);this.mola()}
 mola(){if(CALMO||this.on)return;this.on=1;let a=performance.now();const q=t=>{const n=Math.min(4,(t-a)/16.7);a=t;this.v+=(-this.ang*.07-this.v*.09)*n;this.ang+=this.v*n;this.vy+=(-this.y*.08-this.vy*.12)*n;this.y+=this.vy*n;
   const para=Math.abs(this.v)+Math.abs(this.ang)+Math.abs(this.y)+Math.abs(this.vy)<.04;if(para)this.ang=this.y=this.v=this.vy=0;this.corpo.forEach(c=>c.setAttribute("transform",para?"":`translate(0 ${this.y.toFixed(2)}) rotate(${this.ang.toFixed(3)} 510 628)`));if(para)this.on=0;else requestAnimationFrame(q)};requestAnimationFrame(q)}
}

// ---- abertura: as tintas revelam a dançarina, o nome é escrito ----
const logo=new Figura($("#logo")),penas=$$(".pena").map(r=>[r,+r.getAttribute("width")]),FIM=3150,DE=[[-300,700],[1200,60],[-250,120],[1250,420],[1200,800],[-300,300],[900,-250],[-100,900]],ORD=[3,0,6,1,5,2,4,7];
const TW=[[1250,280],[1480,330],[1790,190],[1960,140],[2070,190],[2240,110],[2330,370]];
function quadro(t){
 ORD.forEach((i,k)=>{const cai=360+k*190;logo.pingo(i,(t-cai+300)/300,DE[i]);logo.cobre(i,sai(lim((t-cai)/620)))});
 let lin=0;penas.forEach(([r,w],k)=>{const[a,d]=TW[Math.min(k,TW.length-1)];r.setAttribute("width",(w*lim((t-a)/d)).toFixed(1))});
 $("#linha").style.opacity=lim((t-2650)/450);if(t>=2500)$(".topo").classList.add("pronta");
}
const fixo=new URLSearchParams(location.search).get("t");let tocando=0;
function abre(){if(tocando)return;tocando=1;const t0=performance.now();let b=0;const q=n=>{const t=n-t0;quadro(Math.min(t,FIM));while(b<8&&t>360+b*190){logo.bate(b%2?.45:-.45);b++}if(t<FIM)requestAnimationFrame(q);else tocando=0};requestAnimationFrame(q)}
if(fixo!=null)quadro(+fixo);else if(CALMO)quadro(FIM);else{quadro(0);abre();$("#logo").addEventListener("click",abre)}

// ---- três noites ----
$("#noites").innerHTML=DIAS.map((d,i)=>`<div data-d="${d}"><h3>${SEM[d]}</h3><div>${AULAS.map(([a,b],k)=>`<a style="--k:${i*2+k}" data-m="Oi! Vi o site e quero ir na aula de ${SEM[d].toLowerCase()}, às ${hm(a)}. Tem lugar?"><svg viewBox="-138 -138 276 276" aria-hidden="true"><path d="${mancha(i*2+k+11,96,0)}"/></svg><b>${hm(a)}</b><small>até ${hm(b)}</small></a>`).join("")}</div></div>`).join("");
$$("#noites a").forEach(a=>zap(a,a.dataset.m));
const pinta=()=>{const a=agora();$("#ag-t").textContent=a.t;$("#agora").textContent=a.s;$$("#noites>div").forEach(e=>e.classList.toggle("hoje",+e.dataset.d==a.w0))};pinta();setInterval(pinta,30000);

// ---- entradas ----
$$(".sobe").forEach(h=>{const t=h.textContent;h.setAttribute("aria-label",t);h.innerHTML=t.split(" ").map((w,k)=>`<span class="p" aria-hidden="true" style="--k:${k}"><i>${w}</i></span>`).join(" ")});
const ve=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("v");ve.unobserve(e.target)}}),{threshold:.15});$$(".sobe,figure,#noites").forEach(e=>ve.observe(e));
/* o que tem: os itens entram uma vez */
;(()=>{const s=document.querySelector(".oq"),g=s&&s.querySelector(".oq__g");if(!g||!("IntersectionObserver" in window))return;s.classList.add("esp");const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){o.disconnect();s.classList.remove("esp")}},{threshold:.12});o.observe(g)})();
/* barra do topo: logo pequena depois da logo grande e menu de tela cheia no celular */
;(()=>{const b=document.querySelector(".bx"),h=b.querySelector(".bx__h"),m=document.getElementById("bx-menu"),t=document.querySelector(".topo"),a=v=>{m.hidden=!v;h.setAttribute("aria-expanded",v);h.setAttribute("aria-label",v?"Fechar menu":"Abrir menu");document.body.style.overflow=v?"hidden":"";r()},r=()=>b.classList.toggle("on",!m.hidden||scrollY>t.offsetHeight*.6);h.addEventListener("click",()=>a(m.hidden));m.querySelectorAll("a").forEach(x=>x.addEventListener("click",()=>a(false)));addEventListener("keydown",e=>{if(e.key=="Escape"&&!m.hidden){a(false);h.focus()}});matchMedia("(min-width:901px)").addEventListener("change",e=>{if(e.matches&&!m.hidden)a(false)});addEventListener("scroll",r,{passive:true});r()})();
