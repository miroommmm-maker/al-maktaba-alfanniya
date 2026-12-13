{
const K='tt-setup-v1';
const NEW=()=>({step:0,mode:null,school:{name:'',g:'g',days:5,np:7,brk:3},depts:[],teachers:[],grades:[],plan:{}});
let S=NEW();
try{const x=JSON.parse(localStorage.getItem(K));if(x&&x.school)S=Object.assign(NEW(),x)}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const AR=s=>String(s).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const CNT=(n,a,b,c)=>n===1||n===2?a:n<=10&&n>2?b:c;
const G=()=>S.school.g==='g';
const W={t:()=>G()?'معلمة':'معلم',ts:()=>G()?'المعلمات':'المعلمين',c:()=>G()?'منسقة':'منسق',cs:()=>G()?'المنسقات':'المنسقين'};
const STEPS=['البداية','المدرسة','الأقسام والمواد','الهيئة التدريسية','الفصول','الخطة الأسبوعية','المراجعة'];
const LEVELS=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
const DEPS0=[['اللغة العربية',['اللغة العربية']],['التربية الإسلامية',['التربية الإسلامية']],['اللغة الإنجليزية',['اللغة الإنجليزية']],['الرياضيات',['الرياضيات']],['العلوم',['العلوم']],['الدراسات الاجتماعية',['الدراسات الاجتماعية']],['الحوسبة',['الحوسبة وتكنولوجيا المعلومات']],['الفنون البصرية',['الفنون البصرية']],['التربية البدنية',['التربية البدنية']]];
const SUBJ=()=>S.depts.flatMap(d=>d.subs.map(s=>({s,d:d.n})));
const icon=p=>`<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
let msg='',pg=null,pasteOn=false;

function vStart(){
  return `<h2>أهلًا بكم في نظام الجداول</h2><p class="mu">نبدأ بإدخال بيانات المدرسة مرة واحدة، وتبقى محفوظة على هذا الجهاز.</p>
  <div class="modes">
  <button class="mode main" data-mode="manual">${icon('<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13 7l4 4"/>')}<span><b>الإدخال اليدوي</b><span class="mu">كتابة ${W.ts()} والأقسام و${W.cs()} والأنصبة والفصول خطوة بخطوة.</span></span></button>
  <button class="mode" data-mode="smart">${icon('<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>')}<span><b>الإدخال الذكي</b><span class="mu">رفع ملف الكشف، ثم توزيع الجدول آليًا بعدل.</span></span></button>
  </div>`}

function vSchool(){const s=S.school;
  return `<h2>بيانات المدرسة</h2><p class="mu">تظهر هذه البيانات في رأس كل جدول.</p>
  <div class="card"><label for="sn">اسم المدرسة</label><input type="text" id="sn" data-f="name" value="${esc(s.name)}" placeholder="مثال: مدرسة النور">
  <label>نوع المدرسة</label><div class="seg"><button data-g="g" aria-pressed="${s.g==='g'}">بنات</button><button data-g="b" aria-pressed="${s.g==='b'}">بنين</button></div>
  <div class="two"><div><label for="sd">أيام الدوام</label><input type="number" id="sd" data-f="days" min="1" max="6" value="${s.days}"></div>
  <div><label for="sp">عدد الحصص في اليوم</label><input type="number" id="sp" data-f="np" min="1" max="10" value="${s.np}"></div></div>
  <label for="sb">الفرصة بعد الحصة</label><input type="number" id="sb" data-f="brk" min="1" max="${s.np}" value="${s.brk}"></div>`}

function vDepts(){
  const have=new Set(S.depts.map(d=>d.n));
  return `<h2>الأقسام والمواد</h2><p class="mu">كل قسم وما يتبعه من مواد. اضغط على الاسم المقترح لإضافته.</p>
  <div class="chips">${DEPS0.map(([n])=>`<button class="chip add" data-qd="${esc(n)}" aria-pressed="${have.has(n)}">${esc(n)}</button>`).join('')}</div>
  <div class="card">${S.depts.length?S.depts.map((d,i)=>`<div class="dep"><div class="row"><input type="text" data-dn="${i}" value="${esc(d.n)}" aria-label="اسم القسم"><button class="x" data-dx="${i}" aria-label="حذف القسم">✕</button></div>
   <div class="chips">${d.subs.map((s,j)=>`<span class="chip">${esc(s)}<button data-sx="${i}|${j}" aria-label="حذف المادة">✕</button></span>`).join('')}</div>
   <div class="row" style="margin-top:8px"><input type="text" id="ns${i}" placeholder="مادة جديدة في هذا القسم"><button class="btn sm alt" data-sa="${i}">إضافة</button></div></div>`).join(''):'<div class="empty">لا توجد أقسام بعد.</div>'}
  <div class="row" style="margin-top:14px"><input type="text" id="nd" placeholder="اسم قسم جديد"><button class="btn sm" id="ad">إضافة قسم</button></div></div>`}

function vTeachers(){
  const dop=v=>`<option value="">القسم</option>`+S.depts.map(d=>`<option ${d.n===v?'selected':''}>${esc(d.n)}</option>`).join('');
  if(!S.depts.length)return `<h2>الهيئة التدريسية</h2><div class="card empty">أضيفوا الأقسام أولًا من الخطوة السابقة.</div>`;
  return `<h2>الهيئة التدريسية</h2><p class="mu">عدد ${W.ts()}: ${AR(S.teachers.length)}، و${W.cs()}: ${AR(S.teachers.filter(t=>t.co).length)}. النصاب هو عدد الحصص الأسبوعية.</p>
  <div class="row" style="margin-top:10px"><button class="btn" id="at">إضافة ${W.t()}</button><button class="btn alt" id="pt">لصق قائمة أسماء</button></div>
  ${pasteOn?`<div class="card"><label for="pa">اسم في كل سطر</label><textarea id="pa"></textarea><div class="two"><div><label for="pd">القسم</label><select id="pd">${dop('')}</select></div><div><label for="pn">النصاب</label><input type="number" id="pn" min="0" max="40" value="18"></div></div><div class="row" style="margin-top:10px"><button class="btn" id="pgo">إضافة الأسماء</button></div></div>`:''}
  ${S.teachers.length?S.teachers.map((t,i)=>`<div class="t"><div class="row"><input type="text" data-tn="${i}" value="${esc(t.n)}" placeholder="الاسم الأول واسم الأب" aria-label="الاسم"><button class="x" data-tx="${i}" aria-label="حذف">✕</button></div>
   <div class="row"><select data-td="${i}" aria-label="القسم">${dop(t.d)}</select><input type="number" class="num" data-tl="${i}" value="${t.l}" min="0" max="40" aria-label="النصاب"></div>
   <div class="row"><label class="ck"><input type="checkbox" data-tc="${i}" ${t.co?'checked':''}>${W.c()} القسم</label>${G()?`<label class="ck"><input type="checkbox" data-tr="${i}" ${t.r?'checked':''}>ساعات رضاعة</label>`:''}</div></div>`).join(''):`<div class="card empty">لا يوجد ${W.ts()} بعد.</div>`}`}

function vGrades(){
  const have=new Set(S.grades.map(g=>g.n));
  return `<h2>الفصول</h2><p class="mu">اختاروا المستويات الموجودة في المدرسة، ثم عدد الشعب في كل مستوى.</p>
  <div class="chips">${LEVELS.map(n=>`<button class="chip add" data-ql="${n}" aria-pressed="${have.has(n)}">${n}</button>`).join('')}</div>
  <div class="card">${S.grades.length?S.grades.map((g,i)=>`<div class="pl"><span>${esc(g.n)}</span><label class="mu" for="gs${i}" style="margin:0">الشعب</label><input type="number" class="num" id="gs${i}" data-gs="${i}" min="1" max="20" value="${g.k}"></div>`).join(''):'<div class="empty">لم يُختَر أي مستوى بعد.</div>'}
  ${S.grades.length?`<p class="mu" style="margin:10px 0 0">مجموع الفصول: <b id="gt">${AR(S.grades.reduce((a,g)=>a+g.k,0))}</b></p>`:''}</div>`}

function vPlan(){
  const sj=SUBJ();if(!S.grades.length||!sj.length)return `<h2>الخطة الأسبوعية</h2><div class="card empty">أضيفوا المواد والفصول أولًا.</div>`;
  if(!S.grades.some(g=>g.n===pg))pg=S.grades[0].n;
  const p=S.plan[pg]||{},tot=sj.reduce((a,x)=>a+(+p[x.s]||0),0),cap=S.school.days*S.school.np;
  return `<h2>الخطة الأسبوعية</h2><p class="mu">عدد حصص كل مادة في الأسبوع لكل مستوى، كما في دليل الخطط الدراسية.</p>
  <div class="card"><label for="pgs">المستوى</label><select id="pgs">${S.grades.map(g=>`<option ${g.n===pg?'selected':''}>${esc(g.n)}</option>`).join('')}</select>
  <div style="margin-top:8px">${sj.map(x=>`<div class="pl"><span>${esc(x.s)}</span><input type="number" class="num" data-pv="${esc(x.s)}" min="0" max="15" value="${p[x.s]??''}" aria-label="حصص ${esc(x.s)}"></div>`).join('')}</div>
  <p style="margin:10px 0 0">المجموع: <b id="ptot" class="${tot>cap?'bad':tot===cap?'good':''}">${AR(tot)}</b> <span class="mu">من ${AR(cap)} حصة متاحة في الأسبوع</span></p>
  <div class="row" style="margin-top:10px"><button class="btn sm alt" id="pall">نسخ هذه الخطة إلى المستويات الفارغة</button></div></div>`}

function vReview(){
  const sj=SUBJ(),cap=S.school.days*S.school.np;
  const need={},have={};
  S.grades.forEach(g=>{const p=S.plan[g.n]||{};sj.forEach(x=>{need[x.d]=(need[x.d]||0)+(+p[x.s]||0)*g.k})});
  S.teachers.forEach(t=>{if(t.d)have[t.d]=(have[t.d]||0)+(+t.l||0)});
  const C=[];
  C.push([!!S.school.name.trim(),'اسم المدرسة مكتوب.','اسم المدرسة غير مكتوب.']);
  const noCo=S.depts.filter(d=>!S.teachers.some(t=>t.d===d.n&&t.co)).map(d=>d.n);
  C.push([!noCo.length,`لكل قسم ${W.c()}.`,`أقسام بلا ${W.c()}: ${noCo.join('، ')}.`]);
  const multi=S.depts.filter(d=>S.teachers.filter(t=>t.d===d.n&&t.co).length>1).map(d=>d.n);
  if(multi.length)C.push([false,'',`أكثر من ${W.c()} في: ${multi.join('، ')}.`]);
  const noD=S.teachers.filter(t=>!t.d||!t.n.trim()).length;
  C.push([!noD,`كل ${W.ts()} لهم اسم وقسم.`,`${AR(noD)} بلا اسم أو بلا قسم.`]);
  const over=S.grades.filter(g=>sj.reduce((a,x)=>a+(+(S.plan[g.n]||{})[x.s]||0),0)>cap).map(g=>g.n);
  C.push([!over.length,'الخطة الأسبوعية لا تتجاوز الحصص المتاحة.',`الخطة تتجاوز ${AR(cap)} حصة في: ${over.join('، ')}.`]);
  const empty=S.grades.filter(g=>!sj.some(x=>+(S.plan[g.n]||{})[x.s])).map(g=>g.n);
  C.push([!empty.length,'لكل مستوى خطة أسبوعية.',`مستويات بلا خطة: ${empty.join('، ')}.`]);
  const short=S.depts.filter(d=>(need[d.n]||0)>(have[d.n]||0));
  C.push([!short.length,'أنصبة كل قسم تغطي حصصه.',`أقسام تحتاج أنصبة أكثر: ${short.map(d=>d.n).join('، ')}.`]);
  const ok=C.every(c=>c[0]);
  return `<h2>المراجعة</h2><p class="mu">${esc(S.school.name||'المدرسة')}، ${G()?'بنات':'بنين'}، ${AR(S.school.days)} أيام، ${AR(S.school.np)} حصص يوميًا، والفرصة بعد الحصة ${AR(S.school.brk)}.</p>
  <div class="sum"><div><b>${AR(S.teachers.length)}</b><span>${W.ts()}</span></div><div><b>${AR(S.depts.length)}</b><span>${CNT(S.depts.length,'قسم','أقسام','قسمًا')}</span></div><div><b>${AR(S.grades.reduce((a,g)=>a+g.k,0))}</b><span>${CNT(S.grades.reduce((a,g)=>a+g.k,0),'فصل','فصول','فصلًا')}</span></div></div>
  <div class="card">${C.map(c=>`<div class="chk ${c[0]?'ok':'no'}"><i>${c[0]?'✓':'!'}</i><span>${esc(c[0]?c[1]:c[2])}</span></div>`).join('')}</div>
  <div class="card"><h2 style="font-size:16px">الأنصبة مقابل الحصص المطلوبة</h2><table><thead><tr><th>القسم</th><th class="n">المطلوب</th><th class="n">الأنصبة</th></tr></thead><tbody>${S.depts.map(d=>{const a=need[d.n]||0,b=have[d.n]||0;return `<tr><td>${esc(d.n)}</td><td class="n">${AR(a)}</td><td class="n ${b<a?'bad':'good'}">${AR(b)}</td></tr>`}).join('')}</tbody></table></div>
  <div class="card"><p style="margin:0">${ok?'البيانات مكتملة، وجاهزة لبناء الجدول.':'يمكن الحفظ الآن وإكمال الناقص لاحقًا.'}</p><div class="row" style="margin-top:10px"><button class="btn" id="fin">حفظ البيانات</button><button class="btn" id="tosm">التوزيع الآلي</button><button class="btn alt" id="rst">${S.rst?'تأكيد المسح':'مسح كل البيانات'}</button></div><div class="msg">${esc(msg)}</div></div>`}

/* ===== قراءة PDF نصي داخل المتصفح ===== */
const NRM=s=>String(s).normalize('NFKC').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
const SUBJ0=['اللغة العربية','التربية الإسلامية','اللغة الإنجليزية','الرياضيات','العلوم','الفيزياء','الكيمياء','الأحياء','الدراسات الاجتماعية','الحوسبة وتكنولوجيا المعلومات','الحاسب الآلي','الفنون البصرية','التربية الفنية','التربية البدنية','المهارات الحياتية','الموسيقى','التربية الأسرية','الإدارة والاقتصاد'];
const toN=s=>{const t=String(s).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).trim();return /^\d{1,2}$/.test(t)?+t:null};
const FORM=(()=>{const m={};let g=[];const fl=()=>{if(g.length===4){m[g[1]]='f';m[g[2]]='i';m[g[3]]='m'}else if(g.length===2)m[g[1]]='f';g=[]};
  for(let c=0xFE80;c<=0xFEFC;c++){const ch=String.fromCharCode(c);if(g.length&&String.fromCharCode(g[0]).normalize('NFKC')!==ch.normalize('NFKC'))fl();g.push(c)}fl();
  const o={};Object.keys(m).forEach(k=>o[String.fromCharCode(+k)]=m[k]);return o})();
const JL=c=>FORM[c]==='i'||FORM[c]==='m',JR=c=>FORM[c]==='f'||FORM[c]==='m';
let PDFJS=null;
async function pdfLines(f){
  if(!PDFJS){PDFJS=await import(new URL('../lib/pdfjs/pdf.min.mjs',document.baseURI).href);PDFJS.GlobalWorkerOptions.workerSrc=new URL('../lib/pdfjs/pdf.worker.min.mjs',document.baseURI).href}
  const doc=await PDFJS.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false,enableXfa:false}).promise,out=[];
  for(let i=1;i<=doc.numPages;i++){const its=(await (await doc.getPage(i)).getTextContent()).items.filter(x=>x.str);
    const rows=[];its.forEach(x=>{const y=x.transform[5],r=rows.find(r=>Math.abs(r.y-y)<3);r?r.a.push(x):rows.push({y,a:[x]})});
    rows.sort((a,b)=>b.y-a.y).forEach(r=>{const a=r.a.sort((p,q)=>q.transform[4]-p.transform[4]);
      const gp=(p,x)=>p.transform[4]-(x.transform[4]+x.width),TH=x=>Math.max(7,(x.height||0)*.7);
      const L=/^[\d٠-٩\/.\-:%a-zA-Z]+$/;for(let j=0;j<a.length;){if(L.test(a[j].str)){let k=j;while(k+1<a.length&&L.test(a[k+1].str)&&gp(a[k],a[k+1])<TH(a[k+1]))k++;a.splice(j,k-j+1,...a.slice(j,k+1).reverse());j=k+1}else j++}
      let cells=[''],prev=null;a.forEach(x=>{if(prev){const g=gp(prev,x),jn=JL(prev.str.slice(-1))||JR(x.str[0]);
        if(!jn&&g>TH(x)&&cells[cells.length-1].trim())cells.push('');else if(!jn&&g>1.2&&x.str!==' ')cells[cells.length-1]+=' '}cells[cells.length-1]+=x.str;prev=x});
      cells=cells.map(c=>c.normalize('NFKC').replace(/\s+/g,' ').trim()).filter(Boolean);if(cells.length)out.push(cells)})}
  return out}
function parseLines(lines){
  const known=[...new Set([...SUBJ().map(x=>x.s),...S.depts.map(d=>d.n),...SUBJ0])];
  const subOf=c=>{const n=NRM(c);return known.find(k=>NRM(k)===n)||known.find(k=>n.length>3&&(NRM(k).includes(n)||n.includes(NRM(k))))};
  const lvOf=c=>LEVELS.find(l=>NRM(c)===NRM(l)||NRM(c)===NRM('الصف '+l));
  const T=[],P=[];let hdr=null;
  lines.forEach(cs=>{const lv=cs.map(lvOf).filter(Boolean);if(lv.length>=2){hdr=lv;return}
    const nums=cs.map(toN),sIdx=cs.findIndex(c=>subOf(c));
    if(sIdx>=0&&hdr&&nums.filter(v=>v!=null).length>=2&&!cs.some((c,i)=>i!==sIdx&&nums[i]==null&&c.split(' ').length>=2)){const v=nums.filter(v=>v!=null),vals={};hdr.forEach((l,i)=>{if(v[i]!=null)vals[l]=v[i]});P.push({s:subOf(cs[sIdx]),vals,on:true});return}
    const nm=cs.find((c,i)=>nums[i]==null&&i!==sIdx&&/^[\u0600-\u06FF ]+$/.test(c)&&c.split(' ').length>=2&&c.split(' ').length<=5&&!subOf(c)&&!/كشف|الخطة|المادة|الاسم|ملاحظ|العام|المدرسة|الصف|اسبوع|أسبوع/.test(c));
    const load=[...nums].reverse().find(v=>v!=null&&v>=4&&v<=40);
    if(nm&&load!=null){const s=sIdx>=0?subOf(cs[sIdx]):'',dep=s?(S.depts.find(d=>d.n===s||d.subs.includes(s))?.n||s):'';const all=cs.join(' ');
      T.push({n:nm.split(' ').slice(0,2).join(' '),full:nm,d:dep,l:load,co:/منسق/.test(all),r:/رضاع/.test(all),on:true})}});
  return{t:T,p:P}}
function vImp(){const I=S.imp;if(!I)return'';
  const dep=new Set([...S.depts.map(d=>d.n),...I.t.map(t=>t.d).filter(Boolean)]);
  const dop=v=>`<option value="">القسم</option>`+[...dep].map(d=>`<option ${d===v?'selected':''}>${esc(d)}</option>`).join('');
  return `<div class="card" id="impc"><h3>مراجعة ما قُرئ من الملف</h3><p class="mu">صحّحوا ما يلزم، وأزيلوا علامة الصح عن أي سطر لا يُراد إضافته.</p>
  <h3 style="margin-top:12px">${W.ts()} (${AR(I.t.length)})</h3>${I.t.length?I.t.map((t,i)=>`<div class="t"><div class="row"><label class="ck"><input type="checkbox" data-io="t|${i}" ${t.on?'checked':''} aria-label="إضافة"></label><input type="text" data-it="${i}|n" value="${esc(t.n)}" aria-label="الاسم"></div>
   <div class="row"><select data-it="${i}|d" aria-label="القسم">${dop(t.d)}</select><input type="number" class="num" data-it="${i}|l" value="${t.l}" aria-label="النصاب"></div>
   <div class="row"><label class="ck"><input type="checkbox" data-it="${i}|co" ${t.co?'checked':''}>${W.c()}</label>${G()?`<label class="ck"><input type="checkbox" data-it="${i}|r" ${t.r?'checked':''}>ساعات رضاعة</label>`:''}</div></div>`).join(''):'<div class="empty">لم يُعثر على أسماء.</div>'}
  <h3 style="margin-top:14px">الخطة الأسبوعية (${AR(I.p.length)})</h3>${I.p.length?`<div class="tw"><table class="tt"><thead><tr><th></th><th>المادة</th>${[...new Set(I.p.flatMap(p=>Object.keys(p.vals)))].map(l=>`<th>${esc(l)}</th>`).join('')}</tr></thead><tbody>${(()=>{const L=[...new Set(I.p.flatMap(p=>Object.keys(p.vals)))];return I.p.map((p,i)=>`<tr><td><input type="checkbox" data-io="p|${i}" ${p.on?'checked':''} aria-label="إضافة"></td><th>${esc(p.s)}</th>${L.map(l=>`<td><input type="number" class="num" style="width:56px!important" data-ip="${i}|${esc(l)}" value="${p.vals[l]??''}"></td>`).join('')}</tr>`).join('')})()}</tbody></table></div>`:'<div class="empty">لم يُعثر على خطة دراسية.</div>'}
  <div class="row" style="margin-top:12px"><button class="btn" id="iok">اعتماد المحدد</button><button class="btn alt" id="ino">إلغاء</button></div></div>`}
function impApply(){const I=S.imp;let nt=0,np=0;
  I.t.filter(t=>t.on&&t.n.trim()).forEach(t=>{if(t.d&&!S.depts.some(d=>d.n===t.d))S.depts.push({n:t.d,subs:[t.d]});S.teachers.push({n:t.n.trim(),d:t.d,l:+t.l||0,co:!!t.co,r:!!t.r});nt++});
  I.p.filter(p=>p.on).forEach(p=>{if(!SUBJ().some(x=>x.s===p.s)){const d=S.depts.find(d=>d.n===p.s);d?d.subs.push(p.s):S.depts.push({n:p.s,subs:[p.s]})}
    Object.entries(p.vals).forEach(([l,v])=>{if(!S.grades.some(g=>g.n===l)){S.grades.push({n:l,k:1});S.grades.sort((a,b)=>LEVELS.indexOf(a.n)-LEVELS.indexOf(b.n))}(S.plan[l]=S.plan[l]||{})[p.s]=+v||0});np++});
  S.imp=null;imsg=`أُضيفت الأسماء (${AR(nt)}) والمواد (${AR(np)}). عدد الشعب في كل مستوى يُضبط من خطوة «الفصول».`}

/* ===== الإدخال الذكي والتوزيع الآلي ===== */
const RK='tt-result-v1';
let R=null;try{R=JSON.parse(localStorage.getItem(RK))}catch(e){}
let rv={k:'c',i:0},imsg='',busy=false;
const CLS=()=>S.grades.flatMap(g=>Array.from({length:g.k},(_,j)=>({n:g.n+' '+AR(j+1),g:g.n})));
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function build(seed){
  const rnd=rng(seed),D=+S.school.days,P=+S.school.np,cls=CLS(),dep={};SUBJ().forEach(x=>dep[x.s]=x.d);
  const T=S.teachers.map((t,i)=>({i,d:t.d,cap:+t.l||0,r:!!t.r,u:0}));
  const ok=(t,p)=>!(T[t].r&&p>P-2);
  /* ١) إسناد المواد للمعلمات حسب القسم والنصاب */
  let tasks=[];cls.forEach((c,ci)=>{const pl=S.plan[c.g]||{};Object.keys(pl).forEach(s=>{const n=+pl[s]||0;if(n>0&&dep[s]!=null)tasks.push({ci,g:c.g,s,n,dep:dep[s]})})});
  tasks.sort((a,b)=>b.n-a.n||rnd()-.5);
  const same={},over=[];
  tasks.forEach(k=>{const pool=T.filter(t=>t.d===k.dep);if(!pool.length){k.t=-1;return}
    const key=k.g+'|'+k.s,pref=same[key]||[];
    const sc=t=>(t.cap-t.u>=k.n?1000:0)+(pref.includes(t.i)?300:0)+(t.cap-t.u)*5+(t.r?-2:0)+rnd();
    const t=pool.reduce((a,b)=>sc(b)>sc(a)?b:a);k.t=t.i;t.u+=k.n;if(t.u>t.cap)over.push(t.i);(same[key]=same[key]||[]).push(t.i)});
  /* ٢) توزيع الحصص على الأيام والحصص بلا تعارض */
  const cb=cls.map(()=>Array.from({length:D},()=>Array(P+1).fill(null)));
  const tb=T.map(()=>Array.from({length:D},()=>Array(P+1).fill(null)));
  const tday=(t,d)=>tb[t][d].filter(Boolean).length;
  const units=[];tasks.filter(k=>k.t>=0).forEach(k=>{for(let u=0;u<k.n;u++)units.push(k)});
  const free=t=>T[t].r?D*(P-2):D*P;
  units.sort((a,b)=>(T[a.t].u/free(a.t))-(T[b.t].u/free(b.t))||rnd()-.5).reverse();
  const un=[];
  const place=(k,d,p)=>{const L={s:k.s,t:k.t,ci:k.ci};cb[k.ci][d][p]=L;tb[k.t][d][p]=L};
  units.forEach(k=>{let best=null,bs=-1e9;const avg=Math.ceil(T[k.t].u/D);
    for(let d=0;d<D;d++){const sd=cb[k.ci][d].filter(x=>x&&x.s===k.s).length,td=tday(k.t,d);
      for(let p=1;p<=P;p++){if(cb[k.ci][d][p]||tb[k.t][d][p]||!ok(k.t,p))continue;
        let s=-sd*100-(td>=avg?40:0)-td*4+rnd()*3;
        const adj=[p-1,p+1].some(q=>cb[k.ci][d][q]&&cb[k.ci][d][q].s===k.s);if(adj)s-=30;
        if(s>bs){bs=s;best=[d,p]}}}
    if(best)place(k,best[0],best[1]);else un.push(k)});
  /* ٣) إصلاح: نقل حصة تمنع المكان إلى مكان آخر */
  const left=[];
  un.forEach(k=>{let done=false;
    for(let d=0;d<D&&!done;d++)for(let p=1;p<=P&&!done;p++){if(tb[k.t][d][p]||!ok(k.t,p))continue;const L=cb[k.ci][d][p];if(!L)continue;
      for(let d2=0;d2<D&&!done;d2++)for(let p2=1;p2<=P&&!done;p2++){if(cb[k.ci][d2][p2]||tb[L.t][d2][p2]||!ok(L.t,p2))continue;
        cb[k.ci][d][p]=null;tb[L.t][d][p]=null;cb[k.ci][d2][p2]=L;tb[L.t][d2][p2]=L;place(k,d,p);done=true}}
    if(!done)left.push(k)});
  let rep=0;cls.forEach((c,ci)=>{for(let d=0;d<D;d++){const seen={};for(let p=1;p<=P;p++){const L=cb[ci][d][p];if(L){if(seen[L.s])rep++;seen[L.s]=1}}}});
  return{cls:cls.map(c=>c.n),cb:cb.map(a=>a.map(r=>r.map(L=>L&&[L.s,L.t]))),tb:tb.map(a=>a.map(r=>r.map(L=>L&&[L.s,L.ci]))),
    total:units.length,left:left.length,leftL:left.map(k=>cls[k.ci].n+'، '+k.s),noT:[...new Set(tasks.filter(k=>k.t<0).map(k=>k.s))],over:[...new Set(over)],rep,D,P,brk:+S.school.brk,at:Date.now()}}
function runAuto(){let best=null;for(let s=1;s<=40;s++){const r=build(s*7919);if(!best||r.left<best.left||(r.left===best.left&&r.rep<best.rep))best=r;if(!best.left&&!best.rep)break}
  R=best;try{localStorage.setItem(RK,JSON.stringify(R))}catch(e){}}
function grid(){if(!R)return'';const isC=rv.k==='c',src=isC?R.cb[rv.i]:R.tb[rv.i];if(!src)return'';const t=!isC&&S.teachers[rv.i];
  let h='<div class="tw"><table class="tt"><thead><tr><th></th>';for(let p=1;p<=R.P;p++){h+=`<th>${AR(p)}</th>`;if(p===R.brk&&p<R.P)h+='<th class="fr">الفرصة</th>'}h+='</tr></thead><tbody>';
  for(let d=0;d<R.D;d++){h+=`<tr><th>${DAYS[d]}</th>`;for(let p=1;p<=R.P;p++){const L=src[d][p];
      if(L)h+=`<td><b>${esc(L[0])}</b><span>${esc(isC?(S.teachers[L[1]]?.n||''):R.cls[L[1]])}</span></td>`;
      else if(t&&t.r&&p>R.P-2)h+='<td class="rz">رضاعة</td>';else h+='<td></td>';
      if(p===R.brk&&p<R.P)h+='<td class="fr"></td>'}h+='</tr>'}
  return h+'</tbody></table></div>'}
const DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','السبت'];
function vSmart(){
  const nc=CLS().length,ready=S.teachers.length&&nc&&SUBJ().length&&S.grades.some(g=>Object.values(S.plan[g.n]||{}).some(v=>+v));
  let h=`<h2>الإدخال الذكي</h2><p class="mu">يقرأ النظام بيانات المدرسة من ملف، ثم يوزّع الجدول آليًا بعدل، ويبقى التعديل اليدوي متاحًا.</p>
  <div class="card"><h3>١. استيراد ملف</h3><p class="mu"><b>PDF:</b> كشف المعلمات أو دليل الوزارة المحوَّل من وورد، فتُقرأ الأسماء والأنصبة والخطة، ثم تُراجَع قبل الإضافة.<br><b>Excel أو CSV:</b> الأعمدة: الاسم، القسم، النصاب، ${W.c()} (نعم/لا)${G()?'، رضاعة (نعم/لا)':''}. تُضاف الأقسام الجديدة تلقائيًا.</p>
  <label class="btn alt up" for="xf">اختيار ملف</label><input type="file" id="xf" accept=".pdf,.xlsx,.csv" hidden><div class="msg">${esc(imsg)}</div>
  <p class="mu" style="margin-bottom:0">الصور وملفات PDF الممسوحة ضوئيًا تحتاج ربط خدمة ذكاء اصطناعي.</p></div>${vImp()}
  <div class="card"><h3>٢. البيانات الحالية</h3><div class="sum" style="margin-top:6px"><div><b>${AR(S.teachers.length)}</b><span>${W.ts()}</span></div><div><b>${AR(S.depts.length)}</b><span>${CNT(S.depts.length,'قسم','أقسام','قسمًا')}</span></div><div><b>${AR(nc)}</b><span>${CNT(nc,'فصل','فصول','فصلًا')}</span></div></div>
  <div class="row" style="margin-top:10px"><button class="btn alt sm" id="toman">مراجعة البيانات وتعديلها</button><button class="btn alt sm" id="demo">${S.demoAsk?'تأكيد: استبدال البيانات بمثال':'تعبئة بيانات مثال للتجربة'}</button></div></div>
  <div class="card"><h3>٣. التوزيع الآلي</h3><p class="mu">يراعي النصاب، وعدم التعارض، وتوزيع حصص المادة على أيام الأسبوع، وفراغ آخر حصتين لساعات الرضاعة.</p>
  <button class="btn" id="auto" ${ready?'':'disabled'}>${busy?'جارٍ التوزيع…':R?'إعادة التوزيع':'توزيع الجدول آليًا'}</button>${ready?'':'<p class="mu">أكملوا المعلمات والفصول والخطة الأسبوعية أولًا.</p>'}</div>`;
  if(R&&R.cb&&R.cls.length){
    const pct=R.total?Math.round((R.total-R.left)/R.total*100):0;
    h+=`<div class="card"><h3>النتيجة</h3><div class="sum"><div><b>${AR(R.total-R.left)}</b><span>حصة موزّعة</span></div><div><b>${AR(R.left)}</b><span>لم تُوزَّع</span></div><div><b>${AR(pct)}٪</b><span>نسبة الإنجاز</span></div></div>
    ${R.left?`<p class="bad" style="margin:10px 0 0">لم تجد هذه الحصص مكانًا: ${esc(R.leftL.slice(0,8).join('؛ '))}${R.left>8?'…':''}</p>`:'<p class="good" style="margin:10px 0 0">كل الحصص موزّعة بلا تعارض.</p>'}
    ${R.noT.length?`<p class="bad" style="margin:6px 0 0">مواد بلا ${W.t()}: ${esc(R.noT.join('، '))}.</p>`:''}
    ${R.over.length?`<p class="bad" style="margin:6px 0 0">تجاوز النصاب: ${esc(R.over.map(i=>S.teachers[i]?.n).join('، '))}.</p>`:''}</div>
    <div class="card"><div class="seg"><button data-rk="c" aria-pressed="${rv.k==='c'}">جداول الفصول</button><button data-rk="t" aria-pressed="${rv.k==='t'}">جداول ${W.ts()}</button></div>
    <label for="rsel">${rv.k==='c'?'الفصل':'الاسم'}</label><select id="rsel">${rv.k==='c'?R.cls.map((c,i)=>`<option value="${i}" ${i===rv.i?'selected':''}>${esc(c)}</option>`).join(''):S.depts.map(d=>`<optgroup label="${esc(d.n)}">${S.teachers.map((t,i)=>t.d===d.n?`<option value="${i}" ${i===rv.i?'selected':''}>${esc(t.n)}${t.co?' ('+W.c()+')':''}</option>`:'').join('')}</optgroup>`).join('')}</select>
    <div style="margin-top:10px">${grid()}</div></div>`}
  return h}
function demoData(){
  const F=['نورة','مريم','هند','سارة','فاطمة','عائشة','منى','ريم','أمل','حصة','موزة','شيخة','لطيفة','دانة','هيا','العنود','نوف','أسماء','خلود','رنا','سلمى','جواهر','بشرى','وفاء'],M=['أحمد','محمد','علي','خالد','سالم','حسن','يوسف','إبراهيم','عبدالله','ناصر','جاسم','حمد'];
  S.school=Object.assign(S.school,{name:S.school.name||'مدرسة النموذج',days:5,np:7,brk:3});
  S.depts=DEPS0.map(([n,s])=>({n,subs:s.slice()}));
  S.grades=['الأول','الثاني','الثالث','الرابع','الخامس','السادس'].map(n=>({n,k:3}));
  const pl={'اللغة العربية':7,'التربية الإسلامية':3,'اللغة الإنجليزية':5,'الرياضيات':6,'العلوم':4,'الدراسات الاجتماعية':2,'الحوسبة وتكنولوجيا المعلومات':2,'الفنون البصرية':2,'التربية البدنية':3};
  S.plan={};S.grades.forEach(g=>S.plan[g.n]=Object.assign({},pl));
  S.teachers=[];let q=0;
  S.depts.forEach(d=>{const need=d.subs.reduce((a,s)=>a+(pl[s]||0),0)*18,n=Math.ceil((need+12)/18)+1;
    for(let j=0;j<n;j++){S.teachers.push({n:F[q%F.length]+' '+M[Math.floor(q/F.length*3+q)%M.length],d:d.n,l:j===0?12:18,co:j===0,r:q%11===3});q++}});
  R=null;try{localStorage.removeItem(RK)}catch(e){}}
/* قراءة Excel (xlsx) وCSV دون مكتبات خارجية */
function csvRows(t){t=t.replace(/^﻿/,'');const l0=t.split(/\r?\n/)[0]||'';const sep=l0.includes(',')?',':l0.includes(';')?';':l0.includes('\t')?'\t':',';
  const rows=[];let row=[],cell='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}
    else if(c==='"')q=true;else if(c===sep){row.push(cell);cell=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}
    else cell+=c}
  if(cell||row.length){row.push(cell);rows.push(row)}return rows}
async function unzip(buf){const d=new DataView(buf),u8=new Uint8Array(buf),files={};let e=-1;
  for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-65557);i--)if(d.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw new Error('zip');let p=d.getUint32(e+16,true);const n=d.getUint16(e+10,true);
  for(let k=0;k<n;k++){if(d.getUint32(p,true)!==0x02014b50)throw new Error('zip');
    const m=d.getUint16(p+10,true),cs=d.getUint32(p+20,true),nl=d.getUint16(p+28,true),xl=d.getUint16(p+30,true),cl=d.getUint16(p+32,true),lo=d.getUint32(p+42,true);
    const name=new TextDecoder().decode(u8.subarray(p+46,p+46+nl));
    const st=lo+30+d.getUint16(lo+26,true)+d.getUint16(lo+28,true);files[name]={m,data:u8.subarray(st,st+cs)};p+=46+nl+xl+cl}
  return async name=>{const f=files[name];if(!f)return null;if(f.m===0)return new TextDecoder().decode(f.data);if(f.m!==8)throw new Error('zip');
    return await new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}}
async function xlsxRows(buf){const get=await unzip(buf),X=t=>new DOMParser().parseFromString(t,'application/xml'),T=(n,tag)=>Array.from(n.getElementsByTagNameNS('*',tag));
  let path='xl/worksheets/sheet1.xml';
  try{const wb=X(await get('xl/workbook.xml')),sh=T(wb,'sheet')[0],rid=sh&&(sh.getAttribute('r:id')||sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'));
    const rel=rid&&T(X(await get('xl/_rels/workbook.xml.rels')),'Relationship').find(r=>r.getAttribute('Id')===rid);
    if(rel){const tg=rel.getAttribute('Target');path=tg.startsWith('/')?tg.slice(1):'xl/'+tg}}catch(e){}
  const ssx=await get('xl/sharedStrings.xml'),ss=ssx?T(X(ssx),'si').map(si=>T(si,'t').map(t=>t.textContent).join('')):[];
  const sx=await get(path);if(!sx)throw new Error('sheet');
  const col=r=>{let c=0;for(const ch of r.replace(/\d+/g,''))c=c*26+ch.charCodeAt(0)-64;return c-1};
  return T(X(sx),'row').map(r=>{const a=[];T(r,'c').forEach(c=>{const t=c.getAttribute('t'),v=T(c,'v')[0],ref=c.getAttribute('r');let val='';
    if(t==='s')val=v?ss[+v.textContent]||'':'';else if(t==='inlineStr')val=T(c,'t').map(x=>x.textContent).join('');else val=v?v.textContent:'';
    a[ref?col(ref):a.length]=val});for(let i=0;i<a.length;i++)if(a[i]===undefined)a[i]='';return a})}
function toObjs(rows){rows=rows.filter(r=>r.some(c=>String(c).trim()));if(!rows.length)return[];const h=rows[0].map(c=>String(c).trim());
  return rows.slice(1).map(r=>{const o={};h.forEach((k,i)=>{if(k)o[k]=r[i]===undefined?'':r[i]});return o})}
async function importFile(f){if(/\.pdf$/i.test(f.name)){imsg='جارٍ قراءة ملف PDF…';render(1);try{const L=await pdfLines(f);const r=parseLines(L);if(!L.length){imsg='الملف صورة ممسوحة لا نص فيها؛ قراءته تحتاج خدمة الذكاء الاصطناعي.';S.imp=null}else if(!r.t.length&&!r.p.length){imsg='قُرئ الملف، لكن لم يُعثر فيه على أسماء أو خطة دراسية.';S.imp=null}else{S.imp=r;imsg=''}}catch(e){imsg='تعذّرت قراءة ملف PDF.'}save();render(1);if(S.imp)setTimeout(()=>$('#impc')?.scrollIntoView());return}
  imsg='جارٍ قراءة الملف…';render(1);
  try{const rows=toObjs(/\.csv$/i.test(f.name)?csvRows(await f.text()):await xlsxRows(await f.arrayBuffer()));
    const col=(r,re)=>{const k=Object.keys(r).find(k=>re.test(k.trim()));return k?String(r[k]).trim():''};
    const yes=v=>/^(نعم|1|true|✓|x|y|yes)$/i.test(v);let n=0;
    rows.forEach(r=>{const nm=col(r,/اسم|name/i);if(!nm)return;const d=col(r,/قسم|dep/i);
      if(d&&!S.depts.some(x=>x.n===d))S.depts.push({n:d,subs:[d]});
      S.teachers.push({n:nm,d,l:+col(r,/نصاب|load/i)||0,co:yes(col(r,/منسق|coord/i)),r:yes(col(r,/رضاع/))});n++});
    imsg=n?`عدد الأسماء المضافة: ${AR(n)}.`:'لم يُعثر على عمود «الاسم» في الملف.'}
  catch(e){imsg='تعذّرت قراءة الملف. تأكدوا أنه Excel (xlsx) أو CSV.'}
  save();render(1)}

const VIEWS=[vStart,vSchool,vDepts,vTeachers,vGrades,vPlan,vReview];
function render(keep){
  const y=$('main').scrollTop;
  const sm=S.scr==='smart';
  $('#v').innerHTML=sm?vSmart():VIEWS[S.step]();
  $('#hd').textContent=S.school.name.trim()||'إعداد الجدول المدرسي';
  $('#hs').textContent=sm?'الإدخال الذكي والتوزيع الآلي':S.step?`الخطوة ${AR(S.step)} من ${AR(STEPS.length-1)}: ${STEPS[S.step]}`:'إعداد مدرسة جديدة';
  $('#bar').innerHTML=STEPS.slice(1).map((_,i)=>`<i class="${i<S.step?'on':''}"></i>`).join('');
  $('#ft').hidden=S.step===0&&!sm;
  $('#prev').textContent=sm?'رجوع':'السابق';$('#next').hidden=sm||S.step===STEPS.length-1;$('#bar').style.visibility=sm?'hidden':'';
  $('#pos').textContent=S.step?AR(S.step)+' من '+AR(STEPS.length-1):'';
  $('main').scrollTop=keep?y:0;msg='';save()}
const go=n=>{S.scr=null;S.step=Math.max(0,Math.min(STEPS.length-1,n));S.rst=false;render()};
$('#prev').onclick=()=>{if(S.scr==='smart'){S.scr=null;render();return}go(S.step-1)};
$('#next').onclick=()=>go(S.step+1);

const V=$('#v');
V.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.mode){S.mode=d.mode;if(d.mode==='smart'){S.scr='smart';render();return}go(1);return}
  if(b.id==='iok'){impApply();save();render(1);return}
  if(b.id==='ino'){S.imp=null;save();render(1);return}
  if(b.id==='toman'){S.scr=null;go(6);return}
  if(b.id==='demo'){if(!S.demoAsk&&(S.teachers.length||S.grades.length)){S.demoAsk=true;render(1);return}S.demoAsk=false;demoData();render(1);return}
  if(b.id==='auto'){busy=true;render(1);setTimeout(()=>{runAuto();busy=false;rv={k:'c',i:0};render(1)},30);return}
  if(b.id==='tosm'){S.scr='smart';render();return}
  if(d.rk){rv={k:d.rk,i:d.rk==='t'?(S.teachers.findIndex(t=>t.d===(S.depts[0]||{}).n)|0):0};render(1);return}
  if(d.g){S.school.g=d.g;render(1);return}
  if(d.qd){const i=S.depts.findIndex(x=>x.n===d.qd);if(i>=0)S.depts.splice(i,1);else{const z=DEPS0.find(x=>x[0]===d.qd);S.depts.push({n:z[0],subs:z[1].slice()})}render(1);return}
  if(d.dx){S.depts.splice(+d.dx,1);render(1);return}
  if(d.sx){const[i,j]=d.sx.split('|');S.depts[i].subs.splice(+j,1);render(1);return}
  if(d.sa){const inp=$('#ns'+d.sa),v=inp.value.trim();if(v&&!S.depts[d.sa].subs.includes(v))S.depts[d.sa].subs.push(v);render(1);setTimeout(()=>$('#ns'+d.sa)?.focus());return}
  if(b.id==='ad'){const v=$('#nd').value.trim();if(v&&!S.depts.some(x=>x.n===v))S.depts.push({n:v,subs:[v]});render(1);return}
  if(b.id==='at'){S.teachers.unshift({n:'',d:'',l:18,co:false,r:false});render(1);setTimeout(()=>V.querySelector('[data-tn="0"]')?.focus());return}
  if(b.id==='pt'){pasteOn=!pasteOn;render(1);return}
  if(b.id==='pgo'){const dd=$('#pd').value,l=+$('#pn').value||0;$('#pa').value.split('\n').map(s=>s.trim()).filter(Boolean).forEach(n=>S.teachers.push({n,d:dd,l,co:false,r:false}));pasteOn=false;render(1);return}
  if(d.tx){S.teachers.splice(+d.tx,1);render(1);return}
  if(d.ql){const i=S.grades.findIndex(x=>x.n===d.ql);if(i>=0)S.grades.splice(i,1);else{S.grades.push({n:d.ql,k:1});S.grades.sort((a,b)=>LEVELS.indexOf(a.n)-LEVELS.indexOf(b.n))}render(1);return}
  if(b.id==='pall'){const src=S.plan[pg]||{};S.grades.forEach(g=>{const p=S.plan[g.n];if(!p||!Object.values(p).some(v=>+v))S.plan[g.n]=Object.assign({},src)});msg='';render(1);return}
  if(b.id==='fin'){save();msg='تم الحفظ على هذا الجهاز.';const m=msg;render(1);V.querySelector('.msg').textContent=m;return}
  if(b.id==='rst'){if(S.rst){S=NEW();pg=null;render();return}S.rst=true;render(1);return}
});
V.addEventListener('input',e=>{const t=e.target,d=t.dataset;
  if(d.f){S.school[d.f]=t.type==='number'?Math.max(1,+t.value||1):t.value;if(d.f==='name')$('#hd').textContent=t.value.trim()||'إعداد الجدول المدرسي';save();return}
  if(d.dn!=null){const old=S.depts[d.dn].n,v=t.value;S.teachers.forEach(x=>{if(x.d===old)x.d=v});S.depts[d.dn].n=v;save();return}
  if(d.tn!=null){S.teachers[d.tn].n=t.value;save();return}
  if(d.tl!=null){S.teachers[d.tl].l=Math.max(0,+t.value||0);save();return}
  if(d.gs!=null){S.grades[d.gs].k=Math.max(1,+t.value||1);const e2=$('#gt');if(e2)e2.textContent=AR(S.grades.reduce((a,g)=>a+g.k,0));save();return}
  if(d.it&&t.type!=='checkbox'&&t.tagName!=='SELECT'){const[i,f]=d.it.split('|');S.imp.t[+i][f]=f==='l'?(+t.value||0):t.value;save();return}
  if(d.ip){const[i,l]=d.ip.split('|');S.imp.p[+i].vals[l]=+t.value||0;save();return}
  if(d.pv!=null){(S.plan[pg]=S.plan[pg]||{})[d.pv]=Math.max(0,+t.value||0);const p=S.plan[pg],tot=SUBJ().reduce((a,x)=>a+(+p[x.s]||0),0),cap=S.school.days*S.school.np,e2=$('#ptot');e2.textContent=AR(tot);e2.className=tot>cap?'bad':tot===cap?'good':'';save();return}
});
V.addEventListener('change',e=>{const t=e.target,d=t.dataset;
  if(d.td!=null){S.teachers[d.td].d=t.value;save();return}
  if(d.tc!=null){S.teachers[d.tc].co=t.checked;render(1);return}
  if(d.tr!=null){S.teachers[d.tr].r=t.checked;save();return}
  if(t.id==='pgs'){pg=t.value;render(1);return}
  if(d.io){const[k,i]=d.io.split('|');S.imp[k][+i].on=t.checked;save();return}
  if(d.it&&t.type==='checkbox'){const[i,f]=d.it.split('|');S.imp.t[+i][f]=t.checked;save();return}
  if(d.it&&t.tagName==='SELECT'){const[i,f]=d.it.split('|');S.imp.t[+i][f]=t.value;save();return}
  if(t.id==='rsel'){rv.i=+t.value;render(1);return}
  if(t.id==='xf'&&t.files[0]){importFile(t.files[0]);return}
  if(d.f==='np'||d.f==='days')render(1);
});
V.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const t=e.target;
  if(t.id==='nd')$('#ad').click();else if(t.id&&t.id.startsWith('ns'))V.querySelector(`[data-sa="${t.id.slice(2)}"]`).click()});
render();
}
