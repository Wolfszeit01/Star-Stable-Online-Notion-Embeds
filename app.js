(() => {
"use strict";
const ZONE="Europe/Berlin";
const DAYS=["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
const $=id=>document.getElementById(id);
const fmtParts=new Intl.DateTimeFormat("en-CA",{timeZone:ZONE,year:"numeric",month:"2-digit",day:"2-digit",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const clockFmt=new Intl.DateTimeFormat("de-DE",{timeZone:ZONE,hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
const dateFmt=new Intl.DateTimeFormat("de-DE",{timeZone:ZONE,weekday:"long",day:"2-digit",month:"2-digit"});
function parts(date){return Object.fromEntries(fmtParts.formatToParts(date).filter(x=>x.type!=="literal").map(x=>[x.type,x.value]));}
function berlinTimestamp(y,m,d,h,min){
 const desired=Date.UTC(y,m-1,d,h,min), p0=parts(new Date(desired));
 let guess=desired;
 for(let i=0;i<3;i++){const p=parts(new Date(guess));guess+=desired-Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute);}
 return guess;
}
function dateAfter(y,m,d,n){const x=new Date(Date.UTC(y,m-1,d+n,12));return [x.getUTCFullYear(),x.getUTCMonth()+1,x.getUTCDate()];}
function pad(n){return String(n).padStart(2,"0");}
function upcoming(data,now){
 const p=parts(now), out=[];
 for(let offset=0;offset<8;offset++){
  const [y,m,d]=dateAfter(+p.year,+p.month,+p.day,offset);
  const day=DAYS[new Date(Date.UTC(y,m-1,d,12)).getUTCDay()];
  for(const item of data.days[day]||[]){
   const [h,min]=item.time.split(":").map(Number), ts=berlinTimestamp(y,m,d,h,min);
   if(ts>now.getTime())out.push({...item,ts});
  }
 }
 return out.sort((a,b)=>a.ts-b.ts).slice(0,3);
}
function time(ts){return new Intl.DateTimeFormat("de-DE",{timeZone:ZONE,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(ts));}
function relative(ms){let s=Math.max(0,Math.floor(ms/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?`in ${d} T. ${h} Std.`:h?`in ${h} Std. ${m} Min.`:`in ${m} Min.`;}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(data){
 const now=new Date(), list=upcoming(data,now);$("clock").textContent=clockFmt.format(now);
 if(!list.length){$("name").textContent="Keine Termine gefunden";$("countdown").textContent="--:--:--";$("following").innerHTML='<div class="empty">Keine kommenden Termine gefunden.</div>';return;}
 const n=list[0],s=Math.max(0,Math.floor((n.ts-now.getTime())/1000));
 $("date").textContent=dateFmt.format(new Date(n.ts));$("name").textContent=n.name;$("location").textContent=n.location||"";
 $("countdown").textContent=`${pad(Math.floor(s/3600))}:${pad(Math.floor(s%3600/60))}:${pad(s%60)}`;
 $("start").textContent=`Start um ${time(n.ts)} Uhr`;
 $("following").innerHTML=list.slice(1).map(e=>`<div class="row"><div class="rowmain"><div class="rowname">${esc(e.name)}</div>${e.location?`<div class="rowloc">${esc(e.location)}</div>`:""}</div><div class="rowtime"><div class="rowclock">${time(e.ts)} Uhr</div><div class="rowin">${relative(e.ts-now.getTime())}</div></div></div>`).join("");
}
async function init(){try{const r=await fetch("./schedule.json",{cache:"no-store"});if(!r.ok)throw Error(`schedule.json konnte nicht geladen werden (${r.status}).`);const data=await r.json();if(data.timezone!==ZONE||!data.days)throw Error("Ungültiges Zeitplanformat oder falsche Zeitzone.");render(data);setInterval(()=>render(data),1000);}catch(e){$("name").textContent="Zeitplan nicht verfügbar";$("countdown").textContent="--:--:--";$("following").innerHTML='<div class="empty">Bitte index.html und schedule.json gemeinsam veröffentlichen.</div>';$("error").hidden=false;$("error").textContent=e.message;}}
init();
})();