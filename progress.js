/* =====================================================================
   HẠT DẺ · progress.js
   Trạng thái chung + kinh tế hạt dẻ + cấp độ + nhiệm vụ + Sổ + Khu vườn
   + mascot component + modal + onboarding + settings.
   Mọi dữ liệu lưu trong localStorage của trình duyệt (không có backend).
   ===================================================================== */

/* ================= DỮ LIỆU THẾ GIỚI ================= */
const P=[
 {id:'lib',n:'01',vi:'Thư viện tri thức',en:'Knowledge Library',x:345,y:215,lx:345,ly:352,rx:150,ry:135,role:'Người gom',roleEn:'The Collector',pose:'cam_on',
  face:{eyes:'happy',mouth:'small',arms:'acorn',stuffed:true},need:null,
  desc:'Nơi cất mọi hạt tri thức: ghi chú trên lớp, bài đã đọc, cả ý nghĩ lúc 1 giờ sáng. Hạt nào cũng ghi nguồn.',
  say:'“Khoan, cho mình cất câu này lại đã! Biết đâu sau này lại cần.”',tryT:'Mở các ngăn kệ để thu thập kiến thức'},
 {id:'garden',n:'02',vi:'Khu vườn ý tưởng',en:'Idea Garden',x:205,y:450,lx:205,ly:585,rx:165,ry:120,role:'Người nghĩ',roleEn:'The Thinker',pose:'gieo_mam',
  face:{eyes:'side',mouth:'flat',arms:'chin',brows:'focus'},need:{ac:10},
  desc:'Mỗi ý tưởng là một hạt. Làm xong một bước, cây lớn thêm. Xong hết, cây nở hoa.',
  say:'“Bạn muốn giải quyết chuyện gì, cho ai? Trả lời được thì mầm mới lên.”',tryT:'Gieo và chăm ý tưởng của bạn'},
 {id:'workshop',n:'03',vi:'Xưởng sáng tạo',en:'Creative Workshop',x:770,y:190,lx:770,ly:348,rx:165,ry:150,role:'Người gieo',roleEn:'The Creator',pose:'nghi',
  face:{eyes:'spark',mouth:'open',arms:'up',extra:'sprout'},need:{ac:25,kn:2},
  desc:'Biến ý tưởng thô thành dự án nhỏ: ghép 2 kiến thức trong Sổ, hoặc mang ý tưởng của bạn vào.',
  say:'“Ghép hai hạt này lại thử nhé? Bắt đầu bằng một bản nháp 10 phút thôi.”',tryT:'Biến ý tưởng thành dự án nhỏ'},
 {id:'auto',n:'04',vi:'Nhà tự động hoá',en:'Automation House',x:820,y:500,lx:830,ly:660,rx:170,ry:140,role:'Người đồng hành',roleEn:'The Helper',pose:'ok',
  face:{eyes:'dot',mouth:'smile',arms:'wave',extra:'heart'},need:{ac:50},
  desc:'Nhắc deadline, gom lịch, dọn ghi chú. Việc lặp lại để máy lo, bạn có thêm thời gian sáng tạo.',
  say:'“Mấy việc lặp đi lặp lại cứ để mình. Bạn đi làm điều bạn thích đi!”',tryT:'Chọn một việc lặp lại, xem quy trình gợi ý'},
 {id:'square',n:'05',vi:'Quảng trường cộng đồng',en:'Community Square',x:490,y:740,lx:490,ly:888,rx:250,ry:120,role:'Người nối',roleEn:'The Connector',pose:'de_thuong',
  face:{eyes:'spark',mouth:'open',arms:'hold',extra:'connect'},need:null,
  desc:'Nơi những thứ chẳng liên quan gặp nhau. Hai mẩu khác hẳn nhau đôi khi ghép thành ý tưởng mới.',
  say:'“Tiếng Trung với SQL thì liên quan gì nhau? Để mình nghĩ thử xem…”',tryT:'Thử thách nối ý tưởng'},
];
/* Nhiệm vụ địa điểm: mỗi nơi 1 nhiệm vụ chính, thưởng 15 🌰 một lần duy nhất */
const LM={
 lib:{t:'Khám phá 3 điều thú vị trên kệ sách',n:3,p:()=>SHELF.filter(k=>G.know.includes(k)).length},
 garden:{t:'Gieo ý tưởng đầu tiên và đặt 3 bước để phát triển nó',n:3,p:()=>Math.min(3,Math.max(0,...G.ideas.map(i=>i.ms.length)))},
 workshop:{t:'Biến 1 ý tưởng thành một dự án nhỏ',n:1,p:()=>Math.min(1,G.prods.length+G.concepts)},
 auto:{t:'Tìm 1 việc lặp lại có thể làm đơn giản hơn',n:1,p:()=>Math.min(1,G.auto.length)},
 square:{t:'Nối 2 ý tưởng tưởng như chẳng liên quan',n:1,p:()=>Math.min(1,G.links.length)},
};
const K={
 k1:{cat:'Kiến thức',t:'📚 Gen Z tin review thật',d:'Người tiêu dùng Gen Z tin review của người thật hơn quảng cáo.',src:'Ghi chú môn Quản trị KD quốc tế'},
 k2:{cat:'Kiến thức',t:'🀄 种子 (zhǒngzi)',d:'Nghĩa là "hạt giống". Từ vựng tiếng Trung tối thứ 5.',src:'Lớp tiếng Trung'},
 k3:{cat:'Kiến thức',t:'📊 SQL: GROUP BY',d:'Gom dữ liệu theo nhóm để so sánh, ví dụ view theo từng loại video.',src:'Khoá DataCamp'},
 k4:{cat:'Kiến thức',t:'💡 Ý nghĩ lúc 1 giờ sáng',d:'"Làm video review mỹ phẩm bằng tiếng Trung thì sao nhỉ?"',src:'Ghi chú điện thoại'},
 k5:{cat:'Insight',t:'🌱 Vấn đề trước, giải pháp sau',d:'Một ý tưởng khoẻ khi trả lời được: giải quyết chuyện gì, cho ai.',src:'Khu vườn ý tưởng'},
 k6:{cat:'Insight',t:'⚙️ Để máy lo việc lặp lại',d:'Việc lặp lại giao cho tự động hoá, thời gian còn lại để sáng tạo.',src:'Nhà tự động hoá'},
 k7:{cat:'Insight',t:'🤝 Nối là một cách sáng tạo',d:'Hai thứ chẳng liên quan đặt cạnh nhau đôi khi thành một ý tưởng mới.',src:'Quảng trường cộng đồng'},
};
const SHELF=['k1','k2','k3','k4'];
const PROD={
 'k1+k2':['Series "Review mỹ phẩm Trung, nói thật"','Quay 1 video 30 giây review 1 sản phẩm'],
 'k1+k3':['Bảng đo: Gen Z tin loại review nào','Lập bảng 20 video, GROUP BY theo kiểu review'],
 'k1+k4':['Kênh review trung thực bằng tiếng Trung','Viết 3 kịch bản đầu tiên'],
 'k1+k5':['Trang "Đọc bao bì cùng người thật"','Xin 5 người kể lần mua nhầm mỹ phẩm'],
 'k2+k3':['Bảng tra từ vựng mỹ phẩm Trung–Việt','Gom 30 từ, sắp theo nhóm sản phẩm'],
 'k2+k4':['Video học tiếng Trung qua bao bì','Chọn 5 từ trên 1 hộp kem chống nắng'],
 'k2+k5':['Thẻ từ vựng in trên túi mua sắm','Thiết kế thử 1 thẻ với 10 từ'],
 'k3+k4':['Dashboard view của video tiếng Trung','Xuất số liệu 10 video gần nhất'],
 'k3+k5':['Khảo sát: người Việt mua mỹ phẩm Trung ở đâu','Viết 5 câu hỏi, gửi 20 người'],
 'k4+k5':['MVP: 3 video "đọc bao bì giúp bạn"','Quay video đầu tiên trong tuần này'],
};
const HIDDEN=[[585,575],[112,330],[1000,330],[962,780]];
const AUTO=[
 {t:'Nhắc deadline bài tập',ic:'⏰',min:15,flow:['Khi thêm deadline vào lịch','Hạt Dẻ đặt nhắc trước 3 ngày, 1 ngày, 3 giờ','Bạn không phải tự nhớ, chỉ việc làm bài']},
 {t:'Gom lịch học từ nhiều nơi',ic:'🗓',min:20,flow:['Lịch trường, lớp tiếng Trung, DataCamp, Coursera','Gom về một lịch duy nhất, mỗi nơi một màu','Mở một chỗ là thấy cả tuần']},
 {t:'Sắp xếp ghi chú mới',ic:'🗂',min:25,flow:['Khi có ghi chú mới trong ngày','Gắn nhãn theo môn / chủ đề, cất vào đúng ngăn','Cuối tuần chỉ cần đọc lại, không phải dọn']},
 {t:'Tóm tắt tuần',ic:'📬',min:20,flow:['Mỗi tối Chủ nhật','Liệt kê ý tưởng đang chờ, bước nào chưa làm','Bạn tự chọn 1–2 việc cho tuần mới']},
];
/* Thử thách nối ở Quảng trường */
const DOTS=[['🀄','Tiếng Trung'],['🧴','Bao bì mỹ phẩm'],['📊','SQL'],['☕','Quán cà phê'],['🎧','Podcast'],['📱','TikTok']];
const LINKS={
 '0+1':'Video "đọc bao bì mỹ phẩm Trung giúp bạn": vừa học từ vựng, vừa giúp người mua khỏi mua nhầm.',
 '0+2':'Đếm từ vựng tiếng Trung hay xuất hiện nhất trong bình luận, dùng GROUP BY để biết nên học từ nào trước.',
 '0+3':'Một góc "cà phê luyện nói tiếng Trung" mỗi tối thứ 5 để người học gặp nhau.',
 '0+4':'Podcast 5 phút "tiếng Trung qua chuyện đời thường" cho người bận rộn.',
 '0+5':'Chuỗi TikTok mỗi ngày 1 từ tiếng Trung gắn với một món đồ quen thuộc.',
 '1+2':'Lập bảng các thành phần hay gặp trên bao bì, đếm xem loại nào được nhắc nhiều nhất.',
 '1+3':'Quán cà phê có kệ "đọc thử" mỹ phẩm, kèm thẻ giải thích thành phần.',
 '1+4':'Podcast mổ xẻ bao bì: mỗi tập đọc kỹ một sản phẩm đang hot.',
 '1+5':'TikTok "lật mặt sau hộp kem": 15 giây chỉ ra 3 thông tin quan trọng nhất.',
 '2+3':'Dùng dữ liệu bán hàng để biết giờ nào quán đông, món nào hay đi cùng nhau.',
 '2+4':'Phân tích số lượt nghe theo chủ đề để biết tập podcast nào nên làm tiếp.',
 '2+5':'Bảng theo dõi video TikTok: GROUP BY theo kiểu mở đầu để xem kiểu nào giữ người xem lâu.',
 '3+4':'Podcast ghi âm ngay tại quán, mỗi tập mời một vị khách quen kể chuyện.',
 '3+5':'TikTok "một ngày làm barista" giúp quán nhỏ có thêm khách mới.',
 '4+5':'Cắt đoạn hay nhất của podcast thành clip TikTok để kéo người nghe mới.',
};
const DAILY_POOL=[
 {id:'shelf2',t:'Mở 2 ngăn kệ ở Thư viện',n:2,href:'world.html#lib'},
 {id:'find1',t:'Tìm 1 hạt dẻ ẩn trên bản đồ',n:1,href:'world.html'},
 {id:'visit3',t:'Ghé 3 địa điểm khác nhau',n:3,href:'world.html'},
 {id:'ms1',t:'Làm xong 1 bước của một ý tưởng',n:1,href:'garden.html'},
 {id:'talk1',t:'Hỏi Hạt Dẻ một câu',n:1,href:'mission.html'},
 {id:'link1',t:'Nối 1 cặp ý tưởng ở Quảng trường',n:1,href:'world.html#square'},
 {id:'note1',t:'Viết 1 ghi chú vào Sổ tri thức',n:1,href:'collection.html#journal'},
];
/* Cấp độ người chơi theo tổng hạt dẻ đã kiếm được */
const LEVELS=[
 {at:0,vi:'Nhà thám hiểm tò mò',en:'Curious Explorer'},
 {at:25,vi:'Người gom nhỏ',en:'Little Collector'},
 {at:60,vi:'Người nghĩ sáng tạo',en:'Creative Thinker'},
 {at:110,vi:'Người trồng ý tưởng',en:'Idea Grower'},
 {at:170,vi:'Người tạo khả năng',en:'Possibility Maker'},
];
const STAGE=[['Hạt giống','seed','🌰'],['Nảy mầm','sprout','🌱'],['Đang lớn','grow','🪴'],['Nở hoa','bloom','🌸']];
/* Mascot: trạng thái → pose có sẵn trong bộ sticker (không vẽ thêm) */
const POSE={greeting:'tuyet_voi',happy:'pose_happy',proud:'tu_hao',thinking:'hmm',confused:'a',working:'nghi',celebrating:'yeah',
 encouraging:'co_len',sleeping:'ngu',waiting:'ngu',apologizing:'xin_loi',curious:'hum',acorn:'cam_on',explore:'kham_pha',lead:'co_nhe',
 love:'yeu_ban',sprout:'gieo_mam',peek:'peek',surprised:'o',sad:'huhu',ok:'ok',eat:'ngon_qua',cute:'de_thuong',run:'di_thoi',shy:'hi'};

/* ================= TRẠNG THÁI ================= */
const KEY='hatde-village-v1';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const fresh=()=>({v:2,ac:0,earned:0,know:[],prods:[],concepts:0,visited:[],found:[],auto:[],links:[],daily:null,talk:[],bugs:0,ach:[],log:[],
  dailyDone:0,mdone:[],rw:{},journal:[],ideas:[],onboarded:false,obSeen:false,calm:false,lastIdea:null,lvShown:1,chat:null});
let G=fresh();
try{const raw=localStorage.getItem(KEY);if(raw)G=Object.assign(fresh(),JSON.parse(raw))}catch(e){}
/* chuyển dữ liệu bản cũ (v1) sang v2: Sổ tri thức có thể sửa/xoá */
if(G.v!==2){
  G.v=2; G.earned=Math.max(G.earned||0,G.ac);
  G.know.forEach(k=>K[k]&&G.journal.push(jItem('know',K[k].cat,K[k].t,K[k].d,'Nguồn: '+K[k].src)));
  G.prods.forEach(p=>PROD[p]&&G.journal.push(jItem('product','Dự án nhỏ',PROD[p][0],'Bước đầu: '+PROD[p][1],'Ghép từ '+p.split('+').map(k=>K[k].t).join(' + '))));
  (G.talk||[]).forEach(t=>t.opt&&G.journal.push(jItem('ai','Gợi ý từ Hạt Dẻ',t.opt,t.first?('Bước đầu: '+t.first):'',t.q?('Bạn hỏi: '+t.q):'')));
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function jItem(type,cat,title,desc,content){return {id:uid(),type,cat,title,desc:desc||'',content:content||'',date:Date.now()}}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fmtDate(t){const d=new Date(t);return d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()}
function dailySet(){
  const d=today(); if(G.daily&&G.daily.date===d&&G.daily.ids.every(id=>DAILY_POOL.some(m=>m.id===id)))return G.daily;
  let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))%9973;
  const pool=[...DAILY_POOL],pick=[];while(pick.length<3){pick.push(pool.splice(h%pool.length,1)[0].id);h=(h*7+3)%9973}
  G.daily={date:d,ids:pick,prog:{},done:[]};save();return G.daily;
}
function journalCount(){return G.journal.length}
function isOpen(p){if(!p.need)return true;return G.ac>=(p.need.ac||0)&&G.know.length>=(p.need.kn||0)}
function needText(p){const a=[];if(p.need.ac)a.push(p.need.ac+' 🌰');if(p.need.kn)a.push(p.need.kn+' kiến thức');return a.join(' + ')}
function needProg(p){if(!p.need)return 1;const parts=[];if(p.need.ac)parts.push(Math.min(1,G.ac/p.need.ac));if(p.need.kn)parts.push(Math.min(1,G.know.length/p.need.kn));return parts.reduce((a,b)=>a+b,0)/parts.length}
function level(){let l=0;LEVELS.forEach((x,i)=>{if(G.earned>=x.at)l=i});return l+1}
function levelInfo(){const l=level(),cur=LEVELS[l-1],nx=LEVELS[l];return {l,cur,nx,pct:nx?Math.round((G.earned-cur.at)/(nx.at-cur.at)*100):100,left:nx?nx.at-G.earned:0}}
function ideaStage(i){const d=i.ms.filter(m=>m.done).length;if(i.ms.length&&d===i.ms.length&&i.ms.length>=2)return 3;if(d>=2)return 2;if(d>=1)return 1;return 0}
function gardenLevel(){const act=G.ideas.filter(i=>i.status!=='archived');if(!act.length)return 1;const s=act.reduce((a,i)=>a+ideaStage(i),0);return Math.min(5,1+Math.ceil(s/2))}
const LV_NAME=['Đất vừa xới','Mầm nhú','Cây non','Vườn ra hoa','Vườn rộn ràng'];

/* ================= THÀNH TỰU ================= */
const ACH=[
 {id:'first',ic:'🔎',t:'Khám phá đầu tiên',en:'First Discovery',d:'Mở kiến thức đầu tiên ở Thư viện',ok:()=>G.know.length>=1},
 {id:'idea',ic:'🌰',t:'Ý tưởng đầu tiên',en:'First Idea',d:'Gieo hạt ý tưởng đầu tiên trong Khu vườn',ok:()=>G.ideas.length>=1},
 {id:'bloom',ic:'🌸',t:'Nở hoa đầu tiên',en:'First Bloom',d:'Làm xong mọi bước của một ý tưởng',ok:()=>G.ideas.some(i=>ideaStage(i)===3)},
 {id:'explorer',ic:'🗺',t:'Nhà thám hiểm tò mò',en:'Curious Explorer',d:'Ghé đủ 5 địa điểm trong làng',ok:()=>G.visited.length>=5},
 {id:'collector',ic:'📚',t:'Nhà sưu tầm',en:'Master Collector',d:'Có 10 mục trong Sổ tri thức',ok:()=>G.journal.length>=10},
 {id:'eyes',ic:'👀',t:'Mắt tinh',en:'Sharp Eyes',d:'Tìm đủ 4 hạt dẻ ẩn trên bản đồ',ok:()=>G.found.length>=HIDDEN.length},
 {id:'maker',ic:'🔧',t:'Nhà sáng tạo',en:'Maker',d:'Tạo dự án nhỏ đầu tiên ở Xưởng',ok:()=>G.prods.length+G.concepts>=1},
 {id:'talk',ic:'💬',t:'Bạn của sóc',en:'Good Listener',d:'Lưu một gợi ý của Hạt Dẻ vào Sổ',ok:()=>G.journal.some(j=>j.type==='ai')},
 {id:'linker',ic:'🔗',t:'Người nối',en:'Connector',d:'Nối 3 cặp ý tưởng ở Quảng trường',ok:()=>G.links.length>=3},
 {id:'bugs',ic:'🔍',t:'Thợ bắt lỗi',en:'Bug Catcher',d:'Bắt được ít nhất 2 lỗi của Hạt Dẻ',ok:()=>G.bugs>=2},
 {id:'auto',ic:'⚙️',t:'Ông chủ cối xay',en:'Mill Keeper',d:'Giao đủ 4 việc lặp lại cho Nhà tự động',ok:()=>G.auto.length>=4},
 {id:'missions',ic:'🏅',t:'Cư dân Làng Hạt',en:'Villager',d:'Hoàn thành cả 5 nhiệm vụ địa điểm',ok:()=>G.mdone.length>=5},
];
function checkAch(){ACH.forEach(a=>{if(!G.ach.includes(a.id)&&a.ok()){G.ach.push(a.id);save();setTimeout(()=>toast(`🏆 Thành tựu mới: ${a.t}`,'proud'),1200)}})}

/* ================= KINH TẾ HẠT DẺ ================= */
let toastT;const toastQ=[];let toastBusy=false;
function ensureToast(){let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='gtoast';t.setAttribute('popover','manual');t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.appendChild(t)}return t}
function toast(msg,pose){if(pose==='apologizing')SFX.play('oops');toastQ.push([msg,pose]);if(!toastBusy)nextToast()}
function nextToast(){const m=toastQ.shift();if(!m){toastBusy=false;return}toastBusy=true;const t=ensureToast();
  t.innerHTML=(m[1]?`<img src="img/${POSE[m[1]]||m[1]}.webp" alt="" width="34" height="34">`:'')+`<span>${esc(m[0])}</span>`;try{t.hidePopover();t.showPopover()}catch(e){}t.classList.add('on');clearTimeout(toastT);
  toastT=setTimeout(()=>{t.classList.remove('on');setTimeout(nextToast,260)},1900)}
/* earn: cộng hạt dẻ. key = chống nhận trùng (mỗi key chỉ thưởng 1 lần). group/cap = giới hạn số lần thưởng của một loại hành động */
function earn(n,why,key,group,cap){
  if(key&&G.rw[key])return false;
  if(group){G.rw['#'+group]=G.rw['#'+group]||0;if(cap&&G.rw['#'+group]>=cap)return false;G.rw['#'+group]++}
  if(key)G.rw[key]=1;
  const beforeOpen=P.filter(isOpen).map(p=>p.id), beforeL=level();
  SFX.play('coin');G.ac+=n;G.earned+=n;G.log.unshift({t:Date.now(),n,why});G.log=G.log.slice(0,60);save();toast(`+${n} 🌰 ${why}`,'acorn');
  P.filter(p=>isOpen(p)&&!beforeOpen.includes(p.id)).forEach(p=>{setTimeout(()=>SFX.play('unlock'),300);toast(`🔓 Đã mở khoá ${p.vi}!`,'celebrating')});
  if(level()>beforeL){const L=LEVELS[level()-1];setTimeout(()=>celebrate('Lên cấp '+level()+'!',`Bạn giờ là <b>${L.vi}</b> · ${L.en}`,'celebrating'),900)}
  afterChange();return true;
}
function give(n,why){return earn(n,why)}
function afterChange(){checkMissions();checkAch();save();renderBar();if(typeof window.onProgress==='function')window.onProgress()}
function checkMissions(){
  Object.keys(LM).forEach(id=>{if(!G.mdone.includes(id)&&LM[id].p()>=LM[id].n){G.mdone.push(id);save();
    const p=P.find(x=>x.id===id);setTimeout(()=>earn(15,'Nhiệm vụ '+p.vi,'m-'+id),500)}});
  if(G.ideas.length&&G.know.indexOf('k5')<0)addKnow('k5',true);
  if(G.auto.length>=AUTO.length&&G.know.indexOf('k6')<0)addKnow('k6',true);
  if(G.links.length>=3&&G.know.indexOf('k7')<0)addKnow('k7',true);
}
function addKnow(id,quiet){if(G.know.includes(id))return false;G.know.push(id);const k=K[id];
  G.journal.unshift(jItem('know',k.cat,k.t,k.d,'Nguồn: '+k.src));if(quiet)toast('📖 Thẻ mới trong Sổ: '+k.t,'acorn');
  if(!quiet)afterChange();else save();return true}
function addJournal(type,cat,title,desc,content){const it=jItem(type,cat,title,desc,content);G.journal.unshift(it);save();return it}
function tick(id,amount=1){
  const D=dailySet(); if(!D.ids.includes(id)||D.done.includes(id))return;
  D.prog[id]=(D.prog[id]||0)+amount; const m=DAILY_POOL.find(x=>x.id===id);
  if(D.prog[id]>=m.n){D.done.push(id);G.dailyDone++;save();setTimeout(()=>earn(3,'Nhiệm vụ hôm nay: '+m.t,'d-'+D.date+'-'+id),700)}
  save();renderBar();if(typeof window.onProgress==='function')window.onProgress();
}


/* ================= KHU VƯỜN Ý TƯỞNG ================= */
function plantIdea(title,why,cat,steps){
  const id='i'+uid();
  const idea={id,title:String(title).trim().slice(0,90),why:why||'',cat:cat||'Dự án',ms:(steps||[]).filter(Boolean).map(t=>({id:uid(),t:String(t).slice(0,120),done:false})),status:'growing',created:Date.now(),updated:Date.now(),note:''};
  G.ideas.unshift(idea);G.lastIdea=id;save();
  earn(5,'Gieo ý tưởng mới','i-'+id,'idea',10);
  return id;
}
function findIdea(id){return G.ideas.find(i=>i.id===id)}
function toggleMs(iid,mid){
  const i=findIdea(iid);if(!i)return;const m=i.ms.find(x=>x.id===mid);if(!m)return;
  const before=ideaStage(i);m.done=!m.done;m.at=m.done?Date.now():null;i.updated=Date.now();G.lastIdea=iid;
  const after=ideaStage(i);
  if(after===3&&i.status!=='archived'){i.status='bloomed'}else if(i.status==='bloomed'&&after<3){i.status='growing'}
  save();
  if(m.done){tick('ms1');SFX.play('pop')}
  if(after>before){
    if(after===3){if(!earn(30,'Ý tưởng nở hoa','b-'+iid,'bloom',5))afterChange();
      setTimeout(()=>celebrate('🌸 Nở hoa rồi!',`Bạn đã làm xong mọi bước của <b>"${esc(i.title)}"</b>. Hạt Dẻ tự hào về bạn lắm!`,'proud',{t:'Gieo ý tưởng tiếp',href:'garden.html#new'}),500)}
    else{SFX.play('grow');toast(after===1?'🌱 Hạt đã nảy mầm!':'🪴 Cây đang lớn!','sprout');afterChange()}
  }else afterChange();
}

/* ================= BƯỚC TIẾP THEO ================= */
function nextStep(){
  const [lib,gar,ws,au]=P;
  if(!G.onboarded&&!G.obSeen)return {t:'Làm quen với Hạt Dẻ (4 bước ngắn)',href:'index.html#hello',ic:'👋'};
  if(!G.visited.length)return {t:'Vào làng, ghé Thư viện tri thức',href:'world.html#lib',ic:'🗺'};
  if(!G.mdone.includes('lib'))return {t:`Khám phá 3 điều ở Thư viện (${LM.lib.p()}/3)`,href:'world.html#lib',ic:'📚'};
  if(!isOpen(gar))return {t:`Gom đủ 10 🌰 để mở Khu vườn (đang có ${G.ac})`,href:'world.html',ic:'🌰'};
  if(!G.ideas.length)return {t:'Gieo hạt ý tưởng đầu tiên ở Khu vườn',href:'garden.html#new',ic:'🌱'};
  if(!G.mdone.includes('garden'))return {t:'Đặt đủ 3 bước cho ý tưởng của bạn',href:'garden.html',ic:'🪴'};
  if(!isOpen(ws))return {t:`Gom đủ ${ws.need.ac} 🌰 để mở Xưởng (đang có ${G.ac})`,href:'world.html',ic:'🔓'};
  if(!G.mdone.includes('workshop'))return {t:'Biến 1 ý tưởng thành dự án nhỏ ở Xưởng',href:'world.html#workshop',ic:'🔧'};
  if(!G.talk.length)return {t:'Hỏi Hạt Dẻ một câu',href:'mission.html',ic:'💬'};
  if(!G.mdone.includes('square'))return {t:'Thử nối 2 ý tưởng ở Quảng trường',href:'world.html#square',ic:'🔗'};
  if(!isOpen(au))return {t:`Gom đủ ${au.need.ac} 🌰 để mở Nhà tự động (đang có ${G.ac})`,href:'garden.html',ic:'⚙️'};
  if(!G.mdone.includes('auto'))return {t:'Chọn 1 việc lặp lại ở Nhà tự động',href:'world.html#auto',ic:'⚙️'};
  const g=G.ideas.find(i=>i.status==='growing'&&i.ms.some(m=>!m.done));
  if(g)return {t:`Làm bước tiếp theo của "${g.title.slice(0,28)}"`,href:'garden.html#'+g.id,ic:'💧'};
  if(G.bugs<2)return {t:'Thử bắt lỗi Hạt Dẻ',href:'limits.html',ic:'🔍'};
  return {t:'Gieo thêm một ý tưởng mới',href:'garden.html#new',ic:'🌱'};
}

/* ================= MASCOT COMPONENT ================= */
function mascot(state,size=120,cls='',alt=''){const p=POSE[state]||state;
  return `<img class="masc ${cls}" data-state="${esc(state)}" src="img/${p}.webp" width="${size}" height="${size}" alt="${esc(alt||('Hạt Dẻ '+state))}">`}
function setMascot(el,state){if(!el)return;const p=POSE[state]||state;if(el.getAttribute('src')===`img/${p}.webp`)return;
  el.classList.add('swap');setTimeout(()=>{el.src=`img/${p}.webp`;el.dataset.state=state;el.classList.remove('swap')},160)}

/* ================= MODAL ================= */
function modal(html,{cls='',onClose}={}){
  const d=document.createElement('dialog');d.className='ui-modal '+cls;
  d.innerHTML=`<button class="ui-x" aria-label="Đóng">✕</button>${html}`;document.body.appendChild(d);
  d.querySelector('.ui-x').onclick=()=>d.close();
  d.addEventListener('close',()=>{d.remove();onClose&&onClose()});
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  d.showModal();return d;
}
const celeQ=[];
function celebrate(title,html,pose='celebrating',cta){
  if(document.querySelector('dialog.cele[open]')){celeQ.push([title,html,pose,cta]);return}
  SFX.play('fanfare');
  const d=modal(`<div class="ui-cele">${mascot(pose,150,'bounce')}<h2>${title}</h2><p>${html}</p>
   <div class="ui-row">${cta?`<a class="ui-btn main" href="${cta.href}">${cta.t}</a>`:''}<button class="ui-btn ${cta?'':'main'}" data-ok>Tuyệt!</button></div></div>`,{cls:'ui-sm cele',onClose:()=>{const n=celeQ.shift();if(n)setTimeout(()=>celebrate(...n),250)}});
  d.querySelector('[data-ok]').onclick=()=>d.close();return d;
}

/* ================= ONBOARDING ================= */
const OB=[
 ['greeting','Chào bạn! Mình là Hạt Dẻ.','Một chú sóc nhỏ sống trong Làng Hạt.'],
 ['acorn','Mình thích gom từng mẩu tri thức nhỏ.','Mỗi điều bạn học là một hạt dẻ, mình cất kỹ kèm nguồn.'],
 ['thinking','Nhưng vui nhất là nối chúng lại.','Hai hạt tưởng chẳng liên quan đặt cạnh nhau, đôi khi thành một ý tưởng mới.'],
 ['lead','Mình cùng khám phá thế giới nhỏ này nhé?','Mình lo cất giữ. Gieo và chăm cho lớn là phần của bạn.'],
];
function onboarding(){
  let i=0;const d=modal(`<div class="ob"><div class="ob-art" id="obArt">${mascot(OB[0][0],180,'float','Hạt Dẻ')}</div><div class="ob-dots" id="obDots"></div><h2 id="obT"></h2><p id="obP"></p>
    <div class="ui-row"><button class="ui-btn ghost" id="obSkip">Bỏ qua giới thiệu</button><button class="ui-btn main" id="obNext">Tiếp →</button></div></div>`,{cls:'ui-sm ob-modal',onClose:()=>{if(!G.onboarded){G.obSeen=true;save();renderBar()}}});
  const draw=()=>{const s=OB[i];setMascot(d.querySelector('.masc'),s[0]);d.querySelector('#obT').textContent=s[1];d.querySelector('#obP').textContent=s[2];
    d.querySelector('#obDots').innerHTML=OB.map((_,j)=>`<i class="${j<=i?'on':''}" aria-hidden="true"></i>`).join('')+`<span class="sr">Bước ${i+1}/4</span>`;
    d.querySelector('#obNext').textContent=i<OB.length-1?'Tiếp →':'Đi khám phá thôi! 🗺'};
  d.querySelector('#obSkip').onclick=()=>{G.obSeen=true;save();d.close()};
  d.querySelector('#obNext').onclick=()=>{if(i<OB.length-1){i++;draw();return}
    G.onboarded=true;G.obSeen=true;save();earn(10,'Làm quen với Hạt Dẻ','onboard');d.close();setTimeout(()=>location.href='world.html#lib',900)};
  draw();
}

/* ================= SETTINGS ================= */
function sndBtn(){const b=document.getElementById('hdSnd');if(b){b.textContent=SFX.on()?'🔊':'🔇';b.setAttribute('aria-label',SFX.on()?'Tắt âm thanh':'Bật âm thanh');b.title=b.getAttribute('aria-label')}}
function settings(){
  const d=modal(`<h2>⚙️ Cài đặt</h2>
   <div class="set-row"><div><b>Xem lại phần giới thiệu</b><br><small>4 bước làm quen với Hạt Dẻ</small></div><button class="ui-btn" id="sOb">Xem lại</button></div>
   <div class="set-row"><div><b>Ngôn ngữ</b><br><small>Tiếng Việt / English</small></div><div class="seg" data-nosfx><button class="ui-btn ${HD_LANG==='vi'?'main':''}" data-lang="vi">VI</button><button class="ui-btn ${HD_LANG==='en'?'main':''}" data-lang="en">EN</button></div></div>
   <div class="set-row"><div><b>Âm thanh</b><br><small>Tiếng bấm, nhặt hạt, mở khoá, lên cấp</small></div><label class="ui-switch"><input type="checkbox" id="sSnd" ${SFX.on()?'checked':''}><span></span></label></div>
   <div class="set-row"><div><b>Giảm chuyển động</b><br><small>Tắt hiệu ứng nhún, bay, chuyển cảnh</small></div><label class="ui-switch"><input type="checkbox" id="sCalm" ${G.calm?'checked':''}><span></span></label></div>
   <div class="set-row"><div><b>Dữ liệu của bạn</b><br><small>Chỉ lưu trên trình duyệt này, không gửi đi đâu.</small></div><button class="ui-btn" id="sReset">Chơi lại từ đầu</button></div>
   <div class="set-row"><div><b>Về Hạt Dẻ</b><br><small><a href="limits.html">Hạt Dẻ chưa giỏi</a> · <a href="character.html">Hồ sơ nhân vật</a> · <a href="behind.html">Behind the Acorn</a></small></div></div>
   <p class="set-note">Hạt Dẻ đang chạy ở <b>chế độ demo</b>: câu trả lời trong phần Trò chuyện dựng từ mẫu có sẵn, chưa kết nối AI thật.</p>`,{cls:'ui-sm'});
  d.querySelector('#sOb').onclick=()=>{d.close();setTimeout(onboarding,120)};
  d.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{if(b.dataset.lang!==HD_LANG)setLang(b.dataset.lang)});
  d.querySelector('#sSnd').onchange=e=>{SFX.set(e.target.checked);sndBtn();if(e.target.checked)SFX.play('chime')};
  d.querySelector('#sCalm').onchange=e=>{G.calm=e.target.checked;save();document.documentElement.classList.toggle('calm',G.calm)};
  const r=d.querySelector('#sReset');r.onclick=()=>{if(r.dataset.c){localStorage.removeItem(KEY);location.href='index.html'}else{r.dataset.c=1;r.textContent='Bấm lần nữa để xoá hết';r.classList.add('warn')}};
}

/* ================= HEADER + THANH TIẾN TRÌNH ================= */
const WHERE={home:'🏠 Nhà Hạt Dẻ',world:'🗺 Khám phá · Làng Hạt',garden:'🗺 Khám phá · Khu vườn ý tưởng',talk:'💬 Trò chuyện với Hạt Dẻ',collection:'🎒 Bộ sưu tập',limits:'Về Hạt Dẻ · Hạt Dẻ chưa giỏi',character:'Về Hạt Dẻ · Hồ sơ nhân vật',behind:'Về Hạt Dẻ · Behind the Acorn'};
function renderBar(){
  const L=levelInfo();
  const ac=document.getElementById('hdAc');if(ac)ac.textContent=G.ac;
  const lv=document.getElementById('hdLv');if(lv){lv.textContent='Cấp '+L.l;lv.parentElement.title=`${L.cur.vi} · ${L.cur.en}${L.nx?` — còn ${L.left} 🌰 để lên cấp ${L.l+1}`:''}`}
  const bar=document.getElementById('pbar'); if(!bar)return;
  const n=nextStep(), here=bar.dataset.where;
  bar.innerHTML=`<div class="pb-in"><span class="pb-where">📍 ${WHERE[here]||''}</span>
   <a class="pb-next" href="${n.href}"><b>Tiếp theo:</b> ${n.ic} ${esc(n.t)} →</a></div>`;
}
document.documentElement.classList.toggle('calm',!!G.calm);
document.addEventListener('DOMContentLoaded',()=>{
  dailySet();checkMissions();checkAch();renderBar();
  const s=document.getElementById('hdSet');if(s)s.onclick=settings;
  const lg=document.getElementById('hdLang');if(lg){lg.innerHTML=HD_LANG==='en'?'<span>VI</span><b>EN</b>':'<b>VI</b><span>EN</span>';lg.onclick=()=>setLang(HD_LANG==='en'?'vi':'en')}
  const sb=document.getElementById('hdSnd');if(sb){sb.onclick=()=>{SFX.set(!SFX.on());sndBtn();if(SFX.on())SFX.play('chime')};sndBtn()}
  addEventListener('hashchange',()=>{if(location.hash==='#hello')onboarding()});
  if(location.hash==='#hello')setTimeout(onboarding,200);
});
