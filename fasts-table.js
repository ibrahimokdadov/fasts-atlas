(() => {
  const el=id=>document.getElementById(id), names=new Intl.DisplayNames(['en'],{type:'region'});
  const duration=m=>`${Math.floor(m/60)}h ${String(m%60).padStart(2,'0')}m`;
  const minute=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
  const nonMembers=new Set("AI AS AW AX BL BM BQ CC CK CW CX EH FK FO GF GG GI GL GP GS GU HK IM IO JE KY MF MO MP MQ MS NC NF NU PF PM PN PR PS RE SH SJ SX TC TF TK TW VA VG VI WF XK YT".split(" "));
  const samples=FASTS.map(([code,city,url,source,days])=>({code,country:names.of(code),city,url,source,days}));
  const day=el('day'), play=el('play'); let timer, ranked, missing, dateIndex;
  function chart(id,rows){
    const container=el(id);
    rows.forEach((s,i)=>{
      let row=container.children[i];if(!row){row=document.createElement('div');row.className='row';row.innerHTML='<div class="rowHead"><span><strong></strong> <small></small></span><b></b></div><div class="track"><div class="bar"></div></div>';container.append(row)}
      const [start,end,n]=s.days[dateIndex];row.querySelector('strong').textContent=s.country;row.querySelector('small').textContent=`${s.city} · ${start}–${end}`;row.querySelector('b').textContent=duration(n);
      const bar=row.querySelector('.bar');bar.style.left=minute(start)/14.4+'%';bar.style.width=(minute(end)-minute(start))/14.4+'%';
    });while(container.children.length>rows.length)container.lastChild.remove();
  }
  function list(){if(!el('all').open)return;const items=ranked.map(s=>{const [a,b,m]=s.days[dateIndex], li=document.createElement('li'),link=document.createElement('a');link.href=s.url;link.textContent=s.source;li.append(`${s.country} · ${s.city} — ${duration(m)} (${a}–${b}) · `,link);return li});el('list').replaceChildren(...items);el('missing').textContent=missing.length?'Not ranked on this date: '+missing.map(s=>`${s.country} (${s.city})`).join(', '):''}
  function render(){dateIndex=Number(day.value);const date=new Date(Date.UTC(2027,1,8+dateIndex)).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'long'});day.setAttribute('aria-valuetext',date+' 2027');el('date').textContent=date;
    const pool=el('scope').value==='all'?samples:samples.filter(s=>!nonMembers.has(s.code));ranked=pool.filter(s=>s.days[dateIndex]).sort((a,b)=>b.days[dateIndex][2]-a.days[dateIndex][2]||a.country.localeCompare(b.country));missing=pool.filter(s=>!s.days[dateIndex]);el('coverage').textContent=`${ranked.length} of ${pool.length} reference cities ranked`;
    chart('long',ranked.slice(0,3));chart('short',[...ranked].reverse().slice(0,3));el('gap').textContent=ranked.length?`${duration(ranked[0].days[dateIndex][2]-ranked.at(-1).days[dateIndex][2])} between the longest and shortest fast.`:'No comparable times on this date.';list();}
  function stop(){clearInterval(timer);timer=null;play.textContent='Play month'}
  play.onclick=()=>{if(timer)return stop();if(day.value===day.max)day.value=0;render();play.textContent='Pause';timer=setInterval(()=>{day.stepUp();render();if(day.value===day.max)stop()},1000)};
  el('scope').onchange=()=>{stop();render()};day.oninput=()=>{stop();render()};el('all').ontoggle=list;document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});render();
})();
