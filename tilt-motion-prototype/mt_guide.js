/* M!E! guided first open + skill paths for the tools (Omo, Oct 14 2026).
   1. Guided first open: the first time a child opens a tool, a character coach mark points at the one thing to do, on a light
      purple haze (the Oct 4 MathGlasses guide look). Three marks, one at a time, each only when its moment comes:
        start (the tool's first tip, on the main control) · save (once there is something to keep) · tips (where Tool tips live).
      A tap anywhere puts the mark away (the tap still does its job). Once per tool and grade; in the app, once per child per tool.
   2. Skill paths (Omo, Oct 14): ☰ → Tool tips lists the tool's skills, basic → advanced, only the ones open at the child's grade.
      Every skill stays open; the next one is highlighted. "Show me" runs a walkthrough on the real screen: each step points at a
      real control and moves on only when the child has done it (the guide never does it for them); ✕ stops. The walk ends with
      the character's question (never the answer) and a ✓. Finishing every skill earns the tool's patch badge. Progress is kept per
      child per tool (here: localStorage 'mtg_skills', with titles in 'mtg_catalog' so the parent view can list what was tried).
   TK–1 marks and steps are read aloud. All tools are unlocked, so there is no order between tools.
   Usage: MTG.init({dev, key:()=>'snap|'+grade, read:()=>isTK1, steps:[{id, who, text, target, when, ready, wait}],
          path:{rungs:()=>[{id, who:'char', title, ask, start(), steps:[{t, target, done}]}], who:(rung)=>avatarHTML,
                badge:{name, icon, i}, close:()=>closeTheSheet()}, speak:(text)=>{}, ignore:'selector'}).
          MTG.pathHTML() → the Tool tips sheet body.  MTG.reset() forgets the current key's first-open marks. */
(function(){
"use strict";
const CSS=`
.mtg-haze{position:absolute;inset:0;z-index:60;background:rgba(117,59,189,.22);pointer-events:none;animation:mtgin .25s ease-out}
.mtg-haze.tour{background:rgba(117,59,189,.12)}
.mtg-tip{position:absolute;left:14px;right:14px;z-index:62;display:flex;gap:10px;align-items:center;background:#fff;color:#1F1A33;border-radius:12px 22px 14px 20px;padding:12px 14px;box-shadow:2px 3px 0 rgba(34,22,63,.28),0 8px 22px rgba(20,16,36,.25);cursor:pointer;font:700 18px/1.3 var(--fb,"Source Sans 3",sans-serif);text-align:left;animation:mtgin .25s ease-out}
.mtg-tip.tk{font:700 19px/1.25 var(--fb,Andika,"Source Sans 3",sans-serif)}
.mtg-tip.na,.mtg-haze.na{animation:none}
.mtg-tip.free{bottom:112px}
.mtg-tip.tour,.mtg-tip.ask{cursor:default}
.mtg-tip.ask{background:#FFF6CC}.mtg-tip.ask:after{display:none}
.mtg-tip .mtg-hs{width:48px;height:48px;flex:none;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center}
.mtg-tip .mtg-hs>*{width:48px!important;height:48px!important;margin:0!important}
.mtg-tip .mtg-hs img{width:100%;height:100%;object-fit:cover;border-radius:50%}
.mtg-tip .mtg-t{flex:1;min-width:0}
.mtg-tip .mtg-dots{display:flex;gap:4px;margin-top:6px}.mtg-tip .mtg-dots i{width:8px;height:8px;border-radius:50%;background:#D8CFF5}.mtg-tip .mtg-dots i.on{background:#753BBD}
.mtg-tip button{flex:none;width:44px;height:44px;border-radius:50%;border:0;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.mtg-tip .mtg-rd{background:#FFDF58;color:#4A25AA}
.mtg-tip .mtg-stop{background:#fff;color:#1F1A33;border:1.5px solid #E4E0EE;box-shadow:0 1px 4px rgba(34,22,63,.16)}
.mtg-tip .mtg-ok{width:52px;height:52px;background:#00B140;color:#fff;box-shadow:1.5px 2.5px 3px rgba(34,22,63,.25)}
.mtg-tip button svg{width:24px;height:24px}.mtg-tip .mtg-ok svg{width:28px;height:28px}
.mtg-tip .mtg-pt{width:64px;height:64px;flex:none}.mtg-tip .mtg-pt svg{width:100%;height:100%;display:block}
.mtg-tip:after{content:"";position:absolute;left:var(--ax,50%);width:16px;height:16px;background:#fff;transform:translateX(-50%) rotate(45deg);border-radius:3px}
.mtg-tip.up:after{top:-7px}.mtg-tip.dn:after{bottom:-7px}.mtg-tip.free:after{display:none}
@keyframes mtgpz{0%{box-shadow:0 0 0 0 rgba(255,223,88,.95),0 0 0 3px #FFDF58}70%{box-shadow:0 0 0 16px rgba(255,223,88,0),0 0 0 3px #FFDF58}100%{box-shadow:0 0 0 0 rgba(255,223,88,0),0 0 0 3px #FFDF58}}
.mtg-pulse{animation:mtgpz 1.5s ease-out infinite!important}
.mtg-lift{z-index:61!important}
@keyframes mtgin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
/* the skill path inside the Tool tips sheet */
.mtg-path{display:flex;flex-direction:column;gap:8px}
.mtg-bdg{display:flex;align-items:center;gap:10px;background:#F7F4FF;border-radius:10px 18px 12px 16px;padding:8px 12px}
.mtg-bdg .mtg-pt{width:56px;height:56px;flex:none}.mtg-bdg .mtg-pt svg{width:100%;height:100%;display:block}
.mtg-bdg:not(.got) .mtg-pt{opacity:.45;filter:grayscale(.6)}
.mtg-bdg .mtg-bt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;font:600 15px var(--fb,"Source Sans 3",sans-serif);color:#4E4866}
.mtg-bdg b{font:700 18px var(--ft,Fredoka,sans-serif);color:#1F1A33}
.mtg-bar{display:block;height:8px;border-radius:999px;background:#E4E0EE;overflow:hidden}.mtg-bar>i{display:block;height:100%;background:#00B140;border-radius:999px}
.mtg-sk{display:flex;align-items:center;gap:10px;background:#fff;border:2px solid #EEEAF6;border-radius:10px 18px 12px 16px;padding:8px 8px 8px 10px;box-shadow:1.5px 2.5px 3px rgba(34,22,63,.12)}
.mtg-sk.next{border-color:#FFDF58;background:#FFFBEA}
.mtg-sk .mtg-n{width:26px;height:26px;flex:none;border-radius:50%;background:#EEEAF6;color:#4A25AA;display:flex;align-items:center;justify-content:center;font:700 15px var(--fb,"Source Sans 3",sans-serif)}
.mtg-sk.done .mtg-n{background:#00B140;color:#fff}.mtg-sk .mtg-n svg{width:16px;height:16px}
.mtg-sk .mtg-av{width:40px;height:40px;flex:none;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center}
.mtg-sk .mtg-av>*{width:40px!important;height:40px!important;margin:0!important;font-size:14px}.mtg-sk .mtg-av img{width:100%;height:100%;object-fit:cover;border-radius:50%}
.mtg-sk .mtg-st{flex:1;min-width:0;font:700 17px/1.25 var(--fb,"Source Sans 3",sans-serif);color:#1F1A33}
.mtg-sk .mtg-go{flex:none;display:flex;align-items:center;gap:4px;min-height:44px;padding:0 12px 0 10px;border:0;border-radius:9px 15px 10px 14px;background:#1D9E75;color:#fff;font:700 15px var(--fb,"Source Sans 3",sans-serif);cursor:pointer;box-shadow:1.5px 2.5px 3px rgba(34,22,63,.2)}
.mtg-sk.done .mtg-go{background:#fff;color:#17706B;border:1.5px solid #CFE9E1}
.mtg-sk .mtg-go svg{width:18px;height:18px}
.mtg-sk .mtg-rds{flex:none;width:40px;height:40px;border-radius:50%;border:0;background:#FFDF58;color:#4A25AA;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.mtg-sk .mtg-rds svg{width:22px;height:22px}
@media (prefers-reduced-motion:reduce){.mtg-haze,.mtg-tip{animation:none}.mtg-pulse{animation:none!important;box-shadow:0 0 0 4px #FFDF58!important}}`;
const SVG=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const SPK=SVG('<path d="M4 9.5h3.5L13 5v14l-5.5-4.5H4z"/><path d="M16.5 9a4 4 0 0 1 0 6"/>'),XX=SVG('<path d="M6 6l12 12M18 6L6 18"/>'),OK=SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
 PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
/* Dec 3 prototype: first-open marks are remembered for the whole visit to the prototype page (switching tools or grades
   reloads the phone frame), and come back only when the page is reloaded */
const SEEN=(()=>{try{const P=window.parent;if(P&&P!==window&&P.document){if(!P.__mtgSeen)P.__mtgSeen=new P.Set();return P.__mtgSeen}}catch(e){}return new Set()})();
let C=null,seen=SEEN,cur=null,curKey='',tip=null,haze=null,tgt=null,lifted=null,timer=0,pend=null,spoken='',busy=false,T=null,tview='';
/* progress: finished skills, kept per child per tool and grade (key 'snap|3@s2') */
const PK='mtg_skills',CK='mtg_catalog';let DONE=new Set();try{DONE=new Set(JSON.parse(localStorage.getItem(PK)||'[]'))}catch(e){}
function store(){try{localStorage.setItem(PK,JSON.stringify([...DONE]))}catch(e){}}
function catalog(rs){try{const c=JSON.parse(localStorage.getItem(CK)||'{}');c[C.key()]={badge:C.path.badge.name,icon:C.path.badge.icon,skills:rs.map(r=>({id:r.id,title:val(r.title)}))};localStorage.setItem(CK,JSON.stringify(c))}catch(e){}}
const val=x=>typeof x==='function'?x():x,safe=f=>{try{return !!f()}catch(e){return false}};
function css(){if(document.getElementById('mtg-css'))return;const s=document.createElement('style');s.id='mtg-css';s.textContent=CSS;document.head.appendChild(s)}
function k(id){return curKey+'#'+id}
const sk=id=>C.key()+'@'+id;
/* the target counts only when it is on screen and nothing (a sheet, a menu) covers its middle */
function open(el){if(!el||!el.isConnected||el.disabled)return false;const r=el.getBoundingClientRect();if(r.width<4||r.height<4)return false;
 const d=C.dev.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;if(x<d.left||x>d.right||y<d.top||y>d.bottom)return false;
 if(x<0||y<0||x>innerWidth||y>innerHeight)return true; /* scrolled out of view on the prototype page: can't test cover */
 const hit=document.elementFromPoint(x,y);return !!hit&&(hit===el||el.contains(hit)||(hit.closest&&hit.closest('.mtg-tip')))}
/* Dec 7: a step marked any:true (the per-mode tips) may show out of order, as soon as its moment comes; the rest keep their order */
function next(){try{curKey=C.key()}catch(e){return null}for(const s of C.steps){if(!s.any||seen.has(k(s.id)))continue;let ok=false;try{ok=!s.when||s.when()}catch(e){}if(ok)return s}for(const s of C.steps){if(s.any||seen.has(k(s.id)))continue;return s}return null}
function unmark(){if(tgt){tgt.classList.remove('mtg-pulse');tgt.style.animationDelay=''}if(lifted){lifted.el.classList.remove('mtg-lift');if(lifted.pos)lifted.el.style.position='';(lifted.up||[]).forEach(([x,z])=>{x.style.zIndex=z});lifted=null}tgt=null}
/* the pulse keeps one rhythm even when a tool redraws the target many times a second (Voice while recording) */
function mark(el){unmark();tgt=el;el.style.animationDelay='-'+Math.round(performance.now()%1500)+'ms';el.classList.add('mtg-pulse');const st=getComputedStyle(el).position;lifted={el,pos:st==='static',up:[]};if(st==='static')el.style.position='relative';el.classList.add('mtg-lift');
 /* a target inside a layered box (a sheet with its own z-index) can't rise above the haze by itself, so that box rises with it */
 for(let p=el.parentElement;p&&p!==C.dev;p=p.parentElement){const z=getComputedStyle(p).zIndex;if(z!=='auto'&&+z<61){lifted.up.push([p,p.style.zIndex]);p.style.zIndex='61'}}}
function clear(keepCur){if(tip)tip.remove();if(haze)haze.remove();tip=haze=null;unmark();if(!keepCur)cur=null}
function say(t){t=String(t).replace(/<[^>]+>/g,'');if(C.speak){try{C.speak(t)}catch(e){}return}try{const u=new SpeechSynthesisUtterance(t);u.rate=.92;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function place(el){const d=C.dev.getBoundingClientRect(),r=el.getBoundingClientRect();const below=(r.top+r.height/2-d.top)<d.height*.55;
 tip.classList.remove('free');tip.classList.toggle('up',below);tip.classList.toggle('dn',!below);tip.style.top=tip.style.bottom='';
 if(below)tip.style.top=Math.round(r.bottom-d.top+14)+'px';else tip.style.bottom=Math.round(d.bottom-r.top+14)+'px';
 const tr=tip.getBoundingClientRect();const ax=Math.max(24,Math.min(tr.width-24,r.left+r.width/2-tr.left));tip.style.setProperty('--ax',ax+'px')}
function free(){tip.classList.remove('up','dn');tip.classList.add('free');tip.style.top='';tip.style.bottom=''}
function bubble(cls,inner,again){if(tip)tip.remove();if(haze)haze.remove();
 haze=document.createElement('div');haze.className='mtg-haze'+(T?' tour':'')+(again?' na':'');haze.setAttribute('aria-hidden','true');
 tip=document.createElement('div');tip.className='mtg-tip '+cls+(C.read&&C.read()?' tk':'')+(again?' na':'');tip.setAttribute('role','note');tip.innerHTML=inner;
 C.dev.appendChild(haze);C.dev.appendChild(tip)}
const RD=()=>C.read&&C.read()?'<button class="mtg-rd" type="button" aria-label="Read to me">'+SPK+'</button>':'';
function show(s,el){busy=true;try{
 const same=cur===k(s.id)&&tip&&tip.isConnected;if(same&&tgt===el&&el.classList.contains('mtg-pulse')){place(el);return}
 const again=cur===k(s.id);unmark();cur=k(s.id);const t=s.text();
 bubble('','<span class="mtg-hs">'+(s.who?s.who():'')+'</span><span class="mtg-t">'+t+'</span>'+RD(),again);
 mark(el);place(el);
 if(C.read&&C.read()&&spoken!==k(s.id)){spoken=k(s.id);say(t)}
}finally{setTimeout(()=>{busy=false},0)}}

/* ---------- skill-path walkthroughs ---------- */
function rungs(){try{return C.path?C.path.rungs():[]}catch(e){return []}}
function startTour(id){const r=rungs().find(x=>x.id===id);if(!r)return;clear();cur=null;pend=null;
 /* a child who opens Tool tips has found them: the first-open marks for this tool are no longer needed */
 try{curKey=C.key();C.steps.forEach(s=>seen.add(k(s.id)))}catch(e){}
 T={r,i:0,key:C.key(),ask:false,fin:false};tview='';spoken='';try{r.start&&r.start()}catch(e){}sched(300)}
function endTour(){T=null;tview='';clear();sched(400)}
function who(){try{return C.path.who(T.r)}catch(e){return ''}}
function tourCheck(){busy=true;try{
 if(T.key!==C.key()){endTour();return}
 if(T.fin){return}
 const st=T.r.steps||[];
 /* a step the child has already done (a photo already taken, tools already open) is passed over */
 while(!T.ask&&T.i<st.length&&safe(()=>st[T.i].done())){T.i++}
 if(!T.ask&&T.i>=st.length)T.ask=true;
 if(T.ask){const v='ask';if(tview===v&&tip&&tip.isConnected)return;tview=v;unmark();const q=val(T.r.ask);
  bubble('ask','<span class="mtg-hs">'+who()+'</span><span class="mtg-t">'+q+'</span>'+RD()+'<button class="mtg-ok" type="button" aria-label="Done">'+OK+'</button>',false);free();
  if(C.read&&C.read()&&spoken!==T.r.id+':ask'){spoken=T.r.id+':ask';say(q)}return}
 const s=st[T.i],tx=val(s.t),v=T.r.id+':'+T.i+':'+tx;let el=null;try{el=s.target?s.target():null}catch(e){}const vis=el&&open(el);
 if(tview!==v||!tip||!tip.isConnected){const t=tx,n=st.length;
  bubble('tour','<span class="mtg-hs">'+who()+'</span><span class="mtg-t">'+t+(n>1?'<span class="mtg-dots" aria-hidden="true">'+st.map((_,j)=>'<i'+(j<=T.i?' class="on"':'')+'></i>').join('')+'</span>':'')+'</span>'+RD()+'<button class="mtg-stop" type="button" aria-label="Stop">'+XX+'</button>',tview===v||tview.startsWith(T.r.id+':'+T.i+':'));
  tview=v;unmark();if(C.read&&C.read()&&spoken!==v){spoken=v;say(t)}}
 if(vis){if(tgt!==el)mark(el);place(el)}else{unmark();free()}
}finally{setTimeout(()=>{busy=false},0)}}
function finish(){const r=T.r;DONE.add(sk(r.id));store();const rs=rungs();catalog(rs);T.fin=true;
 const all=rs.length&&rs.every(x=>DONE.has(sk(x.id)));
 if(all&&C.path.badge){const b=C.path.badge,p=window.MTA5&&MTA5.patch?MTA5.patch(b.icon,b.i||0):'';const line=b.name+' patch: yours! Every '+(b.tool||'')+' skill, tried.';
  unmark();bubble('ask','<span class="mtg-pt">'+p+'</span><span class="mtg-t">'+line.replace('Every  skill','Every skill')+'</span><button class="mtg-ok" type="button" aria-label="Done">'+OK+'</button>',false);free();
  if(C.read&&C.read())say(line);T.badge=true;return}
 endTour()}
function pathHTML(){const rs=rungs();if(!rs.length)return '';catalog(rs);const tk=C.read&&C.read();
 const dn=rs.filter(r=>DONE.has(sk(r.id))).length,nx=rs.find(r=>!DONE.has(sk(r.id))),b=C.path.badge||{},got=dn===rs.length;
 const p=window.MTA5&&MTA5.patch?MTA5.patch(b.icon,b.i||0):'';
 return '<div class="mtg-path"><div class="mtg-bdg'+(got?' got':'')+'"><span class="mtg-pt">'+p+'</span><span class="mtg-bt"><b>'+(b.name||'')+'</b><span>'+(got?'Patch earned':dn+' of '+rs.length+' skills')+'</span><i class="mtg-bar"><i style="width:'+Math.round(100*dn/rs.length)+'%"></i></i></span></div>'+
  rs.map((r,i)=>{const d=DONE.has(sk(r.id)),t=val(r.title);return '<div class="mtg-sk'+(d?' done':'')+(r===nx?' next':'')+'"><span class="mtg-n">'+(d?OK:i+1)+'</span><span class="mtg-av">'+(C.path.who?C.path.who(r):'')+'</span><span class="mtg-st">'+t+'</span>'+
   (tk?'<button class="mtg-rds" type="button" data-mtg-say="'+i+'" aria-label="Read to me">'+SPK+'</button>':'')+'<button class="mtg-go" type="button" data-mtg-go="'+r.id+'">'+PLAY+(d?'Again':'Show me')+'</button></div>'}).join('')+'</div>'}

function check(){timer=0;if(!C||!C.dev.isConnected)return;let off=false;try{off=C.off&&C.off()}catch(e){off=true}if(off){if(tip||tgt)clear();return}
 if(T){tourCheck();return}
 const s=next();if(!s){if(tip||tgt)clear();return}
 let ok=false,el=null;try{ok=!s.when||s.when();el=ok?s.target():null}catch(e){ok=false}
 if(!ok||!open(el)){pend=null;if(cur===k(s.id)&&tip&&tip.isConnected&&el&&el.isConnected)return;if(tip||tgt)clear();return}
 /* wait a moment so a mark never flashes during a screen change; ready() = the child has done the thing, so the mark comes quickly */
 let w=350;try{w=s.ready&&s.ready()?350:(s.wait||350)}catch(e){}
 if(cur===k(s.id)||(pend&&pend.id===k(s.id)&&Date.now()-pend.t>w)){pend=null;show(s,el)}else{if(!pend||pend.id!==k(s.id))pend={id:k(s.id),t:Date.now()};sched(Math.min(w,1000)+30)}}
function sched(ms){if(timer)clearTimeout(timer);timer=setTimeout(check,ms||60)}
function init(cfg){C=cfg;C.steps=C.steps||[];css();
 /* ignore: a selector for parts that redraw all the time (a live dial); their changes don't count */
 new MutationObserver(r=>{if(busy)return;if(C.ignore&&!r.some(x=>{const n=x.target.nodeType===1?x.target:x.target.parentElement;return !(n&&n.closest&&n.closest(C.ignore))}))return;sched()}).observe(C.dev,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
 C.dev.addEventListener('click',e=>{const c=s=>e.target.closest&&e.target.closest(s),stop=()=>{e.stopPropagation();e.preventDefault()};
  /* skill path: Show me starts a walkthrough; the sheet's speaker reads the skill */
  const go=c('[data-mtg-go]');if(go){stop();try{C.path.close&&C.path.close()}catch(x){}startTour(go.getAttribute('data-mtg-go'));return}
  const rs=c('[data-mtg-say]');if(rs){stop();const r=rungs()[+rs.getAttribute('data-mtg-say')];if(r)say(val(r.title));return}
  if(T){if(c('.mtg-rd')){stop();say(T.ask?val(T.r.ask):val((T.r.steps[T.i]||{}).t||''));return}
   if(c('.mtg-stop')){stop();endTour();return}
   if(c('.mtg-ok')){stop();if(T.badge){endTour();return}finish();return}
   if(c('.mtg-tip'))stop();
   sched(250);return} /* during a walkthrough taps do their own job; the step moves on when it is done */
  if(!cur)return;if(c('.mtg-rd')){stop();const s=C.steps.find(x=>k(x.id)===cur);if(s)say(s.text());return}
  seen.add(cur);const onTip=c('.mtg-tip');clear();if(onTip)stop();sched(450)},true);
 window.addEventListener('resize',()=>sched());window.addEventListener('scroll',()=>{if(tip&&tgt)place(tgt);else sched(200)},true);sched(500);
 /* some changes (strokes on a canvas, a sensor) touch no page element, so look again: every 0.4 s in a walkthrough, else every second */
 let n=0;setInterval(()=>{n++;if(!T&&n%3)return;if(tip&&tgt&&tgt.isConnected){busy=true;try{place(tgt)}finally{busy=false}}let off=false;try{off=C.off&&C.off()}catch(e){off=true}if(!timer&&!off&&(T||next()))check()},400)}
/* the save and tips lines every tool shares (TK–1 shorter); from a MathTrail station the work goes to the station, not the journal */
const LINES={save:tk=>window.MTO&&MTO.svPin?(tk?'Tap Save to keep it!':'Save it to keep it with this station.'):(tk?'Tap Save to keep it in your MathJournal!':'Save it to your MathJournal.'),
 tips:tk=>tk?'More tips are in here!':'More tips live in this menu, any time you want them.'};
window.MTG={init,lines:LINES,pathHTML,tour:startTour,touring:()=>!!T,check:()=>sched(),
 /* refresh(): a tool that just redrew its screen calls this so the mark lands on the new element in the same frame */
 refresh(){if(!C||busy)return;try{if(T)tourCheck();else if(cur&&tip){const s=C.steps.find(x=>k(x.id)===cur);const el=s&&s.target();if(el&&el!==tgt&&el.isConnected){busy=true;try{mark(el);place(el)}finally{busy=false}}}}catch(e){}},
 reset(){if(!C)return;const p=C.key()+'#';[...seen].forEach(x=>{if(x.startsWith(p))seen.delete(x)});spoken='';clear();sched(300)},seen:()=>[...seen],skills:()=>[...DONE]};
})();
