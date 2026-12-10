(() => {
  'use strict';
  const nonMembers=new Set('AI AS AW AX BL BM BQ CC CK CW CX EH FK FO GF GG GI GL GP GS GU HK IM IO JE KY MF MO MP MQ MS NC NF NU PF PM PN PR PS RE SH SJ SX TC TF TK TW VA VG VI WF XK YT'.split(' '));
  const names=new Intl.DisplayNames('en',{type:'region'}), ranked=FASTS.filter(r=>!nonMembers.has(r[0]) && r[4][0]).sort((a,b)=>b[4][0][2]-a[4][0][2]||a[0].localeCompare(b[0]));
  const fmt=m=>`${Math.floor(m/60)}h ${String(m%60).padStart(2,'0')}m`;
  const $=s=>document.querySelector(s), panels=[...document.querySelectorAll('.vista')], motion=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ns='http://www.w3.org/2000/svg';
  function mark(parent,type,attrs){const el=document.createElementNS(ns,type);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);parent.append(el);return el}
  const data=new Map(FASTS.map(r=>[r[0],r]));
  function locationOf(r){const city=WORLD[r[0]].cities.find(c=>c[0]===r[1]);return [(180+city[2])*2,(84-city[1])*2]}
  function shade(m){if(m==null)return '#32464b';const t=clamp((m-638)/(920-638)),colors=[[83,128,154],[54,92,96],[167,124,74]],i=t<.5?0:1,f=t*2-i;return `rgb(${colors[i].map((a,j)=>Math.round(a+(colors[i+1][j]-a)*f)).join(',')})`}
  for(const [code,geo] of Object.entries(WORLD)){if(code==='ATA')continue;const row=data.get(code),fill=shade(row?.[4][0]?.[2]);if(geo.path)mark($('#countries'),'path',{d:geo.path,fill,stroke:'#17323b','stroke-width':.55});else if(row){const [cx,cy]=locationOf(row);mark($('#countries'),'circle',{cx,cy,r:1.3,fill})}}
  const tones=['#ffcf7d','#9ce5ed'];let waves=[];
  function illuminate(rows){const layer=$('#highlights');layer.replaceChildren();waves=[];
    const points=rows.map(locationOf),near=Math.abs(points[0][0]-points[1][0])<105&&Math.abs(points[0][1]-points[1][1])<30;
    rows.forEach((r,i)=>{const geo=WORLD[r[0]],fill=tones[i];if(geo.path){mark(layer,'path',{d:geo.path,fill,opacity:.58,filter:'url(#bloom)'});mark(layer,'path',{d:geo.path,fill,'fill-opacity':.8,stroke:fill,'stroke-width':.9})}});
    rows.forEach((r,i)=>{const [cx,cy]=points[i],fill=tones[i];const wave=mark(layer,'circle',{cx,cy,r:9,fill:'none',stroke:fill});waves.push(wave);mark(layer,'circle',{cx,cy,r:4.2,fill,stroke:'#133039','stroke-width':1.5});
      const right=cx<565,dir=right?1:-1,dy=near&&i===1?18:cy<23?15:-10,y=Math.max(14,Math.min(286,cy+dy)),x=cx+dir*13;mark(layer,'path',{d:`M${cx} ${cy}L${x} ${y}`,fill:'none',stroke:fill,'stroke-width':1});const label=mark(layer,'text',{x:x+dir*3,y:y+3,'text-anchor':right?'start':'end',fill:'#fff9ea',stroke:'#102731','stroke-width':3,'paint-order':'stroke','font-size':11,'font-weight':650});label.textContent=r[1];});
    $('#mapTitle').textContent=rows.map(r=>`${names.of(r[0])}, ${r[1]}: ${fmt(r[4][0][2])}`).join(' compared with ');
    $('#difference').textContent=fmt(Math.abs(rows[0][4][0][2]-rows[1][4][0][2]));
  }
  function scene(panel,r,rank){const [start,end,minutes]=r[4][0];panel.innerHTML='<span class="tag"></span><h2></h2><span class="city"></span> · <span class="read"></span><div class="meter"><i></i></div>';const find=s=>panel.querySelector(s);find('.tag').textContent=!rank?'Selected city':rank===1?'Longest fast':rank===ranked.length?'Shortest fast':`Rank ${rank} of ${ranked.length}`;find('h2').textContent=names.of(r[0]);find('.city').textContent=r[1];panel.title=`Fajr ${start} · Maghrib ${end}`;const read=find('.read'),ink=find('i');return(elapsed,max)=>{read.textContent=fmt(minutes)+(elapsed>=minutes?' · Iftar':'');ink.style.transform=`scaleX(${Math.min(elapsed,minutes)/max})`}}
  const cycle=15000, tours={
    tour:Array.from({length:Math.ceil(ranked.length/2)},(_,i)=>[ranked[i],ranked[ranked.length-1-i===i?ranked.length-1:ranked.length-1-i]]),
    long:Array.from({length:5},(_,i)=>ranked.slice(i*2,i*2+2)),
    short:Array.from({length:5},(_,i)=>[ranked.at(-1-i*2),ranked.at(-2-i*2)])
  };
  const candidates=FASTS.filter(r=>r[4][0]).sort((a,b)=>names.of(a[0]).localeCompare(names.of(b[0])));
  const selectors=[$('#first'),$('#second')], toggle=$('#toggle'), next=$('#next');
  for(const select of selectors)for(const r of candidates)select.add(new Option(names.of(r[0])+' · '+r[1],r[0]));
  let mode='extremes',pair=0,custom=null,current=[],views=[],max=0,t=0,last=0,frame=0,paused=motion.matches,finished=false;
  function mount(){
    const fixed=mode==='custom',locked=fixed||mode==='extremes',playlist=tours[mode];current=fixed?custom:locked?tours.tour[0]:playlist[pair];illuminate(current);
    max=Math.max(...current.map(r=>r[4][0][2]));views=current.map((r,i)=>scene(panels[i],r,fixed?0:ranked.indexOf(r)+1,i));
    $('.picks').hidden=!fixed;
    $('.queue').hidden=mode==='extremes';next.hidden=locked;$('.queueTrack').hidden=locked;
    if(fixed){selectors.forEach((select,i)=>{select.value=current[i][0];for(const opt of select.options)opt.disabled=opt.value===current[1-i][0]});$('#upNext').textContent='Your pair stays on screen';}
    else if(!locked){const upcoming=playlist[(pair+1)%playlist.length];$('#upNext').textContent='Up next: '+upcoming.map(r=>names.of(r[0])).join(' + ');}
    for(const btn of document.querySelectorAll('[data-mode]'))btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode));
  }
  function paint(){const elapsed=max*clamp((t-400)/11400);views.forEach(v=>v(elapsed,max));$('#elapsed').textContent=elapsed===0?'Local dawn':`Dawn + ${fmt(Math.floor(elapsed))}`;
    waves.forEach((w,i)=>{const phase=(t/2200+i*.25)%1;w.setAttribute('r',motion.matches?8:5+14*phase);w.setAttribute('opacity',motion.matches?.65:(1-phase)*.9)});
    const status=mode==='extremes'?'Longest vs shortest':mode==='custom'?'Custom comparison':`${paused?'Tour paused':'Auto tour'} · Pair ${pair+1}/${tours[mode].length}${paused?'':` · Changes in ${Math.ceil((cycle-t)/1000)}s`}`;
    if($('#tourStatus').textContent!==status)$('#tourStatus').textContent=status;$('.queueTrack i').style.transform=`scaleX(${t/cycle})`;
  }
  function advance(){pair=(pair+1)%tours[mode].length;restart()}
  function restart(){finished=false;t=paused&&motion.matches?11800:0;last=0;mount();paint()}
  function run(now){if(paused||document.hidden)return;if(last)t+=Math.min(now-last,150);last=now;if(t>=cycle){if(mode==='custom'||mode==='extremes'){t=cycle;finished=paused=true;paint();sync();return}advance()}paint();frame=requestAnimationFrame(run)}
  function sync(){cancelAnimationFrame(frame);last=0;toggle.textContent=finished?'↻':paused?'▶':'Ⅱ';toggle.setAttribute('aria-label',finished?'Replay comparison':paused?'Play animation':'Pause animation');if(!paused&&!document.hidden)frame=requestAnimationFrame(run)}
  for(const btn of document.querySelectorAll('[data-mode]'))btn.onclick=()=>{if(mode===btn.dataset.mode)return;if(btn.dataset.mode==='custom'&&!custom)custom=[...current];if(finished)paused=motion.matches;mode=btn.dataset.mode;pair=0;restart();sync()};
  selectors.forEach((select,i)=>select.onchange=()=>{custom[i]=candidates.find(r=>r[0]===select.value);if(finished)paused=motion.matches;restart();sync()});
  next.onclick=advance;toggle.onclick=()=>{if(finished){finished=false;t=0}paused=!paused;if(!paused&&motion.matches&&t===11800)t=0;paint();sync()};
  motion.onchange=e=>{paused=e.matches;if(paused)t=11800;paint();sync()};document.addEventListener('visibilitychange',sync);restart();sync();
})();

