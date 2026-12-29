const $=s=>document.querySelector(s);
const OL='#5C4333';
function hud(){renderBar()}
/* ================= BẢN ĐỒ ================= */
function acornIcon(s=1){return `<g transform="scale(${s})"><path d="M-17 -2c0 24 12 32 17 32s17-8 17-32z" fill="#E8B04E" stroke="${OL}" stroke-width="5"/><path d="M-21 -2c1-14 41-14 42 0z" fill="#A9744A" stroke="${OL}" stroke-width="5"/><path d="M0 -12v-6" stroke="${OL}" stroke-width="5" stroke-linecap="round"/></g>`}
function gardenDeco(lv){
  // vật trang trí thêm lên luống rau theo cấp vườn
  const spots=[[120,470],[170,500],[235,460],[285,492],[150,440],[262,430]];
  let s='';
  const flower=(x,y,c)=>`<g transform="translate(${x} ${y})"><circle r="9" fill="${c}" stroke="${OL}" stroke-width="2.4"/><circle r="3.4" fill="#FFE49A"/></g>`;
  const sprout=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 8v-16" stroke="${OL}" stroke-width="3"/><path d="M0-6c-2-9-14-11-18-6 4 8 11 10 18 6z" fill="#8CC79A" stroke="${OL}" stroke-width="2.4"/><path d="M0-8c2-10 15-12 19-7-4 9-12 11-19 7z" fill="#8CC79A" stroke="${OL}" stroke-width="2.4"/></g>`;
  if(lv>=2)spots.slice(0,2).forEach(p=>s+=sprout(...p));
  if(lv>=3)spots.slice(2,4).forEach(p=>s+=sprout(...p));
  if(lv>=4)spots.forEach((p,i)=>s+=flower(p[0]+14,p[1]-14,['#F6A5B8','#FFE49A','#F7A38E'][i%3]));
  if(lv>=5)s+=`<g transform="translate(330 420)"><rect x="-7" y="0" width="14" height="44" rx="5" fill="#D7A777" stroke="${OL}" stroke-width="3"/><circle cx="0" cy="-12" r="34" fill="#A9D8A4" stroke="${OL}" stroke-width="3"/>${[[-14,-20],[13,-24],[0,-2],[17,-4],[-17,0]].map(([a,b])=>`<g transform="translate(${a} ${b})">${acornIcon(.32)}</g>`).join('')}</g>`;
  return s+`<g transform="translate(70 380)"><rect x="-6" y="-18" width="132" height="34" rx="17" fill="#fff" stroke="${OL}" stroke-width="2.4"/><text x="60" y="5" text-anchor="middle" font-family="Baloo 2, system-ui, sans-serif" font-weight="800" font-size="18" fill="${OL}">🌱 ${G.ideas.filter(i=>i.status!=='archived').length} ý tưởng</text></g>`;
}
function buildMap(){
  let s=`<image href="img/village.webp" x="0" y="0" width="1036" height="1024" preserveAspectRatio="xMidYMid slice"/>`;
  s+=`<g id="garden"></g><g id="places"></g><g id="hidden"></g>`;
  s+=`<g id="pin" style="transform:translate(-200px,-200px)"><g class="bob"><ellipse cx="0" cy="6" rx="14" ry="5" fill="#000" opacity=".18"/><path d="M0 0C-16-18-22-28-22-38a22 22 0 0 1 44 0c0 10-6 20-22 38z" fill="#F7A38E" stroke="${OL}" stroke-width="3"/><g transform="translate(0 -40)">${acornIcon(.55)}</g></g></g>`;
  $('#map').setAttribute('viewBox','0 0 1036 1024');
  $('#map').innerHTML=s;
  drawPlaces();
}
function drawPlaces(){
  $('#garden').innerHTML=isOpen(P[1])?gardenDeco(gardenLevel()):'';
  let s='';
  P.forEach(p=>{
    const open=isOpen(p), nm=(typeof HD_LANG!=='undefined'&&HD_LANG==='en')?p.en:p.vi, lw=Math.round(nm.length*10.6+58);
    s+=`<g class="place ${open?'':'locked'} ${cur===p.id?'on':''}" id="pl-${p.id}" data-id="${p.id}" tabindex="0" role="button" aria-label="${p.n}. ${p.vi}${open?'':' (đang khoá, cần '+needText(p)+')'}">
      <ellipse class="hit" cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}"/>
      <ellipse class="ring" cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" fill="#FFE49A" fill-opacity=".22" stroke="#F7A38E" stroke-width="5" stroke-dasharray="14 10"/>
      ${open?'':`<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx*.92}" ry="${p.ry*.92}" fill="#FFF9EF" fill-opacity=".72"/><g class="lockb" transform="translate(${p.x} ${p.y})"><rect x="${-(needText(p).length*5+34)}" y="-20" width="${needText(p).length*10+68}" height="40" rx="20"/><text x="0" y="6" text-anchor="middle" style="font-size:17px">🔒 ${needText(p)}</text></g>`}
      <g class="lbl" transform="translate(${p.lx} ${p.ly})"><rect x="${-lw/2}" y="-19" width="${lw}" height="38" rx="19"/>
        <circle cx="${-lw/2+20}" cy="0" r="13" fill="${G.visited.includes(p.id)?'#8CC79A':'#D08A52'}"/><text class="num" x="${-lw/2+20}" y="5" text-anchor="middle">${G.visited.includes(p.id)?'✓':p.n}</text>
        <text x="${-lw/2+40}" y="7" data-noi18n>${nm}</text></g></g>`;
  });
  $('#places').innerHTML=s;
  $('#hidden').innerHTML=HIDDEN.map((h,i)=>G.found.includes(i)?'':`<g class="hidden-acorn" data-h="${i}" tabindex="0" role="button" aria-label="Hạt dẻ ẩn" transform="translate(${h[0]} ${h[1]})"><circle class="gl" r="22" fill="#FFE49A"/>${acornIcon(.6)}</g>`).join('');
}
function walkTo(p){
  const pin=$('#pin'); pin.style.transition='transform .6s cubic-bezier(.45,.05,.3,1)';
  pin.style.transform=`translate(${p.x}px,${p.y-p.ry*.35}px)`;
}

/* ================= HUD & SỔ ================= */
function hudOld(){
  $('#hAc').textContent=G.ac;
  $('#hJn').textContent=journalCount()+'/'+(Object.keys(K).length+Object.keys(PROD).length);
  const D=dailySet(); $('#hDn').textContent=D.done.length+'/3';
  $('#hG').textContent=gardenLevel();
}
function openJournal(){
  const card=(id,k)=>G.know.includes(id)?`<div class="jc"><b>${k.t}</b>${k.d}<div style="opacity:.6;font-size:12px;margin-top:3px">Nguồn: ${k.src}</div></div>`:`<div class="jc lock"><b>???</b>Chưa mở khoá</div>`;
  const kn=Object.entries(K).filter(([,k])=>k.cat==='Kiến thức'), ins=Object.entries(K).filter(([,k])=>k.cat==='Insight');
  $('#jBody').innerHTML=`<p style="font-size:14px;margin:0;opacity:.75">Đã mở ${journalCount()} thẻ. Khu vườn: cấp ${gardenLevel()} · ${LV_NAME[gardenLevel()-1]}</p>
   <div class="jsec">Kiến thức (${kn.filter(([i])=>G.know.includes(i)).length}/${kn.length})</div><div class="jgrid">${kn.map(([i,k])=>card(i,k)).join('')}</div>
   <div class="jsec">Insight (${ins.filter(([i])=>G.know.includes(i)).length}/${ins.length})</div><div class="jgrid">${ins.map(([i,k])=>card(i,k)).join('')}</div>
   <div class="jsec">Sáng tạo (${G.prods.length}/${Object.keys(PROD).length})</div><div class="jgrid">${Object.entries(PROD).map(([key,v])=>G.prods.includes(key)?`<div class="jc"><b>🔧 ${v[0]}</b>👣 ${v[1]}</div>`:`<div class="jc lock"><b>???</b>Ghép 2 kiến thức ở Xưởng</div>`).join('')}</div>`;
  $('#dJ').showModal();
}
function openDaily(){
  const D=dailySet();
  $('#dBody').innerHTML=D.ids.map(id=>{const m=DAILY_POOL.find(x=>x.id===id),pr=Math.min(D.prog[id]||0,m.n),dn=D.done.includes(id);
    return `<div class="mis ${dn?'done':''}"><span class="ck">${dn?'✓':''}</span><span>${m.t}<br><small>${pr}/${m.n}</small></span><b>+3 🌰</b></div>`}).join('');
  $('#dD').showModal();
}

/* ================= PANEL ================= */
let cur='',lockedShown='';
window.onProgress=()=>{drawPlaces();if(lockedShown){const p=P.find(q=>q.id===lockedShown);if(p&&isOpen(p)&&cur===p.id){lockedShown='';show(p.id)}}};
function stepsNav(){return `<div class="steps" aria-label="Các địa điểm"><button data-home="1" class="${cur?'':'on'}">🗺 Toàn bản đồ</button>${P.map(p=>`<button data-go="${p.id}" class="${p.id===cur?'on':''}">${isOpen(p)?(G.mdone.includes(p.id)?'✓ ':''):'🔒 '}${p.n}</button>`).join('')}</div>`}
function placeProg(p){const m=LM[p.id];return Math.min(m.p(),m.n)}
function intro(){
  cur='';drawPlaces();const D=dailySet();
  $('#panel').innerHTML=`${stepsNav()}<div class="intro">${mascot('explore',130,'float')}<h2 style="text-align:center">Chào mừng tới Làng Hạt!</h2>
  <p style="text-align:center">Chọn một ngôi nhà để bắt đầu. Để ý cả hạt dẻ lấp lánh trốn quanh bản đồ nhé!</p></div>
  <div class="try"><h3>📍 Tiến độ 5 địa điểm (${G.mdone.length}/5)</h3>${P.map(p=>`<button class="prow" data-go="${p.id}"><span>${isOpen(p)?(G.mdone.includes(p.id)?'✅':'🟠'):'🔒'} ${p.vi}</span><span class="pbar2"><i style="width:${isOpen(p)?placeProg(p)/LM[p.id].n*100:needProg(p)*100}%"></i></span></button>`).join('')}
  <p style="font-size:12px;opacity:.7;margin:6px 0 0">🟠 đang làm · ✅ xong nhiệm vụ · 🔒 chưa mở (thanh = tiến độ mở khoá)</p></div>`;
}
function missionCard(p){
  const m=LM[p.id],done=G.mdone.includes(p.id),pr=placeProg(p);
  return `<div class="mcard ${done?'done':''}"><div class="mk">🎯 Nhiệm vụ · <b>+15 🌰</b>${done?' · ✅ Đã xong':''}</div><div class="mt">${m.t}</div>
   <div class="bar"><i style="width:${pr/m.n*100}%"></i></div><div class="mp">${pr}/${m.n}</div></div>`;
}
function show(id){
  const p=P.find(q=>q.id===id); if(!p)return; cur=id; lockedShown=isOpen(p)?'':id;
  if(!isOpen(p)){
    const pc=Math.round(needProg(p)*100);
    $('#panel').innerHTML=`${stepsNav()}<div class="k">${p.n} · ${p.en}</div><h2>${p.vi}</h2>
     <div class="intro">${mascot('apologizing',110)}</div>
     <p style="text-align:center"><b>🔒 Chưa mở khoá.</b> Cần <b>${needText(p)}</b>.</p>
     <div class="bar" aria-label="Tiến độ mở khoá ${pc}%"><i style="width:${pc}%"></i></div>
     <p style="text-align:center;font-size:14px;margin-top:4px">Bạn đang có <b>${G.ac} 🌰</b>${p.need.kn?` và <b>${G.know.length}</b> kiến thức`:''}.</p>
     <div class="res"><b>Làm gì để mở?</b><br>${G.mdone.includes('lib')?'':'• Hoàn thành nhiệm vụ ở Thư viện (+15 🌰)<br>'}${!G.mdone.includes('square')?'• Thử thách nối ở Quảng trường (+15 🌰)<br>':''}• Tìm hạt dẻ ẩn trên bản đồ (+1 🌰 mỗi hạt)<br>${G.onboarded?'':'• Làm quen với Hạt Dẻ ở trang chủ (+10 🌰)'}</div>
     <div class="pv"><b>Ở đây bạn sẽ:</b> ${LM[p.id].t.toLowerCase()}.</div>`;
    drawPlaces(); return;
  }
  if(!G.visited.includes(id)){G.visited.push(id);earn(1,'Khám phá '+p.vi,'v-'+id);tick('visit3')}
  drawPlaces(); walkTo(p);
  $('#panel').innerHTML=`${stepsNav()}<div class="k">${p.n} · ${p.en}</div><h2>${p.vi}</h2>
   <div class="role">${mascot(p.pose,64)}<span>Hạt Dẻ ở đây là <b>${p.role}</b><br><span class="role-en" style="font-weight:400">${p.roleEn}</span></span></div>
   <p>${p.desc}</p><div class="say">${p.say}</div>${missionCard(p)}
   <div class="try"><h3>✨ ${p.tryT}</h3><div id="tryBox"></div></div>`;
  TRY[id]($('#tryBox'));
}
function refreshCard(){const p=P.find(q=>q.id===cur);const c=document.querySelector('.mcard');if(p&&c)c.outerHTML=missionCard(p)}

/* ================= TƯƠNG TÁC ================= */
const TRY={
 lib(box){
  const render=(msg)=>{box.innerHTML=`<div class="chips">${SHELF.map(id=>`<button class="btn ${G.know.includes(id)?'on':''}" data-k="${id}">${G.know.includes(id)?K[id].t:'📦 Ngăn kệ chưa mở'}</button>`).join('')}</div><div class="res" id="r">${msg||(G.know.filter(k=>SHELF.includes(k)).length===4?'Bạn đã mở hết kệ! Mọi thẻ đã nằm trong <a href="collection.html#journal">Sổ tri thức</a>.':'Mỗi ngăn là một kiến thức mới, tự vào Sổ.')}</div>`;
   box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const id=b.dataset.k;const isNew=addKnow(id);
     if(isNew){earn(1,'Kiến thức mới','k-'+id);tick('shelf2')}
     render(`<b>${K[id].t}</b><br>${K[id].d}<br><span style="opacity:.6;font-size:12px">Nguồn: ${K[id].src}${isNew?' · đã lưu vào Sổ ✓':''}</span>`);refreshCard()})};
  render();
 },
 garden(box){
  const act=G.ideas.filter(i=>i.status!=='archived');
  box.innerHTML=`${act.length?`<div class="chips">${act.slice(0,6).map(i=>`<a class="btn" href="garden.html#${i.id}">${STAGE[ideaStage(i)][2]} ${esc(i.title.slice(0,26))}</a>`).join('')}</div>`:`<div class="res">Khu vườn đang chờ những ý tưởng đầu tiên của bạn.</div>`}
   <div class="res">Cây lớn theo bước bạn làm xong. ${G.ideas.filter(i=>ideaStage(i)===3).length} cây đã nở hoa.</div>
   <a class="btn on" style="display:inline-block;margin-top:8px;text-decoration:none" href="garden.html${act.length?'':'#new'}">🌱 ${act.length?'Vào chăm vườn':'Gieo hạt ý tưởng đầu tiên'} →</a>`;
 },
 workshop(box){
  const mine=Object.keys(K).filter(id=>G.know.includes(id));
  let pick=[];
  const plantBtn=(t,s)=>`<button class="btn" data-plant="${esc(t)}" data-step="${esc(s)}">🌱 Gieo vào vườn</button>`;
  const render=(msg)=>{box.innerHTML=`<p style="font-size:13.5px;margin:0 0 6px"><b>Cách 1:</b> ghép 2 kiến thức trong Sổ</p>
    <div class="chips">${mine.map(id=>`<button class="btn ${pick.includes(id)?'on':''}" data-k="${id}">${K[id].t}</button>`).join('')}</div>
    <div class="res" id="r">${msg||'Chọn 2 kiến thức để ghép.'}</div>
    <p style="font-size:13.5px;margin:12px 0 6px"><b>Cách 2:</b> mang ý tưởng của bạn vào</p>
    <form id="cf" class="cf"><input id="ci" maxlength="120" placeholder="VD: làm podcast về du học" aria-label="Ý tưởng của bạn"><button class="btn on">Phát triển</button></form><div id="cr"></div>
    <p style="font-size:12px;opacity:.65;margin:6px 0 0">Đã tạo ${G.prods.length+G.concepts} dự án nhỏ · gợi ý theo khung mẫu (demo).</p>`;
   box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const id=b.dataset.k;pick=pick.includes(id)?pick.filter(x=>x!==id):[...pick,id].slice(-2);
     if(pick.length<2)return render('Chọn thêm 1 kiến thức nữa.');
     const key=[...pick].sort().join('+'),v=PROD[key];
     if(!v)return render('Hai thẻ này Hạt Dẻ chưa nghĩ ra cách ghép. Thử cặp khác nhé!');
     const isNew=!G.prods.includes(key);
     if(isNew){G.prods.push(key);addJournal('product','Dự án nhỏ',v[0],'Bước đầu: '+v[1],'Ghép từ '+pick.map(k=>K[k].t).join(' + '));earn(2,'Dự án nhỏ mới','p-'+key);tick('make1')}
     render(`🔧 <b>${v[0]}</b><br>👣 <b>Bước đầu:</b> ${v[1]}${isNew?'<br><span style="opacity:.6;font-size:12px">Đã lưu vào Sổ ✓</span>':''}<br>${plantBtn(v[0],v[1])}`);refreshCard()});
   box.querySelector('#cf').onsubmit=e=>{e.preventDefault();const t=box.querySelector('#ci').value.trim();
     if(t.length<4){box.querySelector('#cr').innerHTML='<div class="res">Viết thêm vài chữ nữa để Hạt Dẻ hiểu ý tưởng của bạn nhé.</div>';return}
     box.querySelector('#cr').innerHTML=`<div class="res" style="display:flex;gap:8px;align-items:center">${mascot('working',44)}<span>Hạt Dẻ đang nghĩ…</span></div>`;
     setTimeout(()=>{const c=HatDeAI.concept(t);G.concepts++;addJournal('concept','Dự án nhỏ',c.title,c.small,c.steps.join(' → '));
       earn(2,'Phát triển ý tưởng','c-'+t.toLowerCase());tick('make1');
       box.querySelector('#cr').innerHTML=`<div class="res"><span class="demo">Demo · khung mẫu</span><br><b>🎯 Vấn đề:</b> ${esc(c.problem)}<br><b>👤 Cho ai:</b> ${esc(c.who)}<br><b>🧪 Bản nhỏ nhất:</b> ${esc(c.small)}<br><b>👣 Bước đầu:</b> ${esc(c.steps[0])}<br><span style="font-size:12px;opacity:.7">"Cho ai" là Hạt Dẻ đoán, bạn sửa lại nhé. Đã lưu vào Sổ ✓</span><br>${plantBtn(c.title,c.steps.join('|'))}</div>`;refreshCard()},900)};
  };
  box.addEventListener('click',e=>{const b=e.target.closest('[data-plant]');if(!b)return;
    if(!isOpen(P[1])){toast('Khu vườn chưa mở, gom đủ 10 🌰 trước nhé','apologizing');return}
    const steps=b.dataset.step.split('|');const id=plantIdea(b.dataset.plant,'Từ Xưởng sáng tạo','Dự án',steps.length>1?steps:[steps[0],'Cho 3 người xem bản nháp, ghi lại phản hồi','Sửa và hoàn thiện bản đầu tiên']);
    location.href='garden.html#'+id});
  render();
 },
 auto(box){
  let sel=null;
  const render=()=>{const m=G.auto.reduce((s,i)=>s+AUTO[i].min,0);
   box.innerHTML=`<div class="chips" style="flex-direction:column">${AUTO.map((j,i)=>`<button class="btn ${G.auto.includes(i)?'on':''} ${sel===i?'sel':''}" style="text-align:left" data-i="${i}">${j.ic} ${j.t}${G.auto.includes(i)?' ✓':''}</button>`).join('')}</div>
   ${sel===null?'<div class="res">Chọn một việc để xem Hạt Dẻ gợi ý quy trình.</div>':`<div class="flow">${AUTO[sel].flow.map((f,k)=>`<div class="fs"><span>${['Khi','Hạt Dẻ làm','Kết quả'][k]}</span>${f}</div>`).join('<div class="fa">↓</div>')}</div>
   ${G.auto.includes(sel)?'<div class="res">✓ Việc này đã giao cho cối xay.</div>':`<button class="btn on" id="give">⚙️ Giao việc này</button>`}`}
   <div class="res">⏳ ${m?`Ước tính bạn tiết kiệm khoảng <b>${m} phút</b>/tuần.`:'Chưa giao việc nào.'} <span style="opacity:.6;font-size:12px">(số phút là ví dụ minh hoạ)</span></div>`;
   box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{sel=+b.dataset.i;render()});
   const g=box.querySelector('#give');if(g)g.onclick=()=>{G.auto.push(sel);save();addJournal('note','Tự động hoá',AUTO[sel].t,AUTO[sel].flow.join(' → '),'Quy trình gợi ý ở Nhà tự động hoá');earn(1,'Việc lặp lại đã giao','a-'+sel);render();refreshCard()}};
  render();
 },
 square(box){
  let pick=[];
  const render=(res)=>{box.innerHTML=`<p style="font-size:13.5px;margin:0 0 6px">Chọn <b>2 thứ chẳng liên quan</b>, Hạt Dẻ thử nối.</p>
   <div class="chips">${DOTS.map((d,i)=>`<button class="btn ${pick.includes(i)?'on':''}" data-d="${i}">${d[0]} ${d[1]}</button>`).join('')}</div>
   <div id="lr">${res||'<div class="res">Đã nối '+G.links.length+' cặp.</div>'}</div>`;
   box.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const i=+b.dataset.d;pick=pick.includes(i)?pick.filter(x=>x!==i):[...pick,i].slice(-2);
     if(pick.length<2)return render();
     const key=[...pick].sort((a,b)=>a-b).join('+'),txt=LINKS[key],A=DOTS[pick[0]],B=DOTS[pick[1]];
     render(`<div class="res" style="display:flex;gap:8px;align-items:center">${mascot('thinking',44)}<span>Đang nối ${A[1]} với ${B[1]}…</span></div>`);
     setTimeout(()=>{const isNew=!G.links.includes(key);
       if(isNew){G.links.push(key);addJournal('link','Kết nối',`${A[0]} ${A[1]} + ${B[0]} ${B[1]}`,txt,'Một khả năng Hạt Dẻ nghĩ ra ở Quảng trường. Đây là gợi ý, không phải đáp án đúng duy nhất.');earn(1,'Kết nối mới','l-'+key);tick('link1')}
       pick=[];render(`<div class="res">🔗 <b>${A[0]} ${A[1]} + ${B[0]} ${B[1]}</b><br>${txt}<br><span style="font-size:12px;opacity:.7">Chỉ là <b>một</b> cách nối thôi, bạn nghĩ ra cách khác không?${isNew?' · Đã lưu vào Sổ ✓':''}</span><br><button class="btn" data-plant2="${esc(txt)}" style="margin-top:6px">🌱 Gieo thành ý tưởng</button></div>`);refreshCard()},800)});
   const pb=box.querySelector('[data-plant2]');if(pb)pb.onclick=()=>{if(!isOpen(P[1])){toast('Khu vườn chưa mở, gom đủ 10 🌰 trước nhé','apologizing');return}
     const id=plantIdea(pb.dataset.plant2.split(':')[0].slice(0,70),'Từ Quảng trường cộng đồng','Kết nối',['Viết ý tưởng ra 3 câu','Hỏi 3 người xem họ có cần không','Làm thử bản nhỏ nhất']);location.href='garden.html#'+id};
  };
  render();
 }
};

/* ================= CORE LOOP DIAGRAM ================= */
function loopArt(){
  const st=[['Explore','Khám phá làng'],['Discover','Mở kiến thức'],['Create','Ghép, phát triển'],['Collect','Cất vào Sổ'],['Grow','Chăm ý tưởng lớn'],['Return','Lúc nào cũng được']];
  const cx=210,cy=150,R=118,col=['#FFF0DC','#FFFBEA','#FDECEC','#F1F8F2','#EAF5EC','#F3EEFA'];
  let s=`<svg viewBox="-10 0 440 300" style="width:100%;height:auto;display:block;margin-top:6px" role="img" aria-label="Core loop: Explore, Discover, Create, Collect, Grow, Return">`;
  s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${OL}" stroke-width="2.4" stroke-dasharray="5 7"/>`;
  s+=`<g transform="translate(${cx} ${cy})"><circle r="38" fill="#E6F2EA" stroke="${OL}" stroke-width="2.4"/><text y="-2" text-anchor="middle" font-size="22">🌱</text><text y="18" text-anchor="middle" font-family="Baloo 2, system-ui, sans-serif" font-weight="800" font-size="12" fill="${OL}">Ý tưởng</text></g>`;
  st.forEach(([a,b],i)=>{const ang=-Math.PI/2+i*Math.PI/3,x=cx+R*Math.cos(ang),y=cy+R*Math.sin(ang)*.95;
    s+=`<g transform="translate(${x-60} ${y-22})"><rect width="120" height="44" rx="15" fill="${col[i]}" stroke="${OL}" stroke-width="2.4"/><text x="60" y="19" text-anchor="middle" font-family="Baloo 2, system-ui, sans-serif" font-weight="800" font-size="15" fill="${OL}">${i+1}. ${a}</text><text x="60" y="34" text-anchor="middle" font-size="9" fill="${OL}">${b}</text></g>`});
  return s+'</svg>';
}

/* ================= KHỞI ĐỘNG ================= */
buildMap(); hud(); intro(); $('#loop').innerHTML=loopArt();
{const h=location.hash.slice(1);if(P.some(p=>p.id===h))show(h)}
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(P.some(p=>p.id===h))show(h)});
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');if(g){show(g.dataset.go);return}
  if(e.target.closest('[data-home]')){intro();return}
  const h=e.target.closest('.hidden-acorn');if(h){const i=+h.dataset.h;if(!G.found.includes(i)){G.found.push(i);save();drawPlaces();earn(1,'Hạt dẻ ẩn!','h-'+i);tick('find1')}return}
  const pl=e.target.closest('.place');if(pl){show(pl.dataset.id);if(innerWidth<900)document.getElementById('panel').scrollIntoView({behavior:G.calm?'auto':'smooth',block:'start'})}
});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target.closest&&e.target.closest('.place,.hidden-acorn');if(t){e.preventDefault();t.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
