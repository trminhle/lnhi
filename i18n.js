/* =====================================================================
   HẠT DẺ · i18n.js — chuyển VI | EN + âm thanh.
   Bản tiếng Anh: Hạt Dẻ = "Chipmunk". Từ điển EN nạp từ en.js.
   Cách dịch: duyệt chữ trên trang (và mọi chữ mới hiện ra) rồi tra từ điển.
   Số trong câu được thay bằng {#} khi tra, nên câu có số vẫn dịch được.
   Nội dung người dùng tự gõ không có trong từ điển nên giữ nguyên.
   ===================================================================== */
const HD_LANG=(()=>{try{return localStorage.getItem('hatde-lang')==='en'?'en':'vi'}catch(e){return 'vi'}})();
document.documentElement.lang=HD_LANG;
function setLang(l){try{localStorage.setItem('hatde-lang',l)}catch(e){}location.reload()}
const I18N=(()=>{
  const EN=window.HD_EN||{};const RX=window.HD_RX||[];
  const NUM=/\d+(?:[.,]\d+)*/g;
  function tr(s){
    if(HD_LANG!=='en'||!s)return s;
    const t=s.trim();if(!t)return s;
    let out=null;
    if(EN[t]!==undefined)out=EN[t];
    else{const nums=[];const k=t.replace(NUM,m=>{nums.push(m);return '{#}'});
      if(nums.length&&EN[k]!==undefined){let i=0;out=EN[k].replace(/\{#(\d*)\}/g,(m,d)=>d!==''?nums[+d]:nums[i++])}
      else for(const [re,rep] of RX){if(re.test(t)){out=t.replace(re,rep);break}}}
    if(out===null)return s;
    out=out.replace(/(^|[^\d\/])1 (items|ideas|pairs|plants|steps|sentences|days|times|missions|achievements|seeds|weeks|minutes|mini projects|questions|videos|words|scripts|levels|places)\b/g,(m,p,w)=>p+'1 '+w.replace(/s$/,'')).replace(/(^|[^\d\/])1 people\b/g,'$11 person');
    return s.replace(t,out);
  }
  const SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1};
  const ATTR=['placeholder','title','aria-label','alt'];
  function node(n){
    if(n.nodeType===3){const p=n.parentNode;if(!p||SKIP[p.nodeName]||(p.closest&&p.closest('[data-noi18n]')))return;const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;return}
    if(n.nodeType!==1||n.hasAttribute('data-noi18n'))return;
    for(const a of ATTR)if(n.hasAttribute(a)){const v=tr(n.getAttribute(a));if(v!==n.getAttribute(a))n.setAttribute(a,v)}
    if(SKIP[n.nodeName])return;
    if(n.nodeName==='INPUT'&&(n.type==='button'||n.type==='submit')&&n.value){n.value=tr(n.value)}
    for(let c=n.firstChild;c;c=c.nextSibling)node(c);
  }
  function start(){
    if(HD_LANG!=='en')return;
    document.title=tr(document.title);node(document.body);
    new MutationObserver(ms=>{for(const m of ms){
      if(m.type==='characterData')node(m.target);
      else if(m.type==='attributes')node(m.target);
      else m.addedNodes.forEach(node)}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
  }
  return {tr,start};
})();
const T=I18N.tr;

/* ================= ÂM THANH (tự tạo bằng Web Audio, không cần file) ================= */
const SFX=(()=>{
  let ctx=null;
  const on=()=>{try{return localStorage.getItem('hatde-sound')!=='off'}catch(e){return true}};
  function ac(){if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ctx=new A()}if(ctx.state==='suspended')ctx.resume();return ctx}
  function tone(f,t0,d,type,v,f2){const c=ac();if(!c)return;const n=c.currentTime+t0,o=c.createOscillator(),g=c.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);
    g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v||.08,n+.012);g.gain.exponentialRampToValueAtTime(.0001,n+d);
    o.connect(g).connect(c.destination);o.start(n);o.stop(n+d+.03)}
  const S={
    tap:()=>tone(700,0,.05,'triangle',.035,560),
    coin:()=>{tone(988,0,.07,'square',.035);tone(1319,.06,.16,'square',.035)},
    unlock:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.07,.18,'triangle',.07)),
    fanfare:()=>[[523,0],[659,.1],[784,.2],[1047,.32],[1319,.44]].forEach(([f,t])=>tone(f,t,.3,'triangle',.07)),
    pop:()=>tone(380,0,.1,'sine',.1,900),
    grow:()=>{tone(392,0,.14,'sine',.09,784);tone(784,.12,.22,'sine',.07,1175)},
    oops:()=>{tone(330,0,.14,'triangle',.07,262);tone(262,.12,.18,'triangle',.06,196)},
    send:()=>tone(520,0,.08,'sine',.07,880),
    chime:()=>{tone(880,0,.28,'sine',.06);tone(1320,.07,.32,'sine',.045)},
    swoosh:()=>tone(300,0,.18,'sine',.05,1200),
  };
  return {play(n){if(!on())return;try{S[n]&&S[n]()}catch(e){}},on,set(v){try{localStorage.setItem('hatde-sound',v?'on':'off')}catch(e){}}};
})();
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a,.place,[role=button],summary,.plant');
  if(b&&!b.closest('[data-nosfx]'))SFX.play('tap');
},true);
