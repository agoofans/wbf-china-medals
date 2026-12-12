'use strict';
const DATA = window.WBF_DATA;
const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const fmt = value => value.toFixed(2);
const keys = ['gold','silver','bronze','total'];
const labels = ['金牌','银牌','铜牌','总计'];
const colors = ['#daa12d','#8496ae','#bc7144','#235dc3'];
const players = new Map(DATA.players.map(p=>[p.englishName,p]));
const displayName = name => players.get(name)?.bestChineseName || name;
const nameStatus = p => !p.bestChineseName ? 'english' : p.namePending ? 'pending' : 'confirmed';
const star = '<sup class="name-star" aria-label="中文名待核实" title="中文名与英文登记名的对应待核实">*</sup>';
const nameHTML = name => escapeHtml(displayName(name)) + (players.get(name)?.namePending ? star : '');
// Only use a corrected spelling on the board when the original roster has a typo.
const englishLabel = p => p.englishName==='Kaiwen Yu' ? p.alternateName : p.englishName;
const events = [...DATA.events].reverse().sort((a,b)=>b.year-a.year);
const names = e => e.chinaPlayers.split('；');
const base = DATA.meta;
const firstYear = Math.min(...events.map(e=>e.year));
const endYear = Math.max(...events.map(e=>e.year));
const pageSize=10;
const state={basis:'officialAlignedEstimate',mode:'sum',eventPage:1,playerPage:1,hidden:new Set(),panel:'events'};
const asButton=(attribute,id,label)=>`<button data-${attribute}="${escapeHtml(id)}">${escapeHtml(label)}</button>`;
const teamNames={'CHINA 2':'中国二队','JIANGSU RUNTAI':'江苏润泰','CHINA':'中国队'};
const category=e=>/BAM/.test(e.event)?'一副一比':/Pairs|双人/.test(e.event)?'双人':/Individual|个人/.test(e.event)?'个人':'团体';
function eventName(e) {
  const title=e.event.match(/[\u4e00-\u9fff]+$/)?.[0];
  if(title)return /^U\d+/.test(e.event)?e.event.split(' ')[0]+' '+title:title;
  return (e.event.match(/^U\d+/)?.[0]||'青年')+' '+(e.event.includes('Women')?'女子':'')+category(e);
}
function teamName(e,label=displayName){
  if(category(e)==='双人')return e.lineup.split('；').map(t=>label(t.split(' [')[0])).join(' / ');
  if(category(e)==='个人')return label(e.chinaPlayers);
  return teamNames[e.team]||e.team;
}
const teamHTML=e=>category(e)==='双人'||category(e)==='个人'?teamName(e,nameHTML):escapeHtml(teamName(e));
function medal(index,id) {
  const stops=[
    ['#ac650e','#ffdf76','#fff2b2','#e29722','#ffcb53'],
    ['#8491a4','#d8e1f0','#fff','#9baabe','#d5dfee'],
    ['#93411f','#f0a46c','#ffe0b8','#c1683b','#eea468']
  ][index];
  if(index===3)return `<svg viewBox="0 0 52 52" width="48" height="48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M24 45C3 35 4 17 14 8M28 45C49 35 48 17 38 8"/></g><g fill="currentColor">${[1,-1].map(d=>`<g transform="translate(26 26) scale(${d} 1)">${[0,1,2,3,4,5].map(i=>`<g transform="rotate(${i*21-50})"><path d="M-17 3Q-24-1-22-6Q-17-2-17 3M-17 3Q-16-4-11-6Q-11-1-17 3"/></g>`).join('')}</g>`).join('')}<path d="M26 12c-3 6-11 9-11 15 0 6 7 8 10 3 0 3-1 5-4 7h10c-3-2-4-4-4-7 3 5 10 3 10-3 0-6-8-9-11-15Z"/></g></svg>`;
  return `<svg viewBox="0 0 44 54" width="40" height="50" aria-hidden="true"><defs><linearGradient id="${id}" x2=".8" y2="1">${stops.map((s,i)=>`<stop offset="${i/4}" stop-color="${s}"/>`).join('')}</linearGradient></defs>
  <path d="M6 2h12l11 18H17Z" fill="#b32d35"/><path d="M26 2h12L27 20H15Z" fill="#ed4545"/><path d="M10 2h2l7 11-1 2ZM32 2h2l-9 15h-2Z" fill="#ffd7aa"/>
  <circle cx="22" cy="33" r="18.5" fill="url(#${id})" stroke="${stops[2]}" stroke-width=".8"/>
  <circle cx="22" cy="33" r="15" fill="none" stroke="${stops[0]}" stroke-width="1.1"/><circle cx="22" cy="33" r="13.3" fill="none" stroke="${stops[2]}" opacity=".8"/>
  <path d="M22 23l2.8 6.4 7 .7-5.3 4.7 1.5 7-6-3.6-6 3.6 1.5-7-5.3-4.7 7-.7Z" fill="${stops[0]}" opacity=".82" stroke="${stops[2]}" stroke-width=".8"/></svg>`;
}
function summary(){
  $('#end-year').textContent=endYear;
  $('#data-through').textContent=base.dataThrough;
  $('#coverage').innerHTML=`<span class="wide">收录 </span><strong>${base.eventCount}</strong> 条<span class="wide">世界赛获奖</span>记录<span>·</span><strong>${base.playerCount}</strong> 名<span class="wide">中国</span>选手<span>·</span><strong>${base.playerMedalRows}</strong> 获奖人次`;
  $('#medals').innerHTML=keys.map((k,i)=>`<div class="stat">${medal(i,'stat'+i)}<div><span>${labels[i]}</span><strong>${fmt(base[state.basis][k])}</strong></div></div>`).join('');
  $('#basis-label').textContent=state.basis==='auditable'?'逐项折算':'公报基准推算';
}
function latestRows(){
  $('#latest').innerHTML=events.slice(0,4).map((e,i)=>`<button class="latest" data-event="${e.uid}">
    <span class="medal-icon">${medal(e.rank-1,'recent'+i)}</span>
    <span class="win"><strong>${escapeHtml(eventName(e))} <em class="${keys[e.rank-1]}">${e.medal}</em></strong>
      <small>${teamHTML(e)}</small></span>
    <span class="when">${e.date.slice(-10).replaceAll('-','.')}<small>${escapeHtml(e.location.split('，')[0])}</small></span>
    </button>`).join('');
}
function setBasis(open) {
  $('#bases').hidden=!open;
  $('#basis').setAttribute('aria-expanded',String(open));
}
$('#basis').onclick=()=>setBasis($('#bases').hidden);
$$('[data-base]').forEach(b=>b.onclick=()=>{
  state.basis=b.dataset.base;
  $$('[data-base]').forEach(x=>x.setAttribute('aria-pressed',String(b===x)));
  setBasis(false);$('#basis').focus();summary();drawChart();
});
const chart=$('#medal-trend'),tip=$('#tooltip');
const series=[3,0,1,2];
$('#legend').innerHTML=series.map(i=>`<button data-key="${i}" aria-pressed="true" style="--c:${colors[i]}"><i></i>${labels[i]}</button>`).join('');
function points(){
  const acc=[0,0,0,0],rows=[];
  for(let year=firstYear;year<=endYear;year++){
    const values=[0,0,0,0];
    for(const e of events) if(e.year===year)values[e.rank-1]+=e.fraction.chinaShare;
    const aligned=state.mode==='sum' && state.basis!=='auditable' && year===2023;
    if(aligned)for(let k=0;k<3;k++)values[k]+=base.unallocatedHistoricalAdjustment[keys[k]];
    values[3]=values[0]+values[1]+values[2];
    for(let i=0;i<4;i++)acc[i]+=values[i];
    rows.push({year,values:state.mode==='year'?values:acc.slice()});
  }
  return rows;
}
let index=-1,metrics;
function drawChart(){
  const w=chart.clientWidth,h=chart.clientHeight;
  if(!w||!h)return;
  hidePoint();
  const rows=points(),visible=series.filter(i=>!state.hidden.has(i));
  const annual=state.mode==='year';
  const top=Math.max(...rows.flatMap(r=>visible.map(i=>r.values[i])));
  const step=[1,2,3,4,5,10,15,20,25,30].find(s=>Math.ceil(top/s)<=6)||40;
  const max=Math.ceil(top/step)*step;
  const pad={l:33,t:14,b:32,r:18};
  const width=w-pad.l-pad.r,height=h-pad.b-pad.t;
  const dx=width/(rows.length-1);
  const x=i=>pad.l+i*dx,y=v=>pad.t+height-height*v/max;
  metrics={w,h,rows,x,y,dx,visible};
  const ticks=w>540?[1991,1995,2000,2005,2010,2015,2020,endYear]:w>400?[1991,1998,2005,2012,2019,endYear]:[1991,2000,2009,2018,endYear];
  let svg=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#4684eb" stop-opacity=".21"/><stop offset="1" stop-color="#4884ea" stop-opacity=".01"/></linearGradient></defs>`;
  for(let v=0;v<=max;v+=step)svg+=`<line x1="${pad.l}" x2="${w-pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="#dce3ef" stroke-dasharray="${v?'4 4':'none'}"/><text x="${pad.l-10}" y="${y(v)+4}" text-anchor="end">${v}</text>`;
  for(const year of ticks) svg+=`<text x="${x(year-firstYear)}" y="${h-6}" text-anchor="middle">${year}</text>`;
  for(const k of visible){
    const d=rows.map((row,i)=>`${i?'L':'M'}${x(i).toFixed(1)} ${y(row.values[k]).toFixed(1)}`).join(' ');
    if(k===3)svg+=`<path d="${d}V${y(0)}H${pad.l}Z" fill="url(#wash)"/>`;
    svg+=`<path d="${d}" stroke="${colors[k]}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${k===3?2.8:2.25}" fill="none"/><circle cx="${x(rows.length-1)}" cy="${y(rows.at(-1).values[k])}" r="4.1" fill="${colors[k]}" stroke="white" stroke-width="1.5"/>`;
  }
  chart.innerHTML=svg+'<g id="cursor"></g></svg>';
  chart.setAttribute('aria-label',`${firstYear} 至 ${endYear} 年${annual?'年度新增（仅逐项折算）':'累计'}奖牌走势，左右键查看，回车查询对应年份。`);
  $('#chart-note').textContent=annual?'年度仅显示当年逐项折算的奖牌。':state.basis==='auditable'?'按获奖阵容逐项折算，未分配的历史差额不计入。':'2023 年累计值含公报中未分配到单项的 1 银、5 铜。';
}
function hidePoint(){index=-1;tip.hidden=true;if($('#cursor'))$('#cursor').innerHTML='';}
function showPoint(i){
  if(!metrics)return;
  const {w,h,rows,x,y,visible}=metrics;
  index=Math.max(0,Math.min(rows.length-1,i));
  const {values,year}=rows[index];
  $('#cursor').innerHTML=`<line x1="${x(index)}" x2="${x(index)}" y1="8" y2="${h-32}" stroke="#647892" stroke-dasharray="3 3"/>`+visible.map(k=>`<circle cx="${x(index)}" cy="${y(values[k])}" r="4" stroke="#fff" stroke-width="1.6" fill="${colors[k]}"/>`).join('');
  tip.innerHTML=`<strong>${year} 年 · ${state.mode==='year'?'年度':'累计'}</strong>`+visible.map(k=>`<span><i style="background:${colors[k]}"></i>${labels[k]} <b>${fmt(values[k])}</b></span>`).join('');
  tip.hidden=false;
  tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x(index)>w*.53?x(index)-tip.offsetWidth-12:x(index)+12))+'px';
  chart.setAttribute('aria-label',tip.innerText);
}
function handlePoint(e){if(metrics)showPoint(Math.round((e.clientX-chart.getBoundingClientRect().left-metrics.x(0))/metrics.dx));}
chart.onpointermove=handlePoint;
chart.onpointerdown=handlePoint;
chart.onpointerleave=e=>{if(e.pointerType!=='touch')hidePoint();};
chart.onblur=hidePoint;
chart.onkeydown=e=>{
  if(e.key==='Escape')hidePoint();
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showPoint(index<0?endYear-firstYear:index+(e.key==='ArrowLeft'?-1:1));}
  if(e.key==='Enter'&&index>=0)yearFilter(firstYear+index);
};
chart.onclick=e=>{if(e.pointerType!=='touch'&&index>=0)yearFilter(firstYear+index);};
$$('[data-mode]').forEach(b=>b.onclick=()=>{
  state.mode=b.dataset.mode;$$('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(b===x)));drawChart();
});
$$('[data-key]').forEach(b=>b.onclick=()=>{
  const k=Number(b.dataset.key);
  if(state.hidden.has(k))state.hidden.delete(k);
  else if(state.hidden.size===3)state.hidden.clear();
  else state.hidden.add(k);
  $$('[data-key]').forEach(x=>x.setAttribute('aria-pressed',String(!state.hidden.has(+x.dataset.key))));drawChart();
});
new ResizeObserver(drawChart).observe(chart);

// Archive search accepts both WBF name order and surname-first spelling.
const compact=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,'');
function alias(name){
 const variants=[name,players.get(name)?.alternateName].filter(Boolean);
 return [...variants.flatMap(v=>{
    const parts=v.split(' ');
    return [v,[parts.at(-1),...parts.slice(0,-1)].join(' '),[...parts].reverse().join(' ')];
 }),displayName(name)].map(compact).join('|');
}
for(const option of [...$('#player-status').options]) {
 if(!option.value)continue;
 const count=DATA.players.filter(p=>nameStatus(p)===option.value).length;
 if(count)option.textContent+=' ('+count+')';
 else option.remove();
}
// Prefer a complete name over substring matches (e.g. Yu Yun, Yunpeng Chen).
const playerIndex=new Map(DATA.players.map(p=>[p.englishName,alias(p.englishName)]));
function matchPlayer(q,exactOnly=false) {
 if(!q.length)return ()=>true;
 const normalized=q.join('');
 const exact=new Set([...playerIndex].filter(([,names])=>names.split('|').includes(normalized)).map(([k])=>k));
 if(exact.size)return k=>exact.has(k);
 return exactOnly?null:k=>matches(playerIndex.get(k),q);
}
function loadNameFilter(){
 const status=new URLSearchParams(location.search).get('names');
 const select=$('#player-status');
 select.value=[...select.options].some(option=>option.value===status)?status:'';
}
function saveNameFilter(){
 const url=new URL(location.href);
 const status=$('#player-status').value;
 if(status)url.searchParams.set('names',status);
 else url.searchParams.delete('names');
 if(url.href!==location.href)history.replaceState(null,'',url.href);
}
loadNameFilter();
$('#player-status').addEventListener('input',saveNameFilter);
window.addEventListener('popstate',()=>{ loadNameFilter();render('player'); });
const eventIndex=new Map(events.map(e=>[e.uid,[e.date,e.event,e.recordId,e.location,e.championship,e.team,e.lineup,e.medal,eventName(e),teamName(e),category(e)].map(compact).join('|')+'|'+names(e).map(alias).join('|')]));
const searchWords=s=>s.trim().split(/\s+/).map(compact).filter(Boolean);
const matches=(s,q)=>q.every(t=>s.includes(t));
const titles=e=>e.event.includes(' ' + eventName(e))?e.event.split(' '+eventName(e))[0]:e.event;
const day=e=>e.date.includes('—')?e.date.split('—')[1]:e.date;
const chip=e=>`<span class="chip ${keys[e.rank-1]}">${e.medal}</span>`;
const eventRows=events.map(e=>`<tr data-event="${e.uid}">
  <td><strong>${escapeHtml(day(e))}</strong><small>${escapeHtml(e.location)}</small></td>
  <td>${asButton('event',e.uid,eventName(e))}<small>${escapeHtml(e.championship)}</small></td>
  <td>${chip(e)}</td>
  <td><strong>${teamHTML(e)}</strong><small>${category(e)==='双人'?escapeHtml(e.team):names(e).map(nameHTML).join('、')}</small></td>
  <td><strong>${(100*e.fraction.chinaShare).toFixed(1).replace(/\.0$/,'')}%</strong><small>${e.chinaPlayerCount}/${e.fraction.lineupCount} CHN</small></td>
  </tr>`);
function playerRow(p,rank){
 return `<tr data-player="${escapeHtml(p.englishName)}"><td><b class="rank r${rank}">${rank}</b></td><td><button data-player="${escapeHtml(p.englishName)}">${nameHTML(p.englishName)}</button>${p.bestChineseName?`<small>${escapeHtml(englishLabel(p))}</small>`:''}</td><td>${p.gold}</td><td>${p.silver}</td><td>${p.bronze}</td><td><b>${p.total}</b></td></tr>`;
}

$('#event-year').insertAdjacentHTML('beforeend',Array.from({length:endYear-firstYear+1},(_,i)=>`<option value="${endYear-i}">${endYear-i} 年</option>`).join(''));
$('#ne').textContent=base.eventCount;$('#np').textContent=base.playerCount;
function render(kind){
  const isEvents=kind==='event',pageKey=kind+'Page';
  let rows;
  if(isEvents){
    const q=searchWords($('#event-search').value);
    const found=q.length?matchPlayer(q,true):null;
    const year=$('#event-year').value,medal=$('#event-medal').value,type=$('#event-type').value,mix=$('#event-foreign').value;
    const filtered=events.filter(e=>(!year||e.year===+year)&&(!medal||e.medal===medal)&&(!type||category(e)===type)&&(!mix||mix===e.hasForeigners)&&(found?names(e).some(found):matches(eventIndex.get(e.uid),q)));
    rows=filtered.map(e=>eventRows[events.indexOf(e)]);
    $('#event-count').textContent=`共 ${rows.length} 条获奖记录 · 逐项折算 ${fmt(filtered.reduce((n,e)=>n+e.fraction.chinaShare,0))} 枚`;
  }else{
    const status=$('#player-status').value;
    const q=searchWords($('#player-search').value),byTotal=$('#player-sort').value==='total';
    const found=matchPlayer(q);
    const sorted=byTotal?[...DATA.players].sort((a,b)=>b.total-a.total||a.rank-b.rank):DATA.players;
    let rank=1;
    rows=sorted.map((p,i)=>{
     if(!i||p.total!==sorted[i-1].total)rank=i+1;
     return (!status||status===nameStatus(p))&&found(p.englishName)?playerRow(p,byTotal?rank:p.rank):null;
    }).filter(Boolean);
    $('#player-count').textContent=`共 ${rows.length} 名选手 · 按获奖次数统计`;
  }
  const pages=Math.ceil(rows.length/pageSize);
  const page=state[pageKey]=Math.max(1,Math.min(state[pageKey],pages));
  const target=$('#'+kind+'-table');
  target.innerHTML=rows.length ? rows.slice((page-1)*pageSize,page*pageSize).join('') : `<tr class="empty"><td colspan="${isEvents?5:6}">没有找到匹配的${isEvents?'赛事':'选手'}。<button data-reset="${kind}">清除筛选</button></td></tr>`;
  const control=(n,title,disabled=false,chosen=false)=>`<button data-page="${n}" data-kind="${kind}" ${disabled?'disabled':''} ${chosen?'aria-current="page"':''}>${title}</button>`;
  let pager=control(page-1,'上一页',page===1);
  let last=0;
  for(let i=1;i<=pages;i++)if(i===1||i===pages||Math.abs(page-i)<=1){
    if(i-last>1)pager+='<span>…</span>';
    pager+=control(i,i,false,i===page);last=i;
  }
  $('#'+kind+'-pager').innerHTML=pages>1?pager+control(page+1,'下一页',page===pages):'';
}
for(const kind of ['event','player']){
 $$('#'+kind+'s-panel .filters input, #'+kind+'s-panel .filters select').forEach(el=>el.addEventListener('input',()=>{state[kind+'Page']=1;render(kind);}));
}
function reset(kind){
 const controls=$$('#'+kind+'s-panel .filters input, #'+kind+'s-panel .filters select');
 controls.forEach(c=>c.value=c.options?c.options[0].value:'');
 if(kind==='player') saveNameFilter();
 state[kind+'Page']=1;render(kind);
}
function yearFilter(year){
 reset('event');$('#event-year').value=year;render('event');hidePoint();gotoSection('events');
}
function pageNav(key){
  $$('#nav a').forEach(a=>{
    if(a.hash==='#'+key)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
function goPanel(name){
 state.panel=name;
 for(const k of ['events','players']){
  $('#'+k+'-panel').hidden=k!==name;
  if(k===name)$('#'+k).setAttribute('aria-current','page');
  else $('#'+k).removeAttribute('aria-current');
 }
 pageNav(name);
}
function gotoSection(key,update=true){
 if(key==='records')key='events';
 if(!['events','players','top','feedback','method'].includes(key))return;
 const archive=['events','players'].includes(key);
 if(archive)goPanel(key);
 if(update&&location.hash!=='#'+key)history.pushState(null,'','#'+key);
 (archive?$('#records'):$('#'+key)).scrollIntoView({block:'start'});
 pageNav(key);
}
function menu(open){$('#menu').setAttribute('aria-expanded',String(open));$('#menu').setAttribute('aria-label',open?'关闭导航':'展开导航');$('#nav').classList.toggle('open',open);}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
window.onhashchange=()=>gotoSection(location.hash.slice(1)||'top',false);
let scrollPending=false;
window.addEventListener('scroll',()=>{
 if(scrollPending)return;scrollPending=true;
 requestAnimationFrame(()=>{
   scrollPending=false;
   pageNav($('#feedback').getBoundingClientRect().top<155?'feedback':$('#method').getBoundingClientRect().top<155?'method':$('#records').getBoundingClientRect().top<155?state.panel:'top');
 });
},{passive:true});
const links=s=>[...new Set(String(s||'').split('\n'))].filter(x=>/^https?:\/\//.test(x)).map((url,i)=>{
 const label=url.includes('sport.gov.cn')?'体育总局报道':url.includes('TotalPairs')?'双人赛成绩':url.includes('TeamPortal')?'参赛名单':url.includes('worldbridge.org/2026/09/')?'WBF 战报':/\.pdf/i.test(url)?'赛事公报':url.includes('peopleforscrapif')?'WBF 个人履历':url.includes('wbfmasterpoints')?'WBF 奖牌库':url.includes('championships.worldbridge.org')?'WBF 赛事官网':'WBF 成绩档案';
 return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label}${i>0&&label==='WBF 成绩档案'?' '+(i+1):''}</a>`;
}).join('');
function methodology(){
 $('#explain').textContent=`逐项折算共 ${fmt(base.auditable.total)} 枚。计入 2023 年公报的 1 银、5 铜差额后，累计推算为 ${fmt(base.officialAlignedEstimate.total)} 枚。`;
 $('#method-list').innerHTML=DATA.methodology.map(m=>`<details><summary>${escapeHtml(m.item)}<small>${escapeHtml(m.rule)}</small></summary><p>${escapeHtml(m.handling)}</p>
 ${m.item==='项目边界'?`<h3>2026 卡托维兹同期赛果 · 不计入主榜</h3>${DATA.supplement.map(([ev,team,place,roster])=>`<p><strong>${escapeHtml(ev)} · ${place} · ${escapeHtml(team)}</strong><br>${escapeHtml(roster)}</p>`).join('')}`:''}
 <div class="links">${links(m.source)}</div></details>`).join('');
}
const dialog=$('#detail-dialog');
let stack=[];
function openDetail(type,key,remember=true){
 let content='';
 if(type==='event'){
   const e=events.find(e=>e.uid===key);
   if(!e)return;
   const {chinaCount,lineupCount,chinaShare}=e.fraction;
   const roster=e.lineup.split('；').map(line=>{
     const [p,nbo]=line.split(' [');
     const label=nameHTML(p);
     return nbo==='CHN]'?`<button data-player="${escapeHtml(p)}">${label}${p===displayName(p)?'':`<small>${escapeHtml(englishLabel(players.get(p)))}</small>`}</button>`:`<span>${escapeHtml(p)}<small>${escapeHtml(nbo.slice(0,-1))}</small></span>`;
   }).join('');
   content=`<div class="kicker">${e.recordId}　·　${escapeHtml(e.championship)}</div>
   <h2 id="dialog-title">${escapeHtml(eventName(e))} ${chip(e)}</h2>
   <p>${escapeHtml(titles(e))} · ${escapeHtml(e.location)}<br>${escapeHtml(e.date.replace('—',' 至 '))}</p>
   <div class="facts"><span>${e.rank===3&&e.uid==='WBF-103-103'?'并列第三':'第 '+e.rank+' 名'}<b>${teamHTML(e)}</b></span><span>中国份额 ${chinaCount}/${lineupCount}<b>${fmt(chinaShare)} 枚</b></span></div>
   <h3>参赛阵容 · ${escapeHtml(e.team)}</h3><div class="roster">${roster}</div>${names(e).some(n=>players.get(n)?.namePending)?`<p class="name-key">${star} 中文名与英文登记名的对应待核实</p>`:''}${e.staff?`<p>${escapeHtml(e.staff)}</p>`:''}
   ${e.note?`<p>${escapeHtml(e.note)}</p>`:''}<h3>赛果与来源</h3><div class="links">${links(e.source)}</div>`;
 }else{
   const p=players.get(key);
   if(!p)return;
   const won=events.filter(e=>names(e).includes(key));
   content=`<div class="kicker">个人奖牌榜 · 金牌优先排名 ${p.rank}</div><h2 id="dialog-title">${nameHTML(key)}</h2>
   ${p.bestChineseName?`<p>${escapeHtml(englishLabel(p))}${p.alternateName?(englishLabel(p)===key?' · 另见 '+escapeHtml(p.alternateName):' · 榜单原文 '+escapeHtml(key)):''}</p>`:''}
   ${p.namePending||!p.bestChineseName?`<div class="name-help"><span>${p.namePending?star+' 中文名与英文登记名的对应待核实':'暂无可核实的中文名'}</span><button type="button" data-correct="${escapeHtml(key)}">${p.namePending?'更正姓名':'补充姓名'} →</button></div>`:''}
   <div class="facts">${keys.map((k,i)=>`<span>${labels[i]}<b>${p[k]}</b></span>`).join('')}</div>
   <h3>获奖记录</h3>${won.map(e=>`<button class="won" data-event="${e.uid}">${chip(e)}<span>${e.year} · ${escapeHtml(eventName(e))}<small>${escapeHtml(e.location.split('，')[0])} · ${teamHTML(e)}</small></span></button>`).join('')}
   <h3>资料来源</h3><div class="links">${links(p.wbfSources)}</div>`;
 }
 if(remember)stack.push([type,key]);
 $('#back').hidden=stack.length<2;
 $('#dialog-content').innerHTML=content;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;$('.dialog-close').focus({preventScroll:true});
}
$('#back').onclick=()=>{stack.pop();openDetail(...stack.at(-1),false);};
$('.dialog-close').onclick=()=>dialog.close();
dialog.onclose=()=>stack=[];
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){setBasis(false);menu(false);}});
document.addEventListener('click',e=>{
 const t=e.target;
 if(!t.closest('.pick'))setBasis(false);
 if(!t.closest('#menu'))menu(false);
 if(t.closest('#feedback-form'))return;
 const correct=t.closest('[data-correct]');
 if(correct){
   const key=correct.dataset.correct;
   dialog.close();
   $('#feedback-type').value='name';
   const rows=$$('#feedback-name-rows .feedback-name-row');
   const row=rows.find(r=>r.dataset.player===key)||rows.find(r=>![...r.querySelectorAll('input')].some(c=>c.value.trim()))||addFeedbackNameRow();
   row.querySelector('.feedback-player-input').value=key;
   updateFeedbackNameRow(row,true);
   syncFeedbackType();
   gotoSection('feedback');
   row.querySelector('.feedback-chinese-input').focus({preventScroll:true});
   return;
 }
 const a=t.closest('a[href^="#"]');
 if(a){e.preventDefault();gotoSection(a.hash.slice(1));return;}
 const b=t.closest('[data-event],[data-player],[data-reset],[data-page]');
 if(!b)return;
 const d=b.dataset;
 if(d.event)openDetail('event',d.event);
 else if(d.player)openDetail('player',d.player);
 else if(d.reset)reset(d.reset);
 else if(d.page){
    state[d.kind+'Page']=+d.page;render(d.kind);
    $('#records').scrollIntoView({block:'start'});$('#'+d.kind+'-search').focus({preventScroll:true});
 }
});
const FEEDBACK_TYPE_LABELS = { name: "补充/更正中文姓名", data: "数据错漏", other: "其他" };

function normalizeFeedbackPlayerName(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function matchFeedbackPlayer(value, allowUnique = false) {
  const query = normalizeFeedbackPlayerName(value);
  if (!query) return null;
  const exact = DATA.players.find((player) => [player.englishName,player.alternateName].filter(Boolean).some(n=>normalizeFeedbackPlayerName(n)===query));
  if (exact || !allowUnique || query.length < 3) return exact || null;
  const matches = DATA.players.filter((player) => normalizeFeedbackPlayerName(player.englishName).includes(query));
  return matches.length === 1 ? matches[0] : null;
}

function feedbackPlayerResults(player) {
  const medalDetails = [["金", player.goldDetails], ["银", player.silverDetails], ["铜", player.bronzeDetails]];
  const rows = medalDetails.flatMap(([medal, value]) => String(value || "").split("\n").filter(Boolean).map((item) => `<li><b>${medal}</b><span>${escapeHtml(item)}</span></li>`));
  return `<div class="feedback-medal-summary">金 ${player.gold} · 银 ${player.silver} · 铜 ${player.bronze}</div><ul class="feedback-result-list">${rows.join("")}</ul>`;
}

function updateFeedbackNameRow(row, allowUnique = false) {
  const playerInput = row.querySelector(".feedback-player-input");
  const chineseInput = row.querySelector(".feedback-chinese-input");
  const resultCell = row.querySelector(".feedback-player-results");
  const player = matchFeedbackPlayer(playerInput.value, allowUnique);
  playerInput.setCustomValidity("");
  if (!player) {
    row.dataset.player = "";
    resultCell.innerHTML = playerInput.value.trim() ? `<span class="feedback-match-hint">请从建议名单中选择姓名拼音</span>` : `<span class="feedback-match-hint">选择后自动显示获奖成绩</span>`;
    return null;
  }
  if (allowUnique) playerInput.value = player.englishName;
  if (row.dataset.player !== player.englishName) chineseInput.value = player.bestChineseName || "";
  row.dataset.player = player.englishName;
  resultCell.innerHTML = feedbackPlayerResults(player);
  return player;
}

function addFeedbackNameRow() {
  const row = document.createElement("tr");
  row.className = "feedback-name-row";
  row.innerHTML = `<td><input class="feedback-player-input" type="text" list="feedback-player-options" maxlength="100" autocomplete="off" placeholder="输入姓名拼音" aria-label="WBF姓名拼音" /></td><td class="feedback-player-results"><span class="feedback-match-hint">选择后自动显示获奖成绩</span></td><td><input class="feedback-chinese-input" type="text" maxlength="40" autocomplete="off" placeholder="填写中文姓名" aria-label="中文姓名" /></td><td><button class="feedback-remove-name" type="button" aria-label="删除这一行">×</button></td>`;
  $("#feedback-name-rows").append(row);
  const playerInput = row.querySelector(".feedback-player-input");
  playerInput.addEventListener("input", () => updateFeedbackNameRow(row));
  playerInput.addEventListener("change", () => updateFeedbackNameRow(row, true));
  row.querySelector(".feedback-chinese-input").addEventListener("input", (event) => event.currentTarget.setCustomValidity(""));
  row.querySelector(".feedback-remove-name").addEventListener("click", () => {
    const rows = $$("#feedback-name-rows .feedback-name-row");
    if (rows.length === 1) {
      row.dataset.player = "";
      playerInput.value = "";
      row.querySelector(".feedback-chinese-input").value = "";
      updateFeedbackNameRow(row);
    } else row.remove();
  });
  return row;
}

function resetFeedbackNameRows() {
  $("#feedback-name-rows").innerHTML = "";
  addFeedbackNameRow();
}

function syncFeedbackType() {
  const isNameFeedback = $("#feedback-type").value === "name";
  $("#feedback-name-section").hidden = !isNameFeedback;
  $("#feedback-subject-field").hidden = isNameFeedback;
  $("#feedback-subject").required = !isNameFeedback;
  $("#feedback-details").required = !isNameFeedback;
  $("#feedback-details-label").textContent = isNameFeedback ? "补充说明（选填）" : "详细说明";
  $("#feedback-details").placeholder = isNameFeedback ? "可补充资料出处、同届比赛或搭档等判断依据。" : "请说明具体记录、建议修改内容，以及判断依据。";
  $$("#feedback-name-rows input").forEach((input) => {
    input.required = isNameFeedback;
    if (!isNameFeedback) input.setCustomValidity("");
  });
}

function collectFeedbackNameCorrections() {
  const corrections = [];
  for (const row of $$("#feedback-name-rows .feedback-name-row")) {
    const playerInput = row.querySelector(".feedback-player-input");
    const chineseInput = row.querySelector(".feedback-chinese-input");
    const player = updateFeedbackNameRow(row, true);
    playerInput.setCustomValidity(player ? "" : "请从建议名单中选择一位WBF选手");
    chineseInput.setCustomValidity(chineseInput.value.trim() ? "" : "请填写中文姓名");
    if (!playerInput.reportValidity() || !chineseInput.reportValidity()) return null;
    corrections.push({ player, chineseName: chineseInput.value.trim() });
  }
  return corrections.length ? corrections : null;
}

function setupFeedbackForm() {
  const form = $("#feedback-form");
  const submitButton = form.querySelector('button[type="submit"]');
  const status = $("#feedback-status");

  $("#feedback-player-options").innerHTML = DATA.players.map((player) => `<option value="${escapeHtml(player.englishName)}">金${player.gold} 银${player.silver} 铜${player.bronze}</option>`).join("");
  resetFeedbackNameRows();
  syncFeedbackType();
  $("#feedback-type").addEventListener("change", syncFeedbackType);
  $("#feedback-add-name").addEventListener("click", () => {
    const row = addFeedbackNameRow();
    syncFeedbackType();
    row.querySelector(".feedback-player-input").focus();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const type = $("#feedback-type").value;
    const typeLabel = FEEDBACK_TYPE_LABELS[type];
    const corrections = type === "name" ? collectFeedbackNameCorrections() : [];
    if (type === "name" && !corrections) return;
    const subject = type === "name" ? `中文姓名补充/更正（${corrections.length}人）` : $("#feedback-subject").value.trim();
    const details = $("#feedback-details").value.trim();
    const name = $("#feedback-name").value.trim() || "匿名访客";
    const source = $("#feedback-source").value.trim() || "未填写";
    const email = $("#feedback-email").value.trim();
    const pageUrl = window.location.href;
    const correctionText = corrections.map(({ player, chineseName }, index) => `${index + 1}. ${player.englishName} → ${chineseName}（现有奖牌：金${player.gold}、银${player.silver}、铜${player.bronze}）`).join("\n");
    const feedbackBody = type === "name" ? ["姓名对应：", correctionText, "", `补充说明：${details || "未填写"}`] : [`简要标题：${subject}`, "", "详细说明：", details];
    const payload = {
      access_key: "adcd238c-9845-4229-9af8-6a3cd7a54dd8",
      subject: `[WBF奖牌档案反馈｜${typeLabel}] ${subject}`,
      from_name: "中国桥牌世界奖牌档案",
      name,
      message: [`反馈类型：${typeLabel}`, "", ...feedbackBody, "", `资料链接：${source}`, `反馈人：${name}`, `联系邮箱：${email || "未填写"}`, `提交页面：${pageUrl}`].join("\n"),
      feedback_type: typeLabel,
      feedback_title: subject,
      source_url: source,
      page_url: pageUrl,
      botcheck: $("#feedback-botcheck").checked ? "spam" : "",
    };
    if (email) payload.email = email;

    submitButton.disabled = true;
    submitButton.textContent = "正在提交…";
    status.dataset.state = "pending";
    status.textContent = "正在发送反馈，请稍候。";

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) throw new Error(result.message || "提交未成功");
      form.reset();
      resetFeedbackNameRows();
      syncFeedbackType();
      status.dataset.state = "success";
      status.textContent = "感谢反馈！内容已经成功提交。";
    } catch (error) {
      status.dataset.state = "error";
      status.textContent = `提交失败：${error.message || "请稍后重试。"}`;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "提交反馈";
    }
  });
}

summary();latestRows();drawChart();render('event');render('player');methodology();setupFeedbackForm();
if(location.hash)requestAnimationFrame(()=>gotoSection(location.hash.slice(1),false));
