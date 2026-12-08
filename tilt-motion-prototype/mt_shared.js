/* Shared sheet, menu and activity-card builders for Tilt Meter and Motion Math (same product, same parts). */
(function(){
  const X='<svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13" stroke="#22163F" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const CAR='<svg class="car" viewBox="0 0 12 12"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const icon=n=>`<span class="mt-i">${window.MTA5&&MTA5.has(n)?MTA5.svg(n):''}</span>`;
  function sheet(host,o){ // o:{title,html,onClose,cls}
    close(host,true);
    const w=document.createElement('div');w.className='mt-shw';
    w.innerHTML=`<div class="mt-scrim"></div><div class="mt-sheet ${o.cls||''}">${o.title!=null?`<div class="mt-shh"><h3>${o.title}</h3><button class="mt-x" aria-label="Close">${X}</button></div>`:''}${o.html}</div>`;
    host.appendChild(w);
    const done=()=>{close(host);o.onClose&&o.onClose()};
    w.querySelector('.mt-scrim').onclick=done;const x=w.querySelector('.mt-x');if(x)x.onclick=done;
    w._done=done;return w;
  }
  function close(host){host.querySelectorAll('.mt-shw').forEach(e=>e.remove())}
  // groups: [{rows:[{k,icon,name,sub,on,disabled,ct}]}]
  function list(groups){return groups.map(g=>`${g.head?`<div class="mt-h4">${g.head}</div>`:''}<div class="mt-group">${g.rows.map(r=>`<button class="mt-row ${r.on?'on':''}" data-k="${r.k}" ${r.disabled?'disabled':''}>${icon(r.icon)}<span>${r.name}${r.sub?`<small>${r.sub}</small>`:''}</span>${r.ct?`<span class="ct">${r.ct}</span>`:''}${r.on?`<span class="mt-chk">${icon('check')}</span>`:''}</button>`).join('')}</div>`).join('')}
  // sections: [{head, items:[{tag,tagc,av(html),title,desc,on,i}]}]
  function acts(sections){return sections.map(s=>`<div class="mt-h4">${s.head}</div>${s.items.map(a=>`<button class="mt-act ${a.on?'on':''}" data-i="${a.i}">${(a.tags||[]).map(t=>`<span class="mt-tag ${t[1]||''}">${t[0]}</span>`).join('')}<div class="mt-at">${a.av||''}<span>${a.title}</span></div>${a.desc?`<p class="mt-ad">${a.desc}</p>`:''}</button>`).join('')}`).join('')}
  function header(o){ // o:{backIcon,icon,title}
    return `<div class="mt-hdr"><button class="mt-back" aria-label="Back"><svg class="arr" viewBox="0 0 24 24"><path d="M20 12H5m6-6-6 6 6 6" fill="none" stroke="#4B2BA8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${icon(o.backIcon)}</button><h4 class="mt-title">${icon(o.icon)}${o.title}</h4><button class="mt-menu" aria-label="Menu"><i></i></button></div>`}
  function pill(o){return `<button class="mt-pill" ${o.free===false?'disabled':''}>${icon(o.icon)}${o.name}${o.free===false?'':CAR}</button><span class="mt-sub">${o.sub||''}</span>`}
  window.MTS={sheet,close,list,acts,header,pill,icon,CAR};
})();
