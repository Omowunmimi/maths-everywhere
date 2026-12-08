/* Motion Math: the audit's ideas on top of Motion Math's own code.
   Shared header, "Walk ▾", menu, activities, Meet your step first, optional guess, eyes-up walk, result picture. */
(function(){
  document.body.classList.add('mmskin');
  const dev=document.getElementById('dev');
  const host=document.createElement('div');host.className='mmhost';document.body.appendChild(host);
  const I=MTS.icon,S=()=>window.MMX?MMX.st():null,num=()=>window.MMX?MMX.gn():3;
  const fire=(act,data)=>{const b=document.createElement('button');b.dataset.act=act;Object.assign(b.dataset,data||{});b.style.display='none';dev.appendChild(b);b.click();b.remove()};
  const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
  let own=null, hadRes=false, buzzed=false;
  window.MMG=null; // optional free-walk guess {g,u}
  function kinds(){const n=num();return {
    walk:{name:'Walk',icon:'walker',sub:n<2?'Count your steps':n<3?'How far did you go?':n<6?'How far, how long?':'How fast did you go?'},
    place:{name:'In place',icon:'runner',sub:n<6?'Walk without going anywhere':'Steps per minute'},
    hop:{name:'Hop',icon:'rabbit',sub:n<2?'Count your hops':'Count hops and how far'}}}
  const curOv=()=>host.querySelector('.mt-shw');
  function open(key,o,still){document.body.classList.add('mm-sheet');const w=MTS.sheet(host,o);w.dataset.key=key;if(still)w.classList.add('still');return w}
  function moveSheet(still){const K=kinds(),A=S();
    const w=open('move',{title:'Ways to move',html:MTS.list([{rows:Object.entries(K).map(([k,o])=>({k,icon:o.icon,name:o.name,sub:o.sub,on:A.move===k}))}]),onClose:()=>{own=null}},still);
    w.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{own=null;MTS.close(host);window.MMG=null;fire('move',{v:b.dataset.k})})}
  // doc Motion #4: Meet your step comes first (TK–1: the count check)
  function steps10(){let s='';for(let i=0;i<10;i++){const x=14+i*30,y=i%2?30:16;s+=`<g transform="translate(${x} ${y}) rotate(${i%2?8:-8})"><ellipse cx="0" cy="6" rx="6" ry="9" fill="${i%2?'#9CC9A9':'#3F8F5B'}"/><circle cx="-4" cy="-5" r="2" fill="${i%2?'#9CC9A9':'#3F8F5B'}"/><circle cx="0" cy="-6" r="2" fill="${i%2?'#9CC9A9':'#3F8F5B'}"/><circle cx="4" cy="-5" r="1.8" fill="${i%2?'#9CC9A9':'#3F8F5B'}"/></g>`}
    return `<svg viewBox="0 0 310 66" class="mm-ten">${s}<line x1="6" y1="56" x2="304" y2="56" stroke="#EBA63F" stroke-width="4" stroke-linecap="round"/><line x1="6" y1="49" x2="6" y2="63" stroke="#EBA63F" stroke-width="4" stroke-linecap="round"/><line x1="304" y1="49" x2="304" y2="63" stroke="#EBA63F" stroke-width="4" stroke-linecap="round"/></svg>`}
  // doc Motion #4: Meet your step comes first (TK–1: the count check)
  function meetSheet(still){const young=num()<2;
    const w=open('meet',{title:null,cls:'mm-meet',html:`<div class="mm-hero">${MMX.av('liwei')}<div><h3>${young?'Who counts better?':'Meet your step!'}</h3><p>${young?'You or the phone? Walk 10 steps and count out loud with me.':'Walk 10 normal steps. Then measure how far you went, and I’ll know how long your stride is.'}</p></div></div>${steps10()}
      <ul class="mm-why"><li>${I('foot')}<span>${young?'Count out loud as you walk':'Your feet will be more exact'}</span></li><li>${I('measure')}<span>${young?'Then see the phone’s count':'Measure with Measure Up or a tape'}</span></li></ul>
      <button class="mt-btn pur wide" data-x="yes">${I('walker')}${young?'Count with me':'Yes, meet my step'}</button><button class="mt-btn out wide" data-x="later">Later</button>
      ${young?'':`<p class="mt-p mm-fine">Until then I use a typical ${MMX.lab()} step.</p>`}`,onClose:()=>{own=null}},still);
    w.querySelector('[data-x=later]').onclick=()=>{own=null;MTS.close(host)};
    w.querySelector('[data-x=yes]').onclick=()=>{MTS.close(host);if(young){own=null;fire('settings');setTimeout(()=>fire('ckopen'),30)}else{own='find';findSheet()}}}
  // doc Motion #6: the guess stays optional, before Start, standing still
  function guessUnit(){const m=MMX.mode(),A=S();return m==='hops'?'hops':(A.move==='walk'&&num()>=2)?'feet':'steps'}
  function guessSheet(still){const u=guessUnit();let g=(window.MMG&&MMG.g)||(u==='feet'?30:20);const st=u==='feet'?5:(num()<2?1:5);
    const w=open('guess',{title:'Make a guess',html:`<p class="mt-p">How many ${u}? Guess before you start. You can skip this.</p><div class="mm-step"><button data-d="-1">−</button><output>${g}</output><button data-d="1">+</button><span>${u}</span></div><p class="mt-p mm-note">${I('vibrate')}I'll buzz when you reach your guess, so you can keep your eyes up.</p><button class="mt-btn amb wide" data-x="ok">${I('lock')}Lock in my guess</button><div class="mt-rb" style="justify-content:center"><button class="mt-link" data-x="skip">Skip</button></div>`,onClose:()=>{own=null}},still);
    const out=w.querySelector('output');w.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{g=Math.max(st,g+st*(+b.dataset.d));out.textContent=g});
    w.querySelector('[data-x=skip]').onclick=()=>{own=null;MTS.close(host)};
    w.querySelector('[data-x=ok]').onclick=()=>{own=null;MTS.close(host);window.MMG={g,u};buzzed=false;MMX.redraw()}}

  // Dec 4: an activity's guess is a bottom sheet that says what you are guessing (it was a card on the canvas)
  function agQuestion(a){if(a.kind==='mirror')return 'Who will take more steps?';
    const qs=(a.p||'').split(/(?<=[.?!])\s+/).filter(x=>/\?$/.test(x));return qs.length?qs[qs.length-1]:'What do you think?'}
  function agContext(a){const q=agQuestion(a);return (a.p||'').split(/(?<=[.?!])\s+/).filter(x=>x!==q&&!(a.kind==='mirror'&&/\?$/.test(x))).join(' ').trim()}
  let agV=null;
  function aguessSheet(still){const a=MMX.act(),A=S();if(!a||!a.guess){own=null;return}const e=a.guess;
    if(agV==null)agV=A.guess!=null?A.guess:e.type==='num'?e.def:null;
    let body='';
    if(a.kind==='mirror')body+=`<ol class="mm-how"><li><i>1</i>${I('child_s2')}<span>You walk</span></li><li><i>2</i>${I('person_s2')}<span>${num()<1?'Your grown-up walks the same way':'Your partner walks the same path'}</span></li><li><i>3</i>${I('line_chart')}<span>See who took more steps</span></li></ol>`;
    if(e.type==='num')body+=`<div class="mm-step mm-agnum">${e.big?`<button data-d="-${e.big}">−${e.big}</button>`:''}<button data-d="-1" aria-label="Less">−</button><output>${agV}</output><button data-d="1" aria-label="More">+</button>${e.big?`<button data-d="${e.big}">+${e.big}</button>`:''}<span>${e.unit}</span></div>`;
    else if(e.type==='cho'){const pics=a.kind==='mirror'?['child_s2','person_s2']:[];body+=`<div class="mm-opts" style="--n:${e.n||2}">${e.opts.map((o,i)=>`<button class="mm-opt${agV===i?' on':''}" data-i="${i}" aria-pressed="${agV===i}">${pics[i]?I(pics[i]):''}<span>${a.kind==='mirror'&&i===1&&num()<1?'My grown-up':o}</span></button>`).join('')}</div>`}
    else body+=`<div class="mm-opts" style="--n:3">${['a','b','c'].map((k,i)=>`<button class="mm-opt g${agV===i?' on':''}" data-i="${i}">${window.graphOpt?graphOpt(k):''}<span>${k.toUpperCase()}</span></button>`).join('')}</div>`;
    const ctx=agContext(a);
    const w=open('aguess',{title:'Make a guess',cls:'mm-ag',html:`<div class="mm-aghero">${MMX.av(a.ch)}<div><h3>${agQuestion(a)}</h3>${ctx?`<p>${ctx}</p>`:''}</div></div>${body}
      <button class="mt-btn amb wide" data-x="ok" ${agV==null?'disabled':''}>${I('lock')}Lock in my guess</button><div class="mt-rb" style="justify-content:center"><button class="mt-link" data-x="skip">Skip the guess</button></div>`,onClose:()=>{own=null;agClosed=true}},still);
    w.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const mn=e.min||1,mx=e.max||999;agV=Math.min(mx,Math.max(mn,(+agV)+(+b.dataset.d)));w.querySelector('output').textContent=agV});
    w.querySelectorAll('.mm-opt').forEach(b=>b.onclick=()=>{agV=+b.dataset.i;aguessSheet(true)});
    w.querySelector('[data-x=skip]').onclick=()=>{own=null;agV=null;MTS.close(host);fire('gskip')};
    w.querySelector('[data-x=ok]').onclick=()=>{if(agV==null)return;own=null;const v=agV;agV=null;MTS.close(host);S().guess=v;fire('lock')}}
  let agLast=null,agWasLocked=false,agClosed=false;
  // Dec 4: One-Minute Walk plan is a bottom sheet (it was a card on the canvas)
  const PSUG=[['To the door and back','door'],['Down the hall','trails'],['Across the yard','parks']];
  let plClosed=false;
  function planSheet(still){const A=S(),P=A.plan;if(!P){own=null;return}
    const w=open('plan',{title:'My one-minute plan',cls:'mm-ag mm-pl',html:`<div class="mm-aghero">${MMX.av((MMX.act()||{}).ch||'liwei')}<div><h3>Plan a walk that takes one minute</h3><p>Where will you go, and how far can you get in 1:00?</p></div></div>
      <div class="mm-plh"><span class="mm-pln">1</span>Where will you walk?</div>
      <div class="mm-plw"><input data-f="pname" value="${(P.name||'').replace(/"/g,'&quot;')}" placeholder="Name your walk" aria-label="Name of my walk"></div>
      <div class="mm-plsug">${PSUG.map(([t,ic])=>`<button class="mm-plc${P.name===t?' on':''}" data-n="${t}">${I(ic)}<span>${t}</span></button>`).join('')}</div>
      <div class="mm-plh"><span class="mm-pln">2</span>How far in one minute?</div>
      <div class="mm-seg"><button class="${P.u==='steps'?'on':''}" data-u="steps">${I('foot')}Steps</button><button class="${P.u==='ft'?'on':''}" data-u="ft">${I('ruler')}Feet</button></div>
      <div class="mm-step mm-agnum"><button data-d="-10">−10</button><button data-d="-1" aria-label="Less">−</button><output>${P.v}</output><button data-d="1" aria-label="More">+</button><button data-d="10">+10</button><span>${P.u==='ft'?'feet':'steps'}</span></div>
      <button class="mt-btn amb wide" data-x="set">${I('stopwatch')}Set my plan</button>`,onClose:()=>{own=null;plClosed=true}},still);
    const inp=w.querySelector('input');inp.oninput=()=>{P.name=inp.value};
    w.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{P.name=b.dataset.n;planSheet(true)});
    w.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const u=b.dataset.u,L2=MMX.stride()||2;if(P.u!==u){P.v=u==='ft'?Math.round(P.v*L2):Math.max(1,Math.round(P.v/L2));P.u=u}planSheet(true)});
    w.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{P.v=Math.max(1,Math.min(400,P.v+(+b.dataset.d)));w.querySelector('output').textContent=P.v});
    w.querySelector('[data-x=set]').onclick=()=>{own=null;P.set=true;MTS.close(host);MMX.redraw()}}
  // Find my step: walk 10 steps -> measure (Measure Up or a tape) -> type it -> see the maths -> use it
  let F=null;
  function findSheet(still){const n=num();if(!F)F={ph:'walk',cnt:0,on:false,ft:'',inch:'',mu:false};
    const dec=n>=5,HOP=F.kind==='hop',NN=HOP?5:10,thing=HOP?'hop':'step',things=HOP?'hops':'steps';
    const T=(ph)=>`<div class="fs-steps">${[HOP?'Hop':'Walk','Measure','Check'].map((x,i)=>`<span class="${i<ph?'done':i===ph?'now':''}"><i>${i<ph?I('check'):i+1}</i>${x}</span>`).join('<b></b>')}</div>`;
    let h='';
    if(F.ph==='walk'){
      const feet=Array.from({length:NN},(_,i)=>`<i class="${i<F.cnt?'on':''}"></i>`).join('');
      h=T(0)+`<div class="fs-card"><h4>${F.on?(HOP?'Keep hopping…':'Keep walking…'):(HOP?'Hop forward 5 times':'Walk 10 normal steps')}</h4><p>${F.on?`Eyes up. I’ll buzz at ${NN}.`:(HOP?'Stand with your toes on a line. Hop forward with both feet, the way you always hop.':'Stand with your toes on a line, like a tile edge or a crack. Walk like you always do.')}</p>
        <div class="fs-count"><b>${F.cnt}</b><span>of ${NN} ${things}</span></div><div class="fs-feet${HOP?' hop':''}">${feet}</div></div>
        ${F.on?`<button class="go red wide" data-x="stop">Stop</button>`:`<button class="go pur wide" data-x="go">${I(HOP?'rabbit':'walker')}${HOP?'Start hopping':'Start walking'}</button>`}`}
    else if(F.ph==='measure'){
      h=T(1)+`<div class="fs-card"><h4>Measure your ${NN} ${things}</h4><p>Measure from the line to the back of your heel.</p>
        <button class="go gh wide" data-x="mu">${I('measure')}Measure with Measure Up</button>${F.mu?`<p class="fs-note">${I('check')}Back from Measure Up. Type what it showed.</p>`:'<p class="fs-or">or use a tape measure</p>'}
        <div class="fs-in">${dec?`<label><input inputmode="decimal" data-f="ft" value="${F.ft}" placeholder="22.5"><span>feet</span></label>`:`<label><input inputmode="numeric" data-f="ft" value="${F.ft}" placeholder="22"><span>feet</span></label><label><input inputmode="numeric" data-f="inch" value="${F.inch}" placeholder="6"><span>inches</span></label>`}</div></div>
        <button class="go pur wide" data-x="calc">See my ${thing}</button><button class="fs-link" data-x="redo">${HOP?'Hop again':'Walk again'}</button>`}
    else{
      const tot=(+F.ft||0)+(dec?0:(+F.inch||0)/12),st=tot/NN;
      const show=dec?`${(+tot).toFixed(2).replace(/\.?0+$/,'')} ÷ ${NN} = <b>${st.toFixed(2)} feet</b>`:`${F.ft||0} ft ${F.inch||0} in ÷ ${NN} ≈ <b>${Math.floor(st)} ft ${Math.round((st-Math.floor(st))*12)} in</b>`;
      h=T(2)+`<div class="fs-card fs-res"><h4>Your ${thing}</h4><div class="fs-math">${show}</div><p>${HOP?'That’s how far one of your hops goes. Hops and walking in place use it to find feet.':`That’s how far one of your steps goes. A typical ${MMX.lab()} step is ${(MMX.stride()||2).toFixed(2)} feet.`}</p></div>
        <button class="go amb wide" data-x="use">${I('check')}Use ${dec?st.toFixed(2)+' feet':Math.floor(st)+' ft '+Math.round((st-Math.floor(st))*12)+' in'} as my ${thing}</button><div class="fs-two"><button class="go gh" data-x="back">Change the number</button><button class="go gh" data-x="redo">${HOP?'Hop again':'Walk again'}</button></div>`;
      F.st=st}
    const w=open('find',{title:HOP?'Find my hop':'Find my step',html:h,onClose:()=>{own=null;F=null;stopSim()}},still);
    w.querySelectorAll('input').forEach(inp=>inp.oninput=()=>{F[inp.dataset.f]=inp.value});
    w.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const x=b.dataset.x;
      if(x==='go'){const go=()=>{F.on=true;F.cnt=0;startSim();findSheet(true)};const S=window.MMSENS;if(S&&S.real){S.ask().then(ok=>{if(!F)return;if(ok){go();return}F.on=true;F.cnt=0;F.fake=true;stopSim();simT=setInterval(stepIn,560);findSheet(true);const t=document.createElement('div');t.className='fs-toast';t.textContent='No motion sensor here, so these are pretend steps. Open Motion Math on its own to count real steps.';host.appendChild(t);setTimeout(()=>t.remove(),3600)})}else go()}
      else if(x==='stop'){F.on=false;stopSim();F.ph=F.cnt>0?'measure':'walk';findSheet(true)}
      else if(x==='mu'){F.mu=true;const t=document.createElement('div');t.className='fs-toast';t.textContent='Opening Measure Up…';host.appendChild(t);setTimeout(()=>{t.remove();findSheet(true);const i=host.querySelector('.fs-in input');i&&i.focus()},1100)}
      else if(x==='calc'){if(!(+F.ft>0)){const i=host.querySelector('.fs-in input');i&&i.focus();return}F.ph='res';findSheet(true)}
      else if(x==='back'){F.ph='measure';findSheet(true)}
      else if(x==='redo'){F={ph:'walk',cnt:0,on:false,ft:'',inch:'',mu:false,kind:F.kind};findSheet(true)}
      else if(x==='use'){const v=F.st,hp=HOP;own=null;F=null;MTS.close(host);if(hp)MMX.setHop(v);else MMX.setStep(v);const t=document.createElement('div');t.className='fs-toast';t.textContent=hp?'Your hop is saved. Hops now use your hop.':'Your step is saved. Feet now use your step.';host.appendChild(t);setTimeout(()=>t.remove(),2200)}})}
  let simT=null,lastS=0,avgM=9.8;
  function stepIn(){if(!F||!F.on)return;F.cnt++;const NN=F.kind==='hop'?5:10;if(F.cnt>=NN){F.cnt=NN;F.on=false;stopSim();buzz([120,80,120]);F.ph='measure'}findSheet(true)}
  function startSim(){stopSim();const S=window.MMSENS;if(S&&S.real){S.on(stepIn,F&&F.kind==='hop'?{min:.38,k:1.8}:{min:.3,k:1});return}simT=setInterval(stepIn,560)}
  function stopSim(){clearInterval(simT);simT=null;if(window.MMSENS)MMSENS.off(stepIn)}
  // Dec 7: Find my step and Find my hop count real steps and hops on a phone (the same detector as walks); the pretend count runs only on a computer
  const ACTICON={acts:'flag',tips:'tip',demos:'thinking',settings:'gear'};
  function menuSheet(still){
    const items=[...dev.querySelectorAll('.menu .mi')].map(b=>{const c=b.querySelector('.ct');
      const label=[...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
      return {k:b.dataset.act,icon:ACTICON[b.dataset.act]||'star',name:label||b.dataset.act,ct:c?c.textContent:''}});
    const A=S(),K=kinds(),free=A.phase==='idle'&&!MMX.act();
    const groups=[];if(free)groups.push({head:'Ways to move',rows:Object.entries(K).map(([k,o])=>({k:'mv:'+k,icon:o.icon,name:o.name,sub:o.sub,on:A.move===k}))});
    if(num()>=2)items.splice(Math.max(0,items.length-1),0,{k:'mystep',icon:'foot',name:'My step',sub:A.stepSrc?'Set to your step':'Using a typical step'});
    groups.push({head:'More',rows:items});
    const w=open('menu',{title:'Menu',html:MTS.list(groups),onClose:()=>fire('close')},still);
    w.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;MTS.close(host);
      if(k.startsWith('mv:')){fire('close');window.MMG=null;fire('move',{v:k.slice(3)})}else if(k==='mystep'){fire('close');own='meet';meetSheet()}else fire(k)})}
  function actsSheet(still){
    const L=MMX.acts(),A=S();const grp={core:'Walks',animal:'Walks',target:'Walk to a distance',extra:'More walks',zoo:'Zoo Explorer · Franklin Park Zoo',mirror:'Two walkers',dance:'Choreography Mode'};
    const secs=[];let last=null;
    L.forEach((x,i)=>{const g=x.kind==='month'?'December':(grp[x.kind]||'Walks');if(g!==last){secs.push({head:g,items:[]});last=g}
      const tab=(x.tab||'steps');const tags=[[tab[0].toUpperCase()+tab.slice(1),tab==='graph'?'p':tab==='path'?'o':'t']];
      if(x.kind==='zoo')tags.push([x.st,'z']);if(i===A.act)tags.push(['Now','n']);
      secs[secs.length-1].items.push({i,tags,av:x.ch?MMX.av(x.ch):`<span class="em">${x.e||''}</span>`,title:x.t,desc:x.p,on:i===A.act})});
    const w=open('acts',{title:'Activities',html:MTS.acts(secs)+(A.zoo?'':'<p class="mt-p">Zoo Explorer walks show up here at Franklin Park Zoo.</p>'),onClose:()=>fire('close')},still);
    w.querySelectorAll('.mt-act').forEach(b=>b.onclick=()=>{MTS.close(host);window.MMG=null;fire('pick-act',{i:b.dataset.i})})}

  // Dec 4: the Walk with a partner demo gets the tool's header (with a way back) and the character asks the question
  function demoSkin(A){if(curOv())MTS.close(host);document.body.classList.remove('mm-sheet');dev.classList.add('demo');
    if(!dev.querySelector('.mt-hdr')){const t=document.createElement('div');t.innerHTML=MTS.header({backIcon:'motion',icon:'group',title:'Walk with a partner'});const h=t.firstChild;h.classList.add('mm-dhdr');
      dev.insertBefore(h,dev.firstChild);h.querySelector('.mt-back').onclick=()=>fire('dexit');const m=h.querySelector('.mt-menu');if(m)m.remove()}
    const cv=dev.querySelector('.canvas');const qc=dev.querySelector('.qc');
    if(cv&&qc&&!dev.querySelector('.mm-say')){const rd=qc.querySelector('.rd'),tx=qc.querySelector(':scope > span');const d=document.createElement('div');d.className='mm-say';
      d.innerHTML=`${MMX.av('camila')}<div class="bub"></div>`;const bub=d.querySelector('.bub');if(rd)bub.appendChild(rd);const sp=document.createElement('span');sp.textContent=tx?tx.textContent:'';bub.appendChild(sp);cv.parentNode.insertBefore(d,cv)}}
  function demosSheet(still){const rows=[...dev.querySelectorAll('.sheet [data-act="demo"]')].map(b=>({k:b.dataset.v,icon:'group',name:(b.querySelector('b')||b).textContent,sub:(b.querySelector('.p')||{}).textContent||''}));
    const w=open('demos',{title:'Demos',html:rows.length?`<p class="mt-p">Try it with a character first. Drag your dot to walk.</p>`+MTS.list([{rows}]):`<p class="mt-p">Demos open in Grade 1.</p>`,onClose:()=>fire('close')},still);
    w.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{MTS.close(host);fire('demo',{v:b.dataset.k})})}
  // Dec 8: one character bubble that is kept between redraws, so the character's picture is never reloaded (it blinked while walking)
  let SAY=null;
  function putSay(cv,av,bub){if(!SAY){SAY=document.createElement('div');SAY.className='mm-say';SAY.innerHTML='<span class="mm-sav"></span><div class="bub"></div>'}
    if(SAY._av!==av){SAY._av=av;SAY.firstChild.innerHTML=av}if(SAY._b!==bub){SAY._b=bub;SAY.lastChild.innerHTML=bub}cv.parentNode.insertBefore(SAY,cv)}
  function skin(){
    const A=S();if(A&&A.demo){demoSkin(A);return}if(!A||A.inMJ)return;dev.classList.remove('demo');
    const n=num(),walking=A.phase==='walking',free=A.phase==='idle'&&!MMX.act();
    dev.classList.toggle('walking',walking);
    if(hadRes&&!A.res&&A.phase==='idle'){window.MMG=null}hadRes=!!A.res;
    // header: same part as Tilt Meter
    if(!dev.querySelector('.mt-hdr')){const t=document.createElement('div');t.innerHTML=MTS.header({backIcon:'journal',icon:'motion',title:'Motion'});const h=t.firstChild;
      dev.insertBefore(h,dev.firstChild);h.querySelector('.mt-back').onclick=()=>fire('back');h.querySelector('.mt-menu').onclick=()=>fire('menu')}
    const tabs=dev.querySelector('.tabs');
    if(tabs&&!dev.querySelector('.mt-mrow')){
      const K=kinds(),m=K[A.move]||K.walk;
      const r=document.createElement('div');r.className='mt-mrow';const ca=MMX.act();
      if(ca){r.classList.add('mm-actbar');r.innerHTML=`<span class="mm-ab">${ca.ch?MMX.av(ca.ch):`<span class="em">${ca.e||''}</span>`}<span><small>Activity</small><b>${ca.t}</b></span></span>${walking?'':`<button class="mm-end" aria-label="End this activity"><svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>End activity</button>`}`;
        tabs.parentNode.insertBefore(r,tabs);const eb=r.querySelector('.mm-end');if(eb)eb.onclick=()=>{own=null;agV=null;window.MMG=null;MTS.close(host);fire('endact');const t=document.createElement('div');t.className='fs-toast';t.textContent='Activity ended. Walk any way you like.';host.appendChild(t);setTimeout(()=>t.remove(),2000)}}
      else r.innerHTML=MTS.pill({icon:m.icon,name:m.name,sub:m.sub,free});
      if(!ca)
      tabs.parentNode.insertBefore(r,tabs);if(free)r.querySelector('.mt-pill').onclick=()=>{own='move';moveSheet()}}
    // doc Motion #7: Grades 1–2 see the Graph only after Stop, as a picture to look back at
    if(tabs&&(n===1||n===2)){const gb=tabs.querySelector('[data-v=graph]');if(gb&&!A.res){gb.disabled=true;gb.title='After you stop'}}
    // the character speaks above the canvas; while walking it says "eyes up"
    const cv=dev.querySelector('.canvas');
    if(cv&&!dev.querySelector('.mm-say')){
      if(walking)putSay(cv,MMX.av('liwei'),`<span>${I('eyes')}</span><span><b>Eyes up!</b> Look where you’re going.${window.MMG?' I’ll buzz at your guess.':''}</span>`);
      else{const inv=cv.querySelector('.inv');if(inv){const im=inv.querySelector('img,.av'),b=inv.querySelector('.bub');putSay(cv,im?im.outerHTML:'',b?b.innerHTML:inv.innerHTML)}}}
    // Dec 7 (Omo): no grid on the Steps screen; Path and Graph keep it
    if(cv)cv.classList.toggle('mm-nogrid',A.tab==='steps');
    // doc Motion #5: feet use a preset until the child meets their step
    const ft=dev.querySelector('.bigc .ft');
    if(ft&&n>=2&&!A.stepSrc&&A.phase==='idle'&&!dev.querySelector('.mm-pre')){const p=document.createElement('div');p.className='mm-pre';p.innerHTML=`Using a typical ${MMX.lab()} step. <button>Meet yours ›</button>`;ft.after(p);p.querySelector('button').onclick=()=>{own='meet';meetSheet()}}
    // Dec 4: activity guess sheet opens when an activity with a guess is picked (and again after Walk again)
    {const a=MMX.act(),need=a&&a.guess&&!A.locked&&A.phase==='idle'&&!A.res&&!A.first&&!A.ov;const ai=A.act;
     if(ai!==agLast){agLast=ai;agClosed=false;agV=null}
     if(agWasLocked&&!A.locked){agClosed=false;agV=null}agWasLocked=!!A.locked;
     if(need&&!agClosed&&!own&&!curOv())own='aguess';
     // the bottom button says Start walking; before the guess is locked or skipped it opens the guess sheet
     const fb=[...dev.querySelectorAll('.foot .go.pur[disabled]')].find(b=>/Guess first/.test(b.textContent));
     if(fb&&a&&a.guess&&!A.locked){fb.disabled=false;fb.lastChild.textContent='Start walking';fb.onclick=ev=>{ev.stopPropagation();own='aguess';agClosed=false;aguessSheet()}}}
    // Dec 7 (Omo: Guess first should be closer to the main button): option B, one guess row right above the bottom buttons,
    // for a free walk and for an activity. It asks the question; once guessed it shows My guess, with ✕ to remove it.
    {const foot=dev.querySelector('.foot'),a=MMX.act();
     const row=(q,val,onOpen,onClear)=>{const g=document.createElement('div');g.className='mm-grow'+(val?' set':'');
      g.innerHTML=val?`${I('lock')}<span><small>My guess</small><b>${val}</b></span>${onClear?'<button class="mm-gx" aria-label="Remove my guess">Remove</button>':''}`
        :`${I('thinking')}<span><b>${q}</b></span><span class="mm-gb">Guess ›</span>`;
      g.setAttribute('role','button');if(!val)g.onclick=onOpen;const x=g.querySelector('.mm-gx');if(x)x.onclick=e=>{e.stopPropagation();onClear()};
      foot.parentNode.insertBefore(g,foot)};
     if(foot&&!walking&&!A.res&&!dev.querySelector('.mm-grow')&&(A.phase==='idle'||A.phase==='mirror2')){
      if(!a&&free){const u=guessUnit();const q=u==='feet'?'How far will you go?':u==='hops'?'How many hops will you do?':'How many steps will you take?';
       row(q,window.MMG?MMG.g+' '+MMG.u:null,()=>{own='guess';guessSheet()},()=>{window.MMG=null;MMX.redraw()})}
      else if(a&&a.guess&&!a.minute){const set=A.locked&&!A.skipG&&A.guess!=null;
       const t=!set?null:a.guess.type==='num'?A.guess+' '+a.guess.unit:a.guess.type==='graph'?'Graph '+'ABC'[A.guess]:(a.kind==='mirror'&&A.guess===1&&num()<1?'My grown-up':a.guess.opts[A.guess]);
       row(agQuestion(a),t,()=>{if(A.locked){A.locked=false;A.skipG=false;A.guess=null}agClosed=false;own='aguess';aguessSheet()},
        A.phase==='idle'?()=>{A.locked=true;A.skipG=true;A.guess=null;MMX.redraw()}:null)}}}
    // Dec 4: One-Minute Walk plan
    {const a=MMX.act(),P=A.plan,plan=a&&a.minute&&P&&A.phase==='idle'&&!A.res;
     if(!(a&&a.minute))plClosed=false;
     if(plan&&!P.set){const cs=dev.querySelector('.canvas .cscr');if(cs&&!cs.querySelector('.mm-pl0')){cs.innerHTML=`<div class="mm-pl0">${I('stopwatch')}<b>1:00</b><p>Plan a walk that takes one minute.</p><button class="mt-btn amb">${I('edit')}Set my plan</button></div>`;cs.querySelector('button').onclick=()=>{plClosed=false;own='plan';planSheet()}}
       if(!plClosed&&!own&&!curOv()&&!A.ov)own='plan'}
     if(plan&&P.set&&cv&&!dev.querySelector('.mm-guess')){const g=document.createElement('div');g.className='mm-guess';g.innerHTML=`<span>My plan · 1:00</span><span class="mm-chip">${(P.name||'').trim()||'My walk'} · ${P.v} ${P.u==='ft'?'feet':'steps'}<button aria-label="Change my plan">${I('edit')}</button></span>`;cv.after(g);g.querySelector('button').onclick=()=>{P.set=false;plClosed=false;own='plan';MMX.redraw()}}}
    // Dec 4: between the two walks, say what just happened and what to do next
    if(A.phase==='mirror2'&&A.first&&cv){const a=MMX.act()||{},f=A.first.w,st=f&&(f.n!=null?f.n:0);const say=dev.querySelector('.mm-say');
      const ss=window.statsOf?statsOf(f).steps:st;
      const html=a.two?`<span>${I('check')}</span><span><b>${a.two[0]} done: ${ss} steps.</b> Now walk the same path again: ${a.two[1].toLowerCase()}.</span>`:`<span>${I('handoff')}</span><span><b>You took ${ss} steps!</b> Now hand the phone to your ${num()<1?'grown-up':'partner'}. They walk the same ${num()<1?'way':'path'}.</span>`;
      if(say)say.remove();putSay(cv,MMX.av(a.ch||'liwei'),html)}
    // Dec 4: each number tile carries its sticker

    // buzz when the walk reaches the guess (eyes stay up)
    if(walking&&window.MMG&&!buzzed){const c=MMX.cur();if(c){const v=MMG.u==='feet'?c.ft:c.steps;if(v>=MMG.g){buzzed=true;buzz([120,80,120])}}}
    if(!walking&&A.phase==='idle')buzzed=false;
    // result sheet: the picture of what happened
    const pic=dev.querySelector('.sheet.res .mm-pic');
    if(pic&&!pic.childElementCount){const src=cv&&(A.tab==='steps'?cv.querySelector('.trail'):cv.querySelector('svg.c'));if(src){const c=src.cloneNode(true);pic.appendChild(c);pic.classList.add(A.tab)}else pic.remove()}
    // shared sheets for the app's menu and activities
    dev.classList.toggle('ovacts',A.ov==='acts'||A.ov==='demos');
    const cur=curOv(),key=cur&&cur.dataset.key;
    if(A.ov==='findstep'){own='find';fire('close');return}
    if(A.ov==='findhop'){own='find';F={ph:'walk',cnt:0,on:false,ft:'',inch:'',mu:false,kind:'hop'};fire('close');return}
    if(A.ov==='menu'){if(key!=='menu')menuSheet()}
    else if(A.ov==='acts'){if(key!=='acts')actsSheet()}
    else if(A.ov==='demos'){if(key!=='demos')demosSheet()}
    else if(own){if(key!==own)({meet:meetSheet,move:moveSheet,guess:guessSheet,find:findSheet,aguess:aguessSheet,plan:planSheet})[own](key?true:false)}
    else if(cur)MTS.close(host);
    document.body.classList.toggle('mm-sheet',!!curOv());
  }
  setInterval(()=>document.body.classList.toggle('mm-sheet',!!curOv()),300);
  window.MMSKIN={skin};
  skin();
  // the prototype offers Meet your step every time it opens, so it can be tried again
  // Meet your step opens once per visit to the prototype page (it comes back on reload)
  const visit=(()=>{try{const P=window.parent;if(P&&P!==window&&P.document)return P}catch(e){}return window})();
  setTimeout(()=>{const A=S();if(A&&A.phase==='idle'&&!A.ov&&!own&&!visit.__mmMeetShown){visit.__mmMeetShown=true;own='meet';meetSheet()}},900);

  /* Dec 8 (Omowunmi): graph dropdowns open right under (or for the time label, right above) the button that opened them,
     and fit inside the graph card */
  (function(){const fit=()=>{document.querySelectorAll('.canvas .pop').forEach(pp=>{const cv=pp.closest('.canvas');if(!cv)return;
      /* the picked row carries the check sticker */
      pp.querySelectorAll('button').forEach(b=>{const k=b.querySelector('.mm-ck');if(b.classList.contains('on')){if(!k)b.insertAdjacentHTML('beforeend','<span class="mm-ck">'+I('check')+'</span>')}else if(k)k.remove()});
      const A=S()||{};const op=A.tlOpen?cv.querySelector('[data-act="tlopen"]'):A.axOpen?cv.querySelector('[data-act="axis"][data-v="'+A.axOpen+'"]'):null;
      if(!op||pp._fit===op.outerHTML+cv.clientHeight)return;pp._fit=op.outerHTML+cv.clientHeight;
      const c=cv.getBoundingClientRect(),r=op.getBoundingClientRect(),w=Math.max(pp.offsetWidth,r.width);
      let L=Math.max(8,Math.min(r.left-c.left,c.width-w-8));pp.style.left=L+'px';pp.style.right='auto';
      const below=c.bottom-r.bottom-14,above=r.top-c.top-14;
      if(below>=above||below>=180){pp.style.top=(r.bottom-c.top+6)+'px';pp.style.bottom='auto';pp.style.maxHeight=below+'px'}
      else{pp.style.bottom=(c.bottom-r.top+6)+'px';pp.style.top='auto';pp.style.maxHeight=above+'px'}})};
    new MutationObserver(fit).observe(document.body,{childList:true,subtree:true});window.addEventListener('resize',fit);
    /* a tap anywhere outside an open graph menu closes it (the tap still does its own job) */
    document.addEventListener('click',e=>{const A=S();if(!A||!(A.tlOpen||A.axOpen))return;const t=e.target;
      if(t.closest&&(t.closest('.pop')||t.closest('[data-act="tlopen"]')||t.closest('[data-act="axis"]')))return;
      A.tlOpen=false;A.axOpen=null;setTimeout(()=>MMX.redraw(),0)},true)})();
})();
