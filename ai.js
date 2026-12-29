/* =====================================================================
   HẠT DẺ · ai.js — lớp "não" tách riêng khỏi giao diện.
   MODE='demo': câu trả lời dựng từ mẫu có sẵn theo chủ đề + từ khoá.
   Không phải AI tạo sinh. Khi có backend, đổi MODE='api' và điền ENDPOINT:
   giao diện không cần sửa vì respond() luôn trả về cùng một cấu trúc.
   ===================================================================== */
const HatDeAI=(()=>{
const MODE='demo';            // 'demo' | 'api'
const ENDPOINT='';            // ví dụ: '/api/hatde' (hàm serverless giữ API key, không để key ở trình duyệt)

const norm=t=>t.toLowerCase().normalize('NFC');
const has=(t,arr)=>arr.some(w=>t.includes(w));
const TOPICS={
 cafe:{k:['cà phê','cafe','quán','khách','doanh thu','bán hàng','cửa hàng'],label:'quán / cửa hàng',
  assume:['Quán nhỏ, chủ yếu khách quanh khu vực','Bạn có thể thử thay đổi nhỏ mà không tốn nhiều tiền'],
  connect:['Khách mới thường tìm quán qua bạn bè hoặc mạng xã hội','Khách quen quay lại vì một lý do cụ thể: món, chỗ ngồi, người pha'],
  think:['Có thể người ta chưa biết quán (vấn đề tiếp cận)','Có thể biết rồi nhưng chưa có lý do quay lại (vấn đề giữ chân)','Có thể giờ mở cửa lệch với lúc khách cần'],
  ideas:['Thẻ tích điểm "uống 5 tặng 1" bằng giấy, rẻ mà dễ làm','Một góc chụp ảnh nhỏ để khách tự đăng lên mạng','Combo buổi sáng cho dân văn phòng gần đó','Mời 3 khách quen kể vì sao họ thích quán, dùng làm nội dung'],
  learn:['Khách hiện tại biết quán từ đâu','Giờ nào đông, giờ nào vắng','Quán gần đó đang làm gì khác'],
  steps:['Hỏi 10 khách: "Bạn biết quán từ đâu?"','Ghi lại số khách theo giờ trong 1 tuần','Chọn 1 thay đổi nhỏ, thử 2 tuần rồi so sánh'],
  ask:{q:'Bạn nghĩ vấn đề nằm ở đâu hơn?',opts:['Người ta chưa biết quán','Biết rồi nhưng ít quay lại','Mình chưa chắc, muốn đo trước']}},
 study:{k:['học','thi','deadline','môn','bài tập','ôn','ielts','tiếng trung','datacamp','coursera','điểm'],label:'việc học',
  assume:['Bạn đang học nhiều thứ cùng lúc','Thời gian rảnh không đều giữa các ngày'],
  connect:['Học nhiều nơi thì dễ quên lịch, không phải do lười','Ôn ngắn mà đều thường giữ kiến thức tốt hơn ôn dồn'],
  think:['Có thể vấn đề là lịch rời rạc, không thấy hết một lúc','Có thể mục tiêu quá to nên khó bắt đầu','Có thể thiếu một mốc kiểm tra nhỏ giữa chừng'],
  ideas:['Gom mọi lịch về một chỗ, mỗi nơi một màu','Chia mỗi môn thành phiên 25 phút','Tự kiểm tra bằng 5 câu hỏi cuối mỗi tuần','Học cùng một người bạn 1 buổi/tuần'],
  learn:['Kỹ thuật lặp lại ngắt quãng (spaced repetition)','Cách chia mục tiêu lớn thành việc nhỏ','Thời điểm trong ngày bạn tập trung tốt nhất'],
  steps:['Liệt kê mọi deadline 2 tuần tới vào một danh sách','Chọn 1 việc gấp nhất, làm 25 phút ngay hôm nay','Cuối tuần xem lại: việc nào trôi, vì sao'],
  ask:{q:'Điều làm bạn mệt nhất lúc này là gì?',opts:['Quá nhiều deadline','Khó bắt đầu','Học xong lại quên']}},
 content:{k:['tiktok','video','kênh','view','content','follow','youtube','instagram','reels','podcast','bài đăng'],label:'nội dung / kênh',
  assume:['Bạn đã đăng một vài nội dung rồi','Bạn muốn tăng người xem nhưng không muốn chạy quảng cáo'],
  connect:['3 giây đầu quyết định người ta có xem tiếp không','Người xem quay lại vì một chủ đề hoặc một con người cụ thể'],
  think:['Có thể chủ đề còn rộng, người xem chưa biết kênh để làm gì','Có thể đoạn mở đầu chưa đủ cuốn','Có thể đăng chưa đều nên thuật toán chưa hiểu kênh'],
  ideas:['Một series có tên riêng, mỗi tập cùng một khung','Mở đầu bằng câu hỏi hoặc kết quả trước','Biến bình luận của người xem thành tập tiếp theo','Đăng cùng giờ 3 lần/tuần trong 1 tháng'],
  learn:['Video nào của bạn giữ người xem lâu nhất','Người xem của bạn là ai, ở độ tuổi nào','3 kênh cùng chủ đề đang làm tốt điều gì'],
  steps:['Xem lại 10 video gần nhất, ghi lại tỉ lệ xem hết','Chọn 1 chủ đề hẹp, làm 3 video thử','So sánh sau 2 tuần, giữ lại kiểu tốt nhất'],
  ask:{q:'Bạn muốn ưu tiên điều gì trước?',opts:['Thêm người xem mới','Giữ người xem lâu hơn','Tìm chủ đề rõ ràng hơn']}},
 general:{k:[],label:'chủ đề này',
  assume:['Bạn muốn bắt đầu bằng việc nhỏ, làm được ngay','Bạn chưa cần một kế hoạch hoàn hảo'],
  connect:['Vấn đề rõ thì giải pháp dễ hiện ra hơn','Một bản thử nhỏ cho bạn biết nhiều hơn nhiều ngày suy nghĩ'],
  think:['Có thể mình cần hiểu rõ ai đang gặp chuyện này','Có thể có một cách đơn giản hơn bạn đang nghĩ','Có thể cần hỏi thêm người đã từng làm'],
  ideas:['Viết vấn đề ra đúng 1 câu','Hỏi 3 người xem họ có gặp chuyện tương tự không','Làm bản nhỏ nhất trong 1 buổi','Tìm 1 người đã làm việc tương tự để hỏi'],
  learn:['Ai đang gặp vấn đề này nhiều nhất','Người khác đã thử những cách nào','Điều gì đo được để biết mình đi đúng hướng'],
  steps:['Viết vấn đề ra 1 câu: chuyện gì, của ai','Hỏi 3 người liên quan','Chọn 1 việc nhỏ nhất, làm trong tuần này'],
  ask:{q:'Bạn muốn đi tiếp theo hướng nào?',opts:['Hiểu rõ vấn đề hơn','Có thêm ý tưởng','Lên kế hoạch làm luôn']}},
};
const MODES={brainstorm:'Brainstorm',discover:'Discover',organize:'Organize',create:'Create'};
const WANT={brainstorm:'nghĩ thêm ý tưởng',discover:'tìm hiểu cho rõ',organize:'sắp xếp lại',create:'biến nó thành việc làm được'};
function topicOf(t){for(const [k,v] of Object.entries(TOPICS))if(has(t,v.k))return k;return 'general'}
function modeOf(t){if(has(t,['ý tưởng','brainstorm','nghĩ ra','gợi ý']))return 'brainstorm';if(has(t,['là gì','tại sao','vì sao','như thế nào','tìm hiểu','học về']))return 'discover';
  if(has(t,['sắp xếp','kế hoạch','lịch','quản lý','tổ chức','ưu tiên']))return 'organize';return 'create'}
function short(t,n=60){t=t.trim().replace(/\s+/g,' ');return t.length>n?t.slice(0,n-1)+'…':t}

function build(text,mode,topic){
  const T=TOPICS[topic],m=mode||modeOf(norm(text));
  let create;
  if(m==='brainstorm')create={h:'Vài ý tưởng để bạn chọn',items:T.ideas};
  else if(m==='discover')create={h:'Những điều nên tìm hiểu trước',items:T.learn.concat(['Mình không tra cứu được nguồn thật ở chế độ demo, bạn kiểm tra lại ở sách, giáo trình hoặc người có chuyên môn nhé'])};
  else if(m==='organize')create={h:'Một cách sắp xếp gợi ý',items:['Hôm nay: '+T.steps[0],'Tuần này: '+T.steps[1],'Sau đó: '+T.steps[2]]};
  else create={h:'Bản nhỏ nhất + 3 bước đầu',items:T.steps};
  return {kind:'answer',mode:m,topic,title:short(text,70),
    collect:{said:short(text,120),known:mode?['Bạn chọn: '+MODES[m]+' ('+WANT[m]+')']:[],assume:(mode?[]:['Bạn đang muốn '+WANT[m]]).concat(['Chủ đề gần với '+T.label],T.assume)},
    connect:T.connect,think:T.think,create,ask:T.ask,
    unknown:['Bối cảnh cụ thể của bạn (thời gian, tiền, người cùng làm)','Bạn đã thử những gì rồi'],
    steps:T.steps};
}
function followUp(text,prev){
  const T=TOPICS[prev.topic],t=norm(text),pick=T.ask.opts.find(o=>t.includes(norm(o).slice(0,12)));
  if(pick){const idx=T.ask.opts.indexOf(pick);
    return {kind:'follow',title:pick,text:`Bạn chọn <b>${pick}</b>. Vậy mình gợi ý bắt đầu từ đây:`,items:[T.steps[Math.min(idx,2)],'Làm thử trong 1 tuần, ghi lại điều bạn thấy','Quay lại kể mình nghe, mình cùng chỉnh tiếp'],
      note:'Gợi ý theo mẫu thôi, bạn quyết nhé.',steps:[T.steps[Math.min(idx,2)],'Làm thử trong 1 tuần, ghi lại điều bạn thấy','Xem lại và chỉnh tiếp']}}
  return {kind:'follow',title:short(text,60),text:`Cảm ơn bạn đã kể thêm: “${short(text,90)}”. Mình ghi nhận, và điều này có thể làm thay đổi giả định ban đầu.`,
    items:['Giữ lại bước đầu: '+T.steps[0],'Điều chỉnh theo thông tin mới bạn vừa nói','Nếu vẫn chưa chắc, hỏi thêm 1–2 người có kinh nghiệm'],
    note:'Bản demo chưa hiểu sâu được chi tiết này. AI thật sẽ trả lời cụ thể hơn.',steps:[T.steps[0],'Điều chỉnh theo thông tin mới','Hỏi thêm người có kinh nghiệm']};
}
async function callAPI(payload){
  if(!ENDPOINT)throw new Error('no-endpoint');
  const r=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  if(!r.ok)throw new Error('http-'+r.status);return r.json();
}
async function respond({text,mode,prev}){
  const t=(text||'').trim();
  if(t.length>500)return {kind:'error',code:'too-long',msg:'Câu này hơi dài với mình rồi. Bạn tóm lại dưới 500 ký tự giúp mình nhé.'};
  if(MODE==='api'){try{return await callAPI({text:t,mode,prev})}catch(e){return {kind:'error',code:'api',msg:'Mình đang không kết nối được. Bạn thử lại sau ít phút nhé.'}}}
  await new Promise(r=>setTimeout(r,500));
  const words=t.split(/\s+/).filter(Boolean);
  if(prev&&words.length>=1&&t.length>=2)return followUp(t,prev);
  if(t.length<8||words.length<2||!/[a-zà-ỹ]/i.test(t))return {kind:'clarify',msg:'Mình chưa hiểu lắm. Bạn kể thêm một chút được không: chuyện gì đang xảy ra, và bạn mong điều gì?',examples:['Quán cà phê nhà mình dạo này ít khách','Mình có quá nhiều deadline, không biết bắt đầu từ đâu','Kênh TikTok của mình mãi không lên view']};
  return build(t,mode,topicOf(norm(t)));
}
function concept(t){
  const tp=TOPICS[topicOf(norm(t))];
  return {title:short(t,70),problem:`"${short(t,60)}" giải quyết chuyện gì? Viết ra 1 câu trước khi làm.`,who:tp===TOPICS.general?'Những người giống bạn đang gặp chuyện này':'Người quan tâm tới '+tp.label,
    small:'Một bản thử làm trong 1 buổi, cho 3 người xem',steps:['Viết ý tưởng ra 3 câu','Làm bản thử trong 1 buổi','Cho 3 người xem, ghi phản hồi']};
}
return {MODE,respond,concept,MODES};
})();
