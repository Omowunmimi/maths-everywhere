/* Shared helpers for tilt.html and motion.html */
(function(){
  const q=new URLSearchParams(location.search);
  const G=q.get('g')||'7';                     // 'TK','K','1'..'8'
  const N=G==='TK'?-1:G==='K'?0:parseInt(G,10); // numeric grade
  const framed=q.get('frame')==='1';
  document.body.classList.toggle('framed',framed);
  document.body.classList.toggle('young',N<=1);
  const A5=(n,cls)=>`<span class="ico ${cls||''}">${window.MTA5&&MTA5.has&&MTA5.has(n)?MTA5.svg(n):''}</span>`;
  const $=s=>document.querySelector(s);
  const AV={liwei:'Li Wei',camila:'Camila',jack:'Jack',kamara:'Kamara',leeko:'Leeko',marisol:'Marisol',uncle_bob:'Uncle Bob'};
  const avatar=k=>`<span class="avatar" style="background-image:url(data_stories_assets/h_${k}.png)" title="${AV[k]}"></span>`;
  let tt;
  function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),1800)}
  function sheet(id,html){
    document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on'));
    const s=$('#'+id); if(html!=null) s.innerHTML='<div class="grab"></div>'+html;
    s.classList.add('on'); $('#scrim').classList.add('on');
  }
  function close(){document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on'));$('#scrim').classList.remove('on')}
  function say(t){try{if(!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=1;speechSynthesis.speak(u)}catch(e){}}
  function buzz(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
  function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem('mt_'+k));localStorage.setItem('mt_'+k,JSON.stringify(v))}catch(e){return null}}
  // status bar inside the phone frame
  const sb=document.createElement('div');sb.className='statusbar';sb.innerHTML='<span>9:41</span><span>●●● ▮</span>';
  document.addEventListener('DOMContentLoaded',()=>{document.querySelector('.app').prepend(sb)});
  window.MT={G,N,framed,A5,$,avatar,AV,toast,sheet,close,say,buzz,store,
    gradeLabel:G==='TK'?'TK':G==='K'?'Kindergarten':'Grade '+G};
})();
