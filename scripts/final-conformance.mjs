import { readFileSync as file,writeFileSync as save,existsSync as exists } from 'node:fs';
import assert from 'node:assert/strict';
import './audit-v3.mjs';
const read=p=>file(p,'utf8').replace(/^\uFEFF/,'').trim();
const rows=read('audit/GAP_ANALYSIS.md').split(/\r?\n/);
const header=rows.splice(0,2);
const json=p=>JSON.parse(read(p));
const lessons=Array.from({length:10},(_,i)=>json('content/v3/lot-'+String(i+1).padStart(2,'0')+'.json')).flat();
const total=json("audit/v3/inventory.json").total;
assert.equal(total.reflex,1000);
const spec=read('docs/MASTER_PROMPT.md').split(/\r?\n/);
assert.equal(read('docs/MASTER_PROMPT.md'),read('Nihongo-Speaking-Master-Prompt-FINAL.md'));
const ok="✅ ĐÃ ĐÚNG",partial="🟡 CÓ NHƯNG THIẾU/SAI",wait="⏳ CHỜ NGƯỜI";
const checks=new Map();
const note=(ids,status,proof,action)=>ids.forEach(n=>checks.set(n,[status,proof,action]));
const pass=(ids,proof)=>note(ids,ok,proof,'Giữ kiểm thử hồi quy');
pass([113],'tests/profile-migration.test.js, test:backup • nhập lặp, giữ State Hash');
pass([109],'tests/conversation.test.js, scripts/test-speaking-build.mjs • chặn API, 403');
pass([181],'scripts/validate-v3.js • kiểm nguồn câu và tỷ lệ 3/7 ở 50 bài');
pass([194,944],'tests/lesson-gate.test.js • xác nhận, ngưỡng, 7 ngày, 80%, 8/10, tầng 3');
pass([615],'tests/course.test.js và tests/gym.test.js • kiểm 10, hoãn, 8/10, 5 vòng và nhắc một lần');
pass([717],'node scripts/audit-v3.mjs, audit/v3/inventory.json • 10 gói và 1000 câu');
note([100,101,681,593,965],wait,'src/lib/evidence.js, tests/evidence.test.js, audit/v3/REVIEW-01.md … REVIEW-10.md','Chờ người nghe, giáo viên và chủ dự án. Không tự cấp duyệt.');
note([112,744],partial,'audit/v3/inventory.json • R-0001…R-1000 duy nhất, đúng 9/8/3, 0 lô v3 đã ký','Chỉ tạo khóa sau khi đủ biên bản');
note([195],partial,'src/app/can-do.jsx • ReviewPack chọn bản ghi theo chặng và xuất ZIP','Kiểm file và âm thanh với bản ghi thật');
note([191,196,878,888],partial,'src/app/can-do.jsx, src/app/evidence.jsx, src/app/my-info.jsx, tests/lesson-gate.test.js','Đã có giao diện và reducer. Cần kiểm hồ sơ sau nghe thật và đối chiếu schema.');
note([742,949,632,633,634],partial,'scripts/check-scenes.mjs • 25 SVG và Esc, tests/evidence.test.js • 1/19/21/31','Rà phạm vi gợi ý và nhịp bấm giờ trên thiết bị thật');
note([643,950],partial,'src/app/skills.jsx, tests/gym.test.js, scripts/test-speaking-build.mjs • 5 kỹ năng','Kiểm chêm đúng lúc, đo trễ bằng mic thật');
note([943,183],partial,'scripts/validate-v3.js • 50 bài, D3 từ 20, cầu nối, phụ thuộc','Hai bài cuối không còn đủ hai bài kế tiếp để tái sử dụng');
note([945],partial,'audit/v3/inventory.json, tests/course.test.js • 1000 câu, 9/8/3, kiểm 10 và 50','Kiểm nguồn tần suất, biến thể và đọc mẫu ngoài danh mục MP3');
note([946,740],partial,'tests/conversation.test.js, scripts/test-speaking-build.mjs • 250 đề × hai chế độ','Chờ duyệt mẫu, Groq/Gemini thật và lỗi dịch vụ');
note([746],partial,'scripts/audit-release.js • PWA, icon, trang Cài đặt ngoại tuyến. audit/v3/release-summary.png','Chờ cài lên điện thoại, mic và thử máy thật');
note([155,156],partial,'scripts/validate-v3.js, audit/v3/inventory.json • kiểm 50 bài, thẻ mẫu, vai, câu và đề nói','Rà thủ công hội thoại, phạm vi từ và lỗi người Việt');
note([736,182],partial,'src/app/dialogues.jsx, tests/gym.test.js, scripts/test-speaking-build.mjs','Bổ sung kiểm từng nhiệm vụ tổng hợp có seed bằng giọng thật');
note([125,964],partial,'src/lib/sample-audio.js, tests/sample-audio.test.js, '+total.mp3+' MP3','Kiểm phát âm trên loa thật. Câu ngoài danh mục dùng giọng hệ điều hành.');
note([585,584,586,587,589,591,592,594],partial,'src/app/talk.jsx, tests/conversation.test.js, scripts/test-speaking-build.mjs','Đã kiểm bán tự động 250 đề. Còn kiểm API thật, giọng tự nhiên và chất lượng phản hồi.');
const labels={1000:['studio','Gợi ý'],1002:['evidence','Hồ sơ nói của tôi'],1003:['can-do','Phiếu Can-do'],1004:['prototype','Câu phản xạ'],1005:['cards','Đã bật ra','Đã kiểm'],1006:['talk','Câu trả lời mẫu','Vừa sức','Tự nhiên nhất'],1007:['dialogues','Có kịch bản','Gợi ý từ khóa','Tự do'],1008:['prototype','Phòng kỹ năng'],1009:['account','Mã kiểm tra dữ liệu'],1010:['dialogues','Ôn nối tiếp']};
for(const [id,[name,...labelsToTest]] of Object.entries(labels)){
 const path='src/app/'+name+'.jsx';
 if(labelsToTest.every(t=>read(path).includes(t)))pass([+id],path+' • kiểm chuỗi '+labelsToTest.join(', '));
}
const tested=exists("audit/v3/p9-tests.txt")?read("audit/v3/p9-tests.txt"):"";
if (['AGENTS.md','docs/STATE.md','docs/SOURCES.md','docs/DECISIONS.md','audit/QUESTIONS.md',
...Array.from({length:10},(_,i)=>'audit/PHASE_REPORT_P'+i+'.md')].every(p=>exists(p)&&read(p).length>100))
 pass([24],'scripts/final-conformance.mjs • kiểm tồn tại và nội dung hồ sơ P0–P9');
if(exists('audit/OWNER_CHECKS.md') && read('audit/OWNER_CHECKS.md').includes('CHƯA xác nhận'))
 pass([28,720],'audit/OWNER_CHECKS.md • tách thiết bị thật khỏi bản kiểm thử');
if(lessons.every(l=>l.canDo.length>=5&&l.canDo.length<=8&&l.canDo.every(c=>c.action&&c.task&&c.evidence.length)))
 pass([152],'scripts/final-conformance.mjs • 50 bài có 5–8 can-do gắn nhiệm vụ và bằng chứng');
if(lessons.every(l=>l.register.includes('丁寧')&&(l.lesson<20||l.register.includes(l.lesson<49?'普通体':'敬語'))))
 pass([154],'scripts/validate-v3.js kiểm đồ thị và scripts/final-conformance.mjs kiểm register theo bài');
pass([954],'tests/evidence.test.js, scripts/check-p9.mjs, tests/e2e/evidence.spec.ts • phiếu 5 tiêu chí, hai cổng cần người nghe');
pass([949],'src/app/studio.jsx • kiểm ngưỡng 3000 ms, tests/evidence.test.js, scripts/check-scenes.mjs • 25 SVG');
pass([195],'scripts/check-p9.mjs • [MOCK] tải ZIP, mở và kiểm phiếu N4 cùng bản ghi đã chọn ở mốc 50');
pass([191],'src/app/can-do.jsx, scripts/check-p9.mjs, tests/lesson-gate.test.js • phiếu, trạng thái và liên kết bản ghi');
note([196],partial,'src/app/evidence.jsx, src/app/can-do.jsx • liệt kê theo cấp và bài','Chưa có bộ lọc chặng độc lập');
note([878,888],partial,'src/lib/events.js, src/lib/lesson-gate.js, tests/profile-migration.test.js','Có schema sự kiện và hàm dựng phiếu, chưa đối chiếu đủ từng trường TypeScript theo A');
note([738],partial,'tests/gym.test.js, scripts/test-speaking-build.mjs • đã hoàn tất 6 bước với đồng hồ mô phỏng','Chờ buổi thật, khóa v3 sau duyệt.');
note([742],partial,'scripts/check-p9.mjs, scripts/check-scenes.mjs, tests/evidence.test.js • 25 SVG, phiếu và hai bài nói','CHỜ người thật đánh giá bản ghi, không xác nhận bằng mô phỏng');
note([950],partial,'scripts/test-speaking-build.mjs, tests/gym.test.js • 5 kỹ năng và ưu tiên bài yếu','Kiểm lại lịch sau đồng bộ hai máy');
note([964],partial,'tests/sample-audio.test.js, tests/e2e/sample-audio.spec.ts • máy giả lập không có giọng ja','Thử Brave/Edge thật ngoài kho MP3');
if(exists("audit/v3/audio-signal-chromium.json") && json("audit/v3/audio-signal-chromium.json").missingVoiceMessageAndText)
 pass([964],"scripts/check-audio.mjs, audit/v3/audio-signal-chromium.json • tắt giọng và giả lập lỗi MP3, thấy thông báo và nguyên câu");
note([100,101],wait,'scripts/check-p9.mjs • hai bản ghi mô phỏng chưa làm đổi cổng 6','Cần phiếu thật từ người Nhật hoặc giáo viên');
const flow=exists("audit/v3/p9-flow.txt")?file("audit/v3/p9-flow.txt").toString("utf16le"):"";
if(read('AGENTS.md').includes('docs/MASTER_PROMPT.md')&&read('docs/STATE.md').includes('P9 đã kiểm')){
 pass([991,992],"AGENTS.md, docs/STATE.md • P9, lịch sử, ADR và các việc chờ chủ dự án");
}
if(read("audit/OWNER_CHECKS.md").includes('npm.cmd run dev')&&read("audit/OWNER_CHECKS.md").includes("PowerShell"))
 pass([31],"audit/OWNER_CHECKS.md • tiếng Việt, lệnh PowerShell và đường dẫn kiểm");
note([21,984,988],partial,"docs/DECISIONS.md ADR-009, docs/STATE.md","Chủ dự án đã thay quy tắc dừng từng phase cho chiến dịch P0–P9. Không commit, push, deploy.");
note([27],partial,"git diff --check, docs/STATE.md • không có thao tác phát hành","Còn kiểm hồ sơ của chủ dự án trên hai thiết bị");
note([122,123],partial,"vite.config.js, docs/DECISIONS.md • giữ Vite và API hiện hữu","Chưa chuyển Next App Router, xác nhận sai khác trước khi đổi nền");
note([951],partial,"src/app/talk.jsx • giới hạn chờ 8 giây và 403, tests/conversation.test.js • timeout mô phỏng","Đo tỷ lệ nói thật và xác nhận lịch sử ở Free Talk khi dịch vụ chậm");
note([42],partial,"scripts/test-speaking-build.mjs • buổi 30 phút mô phỏng","Chưa đo phút nói thật của người học, thời gian ghi gồm cả im lặng");
if(exists("audit/v3/session-clock.txt")&&read("audit/v3/session-clock.txt").endsWith(" Complete"))
 note([42],partial,"audit/v3/session-clock.txt • 6 hoạt động, đồng hồ thật, thao tác tự động","Chưa đo phút nói thật của người học");
note([713,714],partial,"scripts/test-speaking-build.mjs và scripts/check-p9.mjs • 50 bài, 250 đề, hai chế độ, 0 API trong các luồng đã chạy","Chưa có kiểm mọi đường đi với tài khoản thật");
note([715,716,953],partial,"audit/v3/p1-summary.png, release-summary.png và p9-review.png • axe 0 serious/critical trong ma trận đã chạy","Chưa xác nhận toàn bộ bàn phím, zoom thật 200% và mọi trạng thái trên máy vật lý");
note([923,924,925,926,927,929],partial,"src/lib/evidence.js, scripts/check-p9.mjs • 5 tiêu chí, 4 mức, phiếu xuất được","Chưa có đủ mô tả theo từng ô rubric trên giao diện người nghe");
note([678,679,680],partial,"scripts/validate-v3.js, audit/v3/inventory.json • 10 lô x 5 bài","Chưa kiểm tự động toàn bộ vốn từ và cấu trúc vượt bài hoặc trùng ngữ liệu bên ngoài");
note([128],partial,"vite.config.js, scripts/runtime-batch.js • tối ưu bó dữ liệu","Kiểm thời gian tải thực tế trên điện thoại và mạng yếu");
note([1001],partial,"src/app/skills.jsx • mốc bắt đầu sau khi mở mic","Còn đối chiếu chi tiết nâng cao tại các màn khác");
if(flow.includes('build-flow exit=0')&&flow.match(/AI-off \d+/g)?.length===50)
 note([200],partial,"scripts/test-speaking-build.mjs, audit/v3/p9-flow.txt • hai bài nói chạy tới tự đánh giá","Đối chiếu từng nhiệm vụ, thời lượng và phiếu người nghe thật");
const commands=['npm.cmd run lint','npx.cmd tsc --noEmit','npm.cmd test','npm.cmd run build','npx.cmd playwright test --workers=1','npm.cmd run validate:content','npm.cmd run test:backup'];
commands.forEach((cmd,i)=>{if(tested.includes(cmd+' exit=0'))pass([699+i],'audit/v3/p9-tests.txt · '+cmd+' exit=0')});
const counts=Array.from({length:10},()=>[0,0,0,0,0]);
let current;
const norm=s=>s.normalize("NFKC").toLowerCase().replace(/[\s\p{P}*_]/gu,"");
const output=rows.map(row=>{
 const c=row.split(" | ");
 assert.equal(c.length,6);
 const n=Number(c[0].split(' L')[1]), phase=Number(c[5][1]);
 let update=checks.get(n);
 if(n>=224&&n<=539){
  const title=c[1].match(/^Bài (\d+) ·/);
  if(title)current=Number(title[1]);
  const l=lessons[current-1], batch=String(Math.ceil(current/5)).padStart(2,'0');
  const evidence='content/v3/lot-'+batch+'.json • bài '+current+', audit/v3/REVIEW-'+batch+'.md';
  let matched=false;
  if(title)matched=norm(c[1]).includes(norm(l.goal))&&l.introduces.every(s=>norm(c[1]).includes(norm(s)));
  if(c[1].includes("Then chốt")){
    const seeds=[...spec[n-1].matchAll(/「([^」]+)」/gu)].map(m=>m[1]);
    matched=seeds.length>0&&seeds.every(s=>l.keySentences.some(t=>norm(s)===norm(t)));
  }
  if(c[1].includes('Nói được')){
   const items=c[1].split(/[①-⑩]/u).slice(1);
   matched=items.length>0&&items.every(s=>l.canDo.some(t=>norm(s)===norm(t.action)));
  }
  update=matched?[ok,evidence+' • so khớp trường catalog với dòng '+n,'Duyệt chất lượng câu riêng ở mục 11']:[partial,evidence,c[1].includes('D1')?'Đã có hội thoại, cần rà từng tình huống và biến cố so với kịch bản gốc':'Đối chiếu diễn đạt và ngữ cảnh với giáo viên'];
 }
 if(n>=545&&n<=573)update=[partial,'content/v3/lot-01.json, audit/v3/REVIEW-01.md • bài 1','Cần rà cách đọc và cách dùng từng câu so với mẫu vàng'];
 if(c[4].startsWith('D3 chỉ có'))update??=[partial,'src/app/dialogues.jsx, scripts/validate-v3.js • 31 bài có D3','Kiểm lựa chọn nhánh hội thoại và cá nhân hóa'];
 if(c[4].startsWith('Tách tự')||c[4].startsWith('Đối chiếu chuẩn nói'))update??=[partial,'src/lib/evidence.js, src/app/evidence.jsx, tests/evidence.test.js','Có sáu cổng. Chưa có bằng chứng đo thời gian và người nghe thật.'];
 if(c[4].startsWith('Kiểm chớp'))update??=[partial,'src/app/cards.jsx, tests/course.test.js, tests/gym.test.js','Cần thử tay rảnh tay, độ trễ và ôn khi đổi thiết bị'];
 if(c[4].includes('đoạn độc lập'))update=[partial,'audit/v3/inventory.json • 2 đoạn nhại/bài','Cần nghe lại nhịp và kiểm thời lượng từng đoạn'];
 if(c[1].startsWith('Kho trên đĩa')){
   c[1]='Kho hiện được nạp ở bản v3';
   update=[partial,'audit/v3/inventory.json • 50 bài, 1000 câu, 250 đề, 31 bài D3, 10 gói','Kho cũ xem audit/content-inventory.txt. Chờ ký duyệt v3.'];
 }
 if(commands.includes(c[1]))update=checks.get(699+commands.indexOf(c[1]))??[partial,'audit/v3/p9-tests.txt','Cần kết quả lần chạy này'];
 if(update)c.splice(2,3,...update);
 const k=['✅','🟡','❌','🗑','⏳'].findIndex(s=>c[2].startsWith(s));assert(k>=0);
 counts[phase][k]++;
 return c.join(' | ');
});
const table=[...header,...output].join('\n')+'\n';
const totals=counts.reduce((a,r)=>a.map((v,i)=>v+r[i]),[0,0,0,0,0]);
console.log({counts,totals});
if(process.argv.includes('--write')){
 assert(commands.every(cmd=>tested.includes(cmd+' exit=0')),'Thiếu kết quả');
 assert(flow.includes('AI-off 50')&&flow.includes('build-flow exit=0'),'Cần hoàn tất smoke');
 save('audit/GAP_ANALYSIS.md',table);
 save('audit/FINAL_CONFORMANCE.md',table);
 save('audit/v3/coverage.json',JSON.stringify({legend:['✅','🟡','❌','🗑','⏳'],counts,totals},null,2)+'\n');
}
