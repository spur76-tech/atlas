/* 인체 아틀라스 3D · 기능(JS) — index.html에서 분리 */

(function(){
"use strict";
if(!window.THREE){ document.getElementById("loading").textContent="3D 라이브러리를 불러오지 못했습니다"; return; }
/* ===================== 언어 (한국어 · English) =====================
   화면 문구는 한국어로 그대로 두고, English를 고르면 i18n-en.js의 사전(ATLAS_EN)으로 화면의 글자만 바꾼다.
   구조물 이름은 nm()/nm2()로 주·보조 이름을 고르고, translate="no" 안의 글자는 바꾸지 않는다. */
let LANG="ko";
try{ LANG=new URLSearchParams(location.search).get("lang")||localStorage.getItem("atlas-lang")||LANG; }catch(e){}
if(LANG!=="en") LANG="ko";
const nm=s=>(LANG==="en"&&s.en)?s.en:s.ko;          /* 주 이름 */
const nm2=s=>(LANG==="en"&&s.en)?s.ko:(s.en||"");   /* 보조 이름 */
const I18N=(()=>{
  const DICT=window.ATLAS_EN||{}, HAN=/[가-힣]/, cache=new Map();
  const ORDN=n=>n+(/1\d$/.test(n)?"th":({1:"st",2:"nd",3:"rd"}[n.slice(-1)]||"th"));
  /* 숫자가 섞여 만들어지는 문구 */
  const RULES=[
    [/(\d+)번째/g,(m,n)=>ORDN(n)],
    [/^(\d+)개$/,(m,n)=>n+(n==="1"?" item":" items")],
    [/^(\d+)종$/,(m,n)=>n+" types"],
    [/맞힘 (\d+) \/ 푼 문제 (\d+)/,(m,a,b)=>"Correct "+a+" / Answered "+b]
  ];
  const keys=Object.keys(DICT).filter(k=>k.length>1).sort((a,b)=>b.length-a.length);
  const esc=k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const SUB=keys.length?new RegExp(keys.map(esc).join("|"),"g"):null;
  function tr(str){
    if(!HAN.test(str)) return str;
    if(cache.has(str)) return cache.get(str);
    const lead=str.match(/^\s*/)[0], trail=str.match(/\s*$/)[0], core=str.trim().replace(/\s+/g," ");
    let out=DICT[core];
    const pre=core.match(/^[^가-힣A-Za-z0-9]+/);   /* "🔙 등"처럼 아이콘이 앞에 붙은 짧은 이름 */
    if(out===undefined&&pre&&DICT[core.slice(pre[0].length)]!==undefined) out=pre[0]+DICT[core.slice(pre[0].length)];
    if(out===undefined){
      out=SUB?core.replace(SUB,k=>DICT[k]):core;
      for(const [re,fn] of RULES) if(HAN.test(out)) out=out.replace(re,fn);
    }
    out=lead+out+trail; cache.set(str,out); return out;
  }
  const ATTRS=["title","aria-label","placeholder","alt"];
  const origText=new WeakMap(), setText=new WeakMap(), origAttr=new WeakMap();
  const skip=el=>!el||!!el.closest("script,style,[translate=no]");
  function doText(n){
    if(skip(n.parentElement)) return;
    if(setText.get(n)!==n.data) origText.set(n,n.data);
    const o=origText.get(n); if(o===undefined) return;
    const v=LANG==="en"?tr(o):o;
    if(n.data!==v) n.data=v;
    setText.set(n,v);
  }
  function doAttr(el,a){
    if(skip(el)||!el.hasAttribute(a)) return;
    let m=origAttr.get(el); if(!m){m={};origAttr.set(el,m);}
    const cur=el.getAttribute(a);
    if(!m[a]||m[a].set!==cur) m[a]={o:cur};
    const v=LANG==="en"?tr(m[a].o):m[a].o;
    if(cur!==v) el.setAttribute(a,v);
    m[a].set=v;
  }
  function walk(root){
    if(root.nodeType===3){ doText(root); return; }
    if(root.nodeType!==1) return;
    ATTRS.forEach(a=>doAttr(root,a));
    const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
    let n; while((n=tw.nextNode())){ if(n.nodeType===3) doText(n); else ATTRS.forEach(a=>doAttr(n,a)); }
  }
  const mo=new MutationObserver(list=>{
    for(const r of list){
      if(r.type==="characterData") doText(r.target);
      else if(r.type==="attributes") doAttr(r.target,r.attributeName);
      else r.addedNodes.forEach(walk);
    }
  });
  mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  return {tr,walk};
})();
function applyLang(){
  document.documentElement.lang=LANG;
  document.getElementById("langSw").setAttribute("aria-checked",LANG==="en");
  I18N.walk(document.body);
}
function setLang(l){
  if(l===LANG) return;
  LANG=l; try{ localStorage.setItem("atlas-lang",l); }catch(e){}
  applyLang(); buildTabs(); refresh(false);
  /* 이미 만들어 둔 시뮬레이터 표의 근육 이름도 새 언어로 다시 만든다 */
  if(realElbow.on&&realElbow.ready){ elBuildRows(); realElbow.drawn=-1; }
  if(squat.on&&squat.ready){ sqBuildRows(); squat.drawn=-1; }
  if(bend.on&&bend.ready){ bdBuildRows(); bend.drawn=-1; }
  if(pull.on&&pull.ready){ puBuildRows(); pull.drawn=-1; }
  if(ex.on&&ex.ready&&ex.def){ exBuildCard(); exUpdatePanel(); }
  const tn=document.getElementById("todayName");
  if(tn&&tn.dataset.n) tn.textContent=LANG==="en"?tn.dataset.n:(toKo(tn.dataset.n)||tn.dataset.n);
}
document.getElementById("langSw").onclick=()=>setLang(LANG==="en"?"ko":"en");
applyLang();
if(!window.THREE){ const L=document.getElementById("loading"); if(L){ L.textContent="3D 엔진을 불러오지 못했습니다. 새로고침(F5)하거나 다른 브라우저(크롬·엣지)로 열어 주세요."; L.style.display="flex"; L.style.letterSpacing="0"; L.style.textAlign="center"; L.style.padding="0 24px"; } throw new Error("THREE not loaded"); }
const T=THREE;

/* ===================== 계통 & 사전 ===================== */
const SYSTEMS=[
 {id:"skeletal",ko:"뼈대계통",en:"Skeletal",v:"--c-skeletal"},
 {id:"muscular",ko:"근육계통",en:"Muscular",v:"--c-muscular"},
 {id:"nervous",ko:"신경계통",en:"Nervous",v:"--c-nervous"},
 {id:"circulatory",ko:"순환계통",en:"Circulatory",v:"--c-circulatory"},
 {id:"respiratory",ko:"호흡계통",en:"Respiratory",v:"--c-respiratory"},
 {id:"digestive",ko:"소화계통",en:"Digestive",v:"--c-digestive"},
 {id:"urinary",ko:"비뇨계통",en:"Urinary",v:"--c-urinary"},
 {id:"reproductive",ko:"생식계통",en:"Reproductive",v:"--c-reproductive"}
];
const ICON={overview:"◐",skeletal:"🦴",muscular:"💪",nervous:"🧠",circulatory:"❤️",
 respiratory:"🫁",digestive:"🍽️",urinary:"🫘",reproductive:"🌸"};
const SIDE_SYSTEMS=[{id:"overview",ko:"전체보기",en:"Overview",v:"--accent"}].concat(SYSTEMS);
const S={
skull:{ko:"머리뼈",en:"Skull",d:"뇌를 감싸 보호하는 22개의 뼈. 대부분 톱니 모양 봉합으로 맞물려 있고 아래턱뼈만 관절로 움직인다.",loc:"머리"},
mandible:{ko:"아래턱뼈",en:"Mandible",d:"머리뼈에서 유일하게 움직이는 뼈로 씹기 운동을 담당하며 아래쪽 이가 박혀 있다.",loc:"얼굴"},
vertebrae:{ko:"척주",en:"Vertebral column",d:"목뼈 7·등뼈 12·허리뼈 5개와 엉치뼈로 이루어진 몸의 기둥. 속 빈 관을 만들어 척수를 보호한다.",loc:"몸통 뒤 중앙",note:"옆에서 보면 S자로 굽어 충격을 완화한다."},
ribs:{ko:"갈비뼈",en:"Ribs",d:"좌우 12쌍이 등뼈에서 앞으로 휘어 나와 가슴우리를 이룬다. 심장과 허파를 감싸고 숨쉴 때 들렸다 내려간다.",loc:"가슴"},
sternum:{ko:"복장뼈",en:"Sternum",d:"가슴 한가운데의 납작한 뼈. 위쪽 7쌍의 갈비뼈가 연골로 여기에 붙는다.",loc:"가슴 앞면"},
clavicle:{ko:"빗장뼈",en:"Clavicle",d:"복장뼈와 어깨뼈를 잇는 S자 뼈. 팔을 몸통에서 바깥으로 떨어뜨려 놓는 버팀목이다.",loc:"어깨 앞"},
scapula:{ko:"어깨뼈",en:"Scapula",d:"등 위쪽의 삼각형 납작뼈. 갈비뼈 위를 미끄러지며 팔을 넓은 범위로 돌릴 수 있게 한다.",loc:"등 위쪽"},
humerus:{ko:"위팔뼈",en:"Humerus",d:"어깨에서 팔꿈치까지의 긴뼈. 공 모양 머리가 어깨뼈와 절구관절을 이룬다.",loc:"위팔"},
radulna:{ko:"노뼈·자뼈",en:"Radius & ulna",d:"아래팔의 두 뼈. 두 뼈가 서로 엇갈리며 손바닥을 뒤집을 수 있다.",loc:"아래팔"},
carpals:{ko:"손뼈",en:"Bones of the hand",d:"손목뼈 8개와 손허리뼈·손가락뼈를 합쳐 한쪽에 27개. 몸 전체 뼈의 약 4분의 1이 양손에 있다.",loc:"손"},
pelvis:{ko:"골반",en:"Pelvis",d:"볼기뼈와 엉치뼈가 이루는 그릇 모양 구조. 상체 무게를 다리로 전달하고 방광·생식기관을 받친다.",loc:"허리 아래",note:"남녀 차이가 가장 뚜렷한 뼈다."},
femur:{ko:"넙다리뼈",en:"Femur",d:"몸에서 가장 길고 튼튼한 뼈. 공 모양 머리가 골반의 절구에 끼워진다.",loc:"넓적다리"},
patella:{ko:"무릎뼈",en:"Patella",d:"힘줄 속에 들어 있는 무릎 앞의 동그란 뼈. 대퇴사두근 (넙다리네갈래근)의 힘을 전달하는 도르래 역할을 한다.",loc:"무릎"},
tibfib:{ko:"정강뼈·종아리뼈",en:"Tibia & fibula",d:"굵은 정강뼈가 체중을 거의 다 받치고, 가는 종아리뼈는 근육이 붙는 자리를 만든다.",loc:"종아리"},
tarsals:{ko:"발뼈",en:"Bones of the foot",d:"발목뼈 7개를 포함해 한쪽에 26개. 아치를 이루어 체중을 분산하고 용수철처럼 작용한다.",loc:"발"},

deltoid:{ko:"삼각근 (어깨세모근)",en:"Deltoid",d:"어깨를 둥글게 덮는 세모꼴 근육으로 팔을 옆으로 들어 올린다.",loc:"어깨"},
pectoralis:{ko:"대흉근 (큰가슴근)",en:"Pectoralis major",d:"가슴 앞을 넓게 덮는 부채꼴 근육. 팔을 몸 앞쪽·안쪽으로 당긴다.",loc:"가슴"},
biceps:{ko:"상완이두근 (위팔두갈래근)",en:"Biceps brachii",d:"이른바 '알통'. 팔꿈치를 굽히고 아래팔을 바깥으로 돌린다.",loc:"위팔 앞"},
triceps:{ko:"상완삼두근 (위팔세갈래근)",en:"Triceps brachii",d:"위팔 뒤의 세 갈래 근육으로 팔꿈치를 편다. 상완이두근 (위팔두갈래근)과 길항작용을 한다.",loc:"위팔 뒤"},
rectus:{ko:"복직근 (배곧은근)",en:"Rectus abdominis",d:"배 한가운데를 세로로 지나며 나눔힘줄로 여러 칸으로 나뉜다. 몸통을 굽히고 복압을 높인다.",loc:"배 앞"},
oblique:{ko:"외복사근 (배바깥빗근)",en:"External oblique",d:"옆구리에서 비스듬히 달리며 몸통을 비틀거나 옆으로 굽힐 때 쓰인다.",loc:"옆구리"},
trapezius:{ko:"승모근 (등세모근)",en:"Trapezius",d:"뒤통수에서 어깨와 등까지 마름모꼴로 퍼진 근육. 어깨를 올리고 어깨뼈를 모은다.",loc:"목·등 위",note:"기시: 뒤통수뼈 위목덜미선·목덜미인대·7번 목뼈~12번 등뼈 가시돌기 · 정지: 빗장뼈 가쪽 1/3·봉우리·어깨뼈가시"},
latissimus:{ko:"광배근 (넓은등근)",en:"Latissimus dorsi",d:"등 아래를 넓게 덮는 근육. 팔을 아래로 끌어내려 턱걸이나 수영 동작을 만든다.",loc:"등 아래",rloc:"등 아래·옆구리 (등허리근막에서 겨드랑이 뒤로)",note:"기시: 7~12번 등뼈·허리뼈 가시돌기, 등허리근막, 엉덩뼈능선, 9~12번 갈비뼈 · 정지: 위팔뼈 결절사이고랑"},
bk_trapD:{ko:"승모근 하행부 (등세모근 내림부분)",en:"Trapezius · descending",d:"승모근 (등세모근)의 위쪽 섬유. 어깨뼈를 위로 올리고(어깨 으쓱), 팔을 머리 위로 들 때 어깨뼈를 위쪽으로 돌린다.",loc:"목 뒤·어깨 위",rloc:"목 뒤에서 어깨 끝으로",note:"기시: 뒤통수뼈 위목덜미선·목덜미인대 · 정지: 빗장뼈 가쪽 1/3"},
bk_trapT:{ko:"승모근 횡행부 (등세모근 가로부분)",en:"Trapezius · transverse",d:"승모근 (등세모근)의 가운데 섬유. 가로로 달리며 어깨뼈를 척주 쪽으로 모은다(로우·페이스 풀).",loc:"등 위 가운데",rloc:"등 위쪽 가운데 (척주에서 어깨뼈가시로 가로)",note:"기시: 7번 목뼈~3번 등뼈 가시돌기 · 정지: 봉우리·어깨뼈가시"},
bk_trapA:{ko:"승모근 상행부 (등세모근 오름부분)",en:"Trapezius · ascending",d:"승모근 (등세모근)의 아래쪽 섬유. 어깨뼈를 아래로 끌어내리고, 팔을 머리 위로 들 때 위쪽 돌림을 돕는다.",loc:"등 가운데",rloc:"등 가운데 (아래쪽 등뼈에서 어깨뼈가시 안쪽 끝으로 비스듬히)",note:"기시: 4~12번 등뼈 가시돌기 · 정지: 어깨뼈가시 안쪽 끝"},
bk_rhMaj:{ko:"대능형근 (큰마름근)",en:"Rhomboid major",d:"승모근 (등세모근) 아래에 있는 마름모꼴 근육. 어깨뼈를 척주 쪽으로 모으고(뒤당김) 아래쪽으로 돌린다. 로우 동작에서 등 가운데 두께를 만든다.",loc:"등 위 (어깨뼈 안쪽)",rloc:"어깨뼈 안쪽 모서리와 척주 사이 (어깨뼈가시 아래)",note:"기시: 2~5번 등뼈 가시돌기 · 정지: 어깨뼈 안쪽 모서리 (어깨뼈가시 아래~아래각)"},
bk_rhMin:{ko:"소능형근 (작은마름근)",en:"Rhomboid minor",d:"대능형근 (큰마름근) 바로 위의 작은 근육. 대능형근 (큰마름근)과 함께 어깨뼈를 모으고 아래쪽으로 돌린다.",loc:"등 위 (어깨뼈 안쪽 위)",rloc:"어깨뼈가시 뿌리 높이, 대능형근 (큰마름근) 바로 위",note:"기시: 목덜미인대 아래쪽·7번 목뼈~1번 등뼈 가시돌기 · 정지: 어깨뼈 안쪽 모서리 (어깨뼈가시 뿌리)"},
bk_lev:{ko:"견갑거근 (어깨올림근)",en:"Levator scapulae",d:"목 옆 뒤에서 어깨뼈 위각으로 내려오는 근육. 어깨뼈를 올리고 아래쪽으로 돌리며, 목을 같은 쪽으로 굽힌다.",loc:"목 옆 뒤",rloc:"목 옆 뒤 (승모근[등세모근] 아래)",note:"기시: 1~4번 목뼈 가로돌기 · 정지: 어깨뼈 위각~어깨뼈가시 뿌리"},
bk_supra:{ko:"극상근 (가시위근)",en:"Supraspinatus",d:"돌림근띠(회전근개) 근육. 팔을 옆으로 들기 시작할 때 작용하고 위팔뼈머리를 관절에 붙잡는다.",loc:"어깨뼈 위 (가시위오목)",rloc:"어깨뼈가시 위쪽 오목",note:"기시: 어깨뼈 가시위오목 · 정지: 위팔뼈 큰결절 위면"},
bk_infra:{ko:"극하근 (가시아래근)",en:"Infraspinatus",d:"돌림근띠(회전근개) 근육. 위팔을 바깥쪽으로 돌리고(가쪽 돌림) 어깨관절을 안정시킨다.",loc:"어깨뼈 뒷면 (가시아래오목)",rloc:"어깨뼈가시 아래 뒷면",note:"기시: 어깨뼈 가시아래오목 · 정지: 위팔뼈 큰결절 가운데면"},
bk_trMin:{ko:"소원근 (작은원근)",en:"Teres minor",d:"돌림근띠(회전근개) 근육. 극하근 (가시아래근) 바로 아래에서 위팔을 바깥쪽으로 돌리고 모은다.",loc:"어깨뼈 가쪽 모서리",rloc:"어깨뼈 가쪽 모서리 위쪽 (극하근[가시아래근] 아래)",note:"기시: 어깨뼈 가쪽 모서리 위쪽 2/3 · 정지: 위팔뼈 큰결절 아래면"},
bk_trMaj:{ko:"대원근 (큰원근)",en:"Teres major",d:"어깨뼈 아래각에서 위팔뼈 앞쪽으로 가는 근육. 광배근 (넓은등근)을 도와 팔을 끌어내리고(폄) 모으며 안쪽으로 돌린다.",loc:"어깨뼈 아래각",rloc:"어깨뼈 아래각 (겨드랑이 뒤벽)",note:"기시: 어깨뼈 아래각 뒷면 · 정지: 위팔뼈 작은결절능선"},
bk_subsc:{ko:"견갑하근 (어깨밑근)",en:"Subscapularis",d:"돌림근띠(회전근개) 중 가장 큰 근육으로 어깨뼈 앞면(갈비뼈 쪽)에 있다. 위팔을 안쪽으로 돌리고 위팔뼈머리를 앞에서 붙잡는다.",loc:"어깨뼈 앞면",rloc:"어깨뼈 앞면 (갈비뼈와 어깨뼈 사이)",note:"기시: 어깨뼈 어깨밑오목 · 정지: 위팔뼈 작은결절"},
gluteus:{ko:"대둔근 (큰볼기근)",en:"Gluteus maximus",d:"엉덩이를 이루는 두꺼운 근육. 넓적다리를 뒤로 차고 앉았다 일어설 때 강하게 작용한다.",loc:"엉덩이"},
quadriceps:{ko:"대퇴사두근 (넙다리네갈래근)",en:"Quadriceps femoris",d:"넓적다리 앞의 네 갈래 근육으로 무릎을 편다. 몸에서 부피가 가장 큰 근육무리다.",loc:"넓적다리 앞"},
hamstring:{ko:"슬굴곡근 (넙다리뒤근육)",en:"Hamstrings",d:"넓적다리 뒤의 세 근육. 무릎을 굽히고 넓적다리를 뒤로 편다. 달리기에서 잘 다친다.",loc:"넓적다리 뒤"},
gastroc:{ko:"비복근 (장딴지근)",en:"Gastrocnemius",d:"종아리 뒤의 두 갈래 근육. 아킬레스힘줄로 발꿈치뼈에 붙어 발끝으로 서게 한다.",loc:"종아리 뒤"},
tibant:{ko:"전경골근 (앞정강근)",en:"Tibialis anterior",d:"정강뼈 바깥을 따라 내려가 발등을 들어 올린다. 걸을 때 발끝이 걸리지 않게 한다.",loc:"정강이"},

cerebrum:{ko:"대뇌",en:"Cerebrum",d:"뇌의 대부분을 차지하며 좌우 반구로 나뉜다. 감각을 해석하고 운동을 명령하며 기억·언어·판단을 맡는다.",loc:"머리뼈 속",note:"주름진 겉질에 신경세포체가 모여 있다."},
cerebellum:{ko:"소뇌",en:"Cerebellum",d:"대뇌 뒤아래쪽의 작은 뇌. 몸의 균형을 잡고 운동을 부드럽게 조절한다.",loc:"뒤통수 안쪽"},
brainstem:{ko:"뇌줄기",en:"Brainstem",d:"중간뇌·다리뇌·숨뇌로 이어진다. 숨뇌는 호흡·심장박동·혈압처럼 생명 유지에 꼭 필요한 반사를 조절한다.",loc:"뇌 아래"},
spinalcord:{ko:"척수",en:"Spinal cord",d:"척주 속을 지나는 신경 다발. 뇌와 몸 사이 신호의 통로이며 무릎반사 같은 척수반사의 중추다.",loc:"척주 속",note:"어른은 둘째 허리뼈 높이에서 끝난다."},
spinalnerve:{ko:"척수신경",en:"Spinal nerves",d:"척수에서 좌우로 31쌍이 나와 온몸으로 퍼진다. 감각 가지와 운동 가지가 함께 달린다.",loc:"온몸"},
brachialn:{ko:"팔신경",en:"Nerves of the arm",d:"목 부위 척수에서 나온 신경들이 어깨에서 얽혀 팔로 내려간다. 팔꿈치 안쪽이 찌릿한 것이 이 신경 때문이다.",loc:"팔"},
sciatic:{ko:"궁둥신경",en:"Sciatic nerve",d:"몸에서 가장 굵고 긴 신경. 엉덩이에서 시작해 넓적다리 뒤를 지나 다리 아래의 감각과 운동을 담당한다.",loc:"다리 뒤"},

heart:{ko:"심장",en:"Heart",d:"두 심방과 두 심실로 된 근육 펌프. 온몸과 허파로 혈액을 밀어 보내며 판막이 역류를 막는다.",loc:"가슴 한가운데에서 약간 왼쪽",note:"하루 약 10만 번 뛴다."},
aorta:{ko:"대동맥",en:"Aorta",d:"좌심실에서 나오는 가장 굵은 동맥. 활 모양으로 휘어 내려가며 온몸에 산소가 많은 피를 보낸다.",loc:"심장 위에서 배까지"},
venacava:{ko:"대정맥",en:"Vena cava",d:"온몸을 돌고 온 산소가 적은 피를 우심방으로 모은다. 위대정맥은 상체, 아래대정맥은 하체를 맡는다.",loc:"심장 오른쪽"},
pulmonary:{ko:"허파동맥·허파정맥",en:"Pulmonary vessels",d:"허파동맥은 우심실의 산소가 적은 피를 허파로 보내고, 허파정맥은 산소를 받은 피를 좌심방으로 되돌린다.",loc:"심장과 허파 사이",note:"동맥에 산소가 적은 피가 흐르는 예외다."},
carotid:{ko:"목동맥",en:"Carotid artery",d:"목 양옆으로 올라가 뇌에 피를 공급한다. 턱 아래에서 맥박을 짚을 수 있다.",loc:"목"},
brachial:{ko:"위팔동맥",en:"Brachial artery",d:"위팔 안쪽을 따라 내려간다. 혈압을 잴 때 팔에 감는 띠가 누르는 혈관이다.",loc:"위팔 안쪽"},
femoralart:{ko:"넙다리동맥",en:"Femoral artery",d:"골반에서 넓적다리 앞안쪽으로 내려가 다리 전체에 피를 공급하는 굵은 동맥.",loc:"넓적다리"},
capillary:{ko:"모세혈관",en:"Capillaries",d:"동맥과 정맥을 잇는 머리카락보다 가는 혈관. 벽이 세포 한 겹이라 산소·영양소가 조직과 직접 교환된다.",loc:"온몸 조직"},

nasal:{ko:"코안",en:"Nasal cavity",d:"들이마신 공기를 데우고 축축하게 하며 먼지를 거른다. 냄새를 맡는 후각 세포도 여기 있다.",loc:"코 속"},
pharynx:{ko:"인두",en:"Pharynx",d:"코안·입안 뒤의 공간으로 공기와 음식이 함께 지난다. 음식은 식도로, 공기는 후두로 갈린다.",loc:"목 안쪽"},
larynx:{ko:"후두",en:"Larynx",d:"성대가 들어 있어 소리를 낸다. 삼킬 때 후두덮개가 기관 입구를 덮어 사레를 막는다.",loc:"목 앞"},
trachea:{ko:"기관",en:"Trachea",d:"후두에서 이어지는 공기 통로. C자 연골 고리가 겹겹이 있어 눌려도 찌그러지지 않는다.",loc:"목에서 가슴까지"},
bronchi:{ko:"기관지",en:"Bronchi",d:"기관이 좌우로 갈라져 허파로 들어가는 가지. 섬모가 먼지를 밖으로 밀어낸다.",loc:"가슴 속"},
lungs:{ko:"허파",en:"Lungs",d:"가슴우리를 채운 한 쌍의 기관. 오른쪽은 3엽, 왼쪽은 심장 자리 때문에 2엽이다.",loc:"가슴",note:"근육이 없어 스스로 부풀지 못한다."},
alveoli:{ko:"허파꽈리",en:"Alveoli",d:"기관지 끝의 포도송이 같은 공기주머니. 수억 개가 넓은 표면을 만들어 모세혈관과 기체를 교환한다.",loc:"허파 속"},
diaphragm:{ko:"가로막",en:"Diaphragm",d:"가슴과 배를 나누는 돔 모양 근육. 수축해 내려가면 가슴 속 부피가 커져 숨을 들이쉬게 된다.",loc:"가슴 아래"},

oral:{ko:"입안",en:"Oral cavity",d:"이로 음식을 부수고 침 속 아밀레이스가 녹말을 엿당으로 분해하기 시작한다.",loc:"입"},
esophagus:{ko:"식도",en:"Esophagus",d:"인두와 위를 잇는 약 25cm의 관. 꿈틀운동으로 음식을 아래로 보낸다.",loc:"가슴 뒤쪽"},
stomach:{ko:"위",en:"Stomach",d:"주머니 모양의 소화기관. 염산과 펩신이 든 위액으로 단백질 소화를 시작하고 음식을 죽처럼 만든다.",loc:"배 왼쪽 위",note:"점액층이 위벽을 염산에서 보호한다."},
liver:{ko:"간",en:"Liver",d:"몸에서 가장 큰 내장기관. 쓸개즙을 만들고 영양소를 저장하며 해로운 물질을 해독한다.",loc:"배 오른쪽 위"},
gallbladder:{ko:"쓸개",en:"Gallbladder",d:"간이 만든 쓸개즙을 모아 두었다가 십이지장으로 내보낸다. 쓸개즙은 지방을 잘게 쪼갠다.",loc:"간 아래"},
pancreas:{ko:"이자",en:"Pancreas",d:"3대 영양소를 모두 분해하는 이자액을 내보내고 인슐린과 글루카곤으로 혈당도 조절한다.",loc:"위 뒤쪽"},
smallint:{ko:"작은창자",en:"Small intestine",d:"길이 약 6~7m. 주름과 융털이 표면적을 크게 넓혀 영양소 대부분을 흡수한다.",loc:"배 가운데"},
largeint:{ko:"큰창자",en:"Large intestine",d:"남은 찌꺼기에서 물과 무기염류를 흡수해 대변을 만든다. 장 속 세균이 일부 비타민을 만든다.",loc:"배 둘레"},
rectum:{ko:"곧창자·항문",en:"Rectum & anus",d:"대변을 잠시 모아 두었다가 몸 밖으로 내보내는 마지막 구간.",loc:"골반 뒤아래"},

kidney:{ko:"콩팥",en:"Kidney",d:"강낭콩 모양의 한 쌍. 네프론에서 혈액을 걸러 요소를 오줌으로 내보내고 체액의 양과 농도를 조절한다.",loc:"허리 뒤쪽 좌우",note:"하루에 혈액 전체를 수십 번 걸러 낸다."},
adrenal:{ko:"부신",en:"Adrenal gland",d:"콩팥 위에 모자처럼 얹힌 내분비샘으로 아드레날린과 코르티솔 등을 분비한다.",loc:"콩팥 위"},
ureter:{ko:"요관",en:"Ureter",d:"콩팥에서 만들어진 오줌을 방광으로 내려보내는 가는 관. 꿈틀운동으로 밀어 준다.",loc:"콩팥과 방광 사이"},
bladder:{ko:"방광",en:"Urinary bladder",d:"오줌을 모아 두는 주머니. 벽이 늘어나며 부피가 커지고 일정량이 차면 배뇨 반사가 일어난다.",loc:"골반 앞아래"},
urethra:{ko:"요도",en:"Urethra",d:"방광의 오줌을 몸 밖으로 내보내는 관.",loc:"골반 아래",note:"남성은 약 20cm로 길고 생식길을 겸하며, 여성은 약 4cm로 짧다."},

ovary:{ko:"난소",en:"Ovary",d:"난자를 만들고 에스트로젠·프로제스테론을 분비하는 한 쌍의 기관. 대개 28일 주기로 한쪽에서 난자가 배출된다.",loc:"골반 좌우"},
tube:{ko:"수란관",en:"Fallopian tube",d:"난소에서 나온 난자를 자궁으로 옮기는 관. 수정은 보통 이 관의 앞부분에서 일어난다.",loc:"자궁 위 좌우"},
uterus:{ko:"자궁",en:"Uterus",d:"수정란이 착상해 태아가 자라는 두꺼운 근육 주머니. 안쪽 벽은 주기에 따라 두꺼워졌다가 떨어져 나간다.",loc:"방광 뒤"},
cervix:{ko:"자궁목",en:"Cervix",d:"자궁 아래쪽의 좁은 부분으로 질과 이어지며 출산 때 크게 열린다.",loc:"자궁 아래"},
vagina:{ko:"질",en:"Vagina",d:"자궁목에서 몸 밖으로 이어지는 근육 관. 출산 때 산도가 된다.",loc:"골반 아래"},
testis:{ko:"정소",en:"Testis",d:"정자를 만들고 테스토스테론을 분비한다. 몸 밖 음낭에 있어 체온보다 조금 낮은 온도가 유지된다.",loc:"음낭 속"},
epididymis:{ko:"부정소",en:"Epididymis",d:"정소 위에 붙은 꼬불꼬불한 관. 만들어진 정자가 여기서 성숙하며 저장된다.",loc:"정소 뒤위쪽"},
vas:{ko:"정관",en:"Vas deferens",d:"부정소에서 나온 정자를 요도까지 실어 나르는 관. 골반 안으로 올라갔다가 방광 뒤로 돌아 내려온다.",loc:"음낭에서 골반까지"},
seminal:{ko:"정낭",en:"Seminal vesicle",d:"방광 뒤쪽의 주머니. 과당이 많은 액체를 내어 정자의 운동 에너지원을 공급한다.",loc:"방광 뒤"},
prostate:{ko:"전립샘",en:"Prostate",d:"방광 바로 아래에서 요도를 감싼 샘. 정자의 운동을 돕는 약알칼리성 액체를 분비한다.",loc:"방광 아래"},
penis:{ko:"음경",en:"Penis",d:"요도가 지나가는 기관으로 오줌과 정액이 모두 이곳을 통해 나온다.",loc:"골반 앞아래"}
};
const SEXNOTE={
 pelvis:"여성의 골반은 위아래로 낮고 좌우로 넓으며 골반안 입구가 둥글다(출산에 유리). 남성의 골반은 좁고 깊으며 두덩활의 각도도 더 작다.",
 urethra:"남성 요도는 약 20cm로 전립샘과 음경을 지나며 정액의 통로를 겸한다. 여성 요도는 약 4cm로 짧고 오줌만 지나가며, 짧은 만큼 방광염이 더 잘 생긴다.",
 bladder:"여성은 방광 뒤에 자궁이 놓여 있고, 남성은 방광 아래에서 전립샘이 요도를 감싼다.",
 skull:"남성의 머리뼈가 평균적으로 크고 눈썹활과 턱뼈각이 뚜렷한 편이지만 개인차가 커서 하나만으로 성별을 단정하기 어렵다.",
 rectus:"근육의 구조 자체는 남녀가 같으나 평균 근육량과 피부밑지방 두께가 달라 겉으로 드러나는 정도에 차이가 있다."
};
const ORDER={
 skeletal:["skull","mandible","vertebrae","ribs","sternum","clavicle","scapula","humerus","radulna","carpals","pelvis","femur","patella","tibfib","tarsals"],
 muscular:["trapezius","deltoid","pectoralis","biceps","triceps","latissimus","rectus","oblique","gluteus","quadriceps","hamstring","gastroc","tibant"],
 nervous:["cerebrum","cerebellum","brainstem","spinalcord","spinalnerve","brachialn","sciatic"],
 circulatory:["heart","aorta","venacava","pulmonary","carotid","brachial","femoralart","capillary"],
 respiratory:["nasal","pharynx","larynx","trachea","bronchi","lungs","alveoli","diaphragm"],
 digestive:["oral","esophagus","stomach","liver","gallbladder","pancreas","smallint","largeint","rectum"],
 urinary:["kidney","adrenal","ureter","bladder","urethra"],
 reproductive:{f:["ovary","tube","uterus","cervix","vagina"],m:["testis","epididymis","vas","seminal","prostate","penis"]}
};

/* ===================== 지오메트리 도구 ===================== */
function crv(P,i0,k,key){
  const g=i=>{const p=P[Math.max(0,Math.min(P.length-1,i))];const v=p[key];return v===undefined?0:v;};
  const p0=g(i0-1),p1=g(i0),p2=g(i0+1),p3=g(i0+2);
  return .5*((2*p1)+(-p0+p2)*k+(2*p0-5*p1+4*p2-p3)*k*k+(-p0+3*p1-3*p2+p3)*k*k*k);
}
/* 단면 프로파일을 쌓아 매끈한 곡면 생성 */
function loft(prof,opt){
  opt=opt||{};
  const radial=opt.radial||56, rows=opt.rows||Math.max(28,prof.length*7);
  const P=prof.map(p=>({y:p.y,
    rxL:p.rxL!==undefined?p.rxL:p.rx, rxR:p.rxR!==undefined?p.rxR:p.rx,
    rzf:p.rzf!==undefined?p.rzf:(p.rz!==undefined?p.rz:p.rx),
    rzb:p.rzb!==undefined?p.rzb:(p.rz!==undefined?p.rz:p.rx),
    cx:p.cx||0, cz:p.cz||0}));
  const R=[];
  for(let j=0;j<rows;j++){
    const f=j/(rows-1)*(P.length-1), i0=Math.min(P.length-2,Math.floor(f)), k=f-i0;
    R.push({y:crv(P,i0,k,"y"),rxL:crv(P,i0,k,"rxL"),rxR:crv(P,i0,k,"rxR"),
            rzf:crv(P,i0,k,"rzf"),rzb:crv(P,i0,k,"rzb"),cx:crv(P,i0,k,"cx"),cz:crv(P,i0,k,"cz")});
  }
  const pos=[],uvs=[],idx=[],stride=radial+1;
  for(let j=0;j<rows;j++){const o=R[j];
    for(let i=0;i<=radial;i++){
      const a=i/radial*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a);
      const rx=ca>=0?o.rxR:o.rxL, rz=sa>=0?o.rzf:o.rzb;
      pos.push(o.cx+rx*ca,o.y,o.cz+rz*sa); uvs.push(i/radial, j/(rows-1));
    }}
  for(let j=0;j<rows-1;j++)for(let i=0;i<radial;i++){
    const a=j*stride+i,b=a+1,c=a+stride,d=c+1; idx.push(a,c,b,b,c,d);
  }
  const cap=(j,down)=>{const o=R[j],base=pos.length/3; pos.push(o.cx,o.y,o.cz); uvs.push(.5,down?0:1);
    for(let i=0;i<radial;i++){const a=j*stride+i,b=a+1; if(down)idx.push(base,a,b); else idx.push(base,b,a);} };
  if(opt.capBottom!==false) cap(0,true);
  if(opt.capTop!==false) cap(rows-1,false);
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* 곡선을 따라 반지름이 변하는 관 */
function sweep(pts,radFn,opt){
  opt=opt||{};
  const tub=opt.tub||70, rad=opt.rad||14, closed=!!opt.closed;
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],p[2])),closed,"catmullrom",opt.tension===undefined?.5:opt.tension);
  const fr=curve.computeFrenetFrames(tub,closed);
  const pos=[],uvs=[],idx=[],stride=rad+1;
  for(let i=0;i<=tub;i++){
    const t=i/tub, P=curve.getPointAt(Math.min(1,t));
    const k=Math.min(i,tub-1), N=fr.normals[k], B=fr.binormals[k];
    let r=typeof radFn==="function"?radFn(t):radFn, rx,ry;
    if(Array.isArray(r)){rx=r[0];ry=r[1];}else{rx=r;ry=r;}
    for(let j=0;j<=rad;j++){
      const a=j/rad*Math.PI*2, am=opt.ang?opt.ang(t,a):1, ca=Math.cos(a)*am, sa=Math.sin(a)*am;
      pos.push(P.x+N.x*rx*ca+B.x*ry*sa, P.y+N.y*rx*ca+B.y*ry*sa, P.z+N.z*rx*ca+B.z*ry*sa);
      uvs.push(j/rad, t);
    }}
  for(let i=0;i<tub;i++)for(let j=0;j<rad;j++){
    const a=i*stride+j,b=a+1,c=a+stride,d=c+1; idx.push(a,c,b,b,c,d);
  }
  if(opt.cap!==false&&!closed){
    let p0=curve.getPointAt(0), base=pos.length/3; pos.push(p0.x,p0.y,p0.z); uvs.push(.5,0);
    for(let j=0;j<rad;j++) idx.push(base,j+1,j);
    let p1=curve.getPointAt(1); base=pos.length/3; pos.push(p1.x,p1.y,p1.z); uvs.push(.5,1);
    const off=tub*stride; for(let j=0;j<rad;j++) idx.push(base,off+j,off+j+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* 구를 변형해 장기 형태를 만든다 */
function blob(rx,ry,rz,fn,seg){
  seg=seg||56;
  const g=new T.SphereGeometry(1,seg,Math.round(seg*.62));
  const p=g.attributes.position, v=new T.Vector3();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i); v.set(v.x*rx,v.y*ry,v.z*rz);
    if(fn) fn(v); p.setXYZ(i,v.x,v.y,v.z);
  }
  g.computeVertexNormals(); return g;
}
function mirrorX(g){const c=g.clone();c.scale(-1,1,1);c.computeVertexNormals();return c;}
/* 여러 조각을 하나의 형상으로 합친다 — 복잡한 뼈를 한 덩어리로 만들기 위해 */
function xf(geo,pos,rot,scl){
  const m=new T.Matrix4(), q=new T.Quaternion();
  if(rot) q.setFromEuler(new T.Euler(rot[0],rot[1],rot[2]));
  m.compose(new T.Vector3(pos?pos[0]:0,pos?pos[1]:0,pos?pos[2]:0),q,
            new T.Vector3(scl?scl[0]:1,scl?scl[1]:1,scl?scl[2]:1));
  const g=geo.clone(); g.applyMatrix4(m); return g;
}
function mergeGeos(list){
  let base=0; const pos=[],uv=[],idx=[];
  for(let k=0;k<list.length;k++){
    const g=list[k];
    const pa=g.attributes.position.array;
    const ua=g.attributes.uv?g.attributes.uv.array:null;
    const ia=g.index?g.index.array:null;
    for(let i=0;i<pa.length;i++) pos.push(pa[i]);
    const n=pa.length/3;
    if(ua){for(let i=0;i<ua.length;i++) uv.push(ua[i]);}
    else {for(let i=0;i<n;i++) uv.push(.5,.5);}
    if(ia){for(let i=0;i<ia.length;i++) idx.push(ia[i]+base);}
    else {for(let i=0;i<n;i++) idx.push(i+base);}
    base+=n;
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* 몸통 표면을 따라 붙는 근육 판 — 실제 근육처럼 몸통 곡면을 감싼다 */
function profAt(prof,y){
  let i=0; while(i<prof.length-2 && prof[i+1].y<y) i++;
  const a=prof[i], b=prof[i+1], t=Math.max(0,Math.min(1,(y-a.y)/((b.y-a.y)||1)));
  const g=(k,d)=>{
    const va=(a[k]!==undefined?a[k]:(a[d]!==undefined?a[d]:a.rx));
    const vb=(b[k]!==undefined?b[k]:(b[d]!==undefined?b[d]:b.rx));
    return va+(vb-va)*t;
  };
  return {rxL:g("rxL","rx"),rxR:g("rxR","rx"),rzf:g("rzf","rz"),rzb:g("rzb","rz"),
          cx:(a.cx||0)+((b.cx||0)-(a.cx||0))*t, cz:(a.cz||0)+((b.cz||0)-(a.cz||0))*t};
}
function torsoPatch(prof,y0,y1,a0,a1,off,thick,taper,rows,cols){
  rows=rows||30; cols=cols||30;
  const pos=[],uv=[],idx=[];
  for(let sd=0;sd<2;sd++){
    for(let j=0;j<rows;j++){
      const tv=j/(rows-1), y=y0+(y1-y0)*tv;
      const k=taper?taper(tv):1;
      const am=(a0+a1)/2, half=(a1-a0)/2*k;
      const pr=profAt(prof,y);
      for(let i=0;i<cols;i++){
        const tu=i/(cols-1), ang=am-half+2*half*tu;
        const ca=Math.cos(ang), sa=Math.sin(ang);
        const edge=Math.min(1,Math.min(tu,1-tu)*9)*Math.min(1,Math.min(tv,1-tv)*9);
        const th=thick*(0.14+0.86*Math.sqrt(edge));
        const oo=(sd===0)?off:off-th;
        const rx=(ca>=0?pr.rxR:pr.rxL)+oo, rz=(sa>=0?pr.rzf:pr.rzb)+oo;
        pos.push(pr.cx+rx*ca, y, pr.cz+rz*sa);
        uv.push(tu,tv);
      }
    }
  }
  const S=rows*cols, at=(sd,j,i)=>sd*S+j*cols+i;
  for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
    idx.push(at(0,j,i),at(0,j+1,i),at(0,j,i+1), at(0,j,i+1),at(0,j+1,i),at(0,j+1,i+1));
    idx.push(at(1,j,i),at(1,j,i+1),at(1,j+1,i), at(1,j,i+1),at(1,j+1,i+1),at(1,j+1,i));
  }
  for(let i=0;i<cols-1;i++){
    idx.push(at(0,0,i),at(0,0,i+1),at(1,0,i), at(0,0,i+1),at(1,0,i+1),at(1,0,i));
    idx.push(at(0,rows-1,i),at(1,rows-1,i),at(0,rows-1,i+1), at(0,rows-1,i+1),at(1,rows-1,i),at(1,rows-1,i+1));
  }
  for(let j=0;j<rows-1;j++){
    idx.push(at(0,j,0),at(1,j,0),at(0,j+1,0), at(0,j+1,0),at(1,j,0),at(1,j+1,0));
    idx.push(at(0,j,cols-1),at(0,j+1,cols-1),at(1,j,cols-1), at(0,j+1,cols-1),at(1,j+1,cols-1),at(1,j,cols-1));
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* 뼈 몸통 — 양 끝이 굵어지는 긴뼈 */
function shaft(pts,rMid,rA,rB,seg){
  return sweep(pts,t=>{
    const a=Math.pow(Math.max(0,1-t/0.22),2), b=Math.pow(Math.max(0,(t-0.78)/0.22),2);
    return rMid+(rA-rMid)*a+(rB-rMid)*b;
  },{tub:seg||46,rad:18});
}
const V=(x,y,z)=>[x,y,z];

/* ===================== 재질 (절차적 표면 디테일) ===================== */
const NOISE=[
"float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}",
"float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);",
" return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y);}",
"float fbm(vec2 p){float a=0.5,s=0.0;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.07;a*=0.5;}return s;}"
].join("\n");

/* 계통별 표면 높이장 — 근섬유·장막 결절·골질 등
   화면상 주기가 촘촘해지면 진폭을 줄여 지글거림(앨리어싱)을 막는다 */
const AA="float aaF(vec2 uv,float f){return 1.0-smoothstep(0.05,0.38,fwidth(uv.x)*f);}\n"
        +"float aaG(vec2 uv,float f){return 1.0-smoothstep(0.05,0.38,max(fwidth(uv.x),fwidth(uv.y))*f);}";
const DETAIL={
muscle:[
"float tenM(vec2 uv){return clamp(smoothstep(0.11,0.015,uv.y)+smoothstep(0.89,0.985,uv.y),0.0,1.0);}",
"float detH(vec2 uv){",
" float a=aaF(uv,uFib);",
" float f=sin(uv.x*uFib*6.28318+fbm(vec2(uv.x*6.0,uv.y*2.2))*2.0);",
" float f2=sin(uv.x*uFib*0.5*6.28318+uv.y*1.2)*0.45;",
" float fine=(fbm(vec2(uv.x*uFib*1.5,uv.y*10.0))-0.5)*aaF(uv,uFib*1.5);",
" return (f*0.50*a+f2*0.55+fine*0.55)*(1.0-tenM(uv)*0.8);}"
].join("\n"),
muscleB:[
"float tenM(vec2 uv){return 0.0;}",
"float detH(vec2 uv){",
" float a=aaF(uv,uFib);",
" float f=sin(uv.x*uFib*6.28318+fbm(vec2(uv.x*5.0,uv.y*2.0))*2.2);",
" float fine=(fbm(vec2(uv.x*uFib*1.4,uv.y*9.0))-0.5)*aaF(uv,uFib*1.4);",
" return f*0.42*a+fine*0.45;}"
].join("\n"),
organ:[
"float tenM(vec2 uv){return 0.0;}",
"float detH(vec2 uv){return (fbm(uv*vec2(5.0,4.0))-0.5)*0.95*aaG(uv,5.0)",
" +(fbm(uv*vec2(17.0,13.0))-0.5)*0.42*aaG(uv,17.0);}"
].join("\n"),
bone:[
"float tenM(vec2 uv){return 0.0;}",
"float detH(vec2 uv){return (fbm(uv*vec2(12.0,9.0))-0.5)*0.55*aaG(uv,12.0)",
" +(fbm(uv*vec2(34.0,26.0))-0.5)*0.30*aaG(uv,34.0);}"
].join("\n"),
vessel:[
"float tenM(vec2 uv){return 0.0;}",
"float detH(vec2 uv){return sin(uv.x*uFib*6.28318)*0.42*aaF(uv,uFib)",
" +(fbm(uv*vec2(8.0,26.0))-0.5)*0.5*aaG(uv,26.0);}"
].join("\n"),
nerve:[
"float tenM(vec2 uv){return 0.0;}",
"float detH(vec2 uv){return sin(uv.x*uFib*6.28318+uv.y*3.0)*0.45*aaF(uv,uFib)",
" +(fbm(uv*vec2(7.0,32.0))-0.5)*0.45*aaG(uv,32.0);}"
].join("\n"),
brain:[
"float tenM(vec2 uv){return 0.0;}",
"float detH(vec2 uv){return (fbm(uv*vec2(13.0,10.0))-0.5)*1.5*aaG(uv,13.0)",
" +(fbm(uv*vec2(34.0,24.0))-0.5)*0.6*aaG(uv,34.0);}"
].join("\n")};

const TINT={muscle:1,muscleB:0,organ:0,bone:0,vessel:0,nerve:0,brain:0};
const MATS={};
function fxMat(kind,color,o){
  o=o||{};
  const m=new T.MeshStandardMaterial({
    color:new T.Color(color).convertSRGBToLinear(),
    roughness:o.rough===undefined?.56:o.rough, metalness:0, side:T.DoubleSide,
    transparent:o.op!==undefined&&o.op<1, opacity:o.op===undefined?1:o.op,
    envMapIntensity:o.env===undefined?.34:o.env
  });
  m.defines={USE_UV:""};
  m.extensions={derivatives:true};
  const bump=o.bump===undefined?(o.swap?.055:kind==="muscle"?.115:kind==="muscleB"?.085:kind==="bone"?.065:kind==="brain"?.16:.09):o.bump;
  const fib=o.fib===undefined?(o.swap?24:kind==="muscle"?13:kind==="muscleB"?7:kind==="vessel"?10:8):o.fib;
  const swap=o.swap?1:0;
  m.onBeforeCompile=function(sh){
    sh.uniforms.uBump={value:bump};
    sh.uniforms.uFib={value:fib};
    sh.uniforms.uSwap={value:swap};
    sh.uniforms.uTendon={value:new T.Color(o.tendon||"#d6c8a6").convertSRGBToLinear()};
    sh.uniforms.uEdge={value:o.edge!==undefined?o.edge:((kind==="muscle"||kind==="muscleB")?1.0:0.0)};
    sh.fragmentShader="uniform float uBump;uniform float uFib;uniform float uSwap;uniform float uEdge;uniform vec3 uTendon;\n"
      +NOISE+"\n"+AA+"\n"+DETAIL[kind]+"\n"+sh.fragmentShader;
    sh.fragmentShader=sh.fragmentShader.replace("#include <clipping_planes_fragment>",
      ["#include <clipping_planes_fragment>",
       "vec2 dUV = (uSwap>0.5) ? vUv.yx : vUv;",
       "float dH = detH(dUV);",
       "float dTen = tenM(dUV);"].join("\n"));
    sh.fragmentShader=sh.fragmentShader.replace("#include <normal_fragment_begin>",
      ["#include <normal_fragment_begin>",
       "{ vec3 bmpDx = dFdx(-vViewPosition);",
       "  vec3 bmpDy = dFdy(-vViewPosition);",
       "  float bmpHx = dFdx(dH);",
       "  float bmpHy = dFdy(dH);",
       "  vec3 bmpA = cross(bmpDy, normal);",
       "  vec3 bmpB = cross(normal, bmpDx);",
       "  float bmpDet = dot(bmpDx, bmpA);",
       "  float bmpSgn = bmpDet < 0.0 ? -1.0 : 1.0;",
       "  vec3 bmpG = bmpSgn * (bmpHx * bmpA + bmpHy * bmpB);",
       "  normal = normalize(abs(bmpDet) * normal - uBump * bmpG); }"].join("\n"));
    sh.fragmentShader=sh.fragmentShader.replace("#include <map_fragment>",
      ["#include <map_fragment>",
       "diffuseColor.rgb *= 0.945+0.095*clamp(dH*0.5+0.5,0.0,1.0);",
       "{ float ed=min(min(dUV.x,1.0-dUV.x),min(dUV.y,1.0-dUV.y));",
       "  diffuseColor.rgb *= mix(1.0, 0.46+0.54*smoothstep(0.0,0.055,ed), uEdge); }",
       "diffuseColor.rgb = mix(diffuseColor.rgb, uTendon, dTen*"+(TINT[kind]?"0.34":"0.0")+");"].join("\n"));
    sh.fragmentShader=sh.fragmentShader.replace("#include <roughnessmap_fragment>",
      ["#include <roughnessmap_fragment>",
       "roughnessFactor = clamp(roughnessFactor + 0.07*dH - 0.26*dTen, 0.08, 1.0);"].join("\n"));
  };
  m.customProgramCacheKey=function(){return "fx_"+kind+"_"+swap;};
  return m;
}
const KIND={bone:"bone",bone2:"bone",cavity:"bone",cart:"bone",mus:"muscle",mus2:"muscle",musT:"muscleB",musO:"muscleB",musB:"muscleB",musB2:"muscleB",musH:"muscleB",musH2:"muscleB",dia:"muscleB",
 brain:"brain",nerve:"nerve",cord:"nerve",
 art:"vessel",vei:"vessel",cap:"vessel",air:"vessel",ring:"vessel",ure:"vessel",
 hrt:"organ",lung:"organ",sto:"organ",liv:"organ",gal:"organ",pan:"organ",
 gut:"organ",gut2:"organ",kid:"organ",bla:"organ",adr:"organ",
 rep:"organ",rep2:"organ",gon:"organ"};
function mat(key,color,opt){
  if(MATS[key]) return MATS[key];
  const m=fxMat(KIND[key]||"organ",color,opt||{});
  m.userData.base=m.color.clone();
  MATS[key]=m; return m;
}
/* ===================== 사실적 장기 재질 — 젖은 장막 광택·표면 혈관·소엽 무늬 =====================
   표면 무늬는 형상 좌표(3차원 잡음)로 계산해 UV 이음매·늘어짐이 없다 */
const NOISE3=[
"float h31(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}",
"float vn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);",
" return mix(mix(mix(h31(i),h31(i+vec3(1.0,0.0,0.0)),f.x),mix(h31(i+vec3(0.0,1.0,0.0)),h31(i+vec3(1.0,1.0,0.0)),f.x),f.y),",
"            mix(mix(h31(i+vec3(0.0,0.0,1.0)),h31(i+vec3(1.0,0.0,1.0)),f.x),mix(h31(i+vec3(0.0,1.0,1.0)),h31(i+vec3(1.0,1.0,1.0)),f.x),f.y),f.z);}",
"float fbm3(vec3 p){float a=0.5,s=0.0;for(int i=0;i<4;i++){s+=a*vn3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=0.5;}return s;}",
"float vor3(vec3 p){vec3 i=floor(p),f=fract(p);float d1=8.0,d2=8.0;",
" for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){",
"  vec3 g=vec3(float(x),float(y),float(z));",
"  vec3 o=vec3(h31(i+g),h31(i+g+vec3(11.3,3.1,7.7)),h31(i+g+vec3(27.1,19.4,5.3)));",
"  vec3 r=g+o-f;float d=dot(r,r);",
"  if(d<d1){d2=d1;d1=d;}else if(d<d2){d2=d;}}",
" return sqrt(d2)-sqrt(d1);}"
].join("\n");
function orgMat(key,color,o){
  if(MATS[key]) return MATS[key];
  o=o||{};
  const m=new T.MeshPhysicalMaterial({
    color:new T.Color(color).convertSRGBToLinear(),
    roughness:Math.max(.58,o.rough===undefined?.6:o.rough+.2), metalness:0, side:T.DoubleSide,
    clearcoat:Math.min(1,(o.cc===undefined?.55:o.cc)*.85), clearcoatRoughness:o.ccr===undefined?.24:o.ccr,
    envMapIntensity:o.env===undefined?.38:o.env, vertexColors:!!o.vcol,
    transparent:o.op!==undefined&&o.op<1, opacity:o.op===undefined?1:o.op,
    depthWrite:!(o.op!==undefined&&o.op<1)
  });
  m.color.multiplyScalar(o.dim===undefined?.4:o.dim);   /* 조명이 밝아 바탕색을 낮춰야 실제 장기처럼 짙게 보인다 */
  m.extensions={derivatives:true};
  const U={uBump:o.bump===undefined?.07:o.bump, uFreq:o.freq===undefined?.9:o.freq,
    uVein:o.vein||0, uVeinF:o.veinF===undefined?.55:o.veinF,
    uCell:o.cell||0, uCellF:o.cellF===undefined?1.6:o.cellF, uMott:o.mott===undefined?.35:o.mott};
  const VC=new T.Color(o.veinCol||"#6a1a26").convertSRGBToLinear(),
        CC=new T.Color(o.cellCol||"#5a2a2a").convertSRGBToLinear();
  m.onBeforeCompile=function(sh){
    for(const k in U) sh.uniforms[k]={value:U[k]};
    sh.uniforms.uVeinCol={value:VC}; sh.uniforms.uCellCol={value:CC};
    sh.vertexShader="varying vec3 vObjP;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvObjP=position;");
    sh.fragmentShader="varying vec3 vObjP;\nuniform float uBump;uniform float uFreq;uniform float uVein;uniform float uVeinF;uniform float uCell;uniform float uCellF;uniform float uMott;\nuniform vec3 uVeinCol;uniform vec3 uCellCol;\n"
      +NOISE3+"\n"+sh.fragmentShader;
    sh.fragmentShader=sh.fragmentShader.replace("#include <clipping_planes_fragment>",
      ["#include <clipping_planes_fragment>",
       "vec3 oP=vObjP-vec3(0.0,100.0,0.0); float oPw=length(fwidth(oP));",
       "float oN1=fbm3(oP*uFreq);",
       "float oN2=fbm3(oP*uFreq*3.4+vec3(5.2));",
       "float oAa=1.0-smoothstep(0.15,0.7,oPw*uFreq*3.4);",
       "float oVn=0.0;",
       "if(uVein>0.0){",
       " float oM0=smoothstep(0.40,0.62,fbm3(oP*uVeinF*0.45+vec3(7.0)));",
       " float oR1=abs(fbm3(oP*uVeinF+vec3(11.0))-0.5);",
       " float oR2=abs(fbm3(oP*uVeinF*2.7+vec3(3.0))-0.5);",
       " float oA1=1.0-smoothstep(0.25,0.9,oPw*uVeinF);",
       " float oA2=1.0-smoothstep(0.2,0.8,oPw*uVeinF*2.7);",
       " float oV1=(1.0-smoothstep(0.0,0.016+fwidth(oR1),oR1))*(0.5+0.5*oM0)*oA1;",
       " float oV2=(1.0-smoothstep(0.0,0.010+fwidth(oR2),oR2))*oM0*0.75*oA2;",
       " oVn=max(oV1,oV2)*uVein; }",
       "float oCe=0.0;",
       "if(uCell>0.0){ float oE=vor3(oP*uCellF); float oAC=1.0-smoothstep(0.2,0.8,oPw*uCellF);",
       " oCe=(1.0-smoothstep(0.0,0.07+fwidth(oE)*1.2,oE))*uCell*oAC; }",
       "float oDH=(oN1-0.5)*0.8+(oN2-0.5)*0.18*oAa+oVn*0.25-oCe*0.35;"].join("\n"));
    sh.fragmentShader=sh.fragmentShader.replace("#include <normal_fragment_begin>",
      ["#include <normal_fragment_begin>",
       "{ vec3 bmpDx = dFdx(-vViewPosition);",
       "  vec3 bmpDy = dFdy(-vViewPosition);",
       "  float bmpHx = dFdx(oDH);",
       "  float bmpHy = dFdy(oDH);",
       "  vec3 bmpA = cross(bmpDy, normal);",
       "  vec3 bmpB = cross(normal, bmpDx);",
       "  float bmpDet = dot(bmpDx, bmpA);",
       "  float bmpSgn = bmpDet < 0.0 ? -1.0 : 1.0;",
       "  vec3 bmpG = bmpSgn * (bmpHx * bmpA + bmpHy * bmpB);",
       "  normal = normalize(abs(bmpDet) * normal - uBump * bmpG); }"].join("\n"));
    sh.fragmentShader=sh.fragmentShader.replace("#include <map_fragment>",
      ["#include <map_fragment>",
       "diffuseColor.rgb *= mix(1.0,0.80+0.42*oN1,uMott);",
       "diffuseColor.rgb *= 0.95+0.10*oN2;",
       "diffuseColor.rgb = mix(diffuseColor.rgb,uCellCol,clamp(oCe,0.0,1.0)*0.65);",
       "diffuseColor.rgb = mix(diffuseColor.rgb,uVeinCol,clamp(oVn,0.0,1.0));"].join("\n"));
    sh.fragmentShader=sh.fragmentShader.replace("#include <roughnessmap_fragment>",
      ["#include <roughnessmap_fragment>",
       "roughnessFactor = clamp(roughnessFactor + 0.12*(oN2-0.5) - 0.05*oVn, 0.45, 1.0);"].join("\n"));
  };
  m.customProgramCacheKey=function(){return "org_v1";};
  m.userData.base=m.color.clone();
  MATS[key]=m; return m;
}

/* ---------- 장기 형상 도우미 ---------- */
const oV=p=>new T.Vector3(p[0],p[1],p[2]);
const oA=v=>[v.x,v.y,v.z];
function oLen(pts){ return new T.CatmullRomCurve3(pts.map(oV)).getLength(); }
/* 관 끝을 반구처럼 둥글게: 앞끝 a, 뒤끝 b 길이만큼 */
function oEnd(L,a,b){ return t=>{ let s=1; const d0=t*L, d1=(1-t)*L;
  if(a>0&&d0<a){const k=1-d0/a; s*=Math.sqrt(Math.max(0,1-k*k));}
  if(b>0&&d1<b){const k=1-d1/b; s*=Math.sqrt(Math.max(0,1-k*k));}
  return Math.max(.04,s); }; }
function oRng(seed){ let s=(seed>>>0)||1; return ()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
const oSS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
/* 같은 자리에 겹친 정점(구의 이음매·극점)의 법선을 평균해 매끈하게 */
function oSmooth(g){ const p=g.attributes.position, n=g.attributes.normal, map=new Map();
  for(let i=0;i<p.count;i++){ const k=Math.round(p.getX(i)*500)+","+Math.round(p.getY(i)*500)+","+Math.round(p.getZ(i)*500);
    let a=map.get(k); if(!a){a=[];map.set(k,a);} a.push(i); }
  map.forEach(a=>{ if(a.length<2) return; let x=0,y=0,z=0; a.forEach(i=>{x+=n.getX(i);y+=n.getY(i);z+=n.getZ(i);});
    const l=Math.hypot(x,y,z)||1; a.forEach(i=>n.setXYZ(i,x/l,y/l,z/l)); });
  n.needsUpdate=true; return g; }
function oSculpt(g,fn){ const p=g.attributes.position, v=new T.Vector3();
  for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); fn(v,i); p.setXYZ(i,v.x,v.y,v.z); }
  p.needsUpdate=true; g.computeVertexNormals(); return oSmooth(g); }
const oMir=g=>oSmooth(mirrorX(g));
function oMtx(pos,rot,scl){ return new T.Matrix4().compose(oV(pos),
  new T.Quaternion().setFromEuler(new T.Euler(rot?rot[0]:0,rot?rot[1]:0,rot?rot[2]:0)), scl?oV(scl):new T.Vector3(1,1,1)); }
const oTP=(m,p)=>oA(oV(p).applyMatrix4(m));
const oGeo=(g,m)=>{ const c=g.clone(); c.applyMatrix4(m); c.computeVertexNormals(); return oSmooth(c); };
/* 곡선을 따라 배쪽(아래·뒤)으로 띄운 평행 곡선 */
function oOff(pts,dv,dx){ return pts.map((p,i)=>{
  const a=oV(pts[Math.max(0,i-1)]), b=oV(pts[Math.min(pts.length-1,i+1)]), tg=b.sub(a).normalize();
  const ven=new T.Vector3(1,0,0).cross(tg).normalize();
  return [p[0]+ven.x*dv+(dx||0), p[1]+ven.y*dv, p[2]+ven.z*dv]; }); }

/* ---------- 가로막: 오른쪽 돔(간 위)이 왼쪽보다 높고, 가운데는 심장이 얹히는 중심널힘줄 ---------- */
function domeTop(x,z){
  const sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k; return Math.max(a,b)+h*h*k*.25;};
  const R=118.2-.07*(x+6)*(x+6)-.06*(z-.2)*(z-.2);
  const L=117.3-.075*(x-6)*(x-6)-.065*z*z;
  const C=115.3-.015*x*x-.05*(z-1.4)*(z-1.4);
  return sm(sm(R,L,2.2),C,1.6);
}
const DIA={ax:12.8,zc:-.6,zf:7.6,zb:9.2};
/* 앞쪽은 칼돌기·갈비연골 높이(높게), 뒤쪽은 허리뼈 쪽으로 낮게 붙는다 */
const diaEdge=th=>{ const s=Math.sin(th); return s>0?108.0+4.6*s:108.0+3.4*s; };
function diaY(x,z){
  const nz=z-DIA.zc, u=x/DIA.ax, w=nz/(nz>0?DIA.zf:DIA.zb);
  const r=Math.min(1,Math.hypot(u,w)), th=Math.atan2(w,u);
  const e=diaEdge(th), k=Math.pow(Math.max(0,1-Math.pow(r,4)),.75);
  return e+(domeTop(x,z)-e)*k;
}
/* 남성 음경 중심선(뿌리 → 귀두) — 비뇨·생식계통이 함께 쓴다 */
const PEN=[[0,85.6,2.4],[0,86.2,4.6],[0,85.6,6.8],[0,83.6,8.4],[0,81.0,8.9]];

const PAL={
 bone:"#f1e5cf", boneDeep:"#cdbb9d",
 muscle:"#b5706f", muscleDeep:"#9c5b5c", tendon:"#eee8da",
 nerve:"#b0a0dd", brain:"#c1aed2", cord:"#ddd0ee",
 artery:"#b2303c", vein:"#4a6aa8", heart:"#a13540",
 lung:"#cf9298", airway:"#79a7c6", diaph:"#b26c66",
 stomach:"#c5854a", liver:"#8a4433", gall:"#5d8a4a", panc:"#d4b170",
 gut:"#c79067", gutDeep:"#ae7748",
 kidney:"#8b4650", bladder:"#cbb65a", adrenal:"#dcc78d",
 repro:"#ad5580", reproDeep:"#8c4062", gonad:"#bd7192"
};

/* ===================== 인체 형상 ===================== */
const BODY={
 m:{h:178, crotch:86, shoulderY:143, shoulderX:18.5, hipX:7.5,
  headY:168, sc:1, pelvisY:95, ribTop:143, spineTop:158, spineBot:95,
  torso:[
   {y:86,rx:13.5,rzf:10.5,rzb:9.5},{y:90,rx:16.0,rzf:11.5,rzb:11.0},
   {y:96,rx:16.8,rzf:11.8,rzb:11.5},{y:102,rx:15.0,rzf:11.0,rzb:10.5},
   {y:108,rx:14.0,rzf:10.5,rzb:10.0},{y:116,rx:15.2,rzf:11.0,rzb:10.5},
   {y:124,rx:16.8,rzf:11.8,rzb:10.8},{y:131,rx:17.6,rzf:11.5,rzb:10.5},
   {y:138,rx:18.6,rzf:10.8,rzb:10.2},{y:143,rx:20.0,rzf:9.8,rzb:9.5},
   {y:146,rx:16.5,rzf:8.5,rzb:8.5},{y:149,rx:8.6,rzf:6.5,rzb:6.5},
   {y:152,rx:6.4,rzf:6.0,rzb:5.6},{y:156,rx:6.2,rzf:6.0,rzb:5.6,cz:.3},
   {y:159,rx:6.6,rzf:7.4,rzb:6.4,cz:.5},{y:163,rx:7.3,rzf:8.2,rzb:7.6,cz:.3},
   {y:168,rx:7.8,rzf:8.4,rzb:8.4},{y:172,rx:7.4,rzf:7.8,rzb:8.2,cz:-.2},
   {y:176,rx:5.6,rzf:5.8,rzb:6.2,cz:-.3},{y:178,rx:1.6,rzf:1.8,rzb:1.9,cz:-.3}],
  arm:[V(18.5,143,0),V(21.0,132,-.4),V(22.4,118,-.6),V(23.2,106,.2),V(23.8,96,.8),V(24.2,88,1),V(24.4,82,1.2)],
  armR:[[0,5.6],[.18,4.8],[.38,4.2],[.55,3.6],[.72,3.0],[.85,2.9],[1,2.2]],
  leg:[V(7.5,96,0),V(8.0,86,.3),V(8.6,66,.6),V(8.4,48,.2),V(7.8,30,-.6),V(7.4,12,-.8),V(7.4,4,.5)],
  legR:[[0,9.5],[.2,8.2],[.5,5.6],[.62,6.6],[.8,4.0],[.92,3.3],[1,3.0]],
  hand:[24.4,79,1.4,2.0,4.6,1.2], foot:[7.4,2.2,3.6,3.2,2.0,6.5]},
 f:{h:166, crotch:80, shoulderY:131, shoulderX:15.8, hipX:7.6,
  headY:156, sc:.93, pelvisY:89, ribTop:132, spineTop:146.5, spineBot:89,
  torso:[
   {y:80,rx:13.2,rzf:10.6,rzb:9.8},{y:84,rx:16.4,rzf:11.8,rzb:11.4},
   {y:90,rx:17.8,rzf:12.2,rzb:12.0},{y:96,rx:15.4,rzf:11.0,rzb:10.6},
   {y:102,rx:12.2,rzf:9.6,rzb:9.2},{y:108,rx:12.8,rzf:10.0,rzb:9.4},
   {y:114,rx:14.4,rzf:11.2,rzb:9.8},{y:120,rx:15.2,rzf:11.4,rzb:9.8},
   {y:126,rx:15.4,rzf:10.6,rzb:9.6},{y:131,rx:16.6,rzf:9.6,rzb:9.2},
   {y:134,rx:13.8,rzf:8.4,rzb:8.2},{y:137,rx:7.4,rzf:6.0,rzb:6.0},
   {y:140,rx:5.6,rzf:5.4,rzb:5.0},{y:144,rx:5.5,rzf:5.4,rzb:5.0,cz:.3},
   {y:147,rx:5.9,rzf:6.8,rzb:5.8,cz:.5},{y:151,rx:6.7,rzf:7.6,rzb:7.0,cz:.3},
   {y:156,rx:7.2,rzf:7.8,rzb:7.8},{y:160,rx:6.9,rzf:7.2,rzb:7.6,cz:-.2},
   {y:164,rx:5.2,rzf:5.4,rzb:5.8,cz:-.3},{y:166,rx:1.5,rzf:1.7,rzb:1.8,cz:-.3}],
  arm:[V(15.8,131,0),V(18.2,121,-.4),V(19.6,109,-.6),V(20.4,98,.2),V(21.0,89,.8),V(21.4,82,1),V(21.6,76,1.2)],
  armR:[[0,4.9],[.18,4.1],[.38,3.6],[.55,3.1],[.72,2.6],[.85,2.5],[1,1.9]],
  leg:[V(7.6,90,0),V(8.2,80,.3),V(8.8,62,.6),V(8.0,45,.2),V(7.2,28,-.6),V(6.9,11,-.8),V(6.9,4,.5)],
  legR:[[0,9.2],[.2,7.8],[.5,5.2],[.62,6.2],[.8,3.8],[.92,3.1],[1,2.8]],
  hand:[21.6,73,1.4,1.8,4.2,1.1], foot:[6.9,2.1,3.3,2.9,1.8,5.9],
  bust:[6.3,121,9.0,4.9,4.4,3.4]}
};
function table(tbl){ return t=>{
  for(let i=0;i<tbl.length-1;i++){
    if(t<=tbl[i+1][0]){const a=tbl[i],b=tbl[i+1];const k=(t-a[0])/(b[0]-a[0]||1);
      const s=k*k*(3-2*k); return a[1]+(b[1]-a[1])*s;}
  } return tbl[tbl.length-1][1]; };}
function mirrorPts(p){return p.map(q=>[-q[0],q[1],q[2]]);}

const shellMat=new T.ShaderMaterial({
  uniforms:{uColor:{value:new T.Color("#a9c2cf").convertSRGBToLinear()},uOp:{value:.055},uRim:{value:.40},uPow:{value:2.7}},
  vertexShader:"varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}",
  fragmentShader:"uniform vec3 uColor;uniform float uOp;uniform float uRim;uniform float uPow;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.0-abs(dot(normalize(vN),normalize(vV))),uPow);gl_FragColor=vec4(uColor*(0.5+f*1.0),uOp+f*uRim);}",
  transparent:true, depthWrite:false, side:T.DoubleSide
});

function buildShell(sex){
  const B=BODY[sex], g=new T.Group();
  const add=geo=>{const m=new T.Mesh(geo,shellMat);m.renderOrder=20;m.userData.shell=true;g.add(m);return m;};
  add(loft(B.torso,{radial:88,rows:200,capBottom:true,capTop:false}));
  const armR=table(B.armR), legR=table(B.legR);
  add(sweep(B.arm,armR,{tub:68,rad:28})); add(sweep(mirrorPts(B.arm),armR,{tub:68,rad:28}));
  add(sweep(B.leg,legR,{tub:80,rad:28})); add(sweep(mirrorPts(B.leg),legR,{tub:80,rad:28}));
  const h=B.hand, hg=blob(h[3],h[4],h[5]);
  let m1=add(hg); m1.position.set(h[0],h[1],h[2]);
  let m2=add(hg.clone()); m2.position.set(-h[0],h[1],h[2]);
  const f=B.foot, fg=blob(f[3],f[4],f[5],v=>{if(v.y<0) v.y*=.55;});
  let m3=add(fg); m3.position.set(f[0],f[1],f[2]);
  let m4=add(fg.clone()); m4.position.set(-f[0],f[1],f[2]);
  if(B.bust){const b=B.bust, bg=blob(b[3],b[4],b[5]);
    let n1=add(bg); n1.position.set(b[0],b[1],b[2]);
    let n2=add(bg.clone()); n2.position.set(-b[0],b[1],b[2]);}
  return g;
}

/* ===================== 계통 모델 ===================== */
function P(id,geo,material,pos,rot,scale){
  const m=new T.Mesh(geo,material);
  m.userData.id=id;
  if(pos) m.position.set(pos[0],pos[1],pos[2]);
  if(rot) m.rotation.set(rot[0],rot[1],rot[2]);
  if(scale) m.scale.set(scale[0],scale[1],scale[2]);
  return m;
}
function pair(g,id,geo,material,pos,rot){
  g.add(P(id,geo,material,pos,rot));
  g.add(P(id,mirrorX(geo),material,[-pos[0],pos[1],pos[2]],rot?[rot[0],-rot[1],-rot[2]]:null));
}

/* ---------- 뼈대 ---------- */
function skullGeo(){
  const P=[];
  /* 두개관 — 관자놀이는 눌리고 뒤통수는 부푼다 */
  P.push(xf(blob(6.9,7.3,8.0,v=>{
    if(v.y<-1.6) v.y=-1.6+(v.y+1.6)*.62;
    if(v.z>0&&v.y<-1.0){const k=Math.min(1,(-v.y-1.0)/5.2); v.z*=1-.34*k; v.x*=1-.30*k;}
    if(Math.abs(v.y)<2.4) v.x*=0.94;
    v.z-=Math.max(0,v.y)*0.09;
  },96),[0,1.5,-0.9]));
  /* 눈썹활 */
  P.push(sweep([V(-4.7,-0.7,3.6),V(-2.5,-0.3,5.6),V(0,-0.5,6.0),V(2.5,-0.3,5.6),V(4.7,-0.7,3.6)],
    ()=>[0.60,0.62],{tub:34,rad:14}));
  /* 코뼈 · 미간 */
  P.push(xf(blob(0.95,1.5,1.1,null,20),[0,-2.4,5.5]));
  /* 광대뼈 몸통 + 광대활 */
  const zb=xf(blob(1.55,1.35,1.35,null,24),[4.4,-3.5,3.9]);
  const zyg=sweep([V(4.4,-3.4,4.0),V(5.6,-3.0,1.6),V(6.1,-2.7,-1.0),V(5.4,-2.5,-3.2)],
    ()=>[0.46,0.62],{tub:26,rad:12});
  P.push(zb); P.push(mirrorX(zb)); P.push(zyg); P.push(mirrorX(zyg));
  /* 위턱뼈 */
  P.push(xf(blob(4.1,2.7,3.6,v=>{if(v.y>0) v.y*=1.15;},60),[0,-6.0,3.2]));
  /* 이 */
  for(let i=0;i<10;i++){
    const a=(-1+2*i/9)*1.02, sx=Math.sin(a), cz=Math.cos(a);
    P.push(xf(blob(0.32,0.52,0.32,null,12),[sx*3.1,-8.3,cz*3.4+2.9]));
    P.push(xf(blob(0.30,0.48,0.30,null,12),[sx*3.0,-9.0,cz*3.3+2.8]));
  }
  /* 아래턱 — 가지가 귀 앞까지 올라간다 */
  P.push(sweep([V(-5.4,-2.6,-1.2),V(-5.6,-7.0,0.4),V(-3.7,-9.5,2.8),V(0,-10.0,4.2),
                V(3.7,-9.5,2.8),V(5.6,-7.0,0.4),V(5.4,-2.6,-1.2)],
    t=>{const k=1-Math.min(1,Math.min(t,1-t)*2.8); return [0.50+0.45*k,0.80+2.00*k];},{tub:60,rad:16}));
  return mergeGeos(P);
}
function skullCavGeo(){
  const orb=blob(1.85,1.75,1.95,null,30);
  return mergeGeos([xf(orb,[2.95,-2.8,4.4]),xf(orb,[-2.95,-2.8,4.4]),
    xf(blob(0.85,1.45,1.15,null,22),[0,-5.2,5.0])]);
}
function buildSkeletal(sex){
  const g=new T.Group(), B=BODY[sex];
  const mB=mat("bone",PAL.bone,{rough:.60,env:.22}), mB2=mat("bone2",PAL.boneDeep,{rough:.66,env:.18});
  const mCav=mat("cavity","#2c2418",{rough:.92,env:.05});
  const mCart=mat("cart","#e3e6da",{rough:.38,env:.55});
  const hy=B.headY, sc=B.sc, py=B.pelvisY, ribTop=B.ribTop;
  const A=B.arm, L=B.leg;

  /* 머리뼈 */
  g.add(P("skull",xf(skullGeo(),[0,hy,0],null,[sc,sc,sc]),mB));
  g.add(P("skull",xf(skullCavGeo(),[0,hy,0],null,[sc,sc,sc]),mCav));

  /* 척주 — 척추뼈 몸통·가시돌기·가로돌기·척추사이원반 */
  const n=27, sy0=B.spineTop, sy1=B.spineBot, spine=[];
  for(let i=0;i<n;i++){
    const t=i/(n-1), y=sy0+(sy1-sy0)*t;
    const z=(-2.0-2.2*Math.sin(t*Math.PI*1.25)+1.6*Math.sin(t*Math.PI*2.4))*sc;
    spine.push(V(0,y,z));
  }
  const vp=[], dp=[];
  for(let i=0;i<n;i++){
    const p=spine[i], t=i/(n-1), rb=(0.80+1.05*Math.pow(t,0.85))*sc, hb=(0.62+0.26*t)*sc;
    vp.push(xf(blob(rb,hb,rb*0.92,null,22),[0,p[1],p[2]]));
    vp.push(sweep([V(0,p[1]-0.15*sc,p[2]-rb*0.75),V(0,p[1]-1.05*sc,p[2]-(rb*0.75+2.0*sc))],
      t2=>(0.38-0.10*t2)*sc,{tub:7,rad:8}));
    const tr=sweep([V(0.45*sc,p[1],p[2]-0.4*sc),V((1.5+0.7*t)*sc,p[1]-0.25*sc,p[2]-1.2*sc)],
      ()=>0.32*sc,{tub:5,rad:7});
    vp.push(tr); vp.push(mirrorX(tr));
    if(i<n-1){
      const q=spine[i+1];
      dp.push(xf(blob(rb*0.94,0.34*sc,rb*0.86,null,18),[0,(p[1]+q[1])/2,(p[2]+q[2])/2]));
    }
  }
  g.add(P("vertebrae",mergeGeos(vp),mB));
  g.add(P("vertebrae",mergeGeos(dp),mCart));

  /* 갈비뼈 — 납작한 띠 단면 + 갈비연골 */
  const ribs=[], carts=[], back=-3.0*sc;
  for(let i=0;i<12;i++){
    const y=ribTop-i*2.55*sc;
    const w=Math.max(0,1-Math.pow((i-4.2)/8.6,2));
    const wide=(10.4+4.0*w)*sc, drop=(2.0+i*0.44)*sc;
    const pts=[V(1.3*sc,y,back),V(5.0*sc,y+0.25*sc,back-0.9*sc),
               V(wide*0.84,y-drop*0.22,back+2.2*sc),
               V(wide,y-drop*0.52,back+6.2*sc)];
    if(i<10) pts.push(V(wide*0.74,y-drop*0.88,back+9.8*sc));
    else pts.push(V(wide*0.80,y-drop*0.9,back+5.0*sc));
    const geo=sweep(pts,t=>[(0.34-0.06*t)*sc,(1.00-0.12*t)*sc],{tub:48,rad:14});
    ribs.push(geo); ribs.push(mirrorX(geo));
    if(i<7){
      const e=pts[pts.length-1];
      const cg=sweep([e,V(3.6*sc,e[1]-0.8*sc,back+12.0*sc),V(1.5*sc,e[1]-1.2*sc,back+11.8*sc)],
        ()=>[0.36*sc,0.72*sc],{tub:16,rad:11});
      carts.push(cg); carts.push(mirrorX(cg));
    }
  }
  g.add(P("ribs",mergeGeos(ribs),mB));
  g.add(P("ribs",mergeGeos(carts),mCart));

  /* 복장뼈 — 자루·몸통·칼돌기 */
  g.add(P("sternum",mergeGeos([
    xf(blob(2.35,1.75,0.62,null,28),[0,ribTop+0.6*sc,8.5*sc]),
    xf(blob(1.75,5.2,0.60,null,30),[0,ribTop-6.2*sc,8.7*sc]),
    xf(blob(0.85,1.5,0.42,null,20),[0,ribTop-12.4*sc,8.4*sc])
  ]),mB2));

  /* 빗장뼈 */
  const cy=B.shoulderY+1;
  const clav=sweep([V(0.9*sc,cy,7.6*sc),V(4.6*sc,cy+0.5*sc,6.6*sc),V(9.6*sc,cy+0.2*sc,4.0*sc),
                    V(14.0*sc,cy-0.8*sc,1.0*sc),V(B.shoulderX-1.2,cy-1.4*sc,-0.4*sc)],
    t=>[(0.58+0.30*Math.abs(t-0.5)*2)*sc,(0.50+0.26*Math.abs(t-0.5)*2)*sc],{tub:34,rad:12});
  g.add(P("clavicle",clav,mB)); g.add(P("clavicle",mirrorX(clav),mB));

  /* 어깨뼈 — 판 + 어깨뼈가시 + 봉우리 */
  const scap=mergeGeos([
    blob(4.6,6.0,0.66,v=>{const t=(v.y+6.0)/12.0; v.x*=0.40+0.88*t; v.z+=Math.pow(v.x/4.6,2)*1.5;},56),
    sweep([V(-3.8,2.1,0.9),V(0,2.5,1.4),V(3.5,2.7,2.0)],()=>[0.46,0.85],{tub:18,rad:11}),
    xf(blob(1.5,0.68,1.15,null,20),[4.1,2.7,2.3]),
    xf(blob(0.75,0.7,1.3,null,16),[2.6,1.2,3.2])
  ]);
  pair(g,"scapula",scap,mB2,[10.4*sc,B.shoulderY-8.2*sc,-6.6*sc],[0.14,-0.30,0.10]);

  /* 위팔뼈 */
  const hum=mergeGeos([
    shaft([A[0],A[1],A[2]],1.22*sc,1.45*sc,1.75*sc,44),
    xf(blob(2.15*sc,2.05*sc,2.05*sc,null,30),[A[0][0]-1.6*sc,A[0][1]+1.0*sc,A[0][2]-0.7*sc]),
    xf(blob(1.25*sc,1.35*sc,1.20*sc,null,22),[A[0][0]+1.1*sc,A[0][1]+0.9*sc,A[0][2]]),
    xf(blob(1.15*sc,0.95*sc,1.15*sc,null,20),[A[2][0]-1.55*sc,A[2][1]-0.4*sc,A[2][2]]),
    xf(blob(1.15*sc,0.95*sc,1.15*sc,null,20),[A[2][0]+1.55*sc,A[2][1]-0.4*sc,A[2][2]])
  ]);
  g.add(P("humerus",hum,mB)); g.add(P("humerus",mirrorX(hum),mB));

  /* 노뼈·자뼈 */
  const fa=[A[2],A[3],A[4],A[5]];
  const rad1=shaft(fa.map(q=>[q[0]-0.95*sc,q[1],q[2]+0.75*sc]),0.78*sc,0.70*sc,1.05*sc,34);
  const uln1=shaft(fa.map(q=>[q[0]+0.95*sc,q[1],q[2]-0.70*sc]),0.72*sc,1.25*sc,0.62*sc,34);
  const fore=mergeGeos([rad1,uln1]);
  g.add(P("radulna",fore,mB)); g.add(P("radulna",mirrorX(fore),mB));

  /* 손뼈 — 손목뼈·손허리뼈·손가락뼈 */
  const h=B.hand, hp=[];
  hp.push(xf(blob(h[3]*0.72,h[4]*0.30,h[5]*0.80,null,24),[h[0],h[1]+2.7,h[2]]));
  for(let i=0;i<5;i++){
    const th=(i===4), sp=(i-1.6)*0.78*sc;
    let x0=h[0]+sp+(th?1.9*sc:0), y0=h[1]+2.1-(th?1.2*sc:0), z0=h[2]+(th?0.7*sc:0);
    const mLen=(th?1.8:2.7)*sc;
    hp.push(sweep([V(x0,y0,z0),V(x0+(th?0.9*sc:sp*0.10),y0-mLen,z0+0.25*sc)],()=>0.24*sc,{tub:6,rad:7}));
    let xx=x0+(th?0.9*sc:sp*0.10), yy=y0-mLen, zz=z0+0.25*sc;
    const segs=th?2:3;
    for(let k=0;k<segs;k++){
      const Ln=(1.45-k*0.30)*sc*(i===0?0.82:1)*(i===3?0.86:1);
      hp.push(sweep([V(xx,yy,zz),V(xx+sp*0.03,yy-Ln,zz+0.1*sc)],()=>(0.21-k*0.035)*sc,{tub:5,rad:6}));
      yy-=Ln+0.10*sc;
    }
  }
  const hand=mergeGeos(hp);
  g.add(P("carpals",hand,mB2)); g.add(P("carpals",mirrorX(hand),mB2));

  /* 골반 — 절구·엉덩뼈 날개·폐쇄구멍·두덩결합이 하나로 이어진다 */
  const isF=(sex==="f"), ax=(isF?8.7:8.1), ay=py-5.0, az=0.6;
  const pv=[];
  pv.push(xf(blob(3.0,3.0,2.5,v=>{if(v.x>0) v.x*=0.50;},44),[ax,ay,az]));
  pv.push(xf(blob(6.5,7.1,1.42,v=>{
      const t=(v.y+7.1)/14.2;
      v.x*=0.20+1.02*t; v.z+=Math.pow(v.x/6.5,2)*2.9; v.z-=Math.max(0,v.y)*0.12;
    },80),[ax-1.3,ay+5.6,az-1.5],[0.22,-(isF?0.46:0.30),0.26]));
  const ring=[];
  for(let i=0;i<22;i++){
    const a=i/22*Math.PI*2;
    ring.push(V(ax-2.1+Math.cos(a)*1.95, ay-4.3+Math.sin(a)*2.65, az+1.1+Math.cos(a)*1.6));
  }
  pv.push(sweep(ring,()=>[0.92,1.12],{tub:78,rad:14,closed:true,cap:false}));
  pv.push(xf(blob(1.65,1.55,1.95,null,26),[ax-1.7,ay-7.1,az-2.5]));
  pv.push(sweep([V(ax-3.4,ay-5.0,az+2.3),V(2.6,ay-6.5,az+3.3),V(0.5,ay-6.8,az+3.5)],
    ()=>[0.92,1.02],{tub:22,rad:13}));
  const hemi=mergeGeos(pv);
  g.add(P("pelvis",hemi,mB)); g.add(P("pelvis",mirrorX(hemi),mB));
  g.add(P("pelvis",mergeGeos([
    xf(blob(3.0,4.8,1.75,v=>{const t=(v.y+4.8)/9.6; v.x*=0.38+0.90*t;},52),[0,py-2.2,-4.0],[0.26,0,0]),
    xf(blob(0.85,1.40,0.60,null,18),[0,py-7.6,-3.0])
  ]),mB2));

  /* 넙다리뼈 — 머리가 절구에 끼워지고 큰돌기가 바깥으로 솟는다 */
  const kneeY=L[3][1], trX=ax+2.7;
  const femPts=[V(trX-0.5,ay-3.4,az-0.7),V(L[1][0]+1.6,L[1][1],L[1][2]),
                V(L[2][0]+0.6,L[2][1],L[2][2]),V(L[3][0],L[3][1]+2.6,L[3][2])];
  const fem=mergeGeos([
    shaft(femPts,1.72,2.05,2.30,50),
    sweep([V(ax,ay,az),V(trX-0.5,ay-3.2,az-0.7)],()=>1.30,{tub:14,rad:14}),
    xf(blob(2.32,2.32,2.32,null,36),[ax,ay,az]),
    xf(blob(1.70,2.10,1.60,null,28),[trX+0.6,ay-1.7,az-0.9]),
    xf(blob(1.75,1.70,2.10,null,28),[L[3][0]-1.30,kneeY+1.9,L[3][2]-0.5]),
    xf(blob(1.75,1.70,2.10,null,28),[L[3][0]+1.30,kneeY+1.9,L[3][2]-0.5])
  ]);
  g.add(P("femur",fem,mB)); g.add(P("femur",mirrorX(fem),mB));
  g.add(P("patella",blob(1.75,2.05,0.85,null,28),mB2,[L[3][0],kneeY+1.2,L[3][2]+4.4]));
  g.add(P("patella",blob(1.75,2.05,0.85,null,28),mB2,[-L[3][0],kneeY+1.2,L[3][2]+4.4]));

  /* 정강뼈·종아리뼈 */
  const sh=[V(L[3][0],L[3][1]-1.0,L[3][2]),L[4],L[5],V(L[6][0],L[6][1]+2.0,L[6][2]-0.6)];
  const tib=mergeGeos([
    shaft(sh.map(q=>[q[0]-0.55,q[1],q[2]+0.55]),1.42,2.05,1.15,44),
    xf(blob(2.25,0.95,2.25,null,26),[L[3][0]-0.55,L[3][1]-0.4,L[3][2]+0.5]),
    xf(blob(0.95,1.5,0.95,null,20),[L[5][0]-1.35,L[6][1]+2.2,L[6][2]-0.4])
  ]);
  const fib=mergeGeos([
    shaft(sh.map(q=>[q[0]+1.85,q[1]-0.6,q[2]-0.55]),0.62,0.95,0.85,40),
    xf(blob(0.95,1.7,0.95,null,20),[L[5][0]+2.0,L[6][1]+1.9,L[6][2]-0.5])
  ]);
  const low=mergeGeos([tib,fib]);
  g.add(P("tibfib",low,mB)); g.add(P("tibfib",mirrorX(low),mB));

  /* 발뼈 — 발목뼈·발허리뼈·발가락뼈 */
  const f=B.foot, fp=[];
  fp.push(xf(blob(2.2,1.9,2.6,v=>{if(v.y<0) v.y*=.6;},30),[f[0],f[1]+0.9,f[2]-2.6]));
  fp.push(xf(blob(1.9,1.5,2.0,null,24),[f[0],f[1]+0.4,f[2]-0.2]));
  for(let i=0;i<5;i++){
    const sp=(i-2)*0.82, x0=f[0]+sp, y0=f[1]+0.3, z0=f[2]+1.0;
    const Lm=(3.4-Math.abs(i-1)*0.18);
    fp.push(sweep([V(x0,y0,z0),V(x0+sp*0.16,y0-0.15,z0+Lm)],()=>0.30,{tub:6,rad:7}));
    let zz=z0+Lm, xx=x0+sp*0.16;
    for(let k=0;k<(i===0?2:3);k++){
      const Ln=(0.95-k*0.22)*(i===0?1.25:1);
      fp.push(sweep([V(xx,y0-0.2,zz),V(xx+sp*0.05,y0-0.25,zz+Ln)],()=>(0.25-k*0.04),{tub:4,rad:6}));
      zz+=Ln+0.08;
    }
  }
  const foot=mergeGeos(fp);
  g.add(P("tarsals",foot,mB2)); g.add(P("tarsals",mirrorX(foot),mB2));
  return g;
}

/* ---------- 근육 ---------- */
function buildMuscular(sex){
  const g=new T.Group(), B=BODY[sex], PR=B.torso;
  const mM =mat("mus", PAL.muscle,{rough:.55,env:.40});
  const mM2=mat("mus2",PAL.muscleDeep,{rough:.60,env:.34});
  const mH =mat("musH",PAL.muscle,{rough:.55,env:.40,swap:true});
  const mH2=mat("musH2",PAL.muscleDeep,{rough:.60,env:.34,swap:true});
  const mB1=mat("musB",PAL.muscle,{rough:.55,env:.40});
  const A=B.arm, L=B.leg, sh=B.shoulderY, cr=B.crotch, py=B.pelvisY;
  const off=(pts,dx,dy,dz)=>pts.map(q=>[q[0]+dx,q[1]+dy,q[2]+dz]);
  const belly=(k,e)=>t=>k*((e||0.34)+(1-(e||0.34))*Math.sin(Math.PI*Math.pow(t,0.88)));
  const PI=Math.PI;

  /* ===== 몸통 — 곡면을 감싸는 판 ===== */
  /* 등세모근: 뒤통수에서 어깨·등까지 */
  g.add(P("trapezius",torsoPatch(PR,sh-25,sh+2.0,PI*0.80,PI*1.20,-1.05,2.1,
    t=>0.35+0.95*Math.sin(Math.PI*Math.pow(t,0.75)),34,40),mH));
  /* 넓은등근 */
  const lat=torsoPatch(PR,sh-31,sh-12,PI*1.06,PI*1.44,-1.10,1.9,
    t=>0.45+0.60*t,30,30);
  g.add(P("latissimus",lat,mH2)); g.add(P("latissimus",mirrorX(lat),mH2));
  /* 큰가슴근 */
  const pec=torsoPatch(PR,sh-18,sh-4.0,PI*0.17,PI*0.462,-0.95,2.6,
    t=>0.55+0.55*t,30,32);
  g.add(P("pectoralis",pec,mH)); g.add(P("pectoralis",mirrorX(pec),mH));
  /* 앞톱니근 */
  const ser=torsoPatch(PR,sh-22,sh-10,PI*0.02,PI*0.16,-1.35,0.8,null,24,20);
  g.add(P("pectoralis",ser,mH2)); g.add(P("pectoralis",mirrorX(ser),mH2));
  /* ===== 배벽 — 몸통 곡면을 따라 붙는 판 (fn(u,v) → [높이, 각도, 안쪽 오프셋, 바깥 오프셋, uv]) ===== */
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)), lp=(a,b,t)=>a+(b-a)*t;
  const ss=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1); return t*t*(3-2*t);};
  const dome=(u,v,pu,pv,f)=>f+(1-f)*Math.pow(Math.sin(PI*cl(u,0,1)),pu)*Math.pow(Math.sin(PI*cl(v,0,1)),pv);
  const wpt=(y,ang,off)=>{ const pr=profAt(PR,y), ca=Math.cos(ang), sa=Math.sin(ang);
    const rx=(ca>=0?pr.rxR:pr.rxL)+off, rz=(sa>=0?pr.rzf:pr.rzb)+off; return [pr.cx+rx*ca,y,pr.cz+rz*sa]; };
  const angX=(y,x)=>{ const pr=profAt(PR,y); return Math.acos(cl(x/(pr.rxR-0.9),-0.995,0.995)); };   /* 정중선에서 x만큼 떨어진 앞면 각도 */
  const wrap=(nu,nv,fn,normUV)=>{
    const C=nu+1,R=nv+1,N=C*R,pos=new Float32Array(N*6),uvA=new Float32Array(N*4),idx=[],raw=[];
    for(let j=0;j<R;j++)for(let i=0;i<C;i++){ const q=fn(i/nu,j/nv),k=j*C+i;
      pos.set(wpt(q[0],q[1],q[3]),k*3); pos.set(wpt(q[0],q[1],q[2]),(N+k)*3); raw.push(q.length>4?[q[4],q[5]]:[i/nu,j/nv]); }
    let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity;
    if(normUV) raw.forEach(r=>{a0=Math.min(a0,r[0]);a1=Math.max(a1,r[0]);b0=Math.min(b0,r[1]);b1=Math.max(b1,r[1]);});
    raw.forEach((r,k)=>{ const u=normUV?(r[0]-a0)/((a1-a0)||1):r[0], v=normUV?(r[1]-b0)/((b1-b0)||1):r[1];
      uvA[k*2]=u; uvA[k*2+1]=v; uvA[(N+k)*2]=u; uvA[(N+k)*2+1]=v; });
    const at=(L,j,i)=>L*N+j*C+i;
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
      idx.push(at(0,j,i),at(0,j+1,i),at(0,j,i+1), at(0,j,i+1),at(0,j+1,i),at(0,j+1,i+1));
      idx.push(at(1,j,i),at(1,j,i+1),at(1,j+1,i), at(1,j,i+1),at(1,j+1,i+1),at(1,j+1,i)); }
    for(let i=0;i<nu;i++){ idx.push(at(0,0,i),at(0,0,i+1),at(1,0,i), at(0,0,i+1),at(1,0,i+1),at(1,0,i));
      idx.push(at(0,nv,i),at(1,nv,i),at(0,nv,i+1), at(0,nv,i+1),at(1,nv,i),at(1,nv,i+1)); }
    for(let j=0;j<nv;j++){ idx.push(at(0,j,0),at(1,j,0),at(0,j+1,0), at(0,j+1,0),at(1,j,0),at(1,j+1,0));
      idx.push(at(0,j,nu),at(0,j+1,nu),at(1,j,nu), at(0,j+1,nu),at(1,j+1,nu),at(1,j,nu)); }
    const gg=new T.BufferGeometry(); gg.setAttribute("position",new T.BufferAttribute(pos,3)); gg.setAttribute("uv",new T.BufferAttribute(uvA,2));
    gg.setIndex(idx); gg.computeVertexNormals(); return gg;
  };
  const both=(id,geo,m)=>{ g.add(P(id,geo,m)); g.add(P(id,mirrorX(geo),m)); };
  const mT=mat("musT",PAL.tendon,{rough:.40,env:.40,bump:.03,fib:3,edge:0});
  const mO=mat("musO",PAL.muscleDeep,{rough:.58,env:.34,bump:.10,fib:26,edge:0});
  const k=B.sc, isM=(sex==="m");
  /* 기준 높이: 두덩뼈능선 · 배꼽(L3~L4) · 칼돌기 끝 */
  const yPb=cr+0.6, yUm=cr+(isM?22:20), yXp=B.ribTop-13.8*k, hR=yXp-yPb;
  /* 배곧은근 — 두덩뼈에서 칼돌기·5~7번째 갈비연골까지, 위로 갈수록 넓어지고 나눔힘줄 3개로 칸이 나뉜다 */
  const laW=y=>(y>=yUm?lp(0.75,0.35,ss(yUm,yXp,y)):lp(0.12,0.75,Math.pow(cl((y-yPb)/(yUm-yPb),0,1),4)))*k;
  const rW=y=>{const t=cl((y-yPb)/hR,0,1.2); return (2.6+5.2*ss(0,0.62,t)+0.6*ss(0.62,1.1,t))*k;};
  const xR=y=>laW(y)+rW(y);
  const topR=u=>yXp+1.3*k+4.4*k*Math.pow(u,1.25);
  const gI=0.42*k, yIs=[yUm+0.2*k, lp(yUm,yXp,0.5)+0.2*k, yXp-0.3*k];
  const lineI=(n,u)=>yIs[n]+0.35*k*Math.sin(u*PI*1.4+n*1.7)-0.4*k*u*(n===2?-1:1);
  const TRp=[1.9,2.1,2.1,1.6], RB=-3.0;                    /* 칸별 두께(cm) · 뒷면 오프셋 */
  const rT=(n,u,v)=>TRp[n]*dome(u,v,0.55,n===0?0.35:0.5,n===0?0.16:0.12)*(n===0?lp(0.55,1,ss(0,0.35,v)):1);
  for(let n=0;n<4;n++){
    const lo=u=>n===0?yPb:lineI(n-1,u)+gI, hi=u=>n===3?topR(u):lineI(n,u)-gI;
    both("rectus",wrap(30,n===0?40:18,(u,v)=>{ const y=lp(lo(u),hi(u),v); return [y,angX(y,laW(y)+u*rW(y)),RB,RB+rT(n,u,v)]; }),mM);
  }
  for(let n=0;n<3;n++)
    both("rectus",wrap(30,3,(u,v)=>{ const y=lineI(n,u)+lp(-gI-0.15*k,gI+0.15*k,v); return [y,angX(y,laW(y)+u*rW(y)),RB,RB+0.65+0.2*Math.sin(PI*v)]; }),mT);
  /* 백색선 */
  both("rectus",wrap(3,90,(u,v)=>{ const y=lp(yPb-0.4,yXp+0.6,v); return [y,angX(y,u*(laW(y)+0.08)),RB-0.05,RB+0.6]; }),mT);
  /* 배세모근 */
  const pyrH=0.32*(yUm-yPb);
  both("rectus",wrap(14,16,(u,v)=>{ const y=yPb+0.2+v*pyrH, x=laW(y)+u*(2.2*k*Math.pow(1-v,0.9)+0.15*k);
    const b=RB+rT(0,cl((x-laW(y))/rW(y),0,1),cl((y-yPb)/(yIs[0]-gI-yPb),0,1))*0.92; return [y,angX(y,x),b,b+0.55*dome(u,v,0.5,0.5,0.25)]; }),mM);
  /* 배바깥빗근 — 5~12번째 갈비뼈(톱니 모양)에서 엉덩뼈능선·널힘줄로, 섬유는 위가쪽→아래안쪽 */
  const yAS=py+3.4*k, xAS=(isM?11.2:12.0)*k, yCr=py+6.4*k, yR12=B.ribTop-32.5*k;
  const xM=y=>{ if(y<=yAS) return xAS; const a=xAS*(yUm-y)/(yUm-yAS), b=xR(y)+0.8*k; return 0.5*(a+b+Math.sqrt((a-b)*(a-b)+k*k)); };   /* 위앞엉덩뼈가시-배꼽 선 · 반달선 세로선 */
  const aP=-0.05*PI;
  const oTop=u=>{ const base=lp(yXp+4.6*k,yR12+1.2*k,Math.pow(u,0.85)), d=0.5-0.5*Math.cos(2*PI*8*u+PI); return base-1.6*k*Math.pow(1-d,1.6)*(1-0.4*u); };
  const oBot=u=>yAS+(yCr-yAS)*ss(0,0.45,u)-0.8*k*ss(0.6,1,u);
  both("oblique",wrap(120,64,(u,v)=>{ const yb=oBot(u), yt=Math.max(yb+1,oTop(u)), y=lp(yb,yt,v);
    const a=lp(angX(y,xM(y)),aP,u), arc=(PI/2-a)*14;
    return [y,a,RB+0.55,RB+0.55+1.45*dome(u,v,0.35,0.5,0.14)*lp(0.35,1,ss(0,0.12,u)),arc-y,arc+y]; },true),mO);
  /* 배바깥빗근 널힘줄 · 샅고랑인대(위앞엉덩뼈가시 → 두덩결절) */
  const xPT=laW(yPb)+2.1*k, yPT=yPb-0.6*k, ingX=y=>lp(xPT,xAS,cl((y-yPT)/(yAS-yPT),0,1));
  both("oblique",wrap(26,80,(u,v)=>{ const y=lp(yPT+0.2,yXp+3*k,v), inner=xR(y)-0.4*k, outer=Math.max(inner+0.3,y<yAS?ingX(y):xM(y)+0.7*k);
    const x=lp(inner,outer,u), a=angX(y,x), arc=(PI/2-a)*14; return [y,a,RB+0.5,RB+0.85,arc-y,arc+y]; },true),mT);
  const ingP=[]; for(let n=0;n<=14;n++){ const y=lp(yPT,yAS,n/14); ingP.push(wpt(y,angX(y,ingX(y)),RB+0.85)); }
  both("oblique",sweep(ingP,t=>0.30+0.12*Math.sin(PI*t),{tub:40,rad:10}),mT);
  /* 볼기근 — 큰볼기근·중간볼기근 */
  const glMax=torsoPatch(PR,cr+1,cr+13,PI*1.06,PI*1.50,-0.70,3.6,
    t=>0.62+0.48*Math.sin(Math.PI*t),28,28);
  g.add(P("gluteus",glMax,mM)); g.add(P("gluteus",mirrorX(glMax),mM));
  const glMed=torsoPatch(PR,cr+10,cr+17,PI*0.86,PI*1.08,-1.00,1.4,null,20,18);
  g.add(P("gluteus",glMed,mM2)); g.add(P("gluteus",mirrorX(glMed),mM2));

  /* ===== 목 ===== */
  const scm=sweep([V(1.6,sh+8.5,(sex==="m"?5.4:5.0)),V(2.9,sh+5.0,4.0),
                   V(4.3,sh+1.6,0.4),V(5.0,sh-0.4,-1.6)],belly(1.15,0.55),{tub:22,rad:16});
  g.add(P("trapezius",scm,mM)); g.add(P("trapezius",mirrorX(scm),mM));

  /* ===== 어깨 — 세 갈래 ===== */
  const dl=(w)=>blob(3.6,5.4,w,v=>{if(v.y>1.2) v.y=1.2+(v.y-1.2)*.45;},68);
  pair(g,"deltoid",dl(3.2),mB1,[B.shoulderX-0.5,sh-3.0,2.6],[0.12,0,0]);
  pair(g,"deltoid",dl(3.0),mB1,[B.shoulderX+0.4,sh-3.4,-0.2],null);
  pair(g,"deltoid",dl(2.8),mB1,[B.shoulderX-0.6,sh-3.0,-2.8],[-0.12,0,0]);

  /* ===== 팔 ===== */
  const up=[A[0],A[1],A[2]];
  g.add(P("biceps",sweep(off(up,-0.3,-1.6,2.1),belly(2.45),{tub:34,rad:22}),mM));
  g.add(P("biceps",mirrorX(sweep(off(up,-0.3,-1.6,2.1),belly(2.45),{tub:34,rad:22})),mM));
  const tri=sweep(off(up,0.5,-1.4,-2.3),belly(2.35),{tub:34,rad:22});
  g.add(P("triceps",tri,mM2)); g.add(P("triceps",mirrorX(tri),mM2));
  const fa=[A[2],A[3],A[4]];
  const fx1=sweep(off(fa,-0.5,-0.6,1.5),belly(1.75,0.30),{tub:30,rad:20});
  const fx2=sweep(off(fa,0.7,-0.6,-1.4),belly(1.60,0.30),{tub:30,rad:20});
  g.add(P("biceps",fx1,mM)); g.add(P("biceps",mirrorX(fx1),mM));
  g.add(P("triceps",fx2,mM2)); g.add(P("triceps",mirrorX(fx2),mM2));

  /* ===== 다리 ===== */
  const th=[L[0],L[1],L[2],L[3]];
  const q1=sweep(off(th,-1.4,-3.0,3.3),belly(3.5),{tub:36,rad:24});
  const q2=sweep(off(th, 1.6,-3.0,2.9),belly(3.2),{tub:36,rad:24});
  const q3=sweep(off(th, 0.1,-3.0,4.4),belly(2.9,0.28),{tub:36,rad:22});
  [q1,q2,q3].forEach(gg=>{g.add(P("quadriceps",gg,mM)); g.add(P("quadriceps",mirrorX(gg),mM));});
  const h1=sweep(off(th,-1.6,-3.0,-3.4),belly(2.9),{tub:36,rad:22});
  const h2=sweep(off(th, 1.7,-3.0,-3.2),belly(2.7),{tub:36,rad:22});
  [h1,h2].forEach(gg=>{g.add(P("hamstring",gg,mM2)); g.add(P("hamstring",mirrorX(gg),mM2));});
  const cf=[L[3],L[4],L[5]];
  const ga1=sweep(off(cf,-1.5,-3.4,-2.7),t=>3.0*(0.26+0.74*Math.sin(Math.PI*Math.pow(t,0.62))),{tub:30,rad:22});
  const ga2=sweep(off(cf, 1.6,-3.4,-2.5),t=>2.8*(0.26+0.74*Math.sin(Math.PI*Math.pow(t,0.62))),{tub:30,rad:22});
  [ga1,ga2].forEach(gg=>{g.add(P("gastroc",gg,mM)); g.add(P("gastroc",mirrorX(gg),mM));});
  const sol=sweep(off(cf,0.1,-8.0,-2.2),t=>2.5*(0.30+0.70*Math.sin(Math.PI*Math.pow(t,0.7))),{tub:28,rad:20});
  g.add(P("gastroc",sol,mM2)); g.add(P("gastroc",mirrorX(sol),mM2));
  const ta=sweep(off(cf,-1.8,-3.2,2.3),t=>1.45*(0.32+0.68*Math.sin(Math.PI*Math.pow(t,0.8))),{tub:28,rad:18});
  g.add(P("tibant",ta,mM2)); g.add(P("tibant",mirrorX(ta),mM2));
  return g;
}

/* ---------- 내부 장기 (남성 기준 좌표) ---------- */
function buildNervous(){
  const g=new T.Group();
  const mBr=mat("brain",PAL.brain,{rough:.52,env:.7}), mN=mat("nerve",PAL.nerve,{rough:.45}),
        mC=mat("cord",PAL.cord,{rough:.45});
  g.add(P("cerebrum",blob(6.3,5.3,7.2,v=>{
      const n=Math.sin(v.x*2.1)*Math.sin(v.z*1.9)*Math.sin(v.y*2.4)
             +0.6*Math.sin(v.x*4.3+1)*Math.sin(v.z*3.7);
      v.multiplyScalar(1+0.048*n);
      v.y-=Math.exp(-v.x*v.x*0.55)*0.85;
      if(v.y<-1.6) v.y=-1.6+(v.y+1.6)*.5;
    },110),mBr,[0,168.2,-0.2]));
  g.add(P("cerebellum",blob(4.2,2.4,2.9,v=>{v.y+=0.14*Math.sin(v.z*5.5);},40),mBr,[0,161.6,-5.4]));
  g.add(P("brainstem",sweep([V(0,164,-2.6),V(0,159,-2.2),V(0,153.5,-1.8)],t=>1.25-.35*t,{tub:31,rad:22}),mC));
  const cord=[V(0,153.5,-1.8),V(0,146,-2.8),V(0,138,-3.6),V(0,128,-3.4),V(0,118,-2.8),V(0,110,-3.2),V(0,102,-3.6),V(0,99,-3.4)];
  g.add(P("spinalcord",sweep(cord,t=>.78-.22*t,{tub:86,rad:22}),mC));
  for(let i=0;i<15;i++){
    const t=i/14, y=150-t*50, z=-2.2-1.3*Math.sin(t*Math.PI);
    const nn=sweep([V(.5,y,z),V(4.5,y-1.6,z+1.2),V(8.5,y-3.2,z+3.0)],()=>.26,{tub:18,rad:16});
    g.add(P("spinalnerve",nn,mN)); g.add(P("spinalnerve",mirrorX(nn),mN));
  }
  const arm=BODY.m.arm;
  const bn=sweep([V(2,142,-2.4),V(8,141.5,-1.6),V(15,141,-.8),arm[1],arm[3],arm[5],arm[6]].map(p=>[p[0]*.94,p[1],p[2]-1.4]),
    t=>.52-.22*t,{tub:71,rad:17});
  g.add(P("brachialn",bn,mN)); g.add(P("brachialn",mirrorX(bn),mN));
  const leg=BODY.m.leg;
  const sc=sweep([V(2.6,99,-3.6),V(5.6,93,-4.4),V(7.6,80,-3.6),V(8.4,62,-2.4),V(8.2,48,-1.2),V(7.6,30,-1.6),V(7.3,13,-1.6)],
    t=>.78-.45*t,{tub:86,rad:19});
  g.add(P("sciatic",sc,mN)); g.add(P("sciatic",mirrorX(sc),mN));
  return g;
}

function buildCirculatory(){
  const g=new T.Group();
  const mA=mat("art",PAL.artery,{rough:.4,env:.85}), mV=mat("vei",PAL.vein,{rough:.4,env:.85}),
        mH=mat("hrt",PAL.heart,{rough:.45,env:.8});
  g.add(P("heart",blob(5.0,6.4,4.9,v=>{
      const k=Math.pow(Math.max(0,(6.4-v.y)/12.8),1.7);
      v.x*=1-.5*k; v.z*=1-.5*k; v.x+=k*3.4; v.z+=k*1.5;
      v.x-=Math.exp(-Math.pow(v.z*0.5,2))*0.5;
    },72),mH,[1.6,124.5,2.2],[0,0,-0.12]));
  g.add(P("heart",blob(2.6,2.0,2.4,null,24),mH,[-1.8,129.6,1.0]));
  g.add(P("heart",blob(2.4,1.9,2.2,null,24),mH,[3.6,129.4,2.2]));
  g.add(P("aorta",sweep([V(1.6,129,2.2),V(.8,134,1.0),V(-1.4,136.4,-1.0),V(-3.2,133,-2.6),
      V(-3.4,126,-3.2),V(-3.2,116,-3.8),V(-2.8,104,-3.9),V(-2.4,97,-3.7)],t=>1.55-.5*t,{tub:99,rad:24}),mA));
  const ili=sweep([V(-2.4,97,-3.7),V(-3.6,93,-3.0),V(-5.2,90,-1.8)],()=>.95,{tub:24,rad:17});
  g.add(P("aorta",ili,mA)); g.add(P("aorta",mirrorX(ili),mA));
  g.add(P("venacava",sweep([V(-3.6,142,-.6),V(-3.0,134,-1.0),V(-2.0,128.5,-.4)],()=>1.3,{tub:31,rad:20}),mV));
  g.add(P("venacava",sweep([V(-4.2,96,-4.6),V(-4.4,110,-4.8),V(-3.6,120,-4.2),V(-2.4,126.5,-2.2)],t=>1.55-.25*t,{tub:52,rad:20}),mV));
  const car=sweep([V(1.8,139,.4),V(2.4,148,1.2),V(2.8,158,1.6)],()=>.62,{tub:31,rad:16});
  g.add(P("carotid",car,mA)); g.add(P("carotid",mirrorX(car),mA));
  g.add(P("pulmonary",sweep([V(3.0,129,3.4),V(2.4,133.5,1.8),V(.6,135,0),V(-2.0,134,-1.4)],()=>1.15,{tub:40,rad:19}),mV));
  const pb=sweep([V(.6,135,0),V(4.5,132.5,-.6),V(7.5,130,-.6)],()=>.8,{tub:24,rad:16});
  g.add(P("pulmonary",pb,mV)); g.add(P("pulmonary",mirrorX(pb),mV));
  const arm=BODY.m.arm;
  const br=sweep([V(4,141.5,0),V(11,141,0),arm[0],arm[1],arm[2],arm[3],arm[4],arm[5]].map(p=>[p[0]*.93,p[1],p[2]-1.0]),
    t=>.6-.28*t,{tub:74,rad:17});
  g.add(P("brachial",br,mA)); g.add(P("brachial",mirrorX(br),mA));
  const leg=BODY.m.leg;
  const fe=sweep([V(5.2,90,-1.4)].concat(leg.slice(1).map(p=>[p[0]*.92,p[1],p[2]+.8])),t=>.66-.34*t,{tub:80,rad:17});
  g.add(P("femoralart",fe,mA)); g.add(P("femoralart",mirrorX(fe),mA));
  const mCap=mat("cap","#b8394a",{rough:.4});
  const bed=(cx,cy,cz,s)=>{const gg=new T.Group();
    for(let i=0;i<7;i++){const a=i/7*Math.PI*2;
      gg.add(P("capillary",sweep([V(cx,cy,cz),V(cx+Math.cos(a)*s*.6,cy-s*.8,cz+Math.sin(a)*s*.4),
        V(cx+Math.cos(a)*s,cy-s*1.6,cz+Math.sin(a)*s*.7)],()=>.16,{tub:15,rad:16}),mCap));}
    return gg;};
  [[arm[5][0],arm[5][1]-1,arm[5][2]],[-arm[5][0],arm[5][1]-1,arm[5][2]],
   [leg[5][0],leg[5][1]+2,leg[5][2]],[-leg[5][0],leg[5][1]+2,leg[5][2]]].forEach(c=>g.add(bed(c[0],c[1],c[2],2.4)));
  return g;
}

/* ---------- 호흡계통 ---------- */
/* 허파: 위는 둥근 꼭대기, 아래는 가로막 돔에 눌려 오목한 바닥, 안쪽은 심장자국·허파문,
   왼쪽은 빗틈새 1개(2엽), 오른쪽은 빗틈새+수평틈새(3엽) */
function lungGeo(side){
  const L=side>0;
  const xc=side*(L?7.6:8.0), zc=-.3, Wl=L?6.9:7.2, Wm=L?4.4:4.9, Df=L?6.6:7.0, Db=L?7.8:8.1, apexY=L?141.6:141.3;
  const g=new T.SphereGeometry(1,160,110), p=g.attributes.position, v=new T.Vector3();
  const foot=(cx,cz,R,t)=>{
    const lat=cx*side;
    const xo=side*(lat>0?Wl*lat:Wm*(1+.3*Math.max(0,cz))*lat)*R, zo=(cz>0?Df*cz:Db*cz)*R;
    return [xc-side*1.9*t+xo, zc-.6*t+zo];
  };
  const baseY=(X,Z)=>Math.max(diaY(X,Z)+.45, 109.8-2.6*Math.max(0,-(Z-zc)/Db));
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    const rr=Math.hypot(v.x,v.z), cx=rr>1e-6?v.x/rr:1, cz=rr>1e-6?v.z/rr:0;
    let X,Y,Z;
    if(v.y>=0){
      const t=1-Math.pow(rr,2.3);
      const f1=foot(cx,cz,1,0), yb=baseY(f1[0],f1[1]);
      const f=foot(cx,cz,rr,t); X=f[0]; Z=f[1];
      Y=yb+(apexY-yb)*t;
    }else{
      const f=foot(cx,cz,rr,0); X=f[0]; Z=f[1]; Y=baseY(X,Z);
    }
    const lat=cx*side;
    if(lat<0){
      const m=-lat;
      X+=side*(L?2.5:.9)*m*Math.exp(-Math.pow((Y-119.5)/5.2,2)-Math.pow((Z-2.4)/3.8,2));   /* 심장자국 */
      X+=side*.9*m*Math.exp(-Math.pow((Y-128.5)/3,2)-Math.pow((Z+.8)/2.4,2));               /* 허파문 */
    }
    p.setXYZ(i,X,Y,Z);
  }
  g.computeVertexNormals(); oSmooth(g);
  /* 틈새(엽 사이 고랑) — 법선 반대로 파낸다 */
  const n=g.attributes.normal;
  const obl=Z=>133.5-1.6*(Z+8.5);
  for(let i=0;i<p.count;i++){
    const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);
    let d=Math.exp(-Math.pow((Y-obl(Z))/1.89/.3,2))*.6;
    if(!L){ const up=oSS(-.4,.9,Y-obl(Z)); d=Math.max(d,Math.exp(-Math.pow((Y-127.6)/.24,2))*.3*up); }
    if(d>.002) p.setXYZ(i,X-n.getX(i)*d,Y-n.getY(i)*d,Z-n.getZ(i)*d);
  }
  p.needsUpdate=true; g.computeVertexNormals(); return oSmooth(g);
}
function diaphragmGeo(){
  const NR=44, NT=120, pos=[],uv=[],col=[],idx=[];
  const cM=new T.Color("#8c2c2a").convertSRGBToLinear().multiplyScalar(.42), cT=new T.Color("#c9b9a6").convertSRGBToLinear().multiplyScalar(.36), c=new T.Color();
  for(let i=0;i<=NR;i++){ const r=i/NR;
    for(let j=0;j<=NT;j++){ const th=j/NT*Math.PI*2, ca=Math.cos(th), sa=Math.sin(th);
      const x=DIA.ax*r*ca, z=DIA.zc+(sa>0?DIA.zf:DIA.zb)*r*sa;
      pos.push(x,diaY(x,z),z);
      /* 중심널힘줄: 앞쪽 한 잎 + 뒤가쪽 두 잎 */
      const lf=r*(1-.3*Math.cos(3*(th-Math.PI/2)));
      const tw=1-oSS(.27,.39,lf);
      c.copy(cM).lerp(cT,tw); col.push(c.r,c.g,c.b);
      uv.push(j/NT, r);
    }}
  for(let i=0;i<NR;i++)for(let j=0;j<NT;j++){
    const a=i*(NT+1)+j,b=a+1,cc=a+NT+1,d=cc+1; idx.push(a,cc,b,b,cc,d);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.setAttribute("color",new T.Float32BufferAttribute(col,3));
  g.setIndex(idx); g.computeVertexNormals(); return oSmooth(g);
}
/* 기관지나무 — 엽기관지에서 4대까지 두 갈래로 나뉘며 허파 안을 채운다 */
function bronchTree(seed,starts,inside){
  const R=oRng(seed), list=[];
  const grow=(p,d,len,r,gen)=>{
    let e=p.clone().addScaledVector(d,len);
    for(let k=0;k<4&&!inside(e);k++){ len*=.65; e=p.clone().addScaledVector(d,len); }
    const mid=p.clone().lerp(e,.5).add(new T.Vector3(R()-.5,R()-.5,R()-.5).multiplyScalar(len*.12));
    list.push(sweep([oA(p),oA(mid),oA(e)],t=>r*(1-.2*t),{tub:8,rad:9,cap:false}));
    if(gen>=4) return;
    const ax=new T.Vector3(R()-.5,R()-.5,R()-.5).cross(d).normalize();
    const a=.42+R()*.2;
    grow(e,d.clone().applyAxisAngle(ax,a*.85).normalize(),len*(.72+R()*.12),r*.7,gen+1);
    grow(e,d.clone().applyAxisAngle(ax,-a*1.15).normalize(),len*(.72+R()*.12),r*.7,gen+1);
  };
  starts.forEach(s=>grow(oV(s.p),oV(s.d).normalize(),s.len,s.r,0));
  return mergeGeos(list);
}
function buildRespiratory(){
  const g=new T.Group();
  const mL=orgMat("o_lung","#b04b55",{rough:.5,cc:.4,ccr:.3,cell:.14,cellF:.8,cellCol:"#6e2630",vein:.55,veinF:.36,veinCol:"#7a1830",mott:.5,bump:.04,freq:.45});
  const mMu=orgMat("o_muc","#b05864",{rough:.45,cc:.6,vein:.35,veinF:1.1,veinCol:"#8a2432",mott:.3,freq:1.2});
  const mCa=orgMat("o_cart","#c9b2a1",{rough:.45,cc:.5,mott:.25,freq:1.6,vein:.2,veinF:1.4,veinCol:"#b06468",bump:.04});
  const mTr=orgMat("o_trach","#b97c7a",{rough:.45,cc:.55,mott:.25,freq:1.4,vein:.3,veinF:1.3,veinCol:"#93303c"});
  const mAl=orgMat("o_alv","#d6878b",{rough:.45,cc:.5,vein:.9,veinF:4.2,veinCol:"#a01c2b",mott:.25,freq:3});
  const mCr=orgMat("o_crus","#8c2c2a",{rough:.5,cc:.35,mott:.3,freq:1.5});
  /* 코안 — 양쪽 벽의 코선반(콧살) 주름 */
  const nas=oSculpt(blob(.8,1.9,3.0,null,40),v=>{ v.x*=1+.22*Math.sin(v.y*3.3+.4)*(1-Math.min(1,Math.abs(v.z)/3.2)); if(v.y<0) v.y*=.8; });
  g.add(P("nasal",nas,mMu,[.95,165.2,4.4])); g.add(P("nasal",oMir(nas),mMu,[-.95,165.2,4.4]));
  /* 인두 — 코인두에서 후두인두로 좁아지는 근육관 */
  g.add(P("pharynx",sweep([V(0,164.6,2.4),V(0,161.8,1.3),V(0,158,.9),V(0,154.6,.9),V(0,152.0,.4)],
    t=>1.75-.75*t,{tub:40,rad:24}),mMu));
  /* 후두 — 방패연골(울대뼈)·반지연골·후두덮개 */
  const thy=oSculpt(blob(2.0,1.5,1.8,null,48),v=>{
    if(v.z>0){ const a=1-Math.min(1,Math.abs(v.x)/2.0); v.z=v.z*.55+a*1.15*(v.z/1.8+.15); }
    if(v.y>.8&&v.z>0) v.y-=.55*Math.exp(-v.x*v.x/.12);
  });
  g.add(P("larynx",thy,mCa,[0,153.2,2.2]));
  const cri=new T.TorusGeometry(1.2,.34,12,36);
  cri.rotateX(Math.PI/2); oSculpt(cri,v=>{ if(v.z<0) v.y*=1+1.6*Math.min(1,-v.z/1.2); });
  g.add(P("larynx",cri,mCa,[0,151.0,2.0]));
  g.add(P("larynx",oSculpt(blob(1.0,1.35,.22,null,28),v=>{ v.z+=.25*v.y*v.y/1.8; }),mCa,[0,155.4,1.4],[-.35,0,0]));
  /* 기관 — 뒤가 열린 C자 연골고리 16개 */
  const TR=[V(0,150.4,2.2),V(0,146,1.9),V(0,140,1.4),V(0,134.6,.8)];
  g.add(P("trachea",sweep(TR,1.12,{tub:60,rad:28}),mTr));
  const trC=new T.CatmullRomCurve3(TR.map(oV)), ring=new T.TorusGeometry(1.24,.17,8,40,Math.PI*5/3);
  ring.rotateX(Math.PI/2); ring.rotateY(Math.PI/3); ring.scale(1,1.7,1);
  const rings=[]; for(let i=0;i<16;i++){ const q=trC.getPointAt((i+.5)/16); rings.push(xf(ring,[q.x,q.y,q.z])); }
  g.add(P("trachea",mergeGeos(rings),mCa));
  /* 주기관지(오른쪽이 더 굵고 가파름) + 기관지나무 */
  g.add(P("bronchi",sweep([V(0,134.6,.8),V(2.4,133.2,.5),V(4.6,131.4,0),V(5.6,130.4,-.3)],t=>.8-.18*t,{tub:30,rad:20}),mCa));
  g.add(P("bronchi",sweep([V(0,134.6,.8),V(-2.0,133.0,.6),V(-3.6,131.4,.2),V(-4.4,130.6,0)],t=>.88-.16*t,{tub:30,rad:20}),mCa));
  const inL=q=>{ const s=q.x>0?1:-1, e=Math.pow((q.x-s*7.4)/5.0,2)+Math.pow((q.y-126.5)/12.5,2)+Math.pow((q.z+1.0)/6.0,2);
    return e<.55&&q.y>diaY(q.x,q.z)+2.0&&Math.abs(q.x)>4.0; };
  g.add(P("bronchi",bronchTree(5,[
    {p:[5.6,130.4,-.3],d:[.45,.75,.2],len:3.2,r:.5},{p:[5.6,130.4,-.3],d:[.4,-.4,.7],len:2.8,r:.4},
    {p:[5.6,130.4,-.3],d:[.35,-.85,-.35],len:3.8,r:.55},
    {p:[-4.4,130.6,0],d:[-.45,.8,.05],len:3.2,r:.52},{p:[-4.4,130.6,0],d:[-.4,-.35,.75],len:2.8,r:.42},
    {p:[-4.4,130.6,0],d:[-.35,-.85,-.35],len:3.8,r:.58}],inL),mCa));
  /* 허파 */
  g.add(P("lungs",lungGeo(1),mL)); g.add(P("lungs",lungGeo(-1),mL));
  /* 폐포 — 종말세기관지 끝의 포도송이 모양 폐포주머니(확대 모형), 겉에 모세혈관 그물 */
  const R=oRng(21), al=[];
  const tb=[[6.6,124.6,-.6],[7.6,124.0,.3],[8.4,123.6,1.1]];
  al.push(sweep(tb,t=>.32-.1*t,{tub:16,rad:12}));
  [[.8,.3,.5],[.5,-.6,.6],[.9,-.1,-.2]].forEach(d=>{
    const c0=oV(tb[2]), dd=oV(d).normalize(), e=c0.clone().addScaledVector(dd,1.3);
    al.push(sweep([oA(c0),oA(e)],.2,{tub:6,rad:10}));
    for(let k=0;k<10;k++){ const u=new T.Vector3(R()-.5,R()-.5,R()-.5).normalize(), s=.34+R()*.1;
      al.push(xf(blob(s,s,s,null,16),oA(e.clone().addScaledVector(u,.5+R()*.12)))); }
    for(let k=0;k<3;k++){ const u=new T.Vector3(R()-.5,R()-.5,R()-.5).normalize();
      al.push(xf(blob(.3,.3,.3,null,14),oA(c0.clone().addScaledVector(dd,.45+k*.3).addScaledVector(u,.32)))); }
  });
  g.add(P("alveoli",oSmooth(mergeGeos(al)),mAl));
  /* 가로막 — 근육은 방사상 섬유, 가운데는 흰 널힘줄, 뒤쪽 다리(각)는 허리뼈로 */
  const mD=orgMat("o_dia","#ffffff",{vcol:true,dim:1,rough:.45,cc:.5,mott:.3,freq:1.2,vein:.25,veinF:1.0,veinCol:"#3a0c10",bump:.05});
  g.add(P("diaphragm",diaphragmGeo(),mD));
  const cr=sweep([V(2.0,110.6,-7.3),V(1.8,105,-6.4),V(1.3,99,-5.6)],t=>.62-.25*t,{tub:24,rad:14});
  g.add(P("diaphragm",cr,mCr)); g.add(P("diaphragm",oMir(cr),mCr));
  return g;
}

/* ---------- 소화계통 ---------- */
function liverGeo(){
  const g=new T.SphereGeometry(1,140,96), p=g.attributes.position, v=new T.Vector3();
  const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k; return Math.min(a,b)-h*h*k*.25;};
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    const sx=v.x, sy0=v.y, sz0=v.z;
    const q=Math.sqrt(Math.max(0,1-sx*sx-sz0*sz0));
    const blunt=sx<0?Math.pow(Math.max(.02,1-sx*sx),-.3):1;     /* 오른엽 가쪽은 뭉툭 */
    const sz=sz0*blunt;
    const X=-2.8+sx*10.0;
    const lobe=oSS(-1,6.5,X);                                    /* 0: 오른엽, 1: 왼엽 끝 */
    const Z=1.4+1.4*lobe+(sz>0?6.6-1.6*lobe:5.4-2.6*lobe)*sz;
    const front=Math.max(0,Math.min(1,sz));
    const th=(1.0+3.7*(1-oSS(-5,6.5,X)))*(1-.62*Math.pow(front,1.4))*blunt;
    const mid=112.7+.17*(X+6)-1.5*front;
    const top0=mid+q*th, bot0=mid-q*th;
    const hT=smin(top0,diaY(X,Z)-.35,.8);
    const bot=Math.min(bot0,hT-.45*(top0-bot0));
    let Y=q>1e-4?bot+(sy0/q*.5+.5)*(hT-bot):hT;
    if(sy0<0) Y+=.9*Math.exp(-Math.pow((X+3.8)/1.3,2)-Math.pow((Z-5)/2.2,2));          /* 쓸개오목 */
    if(sy0>0) Y-=.35*Math.exp(-Math.pow((X+.6)/.4,2))*front;                           /* 낫인대 고랑 */
    p.setXYZ(i,X,Y,Z);
  }
  g.computeVertexNormals(); return oSmooth(g);
}
/* 결장: 3줄의 결장띠 사이로 팽대(주머니)가 부풀어 오른 관 */
function colonGeo(pts,baseFn,opt){
  const L=oLen(pts), NH=Math.round(L/2.3), e=oEnd(L,opt.capA||0,0);
  const hb=t=>Math.pow(Math.abs(Math.sin(Math.PI*t*NH)),.45);
  const ten=a=>{ let m=0; for(let k=0;k<3;k++){ let d=a-k*Math.PI*2/3-.4; d=Math.atan2(Math.sin(d),Math.cos(d)); m=Math.max(m,Math.exp(-d*d/.05)); } return m; };
  const hw=opt.hw||(t=>1);
  return sweep(pts,t=>baseFn(t)*e(t),{tub:Math.round(L*12),rad:36,
    ang:(t,a)=>{ const w=hw(t), T_=ten(a); return 1-.05*T_*w+(.2*hb(t)*(1-.85*T_)-.1)*w; }});
}
function buildDigestive(){
  const g=new T.Group();
  const mTo=orgMat("o_tongue","#c05762",{rough:.5,cc:.5,cell:.45,cellF:5.5,cellCol:"#963444",mott:.3,freq:1.5,bump:.05});
  const mPal=orgMat("o_pal","#d48c93",{rough:.45,cc:.5,mott:.25,freq:1.5,vein:.3,veinF:2,veinCol:"#a23845"});
  const mEs=orgMat("o_eso","#c2766f",{rough:.45,cc:.55,vein:.3,veinF:1.0,veinCol:"#8a2630",mott:.3,freq:1.2});
  const mSt=orgMat("o_sto","#cd7a68",{rough:.4,cc:.65,vein:.3,veinF:.55,veinCol:"#962731",mott:.35,freq:.7,bump:.06});
  const mLi=orgMat("o_liver","#6c261d",{rough:.32,cc:.8,ccr:.14,cell:.16,cellF:2.2,cellCol:"#481812",vein:.2,veinF:.35,veinCol:"#3a0f14",mott:.35,freq:.35,bump:.04});
  const mGa=orgMat("o_gall","#56732f",{rough:.3,cc:.85,ccr:.12,mott:.25,freq:1,vein:.25,veinF:1.2,veinCol:"#2f4a1a"});
  const mDu=orgMat("o_duct","#a7a050",{rough:.4,cc:.6,mott:.2,freq:2});
  const mPa=orgMat("o_panc","#d6a068",{rough:.55,cc:.3,cell:.65,cellF:2.4,cellCol:"#9e6136",mott:.35,freq:1.4,bump:.1});
  const mSi=orgMat("o_si","#bf645c",{rough:.4,cc:.65,vein:.45,veinF:.55,veinCol:"#8c1d29",mott:.3,freq:.8});
  const mCo=orgMat("o_colon","#a2453f",{rough:.45,cc:.6,vein:.4,veinF:.5,veinCol:"#7c1a25",mott:.35,freq:.8});
  const mA=orgMat("o_art","#b3202d",{rough:.32,cc:.75,mott:.15,freq:2}), mV=orgMat("o_vei","#3b4d8c",{rough:.32,cc:.75,mott:.15,freq:2});
  /* 입안 — 혀(유두 무늬·가운데 고랑)와 입천장 */
  g.add(P("oral",oSculpt(blob(2.1,.95,3.1,null,56),v=>{
    if(v.y<0) v.y*=.6;
    if(v.z>0) v.x*=1-.32*Math.pow(v.z/3.1,2);
    if(v.z<0) v.y*=1+.25*(-v.z/3.1);
    if(v.y>0) v.y-=.16*Math.exp(-v.x*v.x/.12);
  }),mTo,[0,158.7,3.8],[-.12,0,0]));
  g.add(P("oral",oSculpt(blob(2.0,.22,2.8,null,40),v=>{ v.y+=.55*(1-Math.pow(v.x/2.0,2))-.25*Math.pow(v.z/2.8,2); }),mPal,[0,159.9,3.6]));
  /* 식도 */
  g.add(P("esophagus",sweep([V(0,153.6,0),V(.2,148,-.9),V(.5,140,-1.6),V(.9,130,-2.0),V(1.4,121,-1.5),V(2.0,116.4,-.6),V(2.6,114.4,0)],
    .85,{tub:90,rad:22}),mEs));
  /* 위 — 위바닥·몸통·날문방 J자, 큰굽이·작은굽이를 따라 혈관 */
  const ST=[[3.8,116.0,-1.4],[5.0,113.9,-.9],[6.3,111.4,.5],[6.6,108.4,1.8],[5.6,105.6,3.0],[3.4,104.0,3.9],[.6,104.4,4.3],[-1.4,105.8,3.9],[-2.2,106.8,3.1]];
  const stE=oEnd(oLen(ST),2.4,0), stTab=table([[0,2.4],[.12,3.0],[.3,3.2],[.48,3.0],[.62,2.6],[.76,2.0],[.9,1.35],[1,.95]]);
  const stR=t=>stTab(t)*stE(t);
  g.add(P("stomach",sweep(ST,stR,{tub:140,rad:44}),mSt));
  {
    const C=new T.CatmullRomCurve3(ST.map(oV)), Cc=new T.Vector3(2.4,109.6,2.0), R=oRng(11);
    const fr=[]; for(let i=0;i<=44;i++){ const t=.1+.88*i/44, P0=C.getPointAt(t), tg=C.getTangentAt(t);
      const out=P0.clone().sub(Cc); out.addScaledVector(tg,-out.dot(tg)).normalize();
      const f=tg.clone().cross(out).normalize(); if(f.z<0) f.negate();
      fr.push({P0,tg,out,f,r:stR(t)}); }
    const A=[],Vv=[];
    const line=(sel,sgn,off,fo)=>fr.slice(sel[0],sel[1]).map(o=>oA(o.P0.clone().addScaledVector(o.out,sgn*(o.r+off)).addScaledVector(o.f,fo)));
    A.push(sweep(line([6,45],1,.12,0),.16,{tub:140,rad:8}));
    Vv.push(sweep(line([6,45],1,.14,.42),.19,{tub:140,rad:8}));
    A.push(sweep(line([3,43],-1,.1,0),.14,{tub:120,rad:8}));
    Vv.push(sweep(line([3,43],-1,.12,.36),.17,{tub:120,rad:8}));
    for(let i=7;i<44;i+=3) [1,-1].forEach(s=>{
      [[1,1.3,A,0],[-1,1.0,Vv,.25]].forEach(([dir,phiMax,arr,sh])=>{
        const o=fr[i], pts=[], wob=(R()-.5)*.9, pm=phiMax*(.6+R()*.5);
        for(let k=0;k<=6;k++){ const ph=pm*k/6;
          const d=o.out.clone().multiplyScalar(dir*Math.cos(ph)).addScaledVector(o.f,s*Math.sin(ph));
          pts.push(oA(o.P0.clone().addScaledVector(d,o.r+.1).addScaledVector(o.tg,wob*ph+.25*Math.sin(ph*5+i)*ph+sh))); }
        arr.push(sweep(pts,t=>.11*(1-.6*t),{tub:18,rad:7}));
      });
    });
    g.add(P("stomach",mergeGeos(A),mA)); g.add(P("stomach",mergeGeos(Vv),mV));
  }
  /* 간 — 오른엽은 두껍고 가로막 돔에 눌린 윗면, 왼엽은 위 앞을 덮으며 얇아짐, 앞아래모서리는 날카롭게 */
  g.add(P("liver",liverGeo(),mLi));
  /* 쓸개 + 쓸개관·온간관·온쓸개관(샘창자로) */
  const GB=[[-4.5,107.6,6.5],[-4.0,108.9,5.2],[-3.4,110.4,3.8],[-2.9,111.5,2.8]];
  const gbE=oEnd(oLen(GB),1.0,0), gbT=table([[0,1.05],[.4,1.0],[.8,.65],[1,.45]]);
  g.add(P("gallbladder",sweep(GB,t=>gbT(t)*gbE(t),{tub:40,rad:28}),mGa));
  g.add(P("gallbladder",mergeGeos([
    sweep([V(-3.0,111.6,3.0),V(-3.3,110.6,2.2),V(-3.7,109.4,1.6)],.24,{tub:14,rad:10}),
    sweep([V(-2.4,112.6,2.0),V(-3.1,111.0,1.8),V(-3.7,109.4,1.6)],.26,{tub:14,rad:10}),
    sweep([V(-3.7,109.4,1.6),V(-4.2,106.6,.9),V(-4.5,104.0,.4)],.28,{tub:24,rad:10})]),mDu));
  /* 이자 — 머리는 샘창자 C자 고리 안, 몸통은 위 뒤로, 꼬리는 지라 쪽 */
  const PA=[[-3.4,102.2,.6],[-2.6,103.6,.8],[-.8,104.6,.4],[1.8,105.4,-1.2],[4.6,106.6,-2.0],[7.0,107.8,-2.4],[8.4,108.6,-2.6]];
  const paE=oEnd(oLen(PA),1.4,.6), paT=table([[0,1.7],[.15,1.8],[.32,1.25],[.5,1.15],[.7,1.0],[.86,.85],[1,.6]]);
  g.add(P("pancreas",sweep(PA,t=>paT(t)*paE(t),{tub:90,rad:28}),mPa));
  /* 작은창자 — 샘창자 C자 고리 → 빈창자·돌창자가 세 겹으로 촘촘히 감김 → 막창자로 */
  const DUO=[[-2.2,106.8,3.1],[-3.6,106.6,1.8],[-4.6,105.4,.4],[-4.9,102.6,-.2],[-4.4,100.2,-.4],[-2.4,99.2,-.8],[.6,99.2,-.9],[2.8,100.2,-.6],[3.6,102.0,0],[3.2,103.0,.8]];
  const si=DUO.slice(); si.push([5.4,101.4,1.4]);
  const xr=y=>y>97?6.4:y>94.5?6.0:y>91.8?5.2:4.2;
  let dir=-1;
  [{z:1.7,rows:[98.8,96.0,93.2,90.4]},{z:4.3,rows:[90.4,93.2,96.0,98.8]},{z:6.9,rows:[98.8,96.0,93.2]}].forEach((Ly,li)=>{
    Ly.rows.forEach((y,ri)=>{
      const w=xr(y), n=Math.round(w*2/1.0);
      for(let k=0;k<=n;k++){ const u=k/n, x=dir<0?w-2*w*u:-w+2*w*u, ph=x*1.3+li*1.7;
        si.push([x,y+.55*Math.sin(ph),Ly.z+.6*Math.cos(ph*.8+ri)]); }
      dir=-dir;
    });
  });
  si.push([-6.6,93.6,5.2],[-7.4,94.4,3.2],[-8.0,94.8,2.0]);
  const siL=oLen(si), duoF=oLen(DUO)/siL;
  g.add(P("smallint",sweep(si,t=>t<duoF?1.25:1.15-.22*(t-duoF)/(1-duoF),{tub:Math.round(siL*4.5),rad:18}),mSi));
  /* 큰창자 — 막창자(+막창자꼬리)·오름·가로(처짐)·내림·구불결장, 결장띠와 팽대 */
  const CO=[[-8.6,92.6,1.8],[-9.0,94.6,1.4],[-9.6,98.0,.2],[-9.8,102.0,-.4],[-9.4,104.8,.6],[-7.4,104.6,4.2],[-4.0,102.6,6.8],[0,101.4,7.6],
    [4.0,102.4,7.0],[7.4,105.2,4.6],[9.0,107.6,1.2],[9.6,105.0,-1.0],[9.8,100,-1.0],[9.6,96.2,-.8],[8.4,93.2,-1.0],[5.6,91.6,-2.2],[2.6,92.4,-3.0],[.8,91.0,-3.6]];
  const coT=table([[0,2.5],[.1,2.2],[.25,2.0],[.4,1.85],[.6,1.75],[.72,1.55],[.85,1.45],[1,1.4]]);
  g.add(P("largeint",colonGeo(CO,coT,{capA:2.2,hw:t=>1-oSS(.86,1,t)*.8}),mCo));
  g.add(P("largeint",sweep([V(-8.0,92.6,1.0),V(-7.0,91.0,1.4),V(-6.0,90.6,2.4),V(-5.4,91.4,2.8)],
    (()=>{const e=oEnd(4.2,0,.35); return t=>.34*e(t);})(),{tub:30,rad:12}),mCo));
  /* 가로결장을 따라가는 변연동맥 */
  const tc=new T.CatmullRomCurve3(CO.map(oV)), marg=[];
  for(let i=0;i<=30;i++){ const t=.22+.36*i/30, q=tc.getPointAt(t); marg.push([q.x,q.y+coT(t)*1.02+.12,q.z-.3]); }
  g.add(P("largeint",sweep(marg,.15,{tub:90,rad:8}),mA));
  /* 곧창자 — 팽대부 → 항문관 */
  g.add(P("rectum",sweep([V(.8,91.0,-3.6),V(.3,89.2,-4.4),V(0,87.0,-4.0),V(0,85.4,-2.6),V(0,84.0,-1.6)],
    table([[0,1.45],[.3,1.8],[.55,1.9],[.8,1.1],[1,.7]]),{tub:60,rad:28}),mCo));
  return g;
}

/* ---------- 비뇨계통 ---------- */
function kidneyGeo(){
  return oSculpt(blob(2.9,5.5,1.9,null,80),v=>{
    const ty=v.y/5.5;
    if(v.x<0){ const d=Math.exp(-Math.pow(v.y/2.0,2))*Math.exp(-Math.pow(v.z/1.5,2)); v.x+=1.6*d*Math.min(1,-v.x/2.9); }
    v.x-=.5*ty*ty; v.z*=1-.12*ty*ty;
  });
}
function bladderGeo(){
  return oSculpt(blob(3.3,2.9,3.0,null,72),v=>{
    if(v.y<0){ const k=Math.pow(-v.y/2.9,2); v.x*=1-.45*k; v.z*=1-.45*k; v.y*=1+.15*k; }
    else v.y*=.85;
    v.y+=.45*Math.exp(-(v.x*v.x+Math.pow(v.z-2.3,2))/1.2)*(v.y>0?1:0);
  });
}
function buildUrinary(sex){
  const g=new T.Group();
  const mK=orgMat("o_kid","#84352d",{rough:.32,cc:.75,ccr:.16,mott:.35,freq:.8,vein:.3,veinF:.8,veinCol:"#4e1418",bump:.05});
  const mU=orgMat("o_ure","#e0cb98",{rough:.4,cc:.6,mott:.25,freq:2,vein:.3,veinF:2.2,veinCol:"#b0484e"});
  const mBl=orgMat("o_bla","#d39885",{rough:.42,cc:.6,mott:.4,freq:.9,vein:.45,veinF:.9,veinCol:"#56508e",bump:.08});
  const mAd=orgMat("o_adr","#d0973f",{rough:.5,cc:.4,cell:.55,cellF:3,cellCol:"#9a5f1e",mott:.35,freq:1.6,bump:.08});
  const mA=orgMat("o_art","#b3202d",{rough:.32,cc:.75,mott:.15,freq:2}), mV=orgMat("o_vei","#3b4d8c",{rough:.32,cc:.75,mott:.15,freq:2});
  const cA=orgMat("o_artC","#b3202d",{rough:.4,cc:.3,op:.32}), cV=orgMat("o_veiC","#3b4d8c",{rough:.4,cc:.3,op:.32});
  const ctx=m=>{ m.userData.ctx=true; m.renderOrder=-1; return m; };
  /* 위치 참고용 대동맥(왼쪽)·아래대정맥(오른쪽) — 선택되지 않는 맥락 */
  const AO=[[1.0,122,-3.6],[1.0,110,-3.6],[1.0,100,-3.4],[.8,98.4,-3.2]], IV=[[-1.8,122,-3.0],[-1.8,110,-3.0],[-1.6,100,-2.8],[-1.2,97.6,-3.4]];
  g.add(ctx(P(undefined,sweep(AO,.95,{tub:40,rad:18}),cA))); g.add(ctx(P(undefined,sweep(IV,1.05,{tub:40,rad:18}),cV)));
  [1,-1].forEach(s=>{
    g.add(ctx(P(undefined,sweep([[.8,98.4,-3.2],[s*2.6,95.6,-2.8],[s*4.4,93.0,-2.2],[s*5.6,90.4,.4]],.6,{tub:30,rad:14}),cA)));
    g.add(ctx(P(undefined,sweep([[-1.2,97.6,-3.4],[s*2.2,95.2,-3.6],[s*4.0,93.0,-3.0],[s*5.2,90.2,-.4]],.68,{tub:30,rad:14}),cV)));
  });
  const kg=kidneyGeo(), adr=oSculpt(blob(1.5,1.3,.55,null,32),v=>{ v.x*=1-.55*Math.max(0,v.y/1.3); });
  const pel=mergeGeos([
    sweep([V(.3,.3,0),V(-1.2,-.2,0),V(-2.4,-1.0,.2),V(-2.8,-2.2,.3)],t=>1.1*(1-t)+.32,{tub:24,rad:16}),
    sweep([V(.3,.3,0),V(1.0,2.8,0)],t=>.55-.15*t,{tub:10,rad:12}),
    sweep([V(.3,.3,0),V(1.6,.4,0)],t=>.55-.15*t,{tub:10,rad:12}),
    sweep([V(.3,.3,0),V(1.0,-2.6,0)],t=>.55-.15*t,{tub:10,rad:12})]);
  [1,-1].forEach(s=>{
    const M=oMtx([s*6.6,s>0?114.4:113.0,-5.2],[0,s*.5,s*.16]);
    const loc=p=>oTP(M,[s*p[0],p[1],p[2]]);
    const mg=g2=>s>0?g2:mirrorX(g2);
    g.add(P("kidney",oGeo(mg(kg),M),mK));
    g.add(P("ureter",oGeo(mg(pel),M),mU));
    /* 부신 — 오른쪽은 위극 꼭대기에 세모, 왼쪽은 안쪽 모서리를 따라 반달 */
    g.add(P("adrenal",oGeo(mg(adr),oMtx(loc(s>0?[-1.5,5.0,0]:[-.4,5.6,0]),[0,s*.5,s*(s>0?.5:.16)])),mAd));
    /* 콩팥동맥(뒤)·콩팥정맥(앞) */
    const ha=loc([-1.6,.4,-.5]), hv=loc([-1.6,.1,.6]);
    g.add(P("kidney",sweep([ha,[(ha[0]+1.0)/2,ha[1]+.3,-4.6],[1.0,ha[1]+.4,-3.6]],.34,{tub:20,rad:12}),mA));
    g.add(P("kidney",sweep([hv,[(hv[0]-1.8)/2,hv[1]+.2,-3.2+(s>0?.9:0)],[-1.8,hv[1]+.3,-3.0]],.42,{tub:20,rad:12}),mV));
    /* 요관 — 큰허리근 앞을 내려와 골반 가장자리에서 엉덩혈관을 건너 방광 뒤아래로 */
    const ex=loc([-2.8,-2.2,.3]);
    g.add(P("ureter",sweep([ex,[s*4.4,107,-4.4],[s*4.2,100.5,-3.8],[s*4.8,95.2,-3.0],[s*5.4,92.2,-1.8],[s*3.8,90.6,-1.0],[s*2.0,90.4,-.6]],
      t=>.3+.04*Math.sin(t*40),{tub:120,rad:12}),mU));
  });
  g.add(P("bladder",bladderGeo(),mBl,[0,92.0,1.2]));
  g.add(P("urethra", sex==="m"
    ? sweep([[0,89.2,1.1],[0,87.8,.9],[0,86.4,1.3]].concat(oOff(PEN,.5)),.3,{tub:90,rad:12})
    : sweep([V(0,89.2,1.1),V(0,87.6,1.7),V(0,86.2,2.4)],.3,{tub:20,rad:12}), mU));
  return g;
}

/* ---------- 생식계통 ---------- */
function buildReproductive(sex){
  const g=new T.Group();
  const ctxBl=orgMat("o_blaC","#d39885",{rough:.45,cc:.3,op:.28});
  const cb=P(undefined,bladderGeo(),ctxBl,sex==="f"?[0,85.8,1.13]:[0,92.0,1.2],null,sex==="f"?[.94,.9326,.94]:null);
  cb.userData.ctx=true; cb.renderOrder=-1; g.add(cb);
  const mA=orgMat("o_art","#b3202d",{rough:.32,cc:.75,mott:.15,freq:2});
  if(sex==="f"){
    const mUt=orgMat("o_ut","#c4686e",{rough:.38,cc:.7,ccr:.18,mott:.35,freq:.9,vein:.4,veinF:.9,veinCol:"#7d1f2b",bump:.05});
    const mTb=orgMat("o_tube","#d08884",{rough:.4,cc:.65,mott:.3,freq:2,vein:.35,veinF:2.2,veinCol:"#9a2834"});
    const mOv=orgMat("o_ov","#dcc0b2",{rough:.45,cc:.5,cell:.3,cellF:2.4,cellCol:"#b48a80",mott:.35,freq:1.8,vein:.3,veinF:1.8,veinCol:"#a4404c",bump:.06});
    const mCx=orgMat("o_cx","#c97c86",{rough:.4,cc:.6,mott:.3,freq:1.5});
    const mVa=orgMat("o_vag","#c46679",{rough:.42,cc:.6,mott:.3,freq:1.4,vein:.3,veinF:1.5,veinCol:"#7c2238"});
    /* 자궁 — 서양배 모양, 앞으로 기울어(전경·전굴) 방광 위에 얹힘 */
    const UM=oMtx([0,89.6,-1.4],[.38,0,0]);
    const ut=oSculpt(blob(2.6,3.8,1.75,null,64),v=>{
      const t=Math.max(0,(3.8-v.y)/7.6), k=Math.pow(t,1.6); v.x*=1-.55*k; v.z*=1-.35*k;
      if(v.y>1.7) v.x*=1+.10*Math.min(1,(v.y-1.7)/1.4);
    });
    g.add(P("uterus",oGeo(ut,UM),mUt));
    /* 자궁목 → 질 */
    const cxTop=oTP(UM,[0,-3.0,0]), cxBot=oTP(UM,[0,-4.6,-.2]);
    g.add(P("cervix",sweep([cxTop,cxBot],(()=>{const e=oEnd(1.7,0,.9);return t=>1.15*e(t);})(),{tub:20,rad:28}),mCx));
    g.add(P("vagina",sweep([V(0,86.4,-3.6),V(0,84.6,-2.8),V(0,82.0,-1.4),V(0,79.6,.4)],t=>1.35-.25*t,{tub:40,rad:24}),mVa));
    [1,-1].forEach(s=>{
      /* 자궁관 — 좁은 협부 → 넓은 팽대부 → 깔때기 끝의 술(난관채)이 난소를 감쌈 */
      const cor=oTP(UM,[s*2.1,2.5,.2]);
      const TB=[cor,[s*3.4,91.6,.2],[s*4.8,91.7,-.3],[s*6.2,91.2,-1.0],[s*7.0,90.0,-1.8],[s*6.8,88.6,-2.4],[s*6.1,88.0,-2.4]];
      g.add(P("tube",sweep(TB,t=>.2+.32*oSS(.25,.75,t)+.38*oSS(.86,1,t),{tub:80,rad:16,cap:false}),mTb));
      const e=oV(TB[6]), td=e.clone().sub(oV(TB[5])).normalize();
      const u=new T.Vector3(0,1,0).cross(td).normalize(), w=td.clone().cross(u).normalize(), fi=[];
      for(let k=0;k<10;k++){ const a=k/10*Math.PI*2, rd=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w,Math.sin(a));
        const b=e.clone().addScaledVector(rd,.5);
        fi.push(sweep([oA(b),oA(b.clone().addScaledVector(td,.5).addScaledVector(rd,.35)),oA(b.clone().addScaledVector(td,1.0).addScaledVector(rd,.75))],
          t=>.14*(1-.55*t),{tub:10,rad:8})); }
      g.add(P("tube",mergeGeos(fi),mTb));
      /* 난소 — 아몬드 모양, 겉에 난포가 볼록 */
      const R=oRng(s>0?31:37), fol=[]; for(let k=0;k<9;k++) fol.push(new T.Vector3(R()-.5,R()-.5,R()-.5).normalize());
      const ov=oSculpt(blob(1.6,.95,.8,null,48),v=>{
        const nn=new T.Vector3(v.x/1.6,v.y/.95,v.z/.8).normalize(); let b=0;
        fol.forEach(f=>{ const d=nn.angleTo(f); b+=Math.exp(-d*d/.05); });
        v.multiplyScalar(1+.11*b);
      });
      g.add(P("ovary",ov,mOv,[s*5.6,88.8,-1.6],[0,0,s*1.0]));
      g.add(P("ovary",sweep([[s*4.3,89.2,-1.0],[s*3.2,89.8,-.4],oTP(UM,[s*1.9,1.6,0])],.17,{tub:16,rad:10}),mTb));
      /* 난소동맥 */
      g.add(P("ovary",sweep([[s*6.4,94.0,-2.6],[s*6.6,91.0,-2.4],[s*6.0,89.4,-1.9]],.13,{tub:20,rad:8}),mA));
    });
  }else{
    const mTe=orgMat("o_tes","#d8b7b2",{rough:.32,cc:.8,ccr:.14,mott:.25,freq:1.2,vein:.45,veinF:1.3,veinCol:"#4f5d9e"});
    const mEp=orgMat("o_epi","#b56a73",{rough:.4,cc:.6,cell:.4,cellF:3.4,cellCol:"#7e3a46",mott:.3,freq:2});
    const mVd=orgMat("o_vas","#e2cdb8",{rough:.4,cc:.6,mott:.2,freq:2});
    const mSv=orgMat("o_sv","#cf9f86",{rough:.45,cc:.5,cell:.35,cellF:3,cellCol:"#9a6248",mott:.35,freq:1.6,bump:.08});
    const mPr=orgMat("o_pro","#c58c78",{rough:.45,cc:.45,cell:.35,cellF:2.2,cellCol:"#8e5642",mott:.35,freq:1.4,bump:.07});
    const mPe=orgMat("o_pen","#bd7576",{rough:.4,cc:.55,mott:.3,freq:1.2,vein:.35,veinF:1.1,veinCol:"#4c4e8c"});
    const mGl=orgMat("o_gl","#b25463",{rough:.32,cc:.75,mott:.25,freq:1.6});
    /* 전립샘 — 밤 모양, 방광목 아래에서 요도를 감쌈 */
    g.add(P("prostate",oSculpt(blob(2.0,1.55,1.5,null,48),v=>{
      const t=(1.55-v.y)/3.1; v.x*=1-.4*t; v.z*=1-.3*t;
      if(v.z<0) v.z+=.25*Math.exp(-v.x*v.x/.16);
    }),mPr,[0,88.0,.6]));
    /* 음경 — 해면체 2개(등쪽)·요도해면체(배쪽)·귀두·음경다리 */
    const cv=[1,-1].map(s=>sweep(oOff(PEN,-.3,s*.55),t=>.64-.08*t,{tub:60,rad:20}));
    const sp=sweep(oOff(PEN,.55),t=>.45+.5*Math.pow(Math.max(0,1-t/.18),2),{tub:60,rad:20});
    const cru=[1,-1].map(s=>sweep([[s*.45,85.9,4.2],[s*1.5,85.2,2.6],[s*2.6,84.6,.6]],t=>.55-.22*t,{tub:24,rad:14}));
    g.add(P("penis",mergeGeos(cv.concat(cru,[sp])),mPe));
    const pe=oV(PEN[4]), td=pe.clone().sub(oV(PEN[3])).normalize();
    const gl=oSculpt(blob(1.12,1.35,1.1,null,48),v=>{ const t=Math.max(0,(1.35-v.y)/2.7);      /* +y: 몸쪽(관상) */
      const k=Math.pow(t,1.5); v.x*=1-.45*k; v.z*=1-.45*k; if(v.y>.9) v.y=.9+(v.y-.9)*.4; });
    gl.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),td)));
    gl.translate(pe.x+td.x*.7,pe.y+td.y*.7,pe.z+td.z*.7); gl.computeVertexNormals(); oSmooth(gl);
    g.add(P("penis",gl,mGl));
    [1,-1].forEach(s=>{
      /* 고환 — 위극이 앞으로 기운 달걀꼴, 뒤가장자리를 부고환이 덮음 */
      const TM=oMtx([s*2.1,s>0?79.0:79.6,5.4],[.3,0,0]);
      g.add(P("testis",oGeo(blob(1.3,2.0,1.55,null,48),TM),mTe));
      const EP=[[.2,2.1,-.3],[.35,1.6,-1.25],[.4,.4,-1.7],[.35,-.9,-1.65],[.2,-1.9,-1.1],[.1,-2.2,-.4]].map(q=>oTP(TM,[s*q[0],q[1],q[2]]));
      g.add(P("epididymis",sweep(EP,table([[0,.55],[.2,.8],[.45,.5],[.7,.42],[.9,.5],[1,.4]]),{tub:40,rad:16}),mEp));
      /* 정관 — 부고환 꼬리 → 정삭 → 샅굴 → 골반벽 → 요관 위로 → 방광 뒤 팽대부 → 사정관 */
      const t0=oV(EP[5]);
      const VS=[oA(t0),[t0.x+s*.1,t0.y+1.2,t0.z-.9],[s*2.8,82.2,4.8],[s*3.4,85.0,6.6],[s*4.0,87.6,7.6],[s*5.6,89.8,5.6],
        [s*6.0,91.2,2.0],[s*4.6,91.2,-1.6],[s*2.4,90.4,-2.4],[s*1.0,89.2,-1.4],[s*.35,88.4,-.2]];
      g.add(P("vas",sweep(VS,t=>.27+.28*Math.exp(-Math.pow((t-.85)/.05,2)),{tub:140,rad:12}),mVd));
      /* 정낭 — 방광 뒤에서 위가쪽으로 뻗은 울퉁불퉁한 주머니 */
      const SV=[[s*.9,89.6,-1.8],[s*2.2,90.6,-2.6],[s*3.6,91.6,-2.8],[s*4.4,92.4,-2.4]];
      const svE=oEnd(oLen(SV),.6,.8);
      g.add(P("seminal",sweep(SV,t=>(.75+.2*Math.sin(t*Math.PI*7))*svE(t),{tub:60,rad:20,
        ang:(t,a)=>1+.12*Math.sin(a*3+t*20)}),mSv));
    });
  }
  return g;
}

const BUILD={skeletal:buildSkeletal,muscular:buildMuscular,nervous:buildNervous,
  circulatory:buildCirculatory,respiratory:buildRespiratory,digestive:buildDigestive,
  urinary:buildUrinary,reproductive:buildReproductive};
/* 남성 기준으로 만든 내부 장기를 여성 체형에 맞게 축소 */
const INTERNAL={nervous:1,circulatory:1,respiratory:1,digestive:1};

/* ===================== 전체보기 (골격+근육 절반 합성) ===================== */
const clipPlaneL=new T.Plane(new T.Vector3(-1,0,0),0); /* x<0 만 남김 */
const clipPlaneR=new T.Plane(new T.Vector3(1,0,0),0);  /* x>0 만 남김 */
function overviewMat(color,plane){
  const m=new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),
    roughness:.6,metalness:0,envMapIntensity:.32,side:T.DoubleSide});
  m.clippingPlanes=[plane]; m.clipShadows=true; return m;
}
function buildOverview(sex){
  const skel=buildSkeletal(sex), musc=buildMuscular(sex);
  const bA=overviewMat(PAL.bone,clipPlaneL), bB=overviewMat(PAL.boneDeep,clipPlaneL);
  const mA=overviewMat(PAL.muscle,clipPlaneR), mB=overviewMat(PAL.muscleDeep,clipPlaneR);
  let i=0; skel.traverse(o=>{ if(o.isMesh){ o.material=(i++%2===0)?bA:bB; o.userData.id=undefined; } });
  let j=0; musc.traverse(o=>{ if(o.isMesh){ o.material=(j++%2===0)?mA:mB; o.userData.id=undefined; } });
  const g=new T.Group(); g.add(skel); g.add(musc); return g;
}

/* ===================== 실제 3D 모델 (GLB) ===================== */
/* 업로드된 해부 모델을 페이지 안에 내장해 두고, 필요할 때 풀어서 보여준다.
   Draco 압축은 워커·네트워크 없이 메인 스레드에서 푼다(페이지 보안 정책 때문). */
const GLB_OK=!!(T.GLTFLoader&&window.DracoDecoderModule);
function makeDracoShim(draco){
  const typeOf=t=>({Float32Array:Float32Array,Int8Array:Int8Array,Int16Array:Int16Array,Int32Array:Int32Array,
    Uint8Array:Uint8Array,Uint16Array:Uint16Array,Uint32Array:Uint32Array})[t]||Float32Array;
  const dt=K=>{switch(K){case Float32Array:return draco.DT_FLOAT32;case Int8Array:return draco.DT_INT8;
    case Int16Array:return draco.DT_INT16;case Int32Array:return draco.DT_INT32;case Uint8Array:return draco.DT_UINT8;
    case Uint16Array:return draco.DT_UINT16;case Uint32Array:return draco.DT_UINT32;}};
  return {
    preload(){return this;},
    decodeDracoFile(buffer,callback,attributeIDs,attributeTypes){
      const decoder=new draco.Decoder(), db=new draco.DecoderBuffer();
      db.Init(new Int8Array(buffer),buffer.byteLength);
      let dg;
      try{
        const gt=decoder.GetEncodedGeometryType(db); let st;
        if(gt===draco.TRIANGULAR_MESH){dg=new draco.Mesh(); st=decoder.DecodeBufferToMesh(db,dg);}
        else {dg=new draco.PointCloud(); st=decoder.DecodeBufferToPointCloud(db,dg);}
        if(!st.ok()||dg.ptr===0) throw new Error("Draco: "+st.error_msg());
        const geo=new T.BufferGeometry();
        for(const name in attributeIDs){
          const K=typeOf(attributeTypes[name]);
          const att=decoder.GetAttributeByUniqueId(dg,attributeIDs[name]);
          const nc=att.num_components(), nv=dg.num_points()*nc, bl=nv*K.BYTES_PER_ELEMENT;
          const ptr=draco._malloc(bl);
          decoder.GetAttributeDataArrayForAllPoints(dg,att,dt(K),bl,ptr);
          const arr=new K(draco.HEAPF32.buffer,ptr,nv).slice(); draco._free(ptr);
          geo.setAttribute(name,new T.BufferAttribute(arr,nc));
        }
        if(gt===draco.TRIANGULAR_MESH){
          const ni=dg.num_faces()*3, bl=ni*4, ptr=draco._malloc(bl);
          decoder.GetTrianglesUInt32Array(dg,bl,ptr);
          const idx=new Uint32Array(draco.HEAPF32.buffer,ptr,ni).slice(); draco._free(ptr);
          geo.setIndex(new T.BufferAttribute(idx,1));
        }
        callback(geo);
      } finally { if(dg) draco.destroy(dg); draco.destroy(decoder); draco.destroy(db); }
    }
  };
}
let dracoP=null;
function getDraco(){
  /* 모듈 객체가 then()을 가진 thenable이라 그대로 resolve하면 멈춘다 → 감싸서 넘긴다 */
  /* 빠른 WebAssembly 해독기를 먼저 쓰고, 안 되는 브라우저에서만 예전 asm.js 해독기(vendor/draco_decoder.js)를 불러온다 */
  const asmFallback=()=>new Promise((res,rej)=>{
    const sc=document.createElement("script"); sc.src="vendor/draco_decoder.js";
    sc.onload=()=>{ try{ window.DracoDecoderModule({onModuleLoaded:m=>res({m:m})}); }catch(e){ rej(e); } };
    sc.onerror=()=>rej(new Error("Draco 해독기를 불러오지 못했습니다")); document.head.appendChild(sc);
  });
  if(!dracoP) dracoP=(window.WebAssembly?fetch("vendor/draco_decoder.wasm").then(r=>{ if(!r.ok) throw new Error("wasm "+r.status); return r.arrayBuffer(); })
      .then(bin=>new Promise((res,rej)=>{ try{ window.DracoDecoderModule({wasmBinary:bin,onModuleLoaded:m=>res({m:m})}); }catch(e){ rej(e); } }))
      .catch(e=>{ console.warn("[Draco] WebAssembly 해독기 대신 asm.js 사용:",e); return asmFallback(); })
    :asmFallback()).then(o=>makeDracoShim(o.m));
  return dracoP;
}
const glbCache={};
/* 3D 모델은 models 폴더의 GLB 파일에서 불러온다 (index.html과 같은 위치 기준) */
const GLB_FILES={"overview-skeleton":"models/overview-skeleton.glb","upper-limb":"models/upper-limb.glb","lower-limb":"models/lower-limb.glb","overview-colored-skull":"models/overview-colored-skull.glb","exploded-skull":"models/exploded-skull.glb","vertebrae":"models/vertebrae.glb","hand":"models/hand.glb"};
function glbBuffer(key){
  const el=document.getElementById("glb-"+key);
  const embedded=()=>{
    if(!el) throw new Error("모델 데이터 없음: "+key);
    const bin=atob(el.textContent.replace(/\s+/g,"")), u8=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
    return u8.buffer;
  };
  if(!GLB_FILES[key]) return Promise.resolve().then(embedded);
  const url=new URL(GLB_FILES[key],document.baseURI).href;
  return fetch(url).then(r=>{
    if(!r.ok) throw new Error("모델 파일을 불러오지 못했습니다 ("+r.status+"): "+url);
    return r.arrayBuffer();
  }).catch(err=>{ if(el) return embedded(); throw err; });
}
function loadGLB(key){
  if(!glbCache[key]) glbCache[key]=Promise.all([getDraco(),glbBuffer(key)]).then(([shim,buf])=>new Promise((res,rej)=>{
    const L=new T.GLTFLoader(); L.setDRACOLoader(shim);
    L.parse(buf,"",g=>{ g.scene.updateMatrixWorld(true); res(g.scene); },rej);
  }));
  return glbCache[key];
}

/* ---------- 영문 해부 명칭 → 우리말 ---------- */
const KO={
/* 한글 이름이 없던 손·발 근육과 힘줄집 (한자어 (우리말)) */
"1st dorsal interosseus of hand":"배측골간근 (등쪽뼈사이근, 손 1번째)","1st lumbrical of hand":"충양근 (벌레근, 손 1번째)","1st Dorsal interossei muscles of foot":"배측골간근 (등쪽뼈사이근, 발 1번째)","2nd dorsal interosseus of hand":"배측골간근 (등쪽뼈사이근, 손 2번째)","2nd lumbrical of hand":"충양근 (벌레근, 손 2번째)","2nd Dorsal interossei muscles of foot":"배측골간근 (등쪽뼈사이근, 발 2번째)","3rd dorsal interosseus of hand":"배측골간근 (등쪽뼈사이근, 손 3번째)","3rd lumbrical of hand":"충양근 (벌레근, 손 3번째)","3rd Dorsal interossei muscles of foot":"배측골간근 (등쪽뼈사이근, 발 3번째)","4th dorsal interosseus of hand":"배측골간근 (등쪽뼈사이근, 손 4번째)","4th lumbrical of hand":"충양근 (벌레근, 손 4번째)","4th Dorsal interossei muscles of foot":"배측골간근 (등쪽뼈사이근, 발 4번째)","1st palmar interosseus of hand":"장측골간근 (바닥쪽뼈사이근, 손 1번째)","2nd palmar interosseus of hand":"장측골간근 (바닥쪽뼈사이근, 손 2번째)","3rd palmar interosseus of hand":"장측골간근 (바닥쪽뼈사이근, 손 3번째)","Extensor hood of 2nd finger":"신근건막 (폄근덮개, 집게손가락)","Extensor hood of 3rd finger":"신근건막 (폄근덮개, 가운데손가락)","Extensor hood of 4th finger":"신근건막 (폄근덮개, 약손가락)","Extensor hood of 5th finger":"신근건막 (폄근덮개, 새끼손가락)","Common tendon of extensor carpi ulnaris":"척측수근신근건 (자쪽손목폄근 힘줄)","Common tendon of flexor carpi ulnaris":"척측수근굴근건 (자쪽손목굽힘근 힘줄)","Deep head of flexor pollicis brevis":"단무지굴근 심두 (짧은엄지굽힘근 깊은갈래)","Superficial head of flexor pollicis brevis":"단무지굴근 천두 (짧은엄지굽힘근 얕은갈래)","Flexor digiti minimi brevis of hand":"단소지굴근 (짧은새끼굽힘근)","Oblique head of adductor pollicis":"무지내전근 사두 (엄지모음근 빗갈래)","Transverse head of adductor pollicis":"무지내전근 횡두 (엄지모음근 가로갈래)","Opponens digiti minimi muscle of hand":"소지대립근 (새끼맞섬근)","Superficial transverse metacarpal lig.":"천횡중수인대 (얕은가로손허리인대)","Superficial transverse metacarpal ligament":"천횡중수인대 (얕은가로손허리인대)","Abductor pollicis longus tendon sheath":"장무지외전근 건초 (긴엄지벌림근 힘줄집)","Articular capsules of metacarpophalangeal joints":"중수지관절 관절낭 (손허리손가락관절 관절주머니)","Common flexor tendon sheath":"굴근 공통건초 (굽힘근 온힘줄집)","Extensor carpi radialis brevis tendon sheath":"단요측수근신근 건초 (짧은노쪽손목폄근 힘줄집)","Extensor carpi radialis longus tendon sheath":"장요측수근신근 건초 (긴노쪽손목폄근 힘줄집)","Extensor carpi ulnaris tendon sheath":"척측수근신근 건초 (자쪽손목폄근 힘줄집)","Extensor digiti minimi tendon sheath":"소지신근 건초 (새끼폄근 힘줄집)","Extensor digitorum - Extensor indicis tendon sheath":"지신근·시지신근 건초 (손가락폄근·집게폄근 힘줄집)","Extensor pollicis brevis tendon sheath":"단무지신근 건초 (짧은엄지폄근 힘줄집)","Extensor pollicis longus tendon sheath":"장무지신근 건초 (긴엄지폄근 힘줄집)","Flexor carpi radialis tendon sheath":"요측수근굴근 건초 (노쪽손목굽힘근 힘줄집)","Flexor pollicis longus tendon sheath":"장무지굴근 건초 (긴엄지굽힘근 힘줄집)","Common tendon of Semitendinosus and Long head of biceps femoris":"반건양근·대퇴이두근 장두 공통건 (반힘줄근·넙다리두갈래근 긴갈래 힘줄)","Flexor digiti minimi brevis of foot":"단소지굴근 (짧은새끼굽힘근, 발)","Lateral head of flexor hallucis brevis":"단무지굴근 외측두 (짧은엄지발가락굽힘근 가쪽갈래)","Medial head of flexor hallucis brevis":"단무지굴근 내측두 (짧은엄지발가락굽힘근 안쪽갈래)","Oblique head of adductor hallucis":"무지내전근 사두 (엄지발가락모음근 빗갈래)","Transverse head of adductor hallucis":"무지내전근 횡두 (엄지발가락모음근 가로갈래)","Opponens digiti minimi muscle of foot":"소지대립근 (새끼맞섬근, 발)","Plantar interossei muscles":"저측골간근 (바닥쪽뼈사이근, 발)","Synovial sheaths of toes":"족지 건활막초 (발가락 윤활힘줄집)",

"Atlas (C1)":"고리뼈 (C1)","Axis (C2)":"중쇠뼈 (C2)","Body of sternum":"복장뼈몸통","Manubrium of sternum":"복장뼈자루",
"Coccyx":"꼬리뼈","Sacrum":"엉치뼈","Clavicle":"빗장뼈","Scapula":"어깨뼈","Humerus":"위팔뼈","Radius":"노뼈","Ulna":"자뼈",
"Femur":"넙다리뼈","Patella":"무릎뼈","Tibia":"정강뼈","Fibula":"종아리뼈","Hip bone":"볼기뼈","Calcaneus":"발꿈치뼈","Talus":"목말뼈",
"Cuboid bone":"입방뼈","Navicular bone":"발배뼈","Medial cuneiform bone":"안쪽쐐기뼈","Intermediate cuneiform bone":"중간쐐기뼈","Lateral cuneiform bone":"가쪽쐐기뼈",
"Scaphoid":"손배뼈","Lunate bone":"반달뼈","Triquetrum":"세모뼈","Pisiform":"콩알뼈","Trapezium":"큰마름뼈","Trapezoid":"작은마름뼈","Capitate":"알머리뼈","Hamate":"갈고리뼈",
"Frontal bone":"이마뼈","Parietal bone":"마루뼈","Parietal bone left":"마루뼈 (왼쪽)","Parietal bone right":"마루뼈 (오른쪽)","Occipital bone":"뒤통수뼈","Temporal bone":"관자뼈","Sphenoid bone":"나비뼈","Ethmoid Bone":"벌집뼈",
"Mandible bone":"아래턱뼈","Maxilla bone":"위턱뼈","Nasal bone":"코뼈","Lacrimal bone":"눈물뼈","Zygomatic bone":"광대뼈","Palatine bone":"입천장뼈","Vomer":"보습뼈","Inferior nasal concha bone":"아래코선반",
"Sesamoid bones":"종자뼈","Sesamoid bones of foot":"발 종자뼈","Sesamoid_bones_of_hand":"손 종자뼈","Triangular fibro cartilage disc":"세모섬유연골원반",
"Deltoid muscle":"삼각근 (어깨세모근)","Acromial part of deltoid muscle":"삼각근 견봉부 (어깨세모근 봉우리부분)","Clavicular part of deltoid muscle":"삼각근 쇄골부 (어깨세모근 빗장부분)","Spinal part of deltoid muscle":"삼각근 극부 (어깨세모근 가시부분)",
"Pectoralis major":"대흉근 (큰가슴근)","Clavicular head of pectoralis major muscle":"대흉근 쇄골부 (큰가슴근 빗장부분)","Sternocostal head of pectoralis major muscle":"대흉근 흉늑부 (큰가슴근 복장갈비부분)","Abdominal head of pectoralis major muscle":"대흉근 복부 (큰가슴근 배부분)","Pectoralis minor muscle":"소흉근 (작은가슴근)",
"Trapezius muscle":"승모근 (등세모근)","Descending part of Trapezius muscle":"승모근 하행부 (등세모근 내림부분)","Transverse part of trapezius muscle":"승모근 횡행부 (등세모근 가로부분)","Ascending part of Trapezius muscle":"승모근 상행부 (등세모근 오름부분)",
"Latissimus dorsi":"광배근 (넓은등근)","Levator scapulae":"견갑거근 (어깨올림근)","Rhomboid major muscle":"대능형근 (큰마름근)","Rhomboid minor muscle":"소능형근 (작은마름근)","Serratus anterior muscle":"전거근 (앞톱니근)","Subclavius muscle":"쇄골하근 (빗장밑근)",
"Subscapularis muscle":"견갑하근 (어깨밑근)","Supraspinatus muscle":"극상근 (가시위근)","Infraspinatus muscle":"극하근 (가시아래근)","Teres major muscle":"대원근 (큰원근)","Teres minor muscle":"소원근 (작은원근)",
"Long head of biceps brachii":"상완이두근 장두 (위팔두갈래근 긴갈래)","Short head of biceps brachii":"상완이두근 단두 (위팔두갈래근 짧은갈래)","Common tendon of biceps brachii":"상완이두근건 (위팔두갈래근 힘줄)","Bicipital aponeurosis":"이두근건막 (두갈래근널힘줄)","Long head of biceps brachii tendon sheath":"상완이두근 장두 건초 (위팔두갈래근 긴갈래 힘줄집)",
"Long head of triceps brachii":"상완삼두근 장두 (위팔세갈래근 긴갈래)","Lateral head of triceps brachii":"상완삼두근 외측두 (위팔세갈래근 가쪽갈래)","Medial head of triceps brachii":"상완삼두근 내측두 (위팔세갈래근 안쪽갈래)","Common tendon of triceps brachii":"상완삼두근건 (위팔세갈래근 힘줄)",
"Brachialis muscle":"상완근 (위팔근)","Coracobrachialis muscle":"오훼완근 (부리위팔근)","Anconeus muscle":"주근 (팔꿈치근)","Brachioradialis muscle":"상완요골근 (위팔노근)","Supinator":"회외근 (손뒤침근)","Pronator quadratus":"방형회내근 (네모엎침근)",
"Humeral head of pronator teres":"원회내근 상완두 (원엎침근 위팔갈래)","Ulnar head of pronator teres":"원회내근 척골두 (원엎침근 자갈래)","Flexor carpi radialis":"요측수근굴근 (노쪽손목굽힘근)","Palmaris longus muscle":"장장근 (긴손바닥근)","Palmaris brevis muscle":"단장근 (짧은손바닥근)",
"Humeral head of flexor carpi ulnaris":"척측수근굴근 상완두 (자쪽손목굽힘근 위팔갈래)","Ulnar head of flexor carpi ulnaris":"척측수근굴근 척골두 (자쪽손목굽힘근 자갈래)","Flexor digitorum profundus":"심지굴근 (깊은손가락굽힘근)",
"Flexor digitorum superficialis humero-ulnar head":"천지굴근 상완척골두 (얕은손가락굽힘근 위팔자갈래)","Flexor digitorum superficialis radial head":"천지굴근 요골두 (얕은손가락굽힘근 노갈래)","Flexor digitorum superficialis humeral head":"천지굴근 (얕은손가락굽힘근)","Flexor pollicis longus":"장무지굴근 (긴엄지굽힘근)",
"Extensor carpi radialis longus":"장요측수근신근 (긴노쪽손목폄근)","Extensor carpi radialis brevis":"단요측수근신근 (짧은노쪽손목폄근)","Humeral head of extensor carpi ulnaris":"척측수근신근 상완두 (자쪽손목폄근 위팔갈래)","Ulnar head of extensor carpi ulnaris":"척측수근신근 척골두 (자쪽손목폄근 자갈래)",
"Extensor digitorum":"지신근 (손가락폄근)","Extensor digiti minimi":"소지신근 (새끼폄근)","Extensor indicis":"시지신근 (집게폄근)","Extensor pollicis longus":"장무지신근 (긴엄지폄근)","Extensor pollicis brevis":"단무지신근 (짧은엄지폄근)","Abductor pollicis longus":"장무지외전근 (긴엄지벌림근)",
"Abductor pollicis brevis":"단무지외전근 (짧은엄지벌림근)","Adductor pollicis":"무지내전근 (엄지모음근)","Opponens pollicis muscle":"무지대립근 (엄지맞섬근)","Abductor digiti minimi":"소지외전근 (새끼벌림근)","Aponeurosis palmaris":"수장건막 (손바닥널힘줄)",
"Gluteus maximus muscle":"대둔근 (큰볼기근)","Gluteus medius muscle":"중둔근 (중간볼기근)","Gluteus minimus muscle":"소둔근 (작은볼기근)","Piriformis muscle":"이상근 (궁둥구멍근)","Superior gemellus muscle":"상쌍자근 (위쌍둥이근)","Inferior gemellus muscle":"하쌍자근 (아래쌍둥이근)",
"Obturator internus":"내폐쇄근 (속폐쇄근)","Obturator externus":"외폐쇄근 (바깥폐쇄근)","Quadratus femoris muscle":"대퇴방형근 (넙다리네모근)","Tensor fasciae latae":"대퇴근막장근 (넙다리근막긴장근)","Iliacus muscle":"장골근 (엉덩근)","Psoas major":"대요근 (큰허리근)","Psoas minor":"소요근 (작은허리근)",
"Pectineus muscle":"치골근 (두덩근)","Adductor longus":"장내전근 (긴모음근)","Adductor brevis":"단내전근 (짧은모음근)","Adductor magnus":"대내전근 (큰모음근)","Gracilis muscle":"박근 (두덩정강근)","Sartorius muscle":"봉공근 (넙다리빗근)",
"Rectus femoris":"대퇴직근 (넙다리곧은근)","Vastus lateralis muscle":"외측광근 (가쪽넓은근)","Vastus medialis muscle":"내측광근 (안쪽넓은근)","Vastus intermedius muscle":"중간광근 (중간넓은근)","Articularis genus":"슬관절근 (무릎관절근)",
"Quadriceps common tendon and patellar ligament":"대퇴사두근건·슬개인대 (넙다리네갈래근 힘줄·무릎인대)","Long head of biceps femoris":"대퇴이두근 장두 (넙다리두갈래근 긴갈래)","Short head of biceps femoris":"대퇴이두근 단두 (넙다리두갈래근 짧은갈래)","Common tendon of biceps femoris":"대퇴이두근건 (넙다리두갈래근 힘줄)",
"Semitendinosus muscle":"반건양근 (반힘줄근)","Semimembranosus muscle":"반막양근 (반막근)","Semimembranosus muscle tendon":"반막양근건 (반막근 힘줄)","Pes anserinus common tendon":"거위발건 (거위발 힘줄)","Popliteus muscle":"슬와근 (오금근)","Plantaris muscle":"족저근 (장딴지빗근)",
"Medial head of gastrocnemius":"비복근 내측두 (장딴지근 안쪽갈래)","Lateral head of gastrocnemius":"비복근 외측두 (장딴지근 가쪽갈래)","Soleus muscle":"가자미근","Calcaneal tendon":"아킬레스건 (발꿈치힘줄)",
"Tibialis anterior muscle":"전경골근 (앞정강근)","Tibialis posterior muscle":"후경골근 (뒤정강근)","Fibularis longus muscle":"장비골근 (긴종아리근)","Fibularis brevis muscle":"짧은종아리근","Fibularis tertius muscle":"제3비골근 (셋째종아리근)",
"Extensor digitorum longus":"장지신근 (긴발가락폄근)","Extensor digitorum longus tendons":"장지신근건 (긴발가락폄근 힘줄)","Extensor hallucis longus":"장무지신근 (긴엄지발가락폄근)","Flexor digitorum longus":"장지굴근 (긴발가락굽힘근)","Flexor hallucis longus":"장무지굴근 (긴엄지발가락굽힘근)",
"Extensor digitorum brevis":"단지신근 (짧은발가락폄근)","Extensor hallucis brevis":"단무지신근 (짧은엄지발가락폄근)","Flexor digitorum brevis":"단지굴근 (짧은발가락굽힘근)","Abductor hallucis":"무지외전근 (엄지발가락벌림근)","Abductor digiti minimi of foot":"소지외전근 (새끼발가락벌림근)",
"Quadratus plantae muscle":"족저방형근 (발바닥네모근)","Plantar aponeurosis":"족저건막 (발바닥널힘줄)","Coccygeus muscle":"미골근 (꼬리근)","Infrapatellar fat pad":"무릎아래지방체","Lumbrical muscles of foot":"충양근 (발 벌레근)",
"Sciatic nerve":"궁둥신경","Femoral nerve":"넙다리신경","Obturator nerve":"폐쇄신경","Tibial nerve":"정강신경","Common fibular nerve":"온종아리신경","Deep fibular nerve":"깊은종아리신경","Superficial fibular nerve":"얕은종아리신경",
"Sural nerve":"장딴지신경","Median nerve":"정중신경","Ulnar nerve":"자신경","Radial nerve":"노신경","Radial nerve (deep branch)":"노신경 (깊은가지)","Musculocutaneus nerve":"근육피부신경",
"Axillary nerve - superior lateral br cutaneous nerve":"겨드랑신경 가지","Lumbar plexus":"허리신경얼기","Sacral plexus":"엉치신경얼기","Pudendal nerve":"음부신경","Superior gluteal nerve":"위볼기신경","Inferior gluteal nerve":"아래볼기신경",
"Lateral cord of brachial plexus":"팔신경얼기 가쪽다발","Medial cord of brachial plexus":"팔신경얼기 안쪽다발","Posterior cord of brachial plexus":"팔신경얼기 뒤다발",
"Superior trunk of brachial plexus":"팔신경얼기 위줄기","Middle trunk of brachial plexus":"팔신경얼기 중간줄기","Inferior trunk of brachial plexus":"팔신경얼기 아래줄기",
"Anterior divisions of brachial plexus":"팔신경얼기 앞갈래","Posterior divisions of brachial plexus":"팔신경얼기 뒤갈래","Long thoracic nerve":"긴가슴신경","Suprascapular nerve":"어깨위신경",
"Dorsal scapular nerve":"등쪽어깨신경","Lateral pectoral nerve":"가쪽가슴신경","Medial pectoral nerve":"안쪽가슴신경","Sympathic trunk":"교감신경줄기","Spinal cord curve_Spinal cord":"척수","Arachnoid mater":"거미막",
"Saphenous nerve (Medial crural cutaneous branches)":"두렁신경","Lateral femoral cuteneous nerve":"가쪽넙다리피부신경","Posterior cutaneous nerve of the thigh":"뒤넙다리피부신경","Ilioinguinal nerve":"엉덩샅굴신경","Lumbosacral Trunk":"허리엉치신경줄기",
"Femoral artery":"넙다리동맥","Deep artery of the thigh":"깊은넙다리동맥","Popliteal artery":"오금동맥","Anterior tibial artery":"앞정강동맥","Posterior tibial artery":"뒤정강동맥","Fibular artery":"종아리동맥","Dorsal pedis artery":"발등동맥",
"Lateral circumflex femoral artery":"가쪽넙다리휘돌이동맥","Medial circumflex femoral artery":"안쪽넙다리휘돌이동맥","Medial plantar artery":"안쪽발바닥동맥","Lateral plantar artery":"가쪽발바닥동맥","Deep plantar arch":"발바닥동맥활",
"Subclavian artery":"빗장밑동맥","Axillary artery":"겨드랑동맥","Brachial artery":"위팔동맥","Deep artery of arm":"깊은위팔동맥","Radial artery":"노동맥","Ulnar artery":"자동맥","Common carotid artery":"온목동맥",
"Brachiocephalic artery":"팔머리동맥","Vertebral artery":"척추동맥","Internal thoracic artery":"속가슴동맥","Superficial palmar arch":"얕은손바닥동맥활","Deep palmar arch":"깊은손바닥동맥활","Thyrocervical trunk":"갑상목동맥줄기",
"Costocervical trunk":"갈비목동맥줄기","Subscapular artery":"어깨밑동맥","Thoracodorsal artery":"가슴등동맥","Lateral thoracic artery":"가쪽가슴동맥","Suprascapular artery":"어깨위동맥","Transverse cervical artery":"가로목동맥",
"Anterior circumflex humeral artery":"앞위팔휘돌이동맥","Posterior circumflex humeral artery":"뒤위팔휘돌이동맥","Common interosseous artery":"온뼈사이동맥","Anterior interosseous artery":"앞뼈사이동맥","Posterior interosseous artery":"뒤뼈사이동맥",
"Femoral vein":"넙다리정맥","Deep femoral vein":"깊은넙다리정맥","Great saphenous vein":"큰두렁정맥","Small saphenous vein":"작은두렁정맥","Accessory saphenous vein":"덧두렁정맥","Popliteal vein":"오금정맥",
"Anterior tibial vein":"앞정강정맥","Posterior tibial vein":"뒤정강정맥","Fibular vein":"종아리정맥","Dorsal venous arch of foot":"발등정맥활","Plantar venous arch":"발바닥정맥활",
"Axillary vein":"겨드랑정맥","Subclavian vein":"빗장밑정맥","External jugular vein":"바깥목정맥","Cephalic vein":"노쪽피부정맥","Basilic vein":"자쪽피부정맥",
"Arm superficial vein-Cephalic vein":"노쪽피부정맥","Arm superficial vein-Basilic vein":"자쪽피부정맥","Arm superficial vein-Median cubital vein":"팔오금중간정맥",
"Median antebrachial vein":"아래팔중간정맥","Arm superficial vein-Median antebrachial vein":"아래팔중간정맥","Radial veins":"노정맥","Ulnar veins":"자정맥","Deep veins of the arm":"위팔 깊은정맥","Lateral thoracic vein":"가쪽가슴정맥",
"Dorsal venous network of hand":"손등정맥그물","Dorsal venous network":"손등정맥그물","Palmar venous network of hand":"손바닥정맥그물","Palmar venous network":"손바닥정맥그물"
};
/* 기존 설명(S 사전)을 이어 붙일 대표 구조 */
const LINK={"Frontal bone":"skull","Occipital bone":"skull","Parietal bone":"skull","Mandible bone":"mandible","Body of sternum":"sternum","Manubrium of sternum":"sternum",
 "Clavicle":"clavicle","Scapula":"scapula","Humerus":"humerus","Radius":"radulna","Ulna":"radulna","Hip bone":"pelvis","Femur":"femur","Patella":"patella","Tibia":"tibfib","Fibula":"tibfib",
 "Deltoid muscle":"deltoid","Pectoralis major":"pectoralis","Trapezius muscle":"trapezius","Latissimus dorsi":"latissimus",
 "Descending part of Trapezius muscle":"bk_trapD","Transverse part of trapezius muscle":"bk_trapT","Ascending part of Trapezius muscle":"bk_trapA",
 "Rhomboid major muscle":"bk_rhMaj","Rhomboid minor muscle":"bk_rhMin","Levator scapulae":"bk_lev","Supraspinatus muscle":"bk_supra","Infraspinatus muscle":"bk_infra",
 "Teres minor muscle":"bk_trMin","Teres major muscle":"bk_trMaj","Subscapularis muscle":"bk_subsc","Long head of biceps brachii":"biceps","Short head of biceps brachii":"biceps",
 "Long head of triceps brachii":"triceps","Lateral head of triceps brachii":"triceps","Medial head of triceps brachii":"triceps","Gluteus maximus muscle":"gluteus",
 "Rectus femoris":"quadriceps","Vastus lateralis muscle":"quadriceps","Vastus medialis muscle":"quadriceps","Vastus intermedius muscle":"quadriceps",
 "Long head of biceps femoris":"hamstring","Short head of biceps femoris":"hamstring","Semitendinosus muscle":"hamstring","Semimembranosus muscle":"hamstring",
 "Medial head of gastrocnemius":"gastroc","Lateral head of gastrocnemius":"gastroc","Tibialis anterior muscle":"tibant","Sciatic nerve":"sciatic",
 "Median nerve":"brachialn","Ulnar nerve":"brachialn","Radial nerve":"brachialn","Femoral artery":"femoralart","Brachial artery":"brachial","Common carotid artery":"carotid","Spinal cord curve_Spinal cord":"spinalcord"};
const ORD={"1":"1","2":"2","3":"3","4":"4","5":"5","first":"1","second":"2","third":"3","fourth":"4","fifth":"5"};
const FINGER={"1":"엄지","2":"집게손가락","3":"가운데손가락","4":"약손가락","5":"새끼손가락"};
const TOE={"1":"엄지발가락","2":"둘째발가락","3":"셋째발가락","4":"넷째발가락","5":"새끼발가락"};
const TOOTH={"medial incisor":"안쪽앞니","lateral incisor":"가쪽앞니","canine":"송곳니","first premolar":"첫째작은어금니","second premolar":"둘째작은어금니","first molar tooth":"첫째큰어금니","second molar tooth":"둘째큰어금니"};
function baseName(n){
  return (n||"").replace(/[\u200b]/g,"").replace(/\.\d{3}$/,"").replace(/\.(r|l)\.?$/i,"").replace(/\.\d{3}$/,"").replace(/_(r|l)$/i,"").trim();
}
function singular(n){
  return n.replace(/ molar teeth$/," molar tooth").replace(/ bones$/," bone").replace(/(incisor|canine|premolar)s$/,"$1").replace(/ vertebrae \(/," vertebra (");
}
function toKo(n){
  if(KO[n]) return KO[n];
  const s=singular(n); if(KO[s]) return KO[s];
  let m;
  if((m=s.match(/^(Cervical|Thoracic|Lumbar) vertebra \((\w+)\)$/))) return {Cervical:"목뼈",Thoracic:"등뼈",Lumbar:"허리뼈"}[m[1]]+" ("+m[2]+")";
  if((m=s.match(/^Rib \((\d+)\w*\)$/))) return "갈비뼈 ("+m[1]+"번째)";
  if((m=s.match(/^Costal cart of (\d+)\w* rib$/))) return "갈비연골 ("+m[1]+"번째)";
  if((m=s.match(/^(\d)\w* metacarpal bone$/i))) return "손허리뼈 ("+m[1]+"번째)";
  if((m=s.match(/^(first|second|third|fourth|fifth) metatarsal bone$/i))) return "발허리뼈 ("+ORD[m[1].toLowerCase()]+"번째)";
  if((m=s.match(/^(Proximal|Middle|Distal) phalanx of (\w+) finger( of foot)?$/i))){
    const k=ORD[m[2].toLowerCase().replace(/(st|nd|rd|th|d)$/,"")]||ORD[m[2].toLowerCase()];
    const part={proximal:"첫마디뼈",middle:"중간마디뼈",distal:"끝마디뼈"}[m[1].toLowerCase()];
    return part+" ("+((m[3]?TOE:FINGER)[k]||m[2])+")";
  }
  if((m=s.match(/^(Upper|Lower) (.+)$/))&&TOOTH[m[2]]) return (m[1]==="Upper"?"위 ":"아래 ")+TOOTH[m[2]];
  if((m=s.match(/^([CTLS]\d) root$/))) return m[1]+" 신경뿌리";
  if((m=s.match(/^(Median|Ulnar|Radial|Femoral|Obturator|Tibial|Musculocutaneus) nerve[ ,(-]/))) return toKo(m[1]+" nerve")+" 가지";
  return null;
}
const CAT_KO={bone:"뼈",muscle:"근육",nerve:"신경",artery:"동맥",vein:"정맥",cart:"연골",lig:"인대·관절주머니",other:"기타 구조"};
const CAT_SYS={bone:"skeletal",cart:"skeletal",muscle:"muscular",nerve:"nervous",artery:"circulatory",vein:"circulatory",lig:"skeletal",other:"skeletal"};
const CAT_DESC={
 bone:"몸을 지탱하고 장기를 보호하며, 근육이 붙어 움직임의 지렛대가 되는 뼈입니다.",
 muscle:"수축하면서 힘줄을 통해 뼈를 당겨 관절을 움직이거나 자세를 유지하는 골격근입니다.",
 nerve:"뇌·척수와 몸 각 부분 사이에서 감각과 운동 신호를 전달하는 말초신경입니다.",
 artery:"심장에서 뿜어낸 산소가 풍부한 혈액을 조직으로 보내는 혈관입니다.",
 vein:"조직을 지나온 혈액을 다시 심장으로 되돌려 보내는 혈관입니다.",
 cart:"뼈의 끝이나 뼈 사이를 덮어 마찰과 충격을 줄이는 연골입니다.",
 lig:"뼈와 뼈를 이어 관절을 안정시키는 단단한 결합조직입니다.",
 other:"해부 모델에 포함된 구조입니다."};
function catOf(group){
  const g=(group||"").toLowerCase();
  if(/bone/.test(g)) return "bone"; if(/muscle/.test(g)) return "muscle"; if(/nerve/.test(g)) return "nerve";
  if(/arter/.test(g)) return "artery"; if(/vein/.test(g)) return "vein"; if(/cartilage/.test(g)) return "cart";
  if(/ligament|capsule/.test(g)) return "lig"; return "other";
}
const REGION={"Arm":"위팔","Forearm":"아래팔","Hand and wrist":"손·손목","Pectoral girdle":"어깨 부위","Thorax":"가슴","Head and neck":"머리·목","Back":"등"};
function regionOf(group,file,name){
  const r=(group||"").split(" - ")[0]; if(REGION[r]) return REGION[r];
  if(file==="hand") return "손·손목"; if(file==="lower-limb") return "다리 (하지)";
  if(/skull/.test(file)) return "머리뼈";
  if(file==="vertebrae") return "척주";
  const n=name||"";
  if(/Frontal|Parietal|Occipital|Temporal|Sphenoid|Ethmoid|Mandible|Maxilla|Nasal|Lacrimal|Zygomatic|Palatine|Vomer|concha|incisor|canine|molar/i.test(n)) return "머리";
  if(/vertebra|Atlas|Axis|Sacrum|Coccyx/i.test(n)) return "척주";
  if(/Rib|sternum|Costal/i.test(n)) return "가슴";
  if(/Clavicle|Scapula/i.test(n)) return "어깨";
  if(/Humerus/i.test(n)) return "위팔"; if(/Radius|Ulna/i.test(n)) return "아래팔";
  if(/of foot|metatarsal|Calcaneus|Talus|Cuboid|Navicular|cuneiform/i.test(n)) return "발";
  if(/metacarpal|phalanx|Scaphoid|Lunate|Triquetrum|Pisiform|Trapezi|Capitate|Hamate|hand/i.test(n)) return "손";
  if(/Hip bone/i.test(n)) return "골반"; if(/Femur|Patella/i.test(n)) return "넓적다리·무릎"; if(/Tibia|Fibula/i.test(n)) return "종아리";
  return "몸통";
}
/* 보안: 모델 파일(GLB)에서 읽은 이름은 화면 HTML에 들어가므로 HTML 특수문자를 지운다 (정상 이름에는 영향 없음) */
function safeName(n){ return String(n).replace(/[<>&"'`]/g,""); }
function realId(name){ return "g:"+safeName(name); }
const AC=window.ATLAS_CONTENT||null;
if(AC) Object.assign(KO,AC.KO_ADD);
function registerStruct(name,cat,region){
  name=safeName(name);
  const id=realId(name);
  if(!S[id]){
    const ko=toKo(name), link=LINK[name]||LINK[singular(name)];
    /* 영문 표기 오류는 화면에서만 바로잡고, 개별 설명이 없으면 이름 규칙으로 만든 설명(atlas-content.js)을 쓴다 */
    const en=AC?AC.enFix(name.replace(/_/g," ")):name.replace(/_/g," ");
    S[id]={ko:ko||en, en:en, hasKo:!!ko,
      d:(AC&&AC.preferred(name))||((link&&S[link])?S[link].d:((AC&&AC.describe(name,cat,ko))||CAT_DESC[cat])), loc:(link&&S[link]&&S[link].rloc)||region, cat:cat, note:(link&&S[link]&&S[link].note)||null, real:true};
  }
  return id;
}

/* ABDOMEN-BEGIN */
/* ---------- 실제 모델용 배 근육 ----------
   실제 모델(GLB)에는 배벽 근육이 없어서, 불러온 뼈대(두덩뼈·엉덩뼈·갈비뼈·갈비연골·복장뼈)를 감싸는
   배벽 곡면을 구한 뒤 그 위에 배곧은근(나눔힘줄 3개)·백색선·배세모근·배바깥빗근(근육+널힘줄)·샅고랑인대를 얹는다.
   좌표는 GLB 단위(m), +z가 앞, x<0이 몸의 오른쪽. 왼쪽(x>0)을 만들고 좌우 대칭으로 복사한다. */
Object.assign(KO,{"Rectus abdominis muscle":"복직근 (배곧은근)","Tendinous intersection of rectus abdominis":"복직근 건획 (배곧은근 나눔힘줄)",
  "Linea alba":"백선 (백색선)","Pyramidalis muscle":"추체근 (배세모근)","External oblique muscle":"외복사근 (배바깥빗근)",
  "Aponeurosis of external oblique":"외복사근 건막 (배바깥빗근 널힘줄)","Inguinal ligament":"서혜인대 (샅고랑인대)"});
Object.assign(LINK,{"Rectus abdominis muscle":"rectus","External oblique muscle":"oblique"});
const ABD_DESC={
 "Tendinous intersection of rectus abdominis":"배곧은근을 가로지르는 3개의 힘줄띠. 배꼽 높이, 칼돌기 아래, 그 사이에 있으며 앞쪽 배곧은근집에 단단히 붙어 근육을 여러 칸(이른바 식스팩)으로 나눈다.",
 "Linea alba":"칼돌기에서 두덩결합까지 배 한가운데를 세로로 지나는 힘줄 띠. 양쪽 배근육의 널힘줄이 만나 엮인 것으로, 배꼽 위에서 넓고 아래로 갈수록 좁아진다.",
 "Pyramidalis muscle":"두덩뼈에서 일어나 백색선에 붙는 작은 세모꼴 근육. 배곧은근 아래끝 앞에 있으며 백색선을 팽팽하게 한다. 없는 사람도 있다.",
 "Aponeurosis of external oblique":"배바깥빗근의 근육 부분이 앞쪽에서 넓은 막 모양 힘줄로 바뀐 것. 배곧은근 앞을 덮는 배곧은근집 앞층을 이루고 백색선에서 반대쪽과 만난다.",
 "Inguinal ligament":"위앞엉덩뼈가시에서 두덩결절까지 이어진 띠. 배바깥빗근 널힘줄의 아래 모서리가 안쪽으로 말려 두꺼워진 것으로 배와 넓적다리의 경계가 된다."};
const ABD_NOTE={"Rectus abdominis muscle":"실제 모델에 없는 배 근육을 불러온 뼈대에 맞춰 만든 형상입니다.",
 "External oblique muscle":"실제 모델에 없는 배 근육을 불러온 뼈대에 맞춰 만든 형상입니다. 섬유는 위가쪽에서 아래안쪽으로(주머니에 손 넣는 방향) 달립니다."};
function buildRealAbdomen(root,opt){
  opt=opt||{};
  const nm=o=>o.userData.anatomyName||"";
  /* 기준 뼈: 반투명 뼈대(ctx)가 없으면(전체보기) 실제 뼈대 모델에서 찾는다 → 전체보기에도 배 근육이 보이게 */
  let ctx=root.children.filter(o=>o.isMesh&&o.userData.ctx);
  if(!ctx.length) ctx=root.children.filter(o=>o.isMesh&&o.userData.anatomyFile==="overview-skeleton");
  const pick=re=>ctx.filter(o=>re.test(nm(o)));
  const ptsOf=(list,cap)=>{ const out=[]; list.forEach(o=>{ const n=o.geometry.attributes.position.count;
    elPoints(o,Math.max(1,Math.round(n/(cap||2500)))).forEach(p=>out.push(p)); }); return out; };
  const avg=a=>{ const c=new T.Vector3(); a.forEach(p=>c.add(p)); return c.multiplyScalar(1/Math.max(1,a.length)); };
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
  const sstep=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); };

  /* 1) 기준점 */
  const axis=[];
  ["T8","T9","T10","T11","T12","L1","L2","L3","L4","L5"].forEach(k=>{
    const p=ptsOf(pick(new RegExp("\\("+k+"\\)$")),1500); if(!p.length) return;
    let z1=-Infinity; p.forEach(q=>{ z1=Math.max(z1,q.z); });
    const c=avg(p.filter(q=>q.z>z1-0.03)); axis.push({k:k,y:c.y,z:c.z});
  });
  const hipb=pick(/^hip bone$/i), stern=pick(/^body of sternum$/i);
  if(axis.length<6||!hipb.length||!stern.length) return null;
  axis.sort((a,b)=>a.y-b.y);
  const zcAt=y=>{ if(y<=axis[0].y) return axis[0].z;
    for(let i=0;i<axis.length-1;i++){ const a=axis[i],b=axis[i+1]; if(y<=b.y) return lerp(a.z,b.z,(y-a.y)/((b.y-a.y)||1)); }
    return axis[axis.length-1].z; };
  const yV=k=>{ const a=axis.find(q=>q.k===k); return a?a.y:null; };
  const hp=ptsOf(hipb,6000), hpL=hp.filter(p=>p.x>0);
  let pz1=-Infinity; hp.forEach(p=>{ if(Math.abs(p.x)<0.03) pz1=Math.max(pz1,p.z); });
  let yPub=-Infinity; hp.forEach(p=>{ if(Math.abs(p.x)<0.03&&p.z>pz1-0.03) yPub=Math.max(yPub,p.y); });   /* 두덩뼈능선 위끝 */
  let AS=null; hpL.forEach(p=>{ if(p.x>0.05&&p.y>yPub+0.04&&(!AS||p.z>AS.z)) AS=p; });                     /* 위앞엉덩뼈가시 */
  let sBot=Infinity; ptsOf(stern,3000).forEach(p=>{ sBot=Math.min(sBot,p.y); });
  const yX=sBot-0.025;                                   /* 칼돌기 끝 (모델에 칼돌기가 없어 복장뼈몸통 아래로 연장) */
  const yL3=yV("L3"), yL4=yV("L4");
  const yU=(yL3!==null&&yL4!==null)?(yL3+yL4)/2:lerp(yPub,yX,0.42);  /* 배꼽: L3~L4 사이 */
  let yR12=null; { const r12=ptsOf(pick(/^rib \(12th\)$/i),2000).filter(p=>p.x>0); r12.forEach(p=>{ if(yR12===null||p.y<yR12) yR12=p.y; }); }
  if(yR12===null) yR12=lerp(yU,yX,0.35);
  if(!AS||!(yX>yU&&yU>yPub)) return null;

  /* 2) 배벽 곡면: 높이(행) × 정중선에서의 각도(열)로 뼈대 바깥 경계를 구하고, 빈 곳은 위아래를 이어 채운다 */
  const Y0=yPub-0.045, Y1=sBot+0.075, NY=72, DY=(Y1-Y0)/(NY-1), NA=56, TH=2.15, DT=TH/(NA-1);
  const env=new Float32Array(NY*NA).fill(-1);
  const envBones=pick(/^(rib \(|costal cart|body of sternum|manubrium|hip bone)/i);
  ptsOf(envBones,2500).forEach(p=>{
    if(p.y<Y0-DY||p.y>Y1+DY) return;
    const j=clamp(Math.round((p.y-Y0)/DY),0,NY-1), dz=p.z-zcAt(p.y), th=Math.atan2(Math.abs(p.x),dz);
    if(th>TH+DT) return; const i=clamp(Math.round(th/DT),0,NA-1), r=Math.hypot(p.x,dz);
    if(r>env[j*NA+i]) env[j*NA+i]=r;
  });
  const bone=Float32Array.from(env);
  for(let i=0;i<NA;i++){
    const F=[]; for(let j=0;j<NY;j++) if(env[j*NA+i]>0) F.push(j);
    if(!F.length) continue;
    const th=i*DT, front=Math.pow(Math.cos(Math.min(th,1.5)),2);
    for(let j=0;j<F[0];j++) env[j*NA+i]=env[F[0]*NA+i];
    for(let j=F[F.length-1]+1;j<NY;j++) env[j*NA+i]=env[F[F.length-1]*NA+i];
    for(let k=0;k<F.length-1;k++){ const a=F[k],b=F[k+1]; if(b-a<2) continue;
      const ra=env[a*NA+i], rb=env[b*NA+i], amp=0.016*front*Math.min(1,(b-a)*DY/0.2);
      for(let j=a+1;j<b;j++){ const t=(j-a)/(b-a); env[j*NA+i]=lerp(ra,rb,t)+amp*Math.sin(Math.PI*t); } }
  }
  for(let i=0;i<NA;i++) if(env[i]<0){   /* 뼈가 하나도 없는 열은 가까운 열로 */
    let k=1; while(k<NA&&!((i-k>=0&&env[i-k]>0)||(i+k<NA&&env[i+k]>0))) k++;
    const src=(i-k>=0&&env[i-k]>0)?i-k:i+k; if(src<0||src>=NA) continue;
    for(let j=0;j<NY;j++) env[j*NA+i]=env[j*NA+src];
  }
  const smooth=n=>{ for(let it=0;it<n;it++){ const o=Float32Array.from(env);
    for(let j=0;j<NY;j++) for(let i=0;i<NA;i++){ let s=0,w=0;
      for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ const jj=clamp(j+dj,0,NY-1); let ii=i+di; if(ii<0) ii=-ii; if(ii>=NA) ii=NA-1;
        const ww=(dj?1:2)*(di?1:2); s+=o[jj*NA+ii]*ww; w+=ww; }
      env[j*NA+i]=s/w; } } };
  const enforce=m=>{ for(let k=0;k<env.length;k++) if(bone[k]>0&&env[k]<bone[k]+m) env[k]=bone[k]+m; };
  smooth(10); enforce(0.002); smooth(4); enforce(0.0); smooth(2);
  const envAt=(jf,th)=>{ jf=clamp(jf,0,NY-1.0001); const ti=clamp(th/DT,0,NA-1.0001);
    const j=Math.floor(jf), i=Math.floor(ti), fj=jf-j, fi=ti-i, g=(a,b)=>env[a*NA+b];
    return lerp(lerp(g(j,i),g(j,i+1),fi),lerp(g(j+1,i),g(j+1,i+1),fi),fj); };
  const arc=new Float32Array(NY*NA);
  for(let j=0;j<NY;j++){ arc[j*NA]=0; for(let i=1;i<NA;i++){ const r0=env[j*NA+i-1], r1=env[j*NA+i];
    arc[j*NA+i]=arc[j*NA+i-1]+Math.hypot(0.5*(r0+r1)*DT,r1-r0); } }
  const rowTh=(j,s)=>{ const b=j*NA; if(s<=0) return 0;
    for(let i=1;i<NA;i++) if(arc[b+i]>=s) return (i-1+(s-arc[b+i-1])/((arc[b+i]-arc[b+i-1])||1e-6))*DT;
    return TH+(s-arc[b+NA-1])/(env[b+NA-1]||0.1); };
  const thAt=(y,s)=>{ const jf=clamp((y-Y0)/DY,0,NY-1.0001), j=Math.floor(jf); return lerp(rowTh(j,s),rowTh(j+1,s),jf-j); };
  const sAt=(y,th)=>{ const jf=clamp((y-Y0)/DY,0,NY-1.0001), j=Math.floor(jf), ti=clamp(th/DT,0,NA-1.0001), i=Math.floor(ti), f=ti-i;
    const g=jj=>lerp(arc[jj*NA+i],arc[jj*NA+i+1],f); return lerp(g(j),g(j+1),jf-j); };
  const P=(y,s,off)=>{ const th=thAt(y,s), r=envAt((y-Y0)/DY,th)+off; return [Math.sin(th)*r,y,zcAt(y)+Math.cos(th)*r]; };
  const thOf=p=>Math.atan2(Math.abs(p.x),p.z-zcAt(p.y));

  /* 3) 판 모양 형상: fn(u,v) → [y, s, 안쪽 두께, 바깥 두께, uv.x, uv.y] */
  const slab=(nu,nv,fn,normUV)=>{
    const C=nu+1, R=nv+1, N=C*R, pos=new Float32Array(N*6), uv=new Float32Array(N*4), idx=[];
    const raw=[];
    for(let j=0;j<R;j++) for(let i=0;i<C;i++){ const q=fn(i/nu,j/nv), k=j*C+i;
      const a=P(q[0],q[1],q[3]), b=P(q[0],q[1],q[2]);
      pos.set(a,k*3); pos.set(b,(N+k)*3); raw.push(q.length>4?[q[4],q[5]]:[i/nu,j/nv]); }
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    if(normUV) raw.forEach(r=>{ x0=Math.min(x0,r[0]); x1=Math.max(x1,r[0]); y0=Math.min(y0,r[1]); y1=Math.max(y1,r[1]); });
    raw.forEach((r,k)=>{ const u=normUV?(r[0]-x0)/((x1-x0)||1):r[0], v=normUV?(r[1]-y0)/((y1-y0)||1):r[1];
      uv[k*2]=u; uv[k*2+1]=v; uv[(N+k)*2]=u; uv[(N+k)*2+1]=v; });
    const at=(L,j,i)=>L*N+j*C+i;
    for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){
      idx.push(at(0,j,i),at(0,j,i+1),at(0,j+1,i), at(0,j,i+1),at(0,j+1,i+1),at(0,j+1,i));
      idx.push(at(1,j,i),at(1,j+1,i),at(1,j,i+1), at(1,j,i+1),at(1,j+1,i),at(1,j+1,i+1)); }
    for(let i=0;i<nu;i++){ [0,nv].forEach(j=>{ const a=at(0,j,i),b=at(0,j,i+1),c=at(1,j,i),d=at(1,j,i+1);
      if(j===0) idx.push(a,c,b,b,c,d); else idx.push(a,b,c,b,d,c); }); }
    for(let j=0;j<nv;j++){ [0,nu].forEach(i=>{ const a=at(0,j,i),b=at(0,j+1,i),c=at(1,j,i),d=at(1,j+1,i);
      if(i===0) idx.push(a,b,c,b,d,c); else idx.push(a,c,b,b,c,d); }); }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.BufferAttribute(pos,3)); g.setAttribute("uv",new T.BufferAttribute(uv,2));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const dome=(u,v,pu,pv,floor)=>{ const d=Math.pow(Math.sin(Math.PI*clamp(u,0,1)),pu)*Math.pow(Math.sin(Math.PI*clamp(v,0,1)),pv); return (floor||0.12)+(1-(floor||0.12))*d; };

  /* 4) 배곧은근 — 두덩뼈능선에서 칼돌기·5~7번째 갈비연골까지, 위로 갈수록 넓어진다 */
  const hTot=yX-yPub;
  const la=y=>y>=yU?lerp(0.0075,0.0035,sstep(yU,yX,y)):lerp(0.0012,0.0075,Math.pow(clamp((y-yPub)/(yU-yPub),0,1),4));   /* 백색선 반폭: 칼돌기 약 7mm·배꼽 위 13~15mm·배꼽 아래 8mm 이하로 급히 좁아짐 (Beer 2009 초음파 평균) */
  const wid=y=>{ const t=clamp((y-yPub)/hTot,0,1.2); return 0.026+0.052*sstep(0,0.62,t)+0.006*sstep(0.62,1.1,t); };         /* 한쪽 근육 너비 */
  const sR=y=>la(y)+wid(y);                               /* 반달선(배곧은근 가쪽 모서리) */
  const topR=u=>yX+0.013+0.044*Math.pow(u,1.25);          /* 위끝: 안쪽은 칼돌기, 가쪽은 5번째 갈비연골 */
  const gI=0.0042;
  const yI=[yU+0.002, lerp(yU,yX,0.5)+0.002, yX-0.003];   /* 나눔힘줄: 배꼽 높이·칼돌기 끝·그 중간 */
  const lineI=(k,u)=>yI[k]+0.0035*Math.sin(u*Math.PI*1.4+k*1.7)-0.004*u*(k===2?-1:1);
  const TR=[0.0105,0.0118,0.0118,0.0090], R0=0.0022;      /* 칸별 두께 (아래 칸 → 위 칸) */
  const rectSeg=k=>{
    const lo=u=>k===0?yPub:lineI(k-1,u)+gI, hi=u=>k===3?topR(u):lineI(k,u)-gI;
    return slab(30,k===0?40:18,(u,v)=>{ const y=lerp(lo(u),hi(u),v), s=la(y)+u*wid(y)+(u<0.02?0.0004:0);
      const th=TR[k]*dome(u,v,0.55,k===0?0.35:0.5,k===0?0.16:0.12)*(k===0?lerp(0.55,1,sstep(0,0.35,v)):1);
      return [y,s,R0,R0+th]; });
  };
  const rectT=(y,s)=>{ const u=clamp((s-la(y))/wid(y),0,1), v=clamp((y-yPub)/((yI[0]-gI)-yPub),0,1);
    return TR[0]*dome(u,v,0.55,0.35,0.16)*lerp(0.55,1,sstep(0,0.35,v)); };
  const inters=k=>slab(30,3,(u,v)=>{ const y=lineI(k,u)+lerp(-gI-0.0015,gI+0.0015,v), s=la(y)+u*wid(y);
    return [y,s,R0,R0+0.0036+0.0012*Math.sin(Math.PI*v)]; });
  const linea=slab(3,90,(u,v)=>{ const y=lerp(yPub-0.004,yX+0.006,v), s=u*(la(y)+0.0008); return [y,s,R0-0.0005,R0+0.0034]; });
  /* 배세모근: 두덩뼈에서 배꼽까지의 1/3쯤, 백색선 옆 세모꼴 */
  const pyrH=0.32*(yU-yPub);
  const pyram=slab(14,16,(u,v)=>{ const y=yPub+0.002+v*pyrH, w=0.022*Math.pow(1-v,0.9)+0.0015, s=la(y)+u*w;
    const b=R0+rectT(y,s)*0.92; return [y,s,b,b+0.0034*dome(u,v,0.5,0.5,0.25)]; });

  /* 5) 배바깥빗근 — 5~12번째 갈비뼈 바깥면(톱니 모양 기시) → 엉덩뼈능선 앞쪽 절반 + 널힘줄 */
  const thAS=thOf(AS), yA=AS.y, sAS=sAt(yA,thAS);
  const crest=new Float32Array(NA).fill(NaN);
  hpL.forEach(p=>{ if(p.y<yPub+0.03) return; const i=clamp(Math.round(thOf(p)/DT),0,NA-1); if(isNaN(crest[i])||p.y>crest[i]) crest[i]=p.y; });
  for(let i=0;i<NA;i++){ if(i*DT<thAS) crest[i]=yA; else if(isNaN(crest[i])) crest[i]=i?crest[i-1]:yA; }
  for(let it=0;it<3;it++) for(let i=1;i<NA-1;i++) crest[i]=(crest[i-1]+2*crest[i]+crest[i+1])/4;
  const crestAt=th=>{ const t=clamp(th/DT,0,NA-1.0001), i=Math.floor(t); return lerp(crest[i],crest[i+1],t-i); };
  const thP=1.85;                                          /* 뒤 모서리(넓은등근 앞모서리 쪽) */
  /* 근육 부분의 앞 모서리: 위앞엉덩뼈가시-배꼽 선과, 9번째 갈비연골 끝(반달선)에서 내린 세로선 중 더 가쪽 (교과서 경계) */
  const smax=(a,b)=>0.5*(a+b+Math.sqrt((a-b)*(a-b)+0.0001));
  const sM=y=>{ if(y<=yA) return sAS; return smax(sAS*(yU-y)/(yU-yA),sR(y)+0.008); };
  const yMidO=lerp(yA,yX,0.5);
  const oblTop=u=>{ const base=lerp(yX+0.048,yR12+0.012,Math.pow(u,0.85));
    const d=0.5-0.5*Math.cos(2*Math.PI*8*u+Math.PI);          /* 8개 톱니(5~12번째 갈비뼈) */
    return base-0.016*Math.pow(1-d,1.6)*(1-0.4*u); };
  const oblBot=u=>{ const s=lerp(sAS,sAt(yA,thP),u); return crestAt(thAt(yA,s))+0.003; };
  const obl=slab(120,64,(u,v)=>{
    const yb=oblBot(u), yt=Math.max(yb+0.01,oblTop(u)), y=lerp(yb,yt,v);
    const s0=sM(y), s1=sAt(y,thP), s=lerp(s0,s1,u);
    const th=0.0068*dome(u,v,0.35,0.5,0.14)*lerp(0.35,1,sstep(0,0.12,u));
    return [y,s,0.0024,0.0024+th,s-y,s+y]; },true);
  const sPT=la(yPub)+0.021, yPT=yPub-0.006;                 /* 두덩결절 */
  const ingS=y=>lerp(sPT,sAS,clamp((y-yPT)/(yA-yPT),0,1));
  const aponTop=yX+0.03;
  const apon=slab(26,80,(u,v)=>{
    const y=lerp(yPT+0.002,aponTop,v), inner=sR(y)-0.004;
    const outer=Math.max(inner+0.003,y<yA?ingS(y):sM(y)+0.007), s=lerp(inner,outer,u);
    const b=0.0024+(u<0.2?rectT(y,sR(y))*0.6:0);
    return [y,s,b,b+0.0017,s-y,s+y]; },true);
  const ingPts=[]; for(let k=0;k<=14;k++){ const y=lerp(yPT,yA,k/14), q=P(y,ingS(y),0.0035); ingPts.push(V(q[0],q[1],q[2])); }
  const ing=sweep(ingPts,t=>0.0024+0.0012*Math.sin(Math.PI*t),{tub:40,rad:10});

  /* 6) 메시로 등록 */
  const mkMat=(color,o)=>{ const m=fxMat("muscleB",color,Object.assign({rough:.52,env:.28},o||{})); m.userData.base=m.color.clone(); return m; };
  const mus=CAT_TONE.muscle, ten=CAT_TONE.tendon, mats={};
  const parts=[
    {name:"Rectus abdominis muscle",cat:"muscle",geos:[0,1,2,3].map(rectSeg),mat:()=>mkMat(mus,{fib:9,bump:.09,edge:1})},
    {name:"Tendinous intersection of rectus abdominis",cat:"muscle",geos:[0,1,2].map(inters),mat:()=>mkMat(ten,{fib:3,bump:.03,edge:0,rough:.4})},
    {name:"Linea alba",cat:"muscle",geos:[linea],mat:()=>mkMat(ten,{fib:2,bump:.02,edge:0,rough:.4})},
    {name:"Pyramidalis muscle",cat:"muscle",geos:[pyram],mat:()=>mkMat(mus,{fib:5,bump:.07,edge:1})},
    {name:"External oblique muscle",cat:"muscle",geos:[obl],mat:()=>mkMat(mus,{fib:30,bump:.10,edge:0})},
    {name:"Aponeurosis of external oblique",cat:"muscle",geos:[apon],mat:()=>mkMat(ten,{fib:60,bump:.035,edge:0,rough:.36})},
    {name:"Inguinal ligament",cat:"lig",geos:[ing],mat:()=>mkMat(ten,{fib:4,bump:.03,edge:0,rough:.4})}
  ];
  const ids=[];
  parts.forEach(pt=>{
    const sid=registerStruct(pt.name,pt.cat,"배");
    if(ABD_DESC[pt.name]) S[sid].d=ABD_DESC[pt.name];
    S[sid].note=ABD_NOTE[pt.name]||"실제 모델에 없는 배벽 구조를 불러온 뼈대에 맞춰 만든 형상입니다.";
    const m0=mats[sid]||(mats[sid]=pt.mat());
    pt.geos.forEach(g=>{
      [false,true].forEach(mir=>{
        if(mir&&opt.leftOnly) return;
        const m=new T.Mesh(mir?mirrorX(g):g,m0);
        m.matrixAutoUpdate=false; m.updateMatrix();
        Object.assign(m.userData,{id:sid,anatomyName:pt.name,anatomyGroup:"Abdomen - muscles",anatomyFile:"abdomen",isRight:mir,mirrored:mir});
        m.castShadow=true; m.receiveShadow=false; root.add(m);
      });
    });
    ids.push(sid);
  });
  return ids;
}
/* ABDOMEN-END */

/* ---------- 보기(뷰) 정의 ---------- */
const SKEL_CTX={f:"overview-skeleton",side:"both",ctx:true};
const REAL_VIEWS={
 overview:{parts:[{f:"overview-skeleton",side:"both"},{f:"upper-limb",cat:/muscle/i,side:"mirror"},{f:"lower-limb",cat:/muscle/i,side:"mirror"}],
   note:"실제 해부 모델: 몸의 오른쪽은 뼈대, 왼쪽은 근육을 겹쳐 보여줍니다. ※ 아직 없는 것: 뇌·심장·대동맥(실제 모델 미포함). 호흡·소화·비뇨·생식계통은 위치와 크기를 익히는 모식 모형이며, 면역·내분비·피부계통은 다루지 않습니다."},
 skeletal:{parts:[{f:"overview-skeleton",side:"both"}]},
 muscular:{parts:[SKEL_CTX,{f:"upper-limb",cat:/muscle/i,side:"both"},{f:"lower-limb",cat:/muscle/i,side:"both"}],
   note:"실제 모델에는 팔·어깨·등 위쪽·골반·다리 근육이 들어 있습니다. 배 근육(복직근·외복사근 등)은 모델에 없어 실제 뼈대에 맞춰 만든 형상으로 더했고, 머리 근육은 포함되어 있지 않습니다."},
 nervous:{parts:[SKEL_CTX,{f:"upper-limb",cat:/nerve/i,side:"both"},{f:"lower-limb",cat:/nerve/i,side:"both"}],
   note:"실제 모델에는 팔신경얼기·허리엉치신경얼기와 팔다리 신경, 척수 아래쪽이 들어 있습니다. 뇌는 포함되어 있지 않습니다."},
 circulatory:{parts:[SKEL_CTX,{f:"upper-limb",cat:/arter|vein/i,side:"both"},{f:"lower-limb",cat:/arter|vein/i,side:"both"}],
   note:"실제 모델에는 팔다리의 동맥·정맥이 들어 있습니다. 심장과 대동맥은 포함되어 있지 않습니다."},
 "d-skull":{parts:[{f:"overview-colored-skull",side:"both"}],note:"머리뼈를 이루는 뼈마다 다른 색으로 구분한 모델입니다."},
 "d-skullx":{parts:[{f:"exploded-skull",side:"orig"}],note:"머리뼈를 이루는 뼈를 조금씩 떼어 놓은 분해 모델입니다."},
 "d-vert":{parts:[{f:"vertebrae",side:"orig"}],note:"목뼈(C4)·등뼈(T7)·허리뼈(L3)를 나란히 비교합니다. 아래로 갈수록 몸통이 커집니다."},
 "d-hand":{parts:[{f:"hand",side:"orig"}],note:"오른손의 뼈·근육·인대·혈관·신경이 모두 들어 있는 정밀 모델입니다."},
 "d-upper":{parts:[{f:"overview-skeleton",side:"orig",ctx:true},{f:"upper-limb",side:"orig"}],note:"오른팔의 근육·신경·혈관 정밀 모델입니다."},
 "d-lower":{parts:[{f:"overview-skeleton",side:"orig",ctx:true},{f:"lower-limb",side:"orig"}],note:"오른다리의 근육·신경·혈관 정밀 모델입니다."}
};
const DETAIL_MODELS=[
 {id:"d-skull",ko:"머리뼈 (색 구분)",en:"Skull · colored",icon:"💀",v:"--c-skeletal"},
 {id:"d-skullx",ko:"머리뼈 분해도",en:"Exploded skull",icon:"🧩",v:"--c-skeletal"},
 {id:"d-vert",ko:"척추뼈 비교",en:"Vertebrae",icon:"🦴",v:"--c-skeletal"},
 {id:"d-hand",ko:"손",en:"Hand",icon:"✋",v:"--c-muscular"},
 {id:"d-upper",ko:"팔 (상지)",en:"Upper limb",icon:"💪",v:"--c-muscular"},
 {id:"d-lower",ko:"다리 (하지)",en:"Lower limb",icon:"🦵",v:"--c-muscular"}
];
DETAIL_MODELS.forEach(d=>{ICON[d.id]=d.icon;});
function isRealView(id){ return GLB_OK&&!!REAL_VIEWS[id]; }
const MIRROR=new T.Matrix4().makeScale(-1,1,1);
const ctxMat=new T.MeshStandardMaterial({color:new T.Color("#d9cfbb").convertSRGBToLinear(),roughness:.7,metalness:0,
  transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
const realCache={}, realList={}, realPending={}, realMats={};
/* 같은 재질을 여러 구조가 함께 쓰므로, 선택 강조가 번지지 않게 구조마다 재질을 따로 둔다 */
function matFor(sid,src,cat,file){
  const k=sid+"|"+src.uuid;
  if(!realMats[k]){ tuneMat.file=file; realMats[k]=tuneMat(src,cat).clone(); }
  return realMats[k];
}
/* 분류별로 해부도 느낌의 색을 입힌다 (원본 색이 밝은 힘줄·널힘줄은 밝은 색 유지) */
const CAT_TONE={bone:"#dfd0b0",cart:"#c9d6d8",muscle:"#a3372f",tendon:"#e4dac6",nerve:"#e9c64f",artery:"#c02b2b",vein:"#3b5aa8",lig:"#d8cdb8",other:"#cfc4b4"};
function tuneMat(m,cat){
  const k=(m.uuid)+"|"+cat;
  if(tuneMat.done[k]) return tuneMat.done[k];
  const c=m.clone(), lum=m.color.r*.3+m.color.g*.59+m.color.b*.11;
  const nm=(m.name||"").toLowerCase();
  let tone=CAT_TONE[cat]||CAT_TONE.other;
  if(cat==="muscle"&&(lum>.45||/tendon|aponeuros|sheath|hood|retinac/.test(nm))) tone=CAT_TONE.tendon;
  const keepOwn=/skull/.test(tuneMat.file||"")||(cat==="bone"&&lum<.5&&(m.color.r-m.color.b)>.25);
  if(!keepOwn) c.color.set(tone).convertSRGBToLinear();
  c.metalness=0; c.roughness=cat==="muscle"?.52:.62; c.envMapIntensity=.28; c.side=T.DoubleSide;
  if(c.transparent&&c.opacity<.9) c.depthWrite=false;
  tuneMat.done[k]=c; return c;
}
tuneMat.done={};
function buildRealView(id){
  const def=REAL_VIEWS[id];
  return Promise.all(def.parts.map(p=>loadGLB(p.f))).then(scenes=>{
    const root=new T.Group(); root.scale.setScalar(100); /* m → cm (world가 다시 0.1배) */
    const ids=new Set();
    def.parts.forEach((p,pi)=>{
      const sc=scenes[pi];
      sc.children.forEach(top=>{
        const group=top.userData.name||top.name;
        if(p.cat&&!p.cat.test(group)) return;
        const cat=catOf(group);
        top.traverse(o=>{
          if(!o.isMesh) return;
          const raw=o.userData.name||(o.parent&&o.parent.userData.name)||o.name;
          const name=baseName(raw);
          const isRight=/\.r\.?(\d{3})?$|_right/i.test(raw)||/_right/i.test(group);
          const add=(mirror)=>{
            const sid=p.ctx?null:registerStruct(name,cat,regionOf(group,p.f,name));
            const m=new T.Mesh(o.geometry,p.ctx?ctxMat:matFor(sid,o.material,cat,p.f));
            m.matrixAutoUpdate=false; m.matrix.copy(o.matrixWorld); if(mirror) m.matrix.premultiply(MIRROR);
            m.userData.anatomyName=name;
            m.userData.anatomyGroup=group;
            m.userData.anatomyFile=p.f; m.userData.isRight=isRight&&!mirror; m.userData.mirrored=!!mirror;
            m.castShadow=!p.ctx; m.receiveShadow=false;
            if(p.ctx){ m.userData.ctx=true; m.renderOrder=-1; }
            else { m.userData.id=sid; ids.add(sid); }
            root.add(m);
          };
          if(p.side==="orig"||p.side==="both") add(false);
          if((p.side==="mirror"||p.side==="both")&&isRight) add(true);
        });
      });
    });
    /* 배 근육: 실제 모델에 없어 뼈대에 맞춰 만든 형상을 더한다 (전체보기는 근육 쪽인 왼쪽만) */
    if(id==="muscular"||id==="overview"){
      try{ const ab=buildRealAbdomen(root,{leftOnly:id==="overview"}); if(ab) ab.forEach(s=>ids.add(s)); else console.warn("[배 근육] 뼈대 기준점을 찾지 못했습니다"); }
      catch(e){ console.error("[배 근육]",e); }
    }
    const order={bone:0,cart:1,muscle:2,nerve:3,artery:4,vein:5,lig:6,other:7};
    realList[id]=[...ids].sort((a,b)=>{
      const A=S[a],B=S[b]; const d=(order[A.cat]-order[B.cat]); if(d) return d;
      if(A.hasKo!==B.hasKo) return A.hasKo?-1:1; return A.ko.localeCompare(B.ko,"ko");
    });
    realCache[id]=root; schedulePrefetch(); return root;
  });
}
/* 첫 화면이 뜬 뒤, 브라우저가 한가할 때 나머지 모델 파일을 하나씩 미리 받아 풀어 둔다 → 계통·정밀 모델을 바꿀 때 기다림이 줄어든다 */
let prefetchOn=false;
function schedulePrefetch(){
  if(prefetchOn) return; prefetchOn=true;
  const keys=Object.keys(GLB_FILES).filter(k=>!glbCache[k]);
  const idle=window.requestIdleCallback?(f=>requestIdleCallback(f,{timeout:4000})):(f=>setTimeout(f,1200));
  const next=()=>{ const k=keys.shift(); if(!k) return;
    idle(()=>{ (glbCache[k]?Promise.resolve():loadGLB(k).catch(()=>{ delete glbCache[k]; })).then(()=>setTimeout(next,400)); }); };
  setTimeout(next,1500);
}
const glbPill=document.createElement("div");
glbPill.className="glbpill"; glbPill.hidden=true; glbPill.textContent="실제 해부 모델을 불러오는 중…";
document.getElementById("stagewrap").appendChild(glbPill);
function requestReal(id){
  if(realCache[id]||realPending[id]) return;
  glbPill.hidden=false; glbPill.textContent="실제 해부 모델을 불러오는 중…";
  realPending[id]=true;
  /* 무거운 디코딩 전에 안내 문구가 먼저 그려지도록 한 프레임 쉬고 시작 */
  setTimeout(()=>{
    buildRealView(id).then(()=>{
      realPending[id]=false; glbPill.hidden=true;
      if(sysId===id) refresh(true);
    }).catch(err=>{
      realPending[id]=false; console.error(err);
      REAL_VIEWS[id].failed=true;
      glbPill.textContent="실제 모델을 불러오지 못해 모식 모형으로 보여줍니다";
      setTimeout(()=>glbPill.hidden=true,4000);
      if(sysId===id) refresh(true);
    });
  },60);
}
function realActive(id){ return isRealView(id)&&!REAL_VIEWS[id].failed; }

/* ===================== 동작(움직임) 데모 ===================== */
/* 관절이 실제로 굽혀지는 단순화한 막대·관절 모형. 정밀 해부 모형과는 별개로,
   운동 중 어느 관절이 움직이고 어느 근육이 주로 일하는지 보여주기 위한 것이다. */
const deg=d=>d*Math.PI/180;
const MOVES=[];   /* 공 던지기·물건 들어올리기 동작은 삭제 — 동작모드는 실제 모델 시뮬레이터를 쓴다 */
const restTone="#8d8375", hotTone="#d9503c";
function moveSeg(len,r0,r1,color,up){
  const g=new T.CylinderGeometry(up?r1:r0, up?r0:r1, Math.max(.6,len), 16, 1);
  g.translate(0, up?len/2:-len/2, 0);
  const m=new T.Mesh(g,new T.MeshStandardMaterial({
    color:new T.Color(color).convertSRGBToLinear(),roughness:.62,metalness:0,envMapIntensity:.30}));
  m.castShadow=true; m.receiveShadow=true; return m;
}
function moveBall(r,color){
  const m=new T.Mesh(new T.SphereGeometry(r,22,16),new T.MeshStandardMaterial({
    color:new T.Color(color).convertSRGBToLinear(),roughness:.6,metalness:0,envMapIntensity:.30}));
  m.castShadow=true; return m;
}
function buildMoveRig(sex){
  const B=BODY[sex], A=B.arm, Lg=B.leg, h=B.hand, f=B.foot;
  const skin=(sex==="f")?"#e2b6a4":"#d7ae92";
  const shoulderP=A[0], elbowP=A[2], hipP=Lg[0], kneeP=Lg[3];
  const rig=new T.Group();
  const pelvis=new T.Group(); pelvis.position.set(0,B.pelvisY,0); rig.add(pelvis);
  const torso=new T.Group(); pelvis.add(torso);
  const torsoLen=B.shoulderY-B.pelvisY;
  const torsoMesh=moveSeg(torsoLen,7.4,10.6,skin,true); torso.add(torsoMesh);
  const headMesh=moveBall(4.6,skin); headMesh.position.set(0,B.headY-B.pelvisY+2,0); torso.add(headMesh);
  function arm(side){
    const sgn=side==="R"?1:-1;
    const shG=new T.Group(); shG.position.set(sgn*shoulderP[0],shoulderP[1]-B.pelvisY,shoulderP[2]); torso.add(shG);
    const upperLen=shoulderP[1]-elbowP[1];
    const upperMesh=moveSeg(upperLen,2.3,2.9,restTone,false); shG.add(upperMesh);
    const deltMesh=moveBall(2.9,restTone); deltMesh.position.set(0,-1.4,0); shG.add(deltMesh);
    const elG=new T.Group(); elG.position.set(0,-upperLen,0); shG.add(elG);
    const lowerLen=elbowP[1]-h[1];
    const lowerMesh=moveSeg(lowerLen,1.7,2.2,restTone,false); elG.add(lowerMesh);
    const handMesh=moveBall(1.9,skin); handMesh.position.set(0,-lowerLen-1.0,0); elG.add(handMesh);
    return {shG,elG,upperMesh,deltMesh,lowerMesh};
  }
  function leg(side){
    const sgn=side==="R"?1:-1;
    const hpG=new T.Group(); hpG.position.set(sgn*hipP[0],hipP[1]-B.pelvisY,hipP[2]); pelvis.add(hpG);
    const thighLen=hipP[1]-kneeP[1];
    const thighMesh=moveSeg(thighLen,3.1,3.7,restTone,false); hpG.add(thighMesh);
    const gluteMesh=moveBall(3.3,restTone); gluteMesh.position.set(0,-1.0,-1.2); hpG.add(gluteMesh);
    const knG=new T.Group(); knG.position.set(0,-thighLen,0); hpG.add(knG);
    const shinLen=kneeP[1]-f[1];
    const shinMesh=moveSeg(shinLen,2.0,2.6,restTone,false); knG.add(shinMesh);
    const footMesh=moveBall(2.2,skin); footMesh.position.set(0,-shinLen-0.8,1.6); knG.add(footMesh);
    return {hpG,knG,thighMesh,gluteMesh,shinMesh};
  }
  const armR=arm("R"), armL=arm("L"), legR=leg("R"), legL=leg("L");
  rig.userData.parts={torso,torsoMesh,armR,armL,legR,legL};
  rig.traverse(o=>{if(o.isMesh){o.userData.moveNoPick=true;}});
  return rig;
}
function moveLerp(a,b,t){return a+(b-a)*t;}
function moveSmooth(t){return t*t*(3-2*t);}
function lerpPose(p0,p1,t){
  const k=moveSmooth(t);
  const L=(o0,o1)=>{const r={}; for(const key in o0) r[key]=moveLerp(o0[key],o1[key],k); return r;};
  return {torso:L(p0.torso,p1.torso), shR:L(p0.shR,p1.shR), elR:L(p0.elR,p1.elR),
    shL:L(p0.shL,p1.shL), elL:L(p0.elL,p1.elL),
    hipR:L(p0.hipR,p1.hipR), knR:L(p0.knR,p1.knR), hipL:L(p0.hipL,p1.hipL), knL:L(p0.knL,p1.knL)};
}
function applyMovePose(rig,pose){
  const r=rig.userData.parts;
  r.torso.rotation.set(deg(pose.torso.bend),deg(pose.torso.twist),0);
  r.armR.shG.rotation.set(deg(pose.shR.x),0,deg(pose.shR.z));
  r.armR.elG.rotation.x=deg(pose.elR.x);
  r.armL.shG.rotation.set(deg(pose.shL.x),0,deg(pose.shL.z));
  r.armL.elG.rotation.x=deg(pose.elL.x);
  r.legR.hpG.rotation.x=deg(pose.hipR.x);
  r.legR.knG.rotation.x=deg(pose.knR.x);
  r.legL.hpG.rotation.x=deg(pose.hipL.x);
  r.legL.knG.rotation.x=deg(pose.knL.x);
}
function setMoveActive(rig,activeList){
  const set=new Set(activeList||[]), r=rig.userData.parts;
  const segs=[
   {mesh:r.torsoMesh,ids:["rectus","oblique","latissimus","trapezius","pectoralis"]},
   {mesh:r.armR.upperMesh,ids:["biceps","triceps"]}, {mesh:r.armL.upperMesh,ids:["biceps","triceps"]},
   {mesh:r.armR.deltMesh,ids:["deltoid"]}, {mesh:r.armL.deltMesh,ids:["deltoid"]},
   {mesh:r.legR.thighMesh,ids:["quadriceps","hamstring"]}, {mesh:r.legL.thighMesh,ids:["quadriceps","hamstring"]},
   {mesh:r.legR.gluteMesh,ids:["gluteus"]}, {mesh:r.legL.gluteMesh,ids:["gluteus"]},
   {mesh:r.legR.shinMesh,ids:["gastroc","tibant"]}, {mesh:r.legL.shinMesh,ids:["gastroc","tibant"]}
  ];
  segs.forEach(s=>{
    const on=s.ids.some(id=>set.has(id));
    s.mesh.material.color.set(on?hotTone:restTone).convertSRGBToLinear();
    s.mesh.material.emissive.set(on?"#3a0f08":"#000000");
    s.mesh.material.emissiveIntensity=on?.55:0;
  });
}

/* ===================== 장면 ===================== */
const canvas=document.getElementById("gl"), wrapEl=document.getElementById("stagewrap");
const renderer=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:false,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.outputEncoding=T.sRGBEncoding;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.18;
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.localClippingEnabled=true;

const scene=new T.Scene();
const camera=new T.PerspectiveCamera(30,1,.05,200);
const world=new T.Group(); world.scale.setScalar(.1); scene.add(world);

function css(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
function gradTex(c0,c1,c2){
  const cv=document.createElement("canvas"); cv.width=4; cv.height=256;
  const ctx=cv.getContext("2d"), gr=ctx.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,c0); gr.addColorStop(.55,c1); gr.addColorStop(1,c2);
  ctx.fillStyle=gr; ctx.fillRect(0,0,4,256);
  const tx=new T.CanvasTexture(cv); tx.encoding=T.sRGBEncoding; return tx;
}
let bgMesh=null, envRT=null;
function applyTheme(){
  const c0=css("--sky0")||"#f8f8f9", c1=css("--sky1")||"#eef0f2", c2=css("--sky2")||"#dde2e6";
  scene.background=gradTex(c0,c1,c2);
  shellMat.uniforms.uColor.value.set(css("--ink3")||"#8fa6b2").convertSRGBToLinear();
  const dark=(c2.length&&parseInt(c2.replace("#",""),16)<0x808080);
  shellMat.uniforms.uOp.value=dark?.040:.055;
  shellMat.uniforms.uRim.value=dark?.50:.40;
  renderer.toneMappingExposure=dark?1.22:1.18;
  if(envRT) envRT.dispose();
  const pm=new T.PMREMGenerator(renderer); pm.compileEquirectangularShader();
  const es=new T.Scene();
  es.add(new T.Mesh(new T.SphereGeometry(40,24,16),
    new T.MeshBasicMaterial({side:T.BackSide,map:gradTex(c2,c1,c0)})));
  const panel=(x,y,z,w,h,col)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:col}));
    m.position.set(x,y,z); m.lookAt(0,0,0); es.add(m);};
  panel(9,16,11,16,16,0xffffff); panel(-15,7,-7,13,20,0x9ec0dc); panel(2,-11,13,18,9,0xffe3cc);
  envRT=pm.fromScene(es,.05);
  scene.environment=envRT.texture;
  pm.dispose();
}
const key=new T.DirectionalLight(0xffffff,1.45); key.position.set(6,15,12);
key.castShadow=true; key.shadow.mapSize.set(2048,2048);
const sc=key.shadow.camera; sc.left=-14;sc.right=14;sc.top=22;sc.bottom=-6;sc.near=1;sc.far=60;
key.shadow.bias=-0.0012; key.shadow.radius=9;
const fill=new T.DirectionalLight(0xdff4ff,.78); fill.position.set(-12,6,9);
const rim=new T.DirectionalLight(0xffffff,.72); rim.position.set(-2,9,-14);
const bounce=new T.DirectionalLight(0xfff8ee,.48); bounce.position.set(2,-9,6);
const amb=new T.AmbientLight(0xffffff,.34);
scene.add(key,fill,rim,bounce,amb,new T.HemisphereLight(0xffffff,0xc7d9e2,.62));

const ground=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShadowMaterial({opacity:.11}));
ground.rotation.x=-Math.PI/2; ground.position.y=-0.02; ground.receiveShadow=true; scene.add(ground);
const ringMat=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.055,side:T.DoubleSide});
const floorRing=new T.Mesh(new T.RingGeometry(10.2,10.5,96),ringMat);
floorRing.rotation.x=-Math.PI/2; floorRing.position.y=0.01; scene.add(floorRing);

/* ===================== 카메라 컨트롤 ===================== */
const cam={th:0,ph:1.45,r:30,tg:new T.Vector3(0,9,0)};
const camT={th:0,ph:1.45,r:30,tg:new T.Vector3(0,9,0)};
function applyCam(){
  const sp=Math.sin(cam.ph), cp=Math.cos(cam.ph);
  camera.position.set(cam.tg.x+cam.r*sp*Math.sin(cam.th), cam.tg.y+cam.r*cp, cam.tg.z+cam.r*sp*Math.cos(cam.th));
  camera.lookAt(cam.tg);
}
function flyTo(tg,r,th,ph){
  camT.tg.copy(tg); camT.r=r;
  if(th!==undefined) camT.th=th;
  if(ph!==undefined) camT.ph=ph;
}
let drag=null, moved=0, spinning=false;
canvas.addEventListener("pointerdown",e=>{
  drag={x:e.clientX,y:e.clientY,th:camT.th,ph:camT.ph,pan:e.shiftKey||e.button===2,tg:camT.tg.clone()};
  moved=0; canvas.classList.add("dragging"); canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove",e=>{
  if(!drag) return;
  const dx=e.clientX-drag.x, dy=e.clientY-drag.y; moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));
  if(drag.pan){
    const k=camT.r*0.0016;
    const right=new T.Vector3(Math.cos(drag.th),0,-Math.sin(drag.th));
    camT.tg.copy(drag.tg).addScaledVector(right,-dx*k).add(new T.Vector3(0,dy*k,0));
  }else{
    camT.th=drag.th-dx*0.007;
    camT.ph=Math.max(.18,Math.min(Math.PI-.18,drag.ph-dy*0.006));
  }
});
["pointerup","pointercancel"].forEach(ev=>canvas.addEventListener(ev,e=>{
  if(drag&&moved<6&&ev==="pointerup") pick(e);
  drag=null; canvas.classList.remove("dragging");
}));
canvas.addEventListener("contextmenu",e=>e.preventDefault());
canvas.addEventListener("wheel",e=>{
  e.preventDefault(); camT.r=Math.max(3.5,Math.min(70,camT.r*(1+Math.sign(e.deltaY)*0.12)));
},{passive:false});


/* ===================== 팔꿈치 근육 시뮬레이터 (실제 상지 GLB) =====================
   정밀 모델 › 팔(상지)의 Open3DModel 상지 GLB를 그대로 쓴다.
   - 위팔뼈 끝부분 모양에서 팔꿈치 관절 중심과 굽힘 축을 계산한다.
   - 아래팔·손의 뼈와 구조는 그 축을 중심으로 통째로 회전한다.
   - 팔꿈치를 가로지르는 근육·힘줄·신경·혈관은 정점마다 위팔/아래팔 가중치를 섞어 휘게 한다.
   - 위팔두갈래근·위팔근·위팔세갈래근은 각도와 활성도에 따라 근육 배 부분의 굵기·길이·색이 바뀐다.
   교육용 시각화이며, 근육 길이·두께 수치는 관절 각도에서 계산한 모식적 추정값이다. */
const ELBOW_MAX=145;
const EL_MUSCLES=[
 {key:"bicL",re:/^long head of biceps brachii$/i,group:"flex",ko:"상완이두근 장두 (위팔두갈래근 긴갈래)",en:"Biceps · long head",
  origin:"어깨뼈 관절위결절",insertion:"노뼈거친면",action:"팔꿈치 굽힘, 아래팔 뒤침"},
 {key:"bicS",re:/^short head of biceps brachii$/i,group:"flex",ko:"상완이두근 단두 (위팔두갈래근 짧은갈래)",en:"Biceps · short head",
  origin:"어깨뼈 부리돌기",insertion:"노뼈거친면",action:"팔꿈치 굽힘, 아래팔 뒤침"},
 {key:"brach",re:/^brachialis muscle$/i,group:"flex",ko:"상완근 (위팔근)",en:"Brachialis",
  origin:"위팔뼈 앞면 아래쪽 절반",insertion:"자뼈거친면",action:"팔꿈치 굽힘"},
 {key:"triLong",re:/^long head of triceps brachii$/i,group:"ext",ko:"상완삼두근 장두 (위팔세갈래근 긴갈래)",en:"Triceps · long head",
  origin:"어깨뼈 관절아래결절",insertion:"자뼈 팔꿈치머리",action:"팔꿈치 폄, 어깨 폄 보조"},
 {key:"triLat",re:/^lateral head of triceps brachii$/i,group:"ext",ko:"상완삼두근 외측두 (위팔세갈래근 가쪽갈래)",en:"Triceps · lateral head",
  origin:"위팔뼈 뒷면 위쪽",insertion:"자뼈 팔꿈치머리",action:"팔꿈치 폄"},
 {key:"triMed",re:/^medial head of triceps brachii$/i,group:"ext",ko:"상완삼두근 내측두 (위팔세갈래근 안쪽갈래)",en:"Triceps · medial head",
  origin:"위팔뼈 뒷면 아래쪽",insertion:"자뼈 팔꿈치머리",action:"팔꿈치 폄 (깊은 층)"}
];
const EL_RELAX=new T.Color("#cf8a7c").convertSRGBToLinear(), EL_CONTRACT=new T.Color("#7a0d18").convertSRGBToLinear();
const FOREARM_BONE=/^(radius|ulna|scaphoid|lunate( bone)?|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate|sesamoid_bones_of_hand)$|metacarpal|phalanx of .*finger$/i;
const realElbow={on:false,ready:false,failed:false,playing:false,angle:0,target:0,phase:0,speed:1,prev:0,velS:0,dir:0,hold:1,
  root:null,pivot:null,axis:null,armAxis:null,rigid:[],deform:[],muscles:[],drawn:-1,lastBounds:0,lastUI:0};

/* 공분산의 가장 큰 고유벡터(거듭제곱법) */
function elPCA(pts,exclude){
  const c=new T.Vector3(); pts.forEach(p=>c.add(p)); c.multiplyScalar(1/pts.length);
  let xx=0,xy=0,xz=0,yy=0,yz=0,zz=0;
  pts.forEach(p=>{const x=p.x-c.x,y=p.y-c.y,z=p.z-c.z; xx+=x*x;xy+=x*y;xz+=x*z;yy+=y*y;yz+=y*z;zz+=z*z;});
  let v=new T.Vector3(1,0.3,0.2);
  for(let i=0;i<60;i++){
    if(exclude) v.addScaledVector(exclude,-v.dot(exclude));
    v=new T.Vector3(xx*v.x+xy*v.y+xz*v.z, xy*v.x+yy*v.y+yz*v.z, xz*v.x+yz*v.y+zz*v.z).normalize();
  }
  if(exclude){ v.addScaledVector(exclude,-v.dot(exclude)).normalize(); }
  return {c:c,v:v};
}
/* 메시의 정점을 root 좌표로 꺼낸다(step 간격으로 표본 추출) */
function elPoints(o,step){
  const a=o.geometry.attributes.position, M=o.matrix, out=[];
  for(let i=0;i<a.count;i+=(step||1)) out.push(new T.Vector3(a.getX(i),a.getY(i),a.getZ(i)).applyMatrix4(M));
  return out;
}
function elCenter(list){
  const c=new T.Vector3(); let n=0;
  list.forEach(o=>elPoints(o,7).forEach(p=>{c.add(p);n++;}));
  return n?c.multiplyScalar(1/n):null;
}
/* 정밀 팔 모델(d-upper)의 손을 기구를 움켜쥔 모양으로 만든다 — 시뮬레이터가 켜져 있는 동안만 쓰고 끄면 원래 모양으로 되돌린다.
   쥐는 각도와 바가 지나는 점은 운동 동작과 같은 방법(exHand)으로 구하고, 손가락 뼈와 손가락을 지나는 힘줄·혈관·신경 정점을
   가장 가까운 손가락 마디에 붙여 함께 굽힌다(마디 경계 1 cm는 부드럽게 섞음). 손 모양은 동작 중에 바뀌지 않으므로 한 번만 계산한다. */
function elCurlHand(meshes,nm,isUL,sameSide,pivot){
  if(realElbow.curl!==undefined) return realElbow.curl;
  realElbow.curl=null;
  const bones=meshes.filter(o=>o.userData.ctx&&/^(scaphoid|lunate( bone)?|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate|sesamoid_bones_of_hand)$|metacarpal|phalanx of .*finger$/i.test(nm(o))&&!/of foot/i.test(nm(o))&&sameSide(o));
  const carp=bones.filter(o=>/^(scaphoid|lunate|capitate|hamate|trapezi|triquetrum)/i.test(nm(o)));
  if(carp.length<3) return null;
  const wrist=exAvg([].concat(...carp.map(o=>elPoints(o,3))));
  const H=exHand(bones,nm,{wrist:wrist,elbow:pivot}); if(!H||!H.gripA) return null;
  const rot=(c,k,a)=>new T.Matrix4().makeTranslation(c.x,c.y,c.z).multiply(new T.Matrix4().makeRotationAxis(k,deg(a))).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));
  const SEG={}, chains=[[2,"f2"],[3,"f3"],[4,"f4"],[5,"f5"]].map(([f,g])=>["p","m","d"].map(k=>g+k)).concat([["t1p","t1d"]]);
  chains.forEach(keys=>{ const A=keys[0]==="t1p"?H.gripA.t1:H.gripA[keys[0].slice(0,2)]; let M=new T.Matrix4(), par=null;
    keys.forEach((k,i)=>{ const b=H.bones[k]; M=M.clone().multiply(rot(b.c,b.k,A[i]));
      let L=0; H.pts[k].forEach(p=>{ L=Math.max(L,p.clone().sub(b.c).dot(b.v)); });
      SEG[k]={M:M,par:par,c:b.c,v:b.v,L:L}; par=k; }); });
  const keys=Object.keys(SEG), ss=t=>{ t=Math.min(1,Math.max(0,t)); return t*t*(3-2*t); };
  const box=new T.Box3(); keys.forEach(k=>H.pts[k].forEach(p=>box.expandByPoint(p))); box.expandByScalar(0.03);
  const v=new T.Vector3(), a=new T.Vector3(), b=new T.Vector3();
  const move=(p)=>{ /* p: 모델 좌표 → 굽힌 위치. 손가락에서 먼 점은 그대로 */
    if(!box.containsPoint(p)) return false;
    let best=null, bd=0.022;
    for(const k of keys){ const S=SEG[k]; const t=v.copy(p).sub(S.c).dot(S.v), tc=Math.min(S.L,Math.max(0,t)); const d=v.copy(S.c).addScaledVector(S.v,tc).distanceTo(p); if(d<bd){ bd=d; best=k; } }
    if(!best) return false;
    const S=SEG[best], t=v.copy(p).sub(S.c).dot(S.v), w=ss((t+0.006)/0.012);
    a.copy(p).applyMatrix4(S.M); if(w>=1){ p.copy(a); return true; }
    if(S.par) b.copy(p).applyMatrix4(SEG[S.par].M); else b.copy(p);
    p.copy(b).lerp(a,w); return true; };
  const out=[];
  meshes.forEach(o=>{
    const isBone=bones.indexOf(o)>=0&&/phalanx/i.test(nm(o));
    if(!isBone&&!(isUL(o)&&sameSide(o))) return;
    const g=o.geometry; if(!g.boundingBox) g.computeBoundingBox();
    if(!g.boundingBox.clone().applyMatrix4(o.matrix).intersectsBox(box)) return;
    const gc=g.clone(), pa=gc.attributes.position, Mi=o.matrix.clone().invert(); let n=0; const p=new T.Vector3();
    for(let i=0;i<pa.count;i++){ p.set(pa.getX(i),pa.getY(i),pa.getZ(i)).applyMatrix4(o.matrix); if(move(p)){ p.applyMatrix4(Mi); pa.setXYZ(i,p.x,p.y,p.z); n++; } }
    if(!n) return;
    gc.computeVertexNormals(); gc.computeBoundingBox(); gc.computeBoundingSphere();
    o.userData.geoOrig=o.geometry; o.userData.geoCurl=gc; out.push(o);
  });
  realElbow.curl={meshes:out,grip:H.grip.clone(),gk:H.gk.clone()};
  return realElbow.curl;
}
function elCurlSet(on){ const C=realElbow.curl; if(C) C.meshes.forEach(o=>{ o.geometry=on?o.userData.geoCurl:o.userData.geoOrig; }); }
function realElbowSetup(){
  const root=realCache["d-upper"]; if(!root) return false;
  if(realElbow.root===root&&realElbow.ready) return true;
  const meshes=[]; root.traverse(o=>{ if(o.isMesh) meshes.push(o); });
  const nm=o=>o.userData.anatomyName||"", grp=o=>(o.userData.anatomyGroup||"").toLowerCase();
  const isUL=o=>o.userData.anatomyFile==="upper-limb";
  const muscleMesh=EL_MUSCLES.map(d=>meshes.find(o=>isUL(o)&&d.re.test(nm(o))));
  if(muscleMesh.some(m=>!m)){ console.warn("[팔꿈치 시뮬레이터] 대상 근육 메시를 찾지 못했습니다"); return false; }
  const bicC=elCenter(muscleMesh.slice(0,2));
  const side=Math.sign(bicC.x)||1;
  const sameSide=o=>{ const c=elCenter([o]); return c&&Math.sign(c.x)===side; };
  const humerus=meshes.find(o=>o.userData.ctx&&/^humerus$/i.test(nm(o))&&sameSide(o));
  const foreBones=meshes.filter(o=>o.userData.ctx&&FOREARM_BONE.test(nm(o))&&!/of foot/i.test(nm(o))&&sameSide(o));
  const handC=elCenter(meshes.filter(o=>isUL(o)&&/^hand and wrist -/.test(grp(o))));
  if(!humerus||foreBones.length<2||!handC){ console.warn("[팔꿈치 시뮬레이터] 위팔뼈·아래팔뼈를 찾지 못했습니다"); return false; }

  /* 1) 위팔뼈 장축과 먼쪽 끝(도르래·작은머리) → 관절 중심 */
  const hp=elPoints(humerus,1), ha=elPCA(hp);
  const A=ha.v.clone(); if(A.dot(handC.clone().sub(ha.c))>0) A.negate();       /* A: 팔꿈치 → 어깨 방향 */
  let tip=Infinity; hp.forEach(p=>{tip=Math.min(tip,p.clone().sub(ha.c).dot(A));});
  const slab=hp.filter(p=>p.clone().sub(ha.c).dot(A)<tip+0.022);
  const pivot=new T.Vector3(); slab.forEach(p=>pivot.add(p)); pivot.multiplyScalar(1/slab.length);
  /* 2) 먼쪽 끝의 안쪽-가쪽 폭 방향 = 굽힘 축. 손이 이두근 쪽으로 오는 부호를 고른다 */
  const wide=hp.filter(p=>p.clone().sub(ha.c).dot(A)<tip+0.04);
  const K=elPCA(wide,A).v;
  const test=s=>handC.clone().sub(pivot).applyAxisAngle(K,s*deg(70)).add(pivot).distanceTo(bicC);
  if(test(-1)<test(1)) K.negate();
  const ant=bicC.clone().sub(pivot); ant.addScaledVector(A,-ant.dot(A)).normalize();  /* 앞쪽(굽힘쪽) 방향 */

  /* 손을 움켜쥔 모양으로 (분류·변형은 굽힌 손 모양으로 계산) */
  const curl=elCurlHand(meshes,nm,isUL,sameSide,pivot); elCurlSet(true);
  /* 3) 구조 분류: 고정 / 아래팔과 함께 회전 / 정점 단위로 휘어짐 */
  const B=0.018, rigid=[], deform=[];
  const sOf=p=>{const d=p.clone().sub(pivot); return d.dot(A)+0.6*Math.min(0,d.dot(ant));};
  foreBones.forEach(o=>rigid.push({o:o,base:o.matrix.clone()}));
  meshes.forEach(o=>{
    if(!isUL(o)) return;
    const g=grp(o), mi=muscleMesh.indexOf(o);
    if(mi<0&&!/^(arm|forearm|hand and wrist) -/.test(g)) return;
    const pts=elPoints(o,1); let lo=Infinity,hi=-Infinity;
    pts.forEach(p=>{const s=sOf(p); lo=Math.min(lo,s); hi=Math.max(hi,s);});
    if(mi<0&&lo>B) return;                                             /* 팔꿈치 위쪽에만 있는 구조 */
    if(mi<0&&hi<-B){ rigid.push({o:o,base:o.matrix.clone()}); return; } /* 아래팔·손에만 있는 구조 */
    const dd=elMakeDeform(o,pts,sOf,B,mi>=0?EL_MUSCLES[mi]:null); if(o.userData.geoOrig) dd.geo0=o.userData.geoOrig; deform.push(dd);
  });
  /* 4) 손에 쥔 덤벨 — 손잡이는 굽힘 축과 나란히, 손바닥 앞쪽에. 아래팔과 함께 회전한다 */
  if(!realElbow.db){
    const gm=new T.MeshStandardMaterial({color:new T.Color("#3b3f45").convertSRGBToLinear(),roughness:.38,metalness:.6,envMapIntensity:.7});
    const hm=new T.MeshStandardMaterial({color:new T.Color("#8d939b").convertSRGBToLinear(),roughness:.3,metalness:.8,envMapIntensity:.8});
    const hd=new T.CylinderGeometry(.0135,.0135,.13,24), pl=new T.CylinderGeometry(.048,.048,.032,6), cap=new T.CylinderGeometry(.03,.03,.012,24);
    const geoP=mergeGeos([xf(pl,[0,.081,0]),xf(pl,[0,-.081,0]),xf(cap,[0,.103,0]),xf(cap,[0,-.103,0])]);
    realElbow.db=[new T.Mesh(hd,hm),new T.Mesh(geoP,gm)];
  }
  {
    const grip=curl?curl.grip.clone():handC.clone().addScaledVector(ant,.016).addScaledVector(A,-.012);
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),(curl?curl.gk:K).clone().normalize());
    realElbow.dbBase=new T.Matrix4().compose(grip,q,new T.Vector3(1,1,1));
    realElbow.db.forEach(m=>{ m.matrixAutoUpdate=false; m.castShadow=true; m.userData.isRight=true; m.userData.dumbbell=true; });
  }
  realElbow.root=root; realElbow.pivot=pivot; realElbow.axis=K; realElbow.armAxis=A;
  realElbow.rigid=rigid; realElbow.deform=deform;
  realElbow.muscles=EL_MUSCLES.map((d,i)=>{
    const o=muscleMesh[i], m=o.userData.mat0||o.material;
    return {def:d,o:o,sid:o.userData.id,mat:m,color0:m.color.clone(),act:0,len:1,girth:1};
  });
  realElbow.ready=true; realElbow.drawn=-1;
  return true;
}
function elMakeDeform(o,pts,sOf,B,muscle){
  const base=o.matrix.clone(), geo0=o.geometry;
  const geo=geo0.clone(); geo.applyMatrix4(base);
  if(!geo.attributes.normal) geo.computeVertexNormals();
  const n=pts.length, P0=Float32Array.from(geo.attributes.position.array), N0=Float32Array.from(geo.attributes.normal.array);
  const W=new Float32Array(n);
  for(let i=0;i<n;i++){ const t=Math.min(1,Math.max(0,(B-sOf(pts[i]))/(2*B))); W[i]=t*t*(3-2*t); }
  const d={o:o,base:base,geo0:geo0,geo:geo,P0:P0,N0:N0,W:W,muscle:muscle};
  if(muscle){
    /* 근육 배(가운데)만 굵어지고 양 끝(힘줄 부착부)은 제자리에 있도록 정점마다 변형 방향을 미리 계산 */
    const pca=elPCA(pts), M=pca.v, C=pca.c; let a0=Infinity,a1=-Infinity;
    pts.forEach(p=>{const a=p.clone().sub(C).dot(M); a0=Math.min(a0,a); a1=Math.max(a1,a);});
    const DA=new Float32Array(n*3), DR=new Float32Array(n*3);
    for(let i=0;i<n;i++){
      const v=pts[i].clone().sub(C), a=v.dot(M), u=(a-a0)/((a1-a0)||1);
      const bump=Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u))),0.9);
      const r=v.clone().addScaledVector(M,-a);
      DA[i*3]=M.x*a*bump; DA[i*3+1]=M.y*a*bump; DA[i*3+2]=M.z*a*bump;
      DR[i*3]=r.x*bump; DR[i*3+1]=r.y*bump; DR[i*3+2]=r.z*bump;
    }
    d.DA=DA; d.DR=DR; d.lenK=1; d.girth=1;
  }
  return d;
}
function elSwap(on){
  const E=realElbow; elCurlSet(on);
  if(E.db){ E.rigid=E.rigid.filter(r=>!r.o.userData.dumbbell);
    E.db.forEach(m=>{ if(on){ E.root.add(m); m.matrix.copy(E.dbBase); E.rigid.push({o:m,base:E.dbBase.clone()}); }
      else if(m.parent) m.parent.remove(m); }); }
  realElbow.deform.forEach(d=>{
    d.o.geometry=on?d.geo:d.geo0;
    d.o.matrix.copy(on?new T.Matrix4():d.base); d.o.matrixAutoUpdate=false;
    d.o.frustumCulled=!on;
  });
  if(!on){
    realElbow.rigid.forEach(r=>{r.o.matrix.copy(r.base);});
    realElbow.muscles.forEach(m=>m.mat.color.copy(m.color0));
  }
}
/* 각도·근육 상태를 메시에 반영 */
function elApply(){
  const th=deg(realElbow.angle), p=realElbow.pivot, K=realElbow.axis;
  const R=new T.Matrix4().makeRotationAxis(K,th);
  const M=new T.Matrix4().makeTranslation(p.x,p.y,p.z).multiply(R).multiply(new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z));
  realElbow.rigid.forEach(r=>r.o.matrix.multiplyMatrices(M,r.base));
  const kx=K.x,ky=K.y,kz=K.z, c1=Math.cos(th), s1=Math.sin(th);
  realElbow.deform.forEach(d=>{
    const P=d.geo.attributes.position.array, N=d.geo.attributes.normal.array, P0=d.P0, N0=d.N0, W=d.W, n=W.length;
    const lk=d.muscle?d.lenK-1:0, gk=d.muscle?gVis(d.girth):0, DA=d.DA, DR=d.DR;
    for(let i=0;i<n;i++){
      const j=i*3, w=W[i];
      let x=P0[j],y=P0[j+1],z=P0[j+2];
      if(DA){ x+=DA[j]*lk+DR[j]*gk; y+=DA[j+1]*lk+DR[j+1]*gk; z+=DA[j+2]*lk+DR[j+2]*gk; }
      if(w<=0||th===0){ P[j]=x;P[j+1]=y;P[j+2]=z; N[j]=N0[j];N[j+1]=N0[j+1];N[j+2]=N0[j+2]; continue; }
      let c=c1,s=s1; if(w<1){ const a=th*w; c=Math.cos(a); s=Math.sin(a); }
      const vx=x-p.x, vy=y-p.y, vz=z-p.z, kd=(kx*vx+ky*vy+kz*vz)*(1-c);
      P[j]  =p.x+vx*c+(ky*vz-kz*vy)*s+kx*kd;
      P[j+1]=p.y+vy*c+(kz*vx-kx*vz)*s+ky*kd;
      P[j+2]=p.z+vz*c+(kx*vy-ky*vx)*s+kz*kd;
      const nx=N0[j],ny=N0[j+1],nz=N0[j+2], nd=(kx*nx+ky*ny+kz*nz)*(1-c);
      N[j]  =nx*c+(ky*nz-kz*ny)*s+kx*nd;
      N[j+1]=ny*c+(kz*nx-kx*nz)*s+ky*nd;
      N[j+2]=nz*c+(kx*ny-ky*nx)*s+kz*nd;
    }
    d.geo.attributes.position.needsUpdate=true; d.geo.attributes.normal.needsUpdate=true;
  });
}
function elBounds(){
  realElbow.deform.forEach(d=>{d.geo.computeBoundingSphere(); d.geo.computeBoundingBox();});
}
function elRefreshUI(){
  renderSimPick();
  const on=realElbow.on;
  document.getElementById("realisticNote").hidden=!(on||squat.on||bend.on||pull.on);
  if(on) document.getElementById("realisticNote").textContent="팔꿈치 근육 시뮬레이터 · 실제 상지 GLB";
  document.getElementById("realElbow").setAttribute("aria-pressed",on+"");
  document.getElementById("jointPanel").classList.toggle("on",on);
  document.getElementById("elbowcard").hidden=!on;
  document.getElementById("jointPlay").textContent=realElbow.playing?"Ⅱ 일시정지":"▶ 자동 움직임";
  document.getElementById("jointPlay").setAttribute("aria-pressed",realElbow.playing+"");
}
function elSetHash(on){
  try{ history.replaceState(null,"",on?"#elbow":location.pathname+location.search); }catch(e){}
}
function startRealElbow(){
  if(realElbow.on) return;
  if(pull.on) stopPull();
  realElbow.on=true; realElbow.failed=false;
  realElbow.playing=!reduce; realElbow.angle=0; realElbow.target=0; realElbow.phase=0; realElbow.prev=0; realElbow.velS=0;
  if(sysId!=="d-upper"||(mode!=="learn"&&mode!=="move")){ sysId="d-upper"; if(mode!=="move") mode="learn"; sel=null; quiz.q=null; moveState.playing=false;
    document.getElementById("listcard").hidden=false; refresh(true); }
  elRefreshUI(); elSetHash(true);
  document.getElementById("jointHint").textContent="실제 상지 모델을 불러오는 중…";
  const wait=()=>{
    if(!realElbow.on) return;
    if(REAL_VIEWS["d-upper"].failed||!GLB_OK){ elFail("실제 상지 모델을 불러오지 못해 시뮬레이터를 실행할 수 없습니다."); return; }
    if(!realCache["d-upper"]){ setTimeout(wait,150); return; }
    if(!realElbowSetup()){ elFail("모델에서 팔꿈치 구조를 찾지 못했습니다."); return; }
    elSwap(true); realElbow.drawn=-1; elApply(); elBounds(); mirrorBuild(realElbow.root);
    document.getElementById("jointHint").textContent="슬라이더로 각도를 바꾸거나 자동 움직임을 재생하세요. 시뮬레이터 표에서 근육 이름을 누르면 설명이 나타납니다.";
    elBuildRows();
    const pw=realElbow.pivot.clone().applyMatrix4(realElbow.root.matrixWorld);
    flyTo(new T.Vector3(0,0.9,0).applyMatrix4(realElbow.root.matrixWorld),34,-0.55,1.45);   /* 전신 */
  };
  wait();
}
function elFail(msg){
  realElbow.failed=true; realElbow.playing=false;
  document.getElementById("jointHint").textContent=msg;
  elRefreshUI();
}
function stopRealElbow(){
  if(!realElbow.on) return;
  realElbow.on=false; realElbow.playing=false;
  mirrorClear();
  if(realElbow.ready){ elSwap(false); elBounds(); }
  elRefreshUI(); elSetHash(false);
}
function toggleRealElbow(){ if(realElbow.on) stopRealElbow(); else startRealElbow(); }
function setRealElbowAngle(v){
  if(!realElbow.on) startRealElbow();
  realElbow.target=Math.max(0,Math.min(ELBOW_MAX,Number(v)||0));
  if(realElbow.playing){ realElbow.playing=false; elRefreshUI(); }
}
function elBuildRows(){
  const rows=document.getElementById("elRows"); let g="";
  rows.innerHTML=realElbow.muscles.map(m=>{
    const head=m.def.group!==g?'<tr class="el-grp"><td colspan="5">'+(m.def.group==="flex"?"굽힘근 · Flexors":"폄근 · Extensors")+"</td></tr>":"";
    g=m.def.group;
    return head+'<tr data-sid="'+m.sid+'"><td><button class="el-name" type="button"><span class="el-sw"></span><span><b>'+nm(m.def)
      +'</b><i translate="no">'+nm2(m.def)+'</i></span></button></td><td><span class="el-state r">이완</span></td>'
      +'<td><span class="el-bar"><i></i></span></td><td class="el-num el-gir">100%</td><td class="el-num el-len">100%</td></tr>';
  }).join("");
  realElbow.muscles.forEach(m=>{
    const tr=rows.querySelector('tr[data-sid="'+CSS.escape(m.sid)+'"]');
    m.ui={sw:tr.querySelector(".el-sw"),st:tr.querySelector(".el-state"),bar:tr.querySelector(".el-bar i"),gir:tr.querySelector(".el-gir"),len:tr.querySelector(".el-len")};
    tr.querySelector(".el-name").onclick=()=>{ if(sel!==m.sid) select(m.sid); };
    tr.querySelector(".el-name").title=m.def.ko+" — 기시: "+m.def.origin+" · 정지: "+m.def.insertion+" · 작용: "+m.def.action;
  });
}
const EL_FLEX="상완이두근 (위팔두갈래근) · 상완근 (위팔근)", EL_EXT="상완삼두근 (위팔세갈래근)";
function elUpdatePanel(){
  const a=realElbow.angle, dir=realElbow.dir;
  document.getElementById("jointAngle").textContent=Math.round(a)+"°";
  document.getElementById("elDeg").textContent=Math.round(a);
  document.getElementById("elDegNote").textContent=a<5?"완전 폄":a>140?"완전 굽힘":a<90?"부분 굽힘":"깊은 굽힘";
  const ph=document.getElementById("elPhase"), en=document.getElementById("elPhaseEn");
  const ag=document.getElementById("elAgonist"), an=document.getElementById("elAntagonist");
  if(dir>0){ ph.textContent="덤벨 들어 올리기 (굽힘)"; en.textContent="CONCENTRIC";
    ag.innerHTML=EL_FLEX+"<small>단축성 수축 · 짧아지고 두꺼워지며 덤벨을 들어 올림</small>"; an.innerHTML=EL_EXT+"<small>이완 · 길이가 늘어나는 중</small>"; }
  else if(dir<0){ ph.textContent="덤벨 천천히 내리기 (폄)"; en.textContent="ECCENTRIC";
    ag.innerHTML=EL_FLEX+"<small>신장성 수축 · 길어지면서도 힘을 내 덤벨이 천천히 내려가게 함 (펴는 힘은 중력) · 두께가 서서히 얇아짐</small>"; an.innerHTML=EL_EXT+"<small>거의 이완 · 길이가 줄어드는 중</small>"; }
  else if(a>8){ ph.textContent="정지 · 덤벨 버티기"; en.textContent="ISOMETRIC";
    ag.innerHTML=EL_FLEX+"<small>등척성 수축 · 길이 변화 없이 덤벨 무게를 버팀 · 두꺼운 상태 유지</small>"; an.innerHTML=EL_EXT+"<small>이완</small>"; }
  else { ph.textContent="정지 · 팔을 내리고 덤벨 들기"; en.textContent="REST";
    ag.innerHTML=EL_FLEX+"<small>거의 이완 · 덤벨이 팔꿈치를 돌리는 힘이 거의 없음</small>"; an.innerHTML=EL_EXT+"<small>이완</small>"; }
  ph.dataset.dir=dir;
  realElbow.muscles.forEach(m=>{
    if(!m.ui) return;
    const hex="#"+m.mat.color.clone().convertLinearToSRGB().getHexString();
    m.ui.st.textContent=actLabel(m.act,m.cmode); m.ui.st.className=actClass(m.act);
    m.ui.bar.style.width=Math.round(m.act*100)+"%"; m.ui.bar.style.background=hex; m.ui.sw.style.background=hex;
    m.ui.gir.textContent=girTxt(m.girth);
    /* 길이 칸에 변화 방향(▼ 짧아지는 중 / ▲ 길어지는 중)을 함께 표시 */
    const dl=m.prevLen==null?0:m.len-m.prevLen; m.prevLen=m.len;
    m.trend=Math.abs(dl)>1e-5?(dl<0?" ▼":" ▲"):(dir===0?"":(m.trend||""));
    m.ui.len.textContent=Math.round(m.len*100)+"%"+m.trend;
    m.ui.len.title=m.trend===" ▼"?"짧아지는 중":m.trend===" ▲"?"길어지는 중":"";
  });
}
/* ===== 수축 종류에 따른 근육 배 굵기 (모든 동작 시뮬레이터 공통) =====
   근육 자신의 길이 변화 속도로 수축 종류를 가른다.
   · 단축성(짧아지며 힘): 부피가 일정하므로 양끝이 모이며 근육 배가 빠르게 볼록해진다
   · 등척성(길이 그대로 힘): 근섬유가 밀착해 단단해진 채 두꺼운 상태가 유지된다
   · 신장성(늘어나며 힘): 힘은 들어가지만 고무줄처럼 늘어나 두께가 서서히 얇아진다
   · 이완: 힘이 빠져 원래보다 약간 가늘어진다 */
const CM_KO={conc:"단축성",iso:"등척성",ecc:"신장성",relax:"이완"};
/* 근육 상태 표시: 활성도 0.4 이상은 수축, 0.15~0.4는 '약한 수축', 그 아래만 이완으로 보여 준다.
   (협력근·안정근은 중간 정도로 일하므로 예전 0.4~0.45 단일 기준에서는 '이완'으로 잘못 표시되었음) */
const ACT_ON=0.4, ACT_WEAK=0.15;
function actLabel(act,mode){ const m=CM_KO[mode==="relax"||!mode?"iso":mode]; return act>=ACT_ON?m:act>=ACT_WEAK?"약한 "+m:"이완"; }
function actClass(act){ return "el-state "+(act>=ACT_ON?"c":act>=ACT_WEAK?"w":"r"); }
/* 굵기는 '원래 모델 대비 변화량'으로 보여 준다 (+30% / −8%). 100%를 넘는 숫자가 활성도로 오해되지 않게 함 */
function girTxt(g){ const v=Math.round((g-1)*100); return (v>0?"+":v<0?"−":"±")+Math.abs(v)+"%"; }
/* 화면에 보이는 굵기 변화 배율: 수축해 굵어지는 쪽만 1.8배로 크게 보여 준다(이완 시 가늘어지는 쪽과 표에 쓰는 % 숫자는 그대로) */
const GIRTH_VIS=1.8;
function gVis(g){ const k=(g||1)-1; return k>0?k*GIRTH_VIS:k; }
function contractGirth(m,s,thr,force){
  const len=m.len||1, v=m.gPrevLen==null?0:(len-m.gPrevLen)/Math.max(s,1e-3); m.gPrevLen=len;
  m.gVel=(m.gVel||0)+(v-(m.gVel||0))*(1-Math.exp(-s*8));
  const a=m.act||0, vol=Math.min(1.14,Math.max(.88,1/Math.sqrt(len)));
  let tgt,rate,mode;
  if(a<=(thr===undefined?.4:thr)){ mode="relax"; tgt=vol*(.86+.3*a); rate=4; }
  else if(force==="conc"||(!force&&m.gVel<-.006)){ mode="conc"; tgt=vol*(.86+.68*a); rate=6; }
  else if(force==="ecc"||(!force&&m.gVel>.006)){ mode="ecc"; tgt=Math.pow(1/len,.9)*(.9+.2*a); rate=1.5; }
  else { mode="iso"; tgt=vol*(.88+.62*a); rate=3; }
  m.cmode=mode; tgt=Math.min(1.5,Math.max(.8,tgt));
  const g0=m.girth||1; m.girth=g0+(tgt-g0)*(1-Math.exp(-s*rate));
  return Math.abs(m.girth-g0)>.0015;
}
function elTick(dt){
  const E=realElbow; if(!E.on) return;
  const s=Math.min(.05,Math.max(.001,dt/1000));
  if(E.playing){ E.phase+=s*E.speed*(Math.PI*2/4.4); E.angle=(ELBOW_MAX/2)*(1-Math.cos(E.phase));
    document.getElementById("jointSlider").value=E.angle.toFixed(0); }
  else E.angle+=(E.target-E.angle)*(1-Math.exp(-s*10));
  const vel=(E.angle-E.prev)/s; E.prev=E.angle;
  E.velS+=(vel-E.velS)*(1-Math.exp(-s*8));
  E.dir=E.velS>4?1:E.velS<-4?-1:0;
  E.hold=E.dir!==0?E.dir:(E.angle>15?1:-1);
  if(!E.ready) return;
  /* 활성도 목표 (덤벨 컬): 위팔이 수직이므로 덤벨 무게가 팔꿈치를 펴려는 힘은 sin(각도)에 비례(90°에서 최대).
     올릴 때 굽힘근 단축성, 내릴 때 굽힘근 신장성(펴는 힘은 중력), 멈추면 굽힘근 등척성. 삼두근은 거의 이완 */
  const p=E.angle/ELBOW_MAX, Lt=Math.sin(deg(Math.min(90,E.angle))); let fT,eT;
  if(E.dir>0){ fT=.6+.38*Lt; eT=.07; }
  else if(E.dir<0){ fT=.5+.3*Lt; eT=.05; }
  else if(E.angle>8){ fT=.48+.36*Lt; eT=.07; }
  else { fT=.16; eT=.05; }
  const k=1-Math.exp(-s*5); let changed=Math.abs(E.angle-E.drawn)>.05;
  E.muscles.forEach(m=>{
    const tgt=m.def.group==="flex"?fT:eT, before=m.act;
    m.act+=(tgt-m.act)*k; if(Math.abs(m.act-before)>.002) changed=true;
    /* 근육-힘줄 길이의 모식 추정: 굽힘근은 굽힐수록 짧아지고, 폄근은 길어진다 (중간 각도에서 100%) */
    m.len=m.def.group==="flex"?1.1-0.25*p:0.93+0.17*p;
    m.mat.color.copy(EL_RELAX).lerp(EL_CONTRACT,Math.min(1,m.act*1.1));
  });
  /* 굵기: 수축 종류(단축성·등척성·신장성·이완)에 따라 — contractGirth 참고 */
  E.muscles.forEach(m=>{ if(contractGirth(m,s,.45)) changed=true; });
  if(changed){
    E.deform.forEach(d=>{ if(!d.muscle) return; const m=E.muscles.find(x=>x.o===d.o);
      d.lenK=1+(m.len-1)*0.8; d.girth=m.girth; });
    elApply(); E.drawn=E.angle;
  }
  const now=performance.now();
  if(now-E.lastUI>90){ elUpdatePanel(); E.lastUI=now; }
  if(changed&&now-E.lastBounds>400){ elBounds(); E.lastBounds=now; }
}
document.getElementById("jointSlider").addEventListener("input",e=>setRealElbowAngle(e.target.value));
document.getElementById("jointReset").addEventListener("click",()=>setRealElbowAngle(0));
document.getElementById("jointClose").addEventListener("click",stopRealElbow);
document.getElementById("jointPlay").addEventListener("click",()=>{
  if(!realElbow.on){ startRealElbow(); return; }
  realElbow.playing=!realElbow.playing;
  if(realElbow.playing){ const c=Math.min(1,Math.max(-1,1-realElbow.angle/(ELBOW_MAX/2))); realElbow.phase=Math.acos(c); }
  else realElbow.target=realElbow.angle;
  elRefreshUI();
});
document.querySelectorAll("#jointSpeed button").forEach(b=>b.addEventListener("click",()=>{
  realElbow.speed=+b.dataset.s;
  document.querySelectorAll("#jointSpeed button").forEach(x=>x.setAttribute("aria-pressed",(x===b)+""));
}));

/* ===================== 앉았다 일어서기 시뮬레이터 (실제 하지 GLB) =====================
   정밀 모델 › 다리(하지)의 Open3DModel 하지 GLB와 반투명 뼈대를 쓴다.
   - 넙다리뼈·목말뼈 모양에서 엉덩관절·무릎관절·발목관절 중심과 굽힘 축을 계산한다.
   - 발은 바닥에 고정하고, 종아리 → 넙다리 → 골반·몸통 순서로 관절을 이어 회전한다(사슬 운동).
   - 근육·힘줄·신경·혈관은 정점마다 관절 근처에서 위아래 분절의 회전을 섞어 자연스럽게 휜다.
   - 넙다리네갈래근·큰볼기근 등은 동작 단계와 활성도에 따라 근육 배의 굵기·길이·색이 바뀐다.
   교육용 시각화이며, 관절 각도와 근육 길이·굵기 수치는 모식적 추정값이다. */
const SQ_MUSCLES=[
 {key:"quad",ko:"대퇴사두근 (넙다리네갈래근)",en:"Quadriceps femoris",re:/^(rectus femoris|vastus (lateralis|medialis|intermedius) muscle)$/i,
  origin:"엉덩뼈(대퇴직근[넙다리곧은근])·넙다리뼈 몸통(넓은근 세 갈래)",insertion:"무릎뼈를 거쳐 정강뼈거친면",action:"무릎 폄 (대퇴직근[넙다리곧은근]은 엉덩관절 굽힘도)"},
 {key:"glute",ko:"대둔근 (큰볼기근)",en:"Gluteus maximus",re:/^gluteus maximus muscle$/i,
  origin:"엉덩뼈 뒷면·엉치뼈·꼬리뼈",insertion:"넙다리뼈 볼기근거친면·엉덩정강근막띠",action:"엉덩관절 폄 (일어설 때 핵심)"},
 {key:"ham",ko:"슬굴곡근 (넙다리뒤근육)",en:"Hamstrings",re:/^((long|short) head of biceps femoris|semitendinosus muscle|semimembranosus muscle)$/i,
  origin:"궁둥뼈결절 (두갈래근 짧은갈래는 넙다리뼈)",insertion:"종아리뼈머리·정강뼈 안쪽",action:"무릎 굽힘, 엉덩관절 폄"},
 {key:"calf",ko:"하퇴삼두근 (종아리세갈래근)",en:"Triceps surae",re:/^((medial|lateral) head of gastrocnemius|soleus muscle)$/i,
  origin:"넙다리뼈 관절융기(비복근[장딴지근])·정강뼈와 종아리뼈(가자미근)",insertion:"발꿈치힘줄을 거쳐 발꿈치뼈",action:"발목 발바닥굽힘, 선 자세 유지"},
 {key:"tib",ko:"전경골근 (앞정강근)",en:"Tibialis anterior",re:/^tibialis anterior muscle$/i,
  origin:"정강뼈 가쪽면",insertion:"안쪽쐐기뼈·첫째 발허리뼈",action:"발목 발등굽힘, 정강이를 앞으로 당김"},
 {key:"ilio",ko:"장요근 (엉덩허리근)",en:"Iliopsoas",re:/^(iliacus muscle|psoas major)$/i,
  origin:"허리뼈·엉덩뼈오목",insertion:"넙다리뼈 작은돌기",action:"엉덩관절 굽힘"}
];
const SQ_FOOT=/^(calcaneus|talus|cuboid bone|navicular bone|(medial|intermediate|lateral) cuneiform bone)$|metatarsal|of foot/i;
const SQ_SHANK=/^(tibia|fibula)$/i, SQ_THIGH=/^(femur|patella)$/i;
const squat={on:false,ready:false,failed:false,playing:false,p:0,target:0,phase:0,speed:1,prev:0,velS:0,dir:0,
  root:null,J:null,axis:null,rigid:[],deform:[],groups:[],chair:null,drawn:-1,lastBounds:0,lastUI:0,ang:{K:0,A:0,L:0,H:0}};
/* 앉은 정도 p(0=선 자세, 1=의자에 앉은 자세)에서 관절 각도(도) */
function sqAngles(p){
  const K=100*p, A=10*p, L=18*p+28*Math.sin(Math.PI*p);
  return {K:K,A:A,L:L,H:(K-A)+L};
}
function sqSetup(){
  const root=realCache["d-lower"]; if(!root) return false;
  if(squat.root===root&&squat.ready) return true;
  const meshes=[]; root.traverse(o=>{ if(o.isMesh) meshes.push(o); });
  const nm=o=>o.userData.anatomyName||"";
  const bone=re=>meshes.find(o=>o.userData.ctx&&re.test(nm(o)));
  const femur=bone(/^femur$/i), patella=bone(/^patella$/i), talus=bone(/^talus$/i);
  if(!femur||!patella||!talus){ console.warn("[앉았다 일어서기] 넙다리뼈·무릎뼈·목말뼈를 찾지 못했습니다"); return false; }
  const side=Math.sign(elCenter([femur]).x)||1;
  /* 넙다리뼈 장축(위쪽 방향) */
  const fp=elPoints(femur,1), fa=elPCA(fp), Af=fa.v.clone(); if(Af.y<0) Af.negate();
  let top=-Infinity,bot=Infinity; fp.forEach(p=>{const s=p.clone().sub(fa.c).dot(Af); top=Math.max(top,s); bot=Math.min(bot,s);});
  /* 엉덩관절: 넙다리뼈 위쪽 끝에서 가장 안쪽(넙다리뼈머리) 부분의 중심 */
  const up=fp.filter(p=>p.clone().sub(fa.c).dot(Af)>top-0.09);
  let med=-Infinity; up.forEach(p=>{med=Math.max(med,-side*p.x);});
  const head=up.filter(p=>-side*p.x>med-0.03);
  const hip=new T.Vector3(); head.forEach(p=>hip.add(p)); hip.multiplyScalar(1/head.length); hip.x+=side*0.012;
  /* 무릎관절: 넙다리뼈 아래쪽 끝(관절융기) 중심, 그 폭 방향이 굽힘 축 */
  const cond=fp.filter(p=>p.clone().sub(fa.c).dot(Af)<bot+0.045);
  const knee=new T.Vector3(); cond.forEach(p=>knee.add(p)); knee.multiplyScalar(1/cond.length);
  const K=elPCA(cond,Af).v;
  const ant=elCenter([patella]).sub(knee); ant.addScaledVector(Af,-ant.dot(Af)).normalize();
  if(new T.Vector3(0,1,0).applyAxisAngle(K,deg(10)).dot(ant)<0) K.negate();   /* +각도 = 위쪽이 앞으로 기울어짐 */
  const ankle=elCenter([talus]).add(new T.Vector3(0,0.008,0));
  squat.J={hip:hip,knee:knee,ankle:ankle}; squat.axis=K; squat.ant=ant;

  /* 반투명 뼈대: 발은 고정, 정강·종아리뼈는 종아리, 넙다리·무릎뼈는 넙다리, 나머지는 골반·몸통과 함께 */
  const rigid=[];
  meshes.forEach(o=>{
    if(!o.userData.ctx) return;
    const n=nm(o); let seg=3;
    if(SQ_FOOT.test(n)) seg=0; else if(SQ_SHANK.test(n)) seg=1; else if(SQ_THIGH.test(n)) seg=2;
    if(seg===0) return;
    rigid.push({o:o,base:o.matrix.clone(),seg:seg});
  });
  /* 하지 GLB 구조: 정점마다 (관절, 가중치)를 정한다 */
  const thighUp=hip.clone().sub(knee).normalize(), legUp=hip.clone().sub(ankle).normalize(), V=new T.Vector3(0,1,0);
  const Bh=0.045,Bk=0.035,Ba=0.025;
  const sm=t=>{t=Math.min(1,Math.max(0,t)); return t*t*(3-2*t);};
  const jw=p=>{
    const sh=p.clone().sub(hip).dot(thighUp);  if(sh>-Bh) return [0,sm((sh+Bh)/(2*Bh))];
    const sk=p.clone().sub(knee).dot(legUp);   if(sk>-Bk) return [1,sm((sk+Bk)/(2*Bk))];
    const sa=p.clone().sub(ankle).dot(V);      return [2,sm((sa+Ba)/(2*Ba))];
  };
  const deform=[];
  const groupOf=n=>SQ_MUSCLES.findIndex(g=>g.re.test(n));
  meshes.forEach(o=>{
    if(o.userData.anatomyFile!=="lower-limb") return;
    const gi=groupOf(nm(o));
    deform.push(sqMakeDeform(o,jw,gi>=0?SQ_MUSCLES[gi]:null));
  });
  squat.rigid=rigid; squat.deform=deform; squat.root=root;
  squat.groups=SQ_MUSCLES.map(g=>{
    const ms=deform.filter(d=>d.muscle===g);
    const mats=[...new Set(ms.map(d=>d.o.userData.mat0||d.o.material))];
    return {def:g,meshes:ms,mats:mats,color0:mats.map(m=>m.color.clone()),sid:ms.length?ms[0].o.userData.id:null,act:0,len:1,girth:1};
  }).filter(g=>g.meshes.length);
  /* 의자: 앉은 자세(p=1)일 때 엉덩이 아래에 오도록 둔다 */
  const M1=sqMatrices(sqAngles(1)), hipSeat=hip.clone().applyMatrix4(M1.t);
  let floor=Infinity; meshes.forEach(o=>{ if(o.userData.ctx&&SQ_FOOT.test(nm(o))) elPoints(o,9).forEach(p=>{floor=Math.min(floor,p.y);}); });
  squat.chair=sqChair(hipSeat,floor,side,ant);
  squat.ready=true; squat.drawn=-1;
  return true;
}
function sqMakeDeform(o,jw,muscle){
  const base=o.matrix.clone(), geo0=o.geometry, geo=geo0.clone(); geo.applyMatrix4(base);
  if(!geo.attributes.normal) geo.computeVertexNormals();
  const pa=geo.attributes.position, n=pa.count, P0=Float32Array.from(pa.array), N0=Float32Array.from(geo.attributes.normal.array);
  const JI=new Uint8Array(n), W=new Float32Array(n), pts=[];
  for(let i=0;i<n;i++){ const p=new T.Vector3(P0[i*3],P0[i*3+1],P0[i*3+2]); pts.push(p); const r=jw(p); JI[i]=r[0]; W[i]=r[1]; }
  const d={o:o,base:base,geo0:geo0,geo:geo,P0:P0,N0:N0,JI:JI,W:W,muscle:muscle,lenK:1,girth:1};
  if(muscle){
    const pca=elPCA(pts), M=pca.v, C=pca.c; let a0=Infinity,a1=-Infinity;
    pts.forEach(p=>{const a=p.clone().sub(C).dot(M); a0=Math.min(a0,a); a1=Math.max(a1,a);});
    const DA=new Float32Array(n*3), DR=new Float32Array(n*3);
    for(let i=0;i<n;i++){
      const v=pts[i].clone().sub(C), a=v.dot(M), u=(a-a0)/((a1-a0)||1);
      const bump=Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u))),0.9), r=v.clone().addScaledVector(M,-a);
      DA[i*3]=M.x*a*bump; DA[i*3+1]=M.y*a*bump; DA[i*3+2]=M.z*a*bump;
      DR[i*3]=r.x*bump; DR[i*3+1]=r.y*bump; DR[i*3+2]=r.z*bump;
    }
    d.DA=DA; d.DR=DR;
  }
  return d;
}
function sqChair(hipSeat,floor,side,ant){
  const g=new T.Group();
  const m=new T.MeshStandardMaterial({color:new T.Color("#8fa4b2").convertSRGBToLinear(),roughness:.8,metalness:0,transparent:true,opacity:.28,depthWrite:false});
  const seatY=hipSeat.y-0.11, w=0.46, dpt=0.42, th=0.035;
  const fwd=new T.Vector3(ant.x,0,ant.z).normalize(), cx=0, c=new T.Vector3(cx,0,hipSeat.z).addScaledVector(fwd,0.05);
  const box=(sx,sy,sz,x,y,z)=>{ const b=new T.Mesh(new T.BoxGeometry(sx,sy,sz),m); b.position.set(x,y,z); b.rotation.y=Math.atan2(fwd.x,fwd.z); b.renderOrder=-1; g.add(b); return b; };
  box(w,th,dpt,c.x,seatY-th/2,c.z);
  const right=new T.Vector3(fwd.z,0,-fwd.x);
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{
    const p=c.clone().addScaledVector(right,a*(w/2-0.03)).addScaledVector(fwd,b*(dpt/2-0.03));
    const h=seatY-th-floor; box(0.03,h,0.03,p.x,floor+h/2,p.z);
  });
  const back=c.clone().addScaledVector(fwd,-dpt/2+0.015);
  box(w,0.38,0.03,back.x,seatY+0.19,back.z);
  g.matrixAutoUpdate=true;
  return g;
}
/* 회전(피벗 c, 축 K, 각도 a)을 나타내는 행렬 */
function sqRot(c,a){
  return new T.Matrix4().makeTranslation(c.x,c.y,c.z).multiply(new T.Matrix4().makeRotationAxis(squat.axis,a)).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));
}
function sqMatrices(an){
  const J=squat.J;
  const s=sqRot(J.ankle,deg(an.A));
  const t=s.clone().multiply(sqRot(J.knee,-deg(an.K)));
  const pv=t.clone().multiply(sqRot(J.hip,deg(an.H)));
  return {s:s,t:t,p:pv};
}
function sqApply(){
  const an=squat.ang, M=sqMatrices(an), J=squat.J, K=squat.axis;
  squat.rigid.forEach(r=>r.o.matrix.multiplyMatrices(r.seg===1?M.s:r.seg===2?M.t:M.p, r.base));
  /* 관절별: 부모 분절 행렬, 피벗, 상대 회전각 */
  const joints=[[M.t,J.hip,deg(an.H)],[M.s,J.knee,-deg(an.K)],[new T.Matrix4(),J.ankle,deg(an.A)]].map(([P,c,a])=>({e:P.elements,c:c,a:a,c1:Math.cos(a),s1:Math.sin(a)}));
  const kx=K.x,ky=K.y,kz=K.z;
  squat.deform.forEach(d=>{
    const P=d.geo.attributes.position.array, N=d.geo.attributes.normal.array, P0=d.P0, N0=d.N0, W=d.W, JI=d.JI, n=W.length;
    const lk=d.muscle?d.lenK-1:0, gk=d.muscle?gVis(d.girth):0, DA=d.DA, DR=d.DR;
    for(let i=0;i<n;i++){
      const j=i*3, jt=joints[JI[i]], e=jt.e, w=W[i];
      let x=P0[j],y=P0[j+1],z=P0[j+2];
      if(DA){ x+=DA[j]*lk+DR[j]*gk; y+=DA[j+1]*lk+DR[j+1]*gk; z+=DA[j+2]*lk+DR[j+2]*gk; }
      let c=1,s=0; if(w>=1){c=jt.c1;s=jt.s1;} else if(w>0){ const a=jt.a*w; c=Math.cos(a); s=Math.sin(a); }
      let nx=N0[j],ny=N0[j+1],nz=N0[j+2];
      if(s!==0||c!==1){
        const px=jt.c.x,py=jt.c.y,pz=jt.c.z, vx=x-px,vy=y-py,vz=z-pz, kd=(kx*vx+ky*vy+kz*vz)*(1-c);
        x=px+vx*c+(ky*vz-kz*vy)*s+kx*kd; y=py+vy*c+(kz*vx-kx*vz)*s+ky*kd; z=pz+vz*c+(kx*vy-ky*vx)*s+kz*kd;
        const nd=(kx*nx+ky*ny+kz*nz)*(1-c), mx=nx*c+(ky*nz-kz*ny)*s+kx*nd, my=ny*c+(kz*nx-kx*nz)*s+ky*nd, mz=nz*c+(kx*ny-ky*nx)*s+kz*nd;
        nx=mx;ny=my;nz=mz;
      }
      P[j]=e[0]*x+e[4]*y+e[8]*z+e[12]; P[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13]; P[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
      N[j]=e[0]*nx+e[4]*ny+e[8]*nz; N[j+1]=e[1]*nx+e[5]*ny+e[9]*nz; N[j+2]=e[2]*nx+e[6]*ny+e[10]*nz;
    }
    d.geo.attributes.position.needsUpdate=true; d.geo.attributes.normal.needsUpdate=true;
  });
}
function sqSwap(on){
  squat.deform.forEach(d=>{ d.o.geometry=on?d.geo:d.geo0; d.o.matrix.copy(on?new T.Matrix4():d.base); d.o.matrixAutoUpdate=false; d.o.frustumCulled=!on; });
  if(on){ squat.root.add(squat.chair); }
  else{
    squat.rigid.forEach(r=>r.o.matrix.copy(r.base));
    squat.groups.forEach(g=>g.mats.forEach((m,i)=>m.color.copy(g.color0[i])));
    if(squat.chair.parent) squat.chair.parent.remove(squat.chair);
  }
}
function sqBounds(){ squat.deform.forEach(d=>{d.geo.computeBoundingSphere(); d.geo.computeBoundingBox();}); }
function sqRefreshUI(){
  renderSimPick();
  const on=squat.on;
  document.getElementById("realSquat").setAttribute("aria-pressed",on+"");
  document.getElementById("squatPanel").classList.toggle("on",on);
  document.getElementById("squatcard").hidden=!on;
  document.getElementById("sqPlay").textContent=squat.playing?"Ⅱ 일시정지":"▶ 자동 움직임";
  document.getElementById("sqPlay").setAttribute("aria-pressed",squat.playing+"");
  if(on) document.getElementById("realisticNote").textContent="앉았다 일어서기 시뮬레이터 · 실제 하지 GLB";
  else document.getElementById("realisticNote").textContent="팔꿈치 근육 시뮬레이터 · 실제 상지 GLB";
  document.getElementById("realisticNote").hidden=!(on||realElbow.on||bend.on||pull.on);
}
function startSquat(){
  if(squat.on) return;
  if(bend.on) stopBend();
  squat.on=true; squat.failed=false;
  squat.playing=!reduce; squat.p=0; squat.target=0; squat.phase=0; squat.prev=0; squat.velS=0;
  if(sysId!=="d-lower"||(mode!=="learn"&&mode!=="move")){ sysId="d-lower"; if(mode!=="move") mode="learn"; sel=null; quiz.q=null; moveState.playing=false;
    document.getElementById("listcard").hidden=false; refresh(true); }
  sqRefreshUI();
  try{ history.replaceState(null,"","#squat"); }catch(e){}
  document.getElementById("sqHint").textContent="실제 하지 모델을 불러오는 중…";
  const wait=()=>{
    if(!squat.on) return;
    if(REAL_VIEWS["d-lower"].failed||!GLB_OK){ sqFail("실제 하지 모델을 불러오지 못해 시뮬레이터를 실행할 수 없습니다."); return; }
    if(!realCache["d-lower"]){ setTimeout(wait,150); return; }
    if(!sqSetup()){ sqFail("모델에서 다리 관절 구조를 찾지 못했습니다."); return; }
    sqSwap(true); squat.drawn=-1; squat.ang=sqAngles(squat.p); sqApply(); sqBounds(); mirrorBuild(squat.root);
    document.getElementById("sqHint").textContent="슬라이더로 앉은 정도를 바꾸거나 자동 움직임을 재생하세요. 표에서 근육 이름을 누르면 설명이 나타납니다.";
    sqBuildRows();
    const kw=squat.J.knee.clone().applyMatrix4(squat.root.matrixWorld);
    flyTo(new T.Vector3(0,0.78,0).applyMatrix4(squat.root.matrixWorld),30,-1.05,1.47);   /* 전신 */
  };
  wait();
}
function sqFail(msg){ squat.failed=true; squat.playing=false; document.getElementById("sqHint").textContent=msg; sqRefreshUI(); }
function stopSquat(){
  if(!squat.on) return;
  squat.on=false; squat.playing=false;
  mirrorClear();
  if(squat.ready){ sqSwap(false); sqBounds(); }
  sqRefreshUI();
  if(location.hash==="#squat"){ try{ history.replaceState(null,"",location.pathname+location.search); }catch(e){} }
}
function sqBuildRows(){
  const rows=document.getElementById("sqRows");
  rows.innerHTML=squat.groups.map((g,i)=>'<tr data-i="'+i+'"><td><button class="el-name" type="button"><span class="el-sw"></span><span><b>'+nm(g.def)
    +'</b><i translate="no">'+nm2(g.def)+'</i></span></button></td><td><span class="el-state r">이완</span></td>'
    +'<td><span class="el-bar"><i></i></span></td><td class="el-num el-gir">100%</td><td class="el-num el-len">100%</td></tr>').join("");
  squat.groups.forEach((g,i)=>{
    const tr=rows.querySelector('tr[data-i="'+i+'"]');
    g.ui={sw:tr.querySelector(".el-sw"),st:tr.querySelector(".el-state"),bar:tr.querySelector(".el-bar i"),gir:tr.querySelector(".el-gir"),len:tr.querySelector(".el-len")};
    const b=tr.querySelector(".el-name");
    b.title=g.def.ko+" — 기시: "+g.def.origin+" · 정지: "+g.def.insertion+" · 작용: "+g.def.action;
    b.onclick=()=>{ if(g.sid&&sel!==g.sid) select(g.sid); };
  });
}
function sqState(){ /* 0: 선 자세, 1: 앉은 자세, 2: 중간 자세 유지 */
  return squat.p<0.06?0:squat.p>0.94?1:2;
}
function sqUpdatePanel(){
  const an=squat.ang, dir=squat.dir, st=sqState();
  document.getElementById("sqPct").textContent=Math.round(squat.p*100)+"%";
  [["sqK",an.K],["sqH",an.H],["sqA",an.A],["sqL",an.L]].forEach(([id,v])=>document.getElementById(id).textContent=Math.round(v)+"°");
  const ph=document.getElementById("sqPhase"), en=document.getElementById("sqPhaseEn");
  const ag=document.getElementById("sqAgonist"), sy=document.getElementById("sqSynergist"), anE=document.getElementById("sqAntagonist");
  const Q="대퇴사두근 (넙다리네갈래근) · 대둔근 (큰볼기근)";
  if(dir>0){ ph.textContent="일어서기"; en.textContent="SIT-TO-STAND";
    ag.innerHTML=Q+"<small>단축성 수축 · 짧아지고 두꺼워지며 무릎과 엉덩관절을 폄</small>";
    sy.innerHTML="슬굴곡근 (넙다리뒤근육) · 하퇴삼두근 (종아리세갈래근) · 전경골근 (앞정강근)<small>엉덩관절 폄 보조, 정강이를 앞으로 당겨 무게중심을 발 위로 옮김</small>";
    anE.innerHTML="장요근 (엉덩허리근)<small>이완 · 엉덩관절이 펴지며 길어짐</small>"; }
  else if(dir<0){ ph.textContent="앉기"; en.textContent="STAND-TO-SIT";
    ag.innerHTML=Q+"<small>신장성 수축 · 길어지면서도 힘을 내 몸이 천천히 내려가게 함</small>";
    sy.innerHTML="슬굴곡근 (넙다리뒤근육) · 전경골근 (앞정강근)<small>무릎·발목 안정</small>";
    anE.innerHTML="장요근 (엉덩허리근)<small>이완 · 엉덩관절이 굽혀지며 짧아짐</small>"; }
  else if(st===0){ ph.textContent="정지 · 선 자세"; en.textContent="STANDING";
    ag.innerHTML="하퇴삼두근 (종아리세갈래근) · 대둔근 (큰볼기근)<small>약한 등척성 수축으로 선 자세 유지</small>";
    sy.innerHTML="대퇴사두근 (넙다리네갈래근)<small>거의 이완</small>"; anE.innerHTML="전경골근 (앞정강근)<small>이완</small>"; }
  else if(st===1){ ph.textContent="정지 · 앉은 자세"; en.textContent="SEATED";
    ag.innerHTML="—<small>의자가 체중을 받쳐 다리 근육 대부분이 이완</small>"; sy.innerHTML="—"; anE.innerHTML="—"; }
  else { ph.textContent="정지 · 자세 유지"; en.textContent="ISOMETRIC";
    ag.innerHTML=Q+"<small>등척성 수축 · 길이 변화 없이 힘을 내 반쯤 앉은 자세 유지</small>";
    sy.innerHTML="슬굴곡근 (넙다리뒤근육) · 하퇴삼두근 (종아리세갈래근)<small>관절 안정</small>"; anE.innerHTML="장요근 (엉덩허리근)<small>이완</small>"; }
  ph.dataset.dir=dir;
  squat.groups.forEach(g=>{
    if(!g.ui) return;
    const hex="#"+g.mats[0].color.clone().convertLinearToSRGB().getHexString();
    g.ui.st.textContent=actLabel(g.act,g.cmode);
    g.ui.st.className=actClass(g.act);
    g.ui.bar.style.width=Math.round(g.act*100)+"%"; g.ui.bar.style.background=hex; g.ui.sw.style.background=hex;
    g.ui.gir.textContent=girTxt(g.girth); g.ui.len.textContent=Math.round(g.len*100)+"%";
  });
}
function sqTick(dt){
  const E=squat; if(!E.on) return;
  const s=Math.min(.05,Math.max(.001,dt/1000));
  if(E.playing){ E.phase+=s*E.speed*(Math.PI*2/5.5); E.p=0.5*(1-Math.cos(E.phase));
    document.getElementById("sqSlider").value=Math.round(E.p*100); }
  else E.p+=(E.target-E.p)*(1-Math.exp(-s*8));
  const vel=(E.p-E.prev)/s; E.prev=E.p;
  E.velS+=(vel-E.velS)*(1-Math.exp(-s*8));
  E.dir=E.velS<-0.03?1:E.velS>0.03?-1:0;            /* +1 일어서기(p 감소), -1 앉기 */
  if(!E.ready) return;
  const an=E.ang=sqAngles(E.p), p=E.p, st=sqState(), dir=E.dir;
  const T0={quad:0,glute:0,ham:0,calf:0,tib:0,ilio:0};
  if(dir>0) Object.assign(T0,{quad:.6+.4*p,glute:.5+.45*p,ham:.35,calf:.35,tib:p>.45?.55:.2,ilio:.06});
  else if(dir<0) Object.assign(T0,{quad:.45+.35*p,glute:.4+.3*p,ham:.3,calf:.25,tib:.3,ilio:.1});
  else if(st===0) Object.assign(T0,{quad:.08,glute:.15,ham:.1,calf:.3,tib:.06,ilio:.05});
  else if(st===1) Object.assign(T0,{quad:.05,glute:.04,ham:.05,calf:.05,tib:.05,ilio:.05});
  else Object.assign(T0,{quad:.4+.45*p,glute:.35+.35*p,ham:.25,calf:.3,tib:.2,ilio:.05});
  /* 근육-힘줄 길이의 모식 추정 (선 자세 100%) */
  const LEN={quad:1+0.0025*an.K-0.0004*an.H, glute:1+0.0022*an.H, ham:1+0.0016*an.H-0.0017*an.K,
    calf:1+0.006*an.A-0.0008*an.K, tib:1-0.006*an.A, ilio:1-0.0017*an.H};
  const k=1-Math.exp(-s*5); let changed=Math.abs(E.p-E.drawn)>.0005;
  E.groups.forEach(g=>{
    const key=g.def.key, before=g.act;
    g.act+=(T0[key]-g.act)*k; if(Math.abs(g.act-before)>.002) changed=true;
    g.len=LEN[key];
    if(contractGirth(g,s)) changed=true;
    const col=EL_RELAX.clone().lerp(EL_CONTRACT,Math.min(1,g.act*1.1));
    g.mats.forEach(m=>m.color.copy(col));
  });
  if(changed){
    E.groups.forEach(g=>g.meshes.forEach(d=>{ d.lenK=1+(g.len-1)*0.8; d.girth=g.girth; }));
    sqApply(); E.drawn=E.p;
  }
  const now=performance.now();
  if(now-E.lastUI>90){ sqUpdatePanel(); E.lastUI=now; }
  if(changed&&now-E.lastBounds>500){ sqBounds(); E.lastBounds=now; }
}
document.getElementById("sqSlider").addEventListener("input",e=>{
  if(!squat.on) startSquat();
  squat.target=Math.max(0,Math.min(1,(+e.target.value||0)/100));
  if(squat.playing){ squat.playing=false; sqRefreshUI(); }
});
document.getElementById("sqReset").addEventListener("click",()=>{ squat.target=0; squat.playing=false; document.getElementById("sqSlider").value=0; sqRefreshUI(); });
document.getElementById("sqClose").addEventListener("click",stopSquat);
document.getElementById("sqPlay").addEventListener("click",()=>{
  if(!squat.on){ startSquat(); return; }
  squat.playing=!squat.playing;
  if(squat.playing) squat.phase=Math.acos(Math.min(1,Math.max(-1,1-2*squat.p)));
  else squat.target=squat.p;
  sqRefreshUI();
});
document.querySelectorAll("#sqSpeed button").forEach(b=>b.addEventListener("click",()=>{
  squat.speed=+b.dataset.s;
  document.querySelectorAll("#sqSpeed button").forEach(x=>x.setAttribute("aria-pressed",(x===b)+""));
}));

/* ===================== 허리 숙이고 펴기 시뮬레이터 (실제 하지 GLB + 뼈대) =====================
   정밀 모델 › 다리(하지)의 하지 GLB와 반투명 뼈대를 쓴다.
   - 다리는 바닥에 선 채 고정하고, 골반은 엉덩관절 중심으로 앞으로 기울며(엉덩관절 굽힘),
     허리뼈 5개·등뼈 12개·목뼈는 마디마다 조금씩 굽어 척주 전체가 둥글게 숙여진다(허리-골반 리듬).
   - 팔은 어깨에서 늘 아래로 늘어지도록 보정한다.
   - 큰볼기근·넙다리뒤근육·엉덩허리근은 실제 모델의 근육을 변형하고,
     실제 모델에 없는 척추세움근·배곧은근은 척주를 따라 움직이는 모식 근육으로 만든다.
   교육용 시각화이며, 관절 각도와 근육 길이·굵기 수치는 모식적 추정값이다. */
const BD_REAL=[
 {key:"glute",ko:"대둔근 (큰볼기근)",en:"Gluteus maximus",re:/^gluteus maximus muscle$/i,
  origin:"엉덩뼈 뒷면·엉치뼈·꼬리뼈",insertion:"넙다리뼈 볼기근거친면",action:"엉덩관절 폄 — 숙인 상체를 들어 올림"},
 {key:"ham",ko:"슬굴곡근 (넙다리뒤근육)",en:"Hamstrings",re:/^((long|short) head of biceps femoris|semitendinosus muscle|semimembranosus muscle)$/i,
  origin:"궁둥뼈결절",insertion:"종아리뼈머리·정강뼈 안쪽",action:"엉덩관절 폄, 무릎 굽힘 — 숙이면 늘어나며 당김"},
 {key:"ilio",ko:"장요근 (엉덩허리근)",en:"Iliopsoas",re:/^(iliacus muscle|psoas major)$/i,
  origin:"허리뼈·엉덩뼈오목",insertion:"넙다리뼈 작은돌기",action:"엉덩관절 굽힘"}
];
const BD_PROC=[
 {key:"iliocost",ko:"장늑근 (엉덩갈비근)",en:"Iliocostalis (모식)",
  origin:"엉치뼈·엉덩뼈능선·등허리근막",insertion:"갈비뼈 각 (아래쪽→위쪽 갈비뼈)·아래쪽 목뼈 가로돌기",action:"척주 폄·같은 쪽 굽힘 — 숙일 때 길어지며 속도 조절, 펼 때 짧아지며 들어 올림",
  d:"척추기립근 (척추세움근)의 가장 바깥쪽 갈래. 갈비뼈 각을 따라 올라갑니다. 이 모델에는 들어 있지 않아 위치와 길이를 나타내는 모식 형상으로 보여줍니다.",loc:"척주 양옆 바깥쪽 (갈비뼈 각)"},
 {key:"longis",ko:"최장근 (가장긴근)",en:"Longissimus (모식)",
  origin:"엉치뼈·허리뼈 가로돌기·등허리근막",insertion:"등뼈 가로돌기·아래쪽 갈비뼈 (목·머리 부분은 꼭지돌기까지)",action:"척주 폄 — 척추기립근 (척추세움근) 가운데 가장 큰 힘을 냄",
  d:"척추기립근 (척추세움근)의 가운데 갈래로 가장 길고 두껍습니다. 이 모델에는 들어 있지 않아 위치와 길이를 나타내는 모식 형상으로 보여줍니다.",loc:"척주 양옆 가운데"},
 {key:"spinalis",ko:"극근 (가시근)",en:"Spinalis (모식)",
  origin:"11번 등뼈~2번 허리뼈 가시돌기",insertion:"2~8번 등뼈 가시돌기",action:"척주 폄",
  d:"척추기립근 (척추세움근)의 가장 안쪽 갈래로 가장 작습니다. 가시돌기 바로 옆을 지납니다. 이 모델에는 들어 있지 않아 위치와 길이를 나타내는 모식 형상으로 보여줍니다.",loc:"가시돌기 바로 옆"},
 {key:"rect",ko:"복직근 (배곧은근)",en:"Rectus abdominis (모식)",
  origin:"두덩뼈 위모서리·두덩결합",insertion:"복장뼈 칼돌기·5~7번째 갈비연골",action:"척주 굽힘 — 숙이기 시작할 때 약하게 작용",
  d:"배 앞쪽 한가운데를 세로로 지나는 근육. 이 모델에는 들어 있지 않아 위치와 길이를 나타내는 모식 형상으로 보여줍니다.",loc:"배 앞면"}
];
const BD_VERT=["L5","L4","L3","L2","L1","T12","T11","T10","T9","T8","T7","T6","T5","T4","T3","T2","T1","C7","C6","C5","C4","C3","C2","C1"];
const BD_ARM=/^(humerus|radius|ulna|scaphoid|lunate( bone)?|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate|sesamoid_bones_of_hand)$|metacarpal|phalanx of .*finger$/i;
const bend={on:false,ready:false,failed:false,playing:false,p:0,target:0,phase:0,speed:1,prev:0,velS:0,dir:0,
  root:null,hip:null,verts:[],rigid:[],deform:[],groups:[],proc:[],drawn:-1,lastBounds:0,lastUI:0,ang:{H:0,Lu:0,Th:0,Ce:0},Ms:null};
/* 숙인 정도 p(0=바로 선 자세, 1=끝까지 숙인 자세) → 각도(도). 처음엔 허리가, 나중엔 엉덩관절이 주로 굽는다 */
function bdAngles(p){
  const Lu=45*(1-(1-p)*(1-p)), H=70*Math.pow(p,1.4), Th=15*p, Ce=10*p;
  return {H:H,Lu:Lu,Th:Th,Ce:Ce,Tot:H+Lu+Th};
}
const BD_AX=new T.Vector3(1,0,0);   /* 좌우 축: +각도 = 위쪽이 앞(+z)으로 기울어짐 */
function bdRot(c,a){
  return new T.Matrix4().makeTranslation(c.x,c.y,c.z).multiply(new T.Matrix4().makeRotationAxis(BD_AX,a)).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));
}
function bdSetup(){
  const root=realCache["d-lower"]; if(!root) return false;
  if(bend.root===root&&bend.ready) return true;
  const meshes=[]; root.traverse(o=>{ if(o.isMesh) meshes.push(o); });
  const nm=o=>o.userData.anatomyName||"";
  const ctx=meshes.filter(o=>o.userData.ctx);
  const femur=ctx.find(o=>/^femur$/i.test(nm(o))), sacrum=ctx.find(o=>/^sacrum$/i.test(nm(o))), hipb=ctx.find(o=>/^hip bone$/i.test(nm(o)));
  const vmesh=BD_VERT.map(v=>ctx.find(o=>{const n=nm(o); return n.indexOf("("+v+")")>=0;}));
  if(!femur||!sacrum||!hipb||vmesh.some(v=>!v)){ console.warn("[허리 숙이기] 척추뼈·골반을 찾지 못했습니다"); return false; }
  const side=Math.sign(elCenter([femur]).x)||1;
  /* 엉덩관절 중심 (넙다리뼈머리) */
  const fp=elPoints(femur,1), fa=elPCA(fp), Af=fa.v.clone(); if(Af.y<0) Af.negate();
  let top=-Infinity; fp.forEach(p=>{top=Math.max(top,p.clone().sub(fa.c).dot(Af));});
  const up=fp.filter(p=>p.clone().sub(fa.c).dot(Af)>top-0.09);
  let med=-Infinity; up.forEach(p=>{med=Math.max(med,-side*p.x);});
  const head=up.filter(p=>-side*p.x>med-0.03);
  const hip=new T.Vector3(); head.forEach(p=>hip.add(p)); hip.multiplyScalar(1/head.length); hip.x+=side*0.012;
  /* 척추뼈: 몸통(앞쪽) 중심, 가시돌기(뒤쪽) 끝, 아래 마디와의 회전 중심 */
  const verts=vmesh.map((o,i)=>{
    const pts=elPoints(o,1); let z0=Infinity,z1=-Infinity; pts.forEach(p=>{z0=Math.min(z0,p.z); z1=Math.max(z1,p.z);});
    const bodyP=pts.filter(p=>p.z>z1-0.45*(z1-z0)), spP=pts.filter(p=>p.z<z0+0.012);
    const body=new T.Vector3(); bodyP.forEach(p=>body.add(p)); body.multiplyScalar(1/bodyP.length);
    const spin=new T.Vector3(); spP.forEach(p=>spin.add(p)); spin.multiplyScalar(1/spP.length);
    return {name:BD_VERT[i],o:o,body:body,spin:spin};
  });
  verts.forEach((v,i)=>{ v.pivot=i===0?v.body.clone().add(new T.Vector3(0,-0.022,0)):v.body.clone().add(verts[i-1].body).multiplyScalar(0.5); });
  const shoulder=(()=>{ const h=ctx.find(o=>/^humerus$/i.test(nm(o))); if(!h) return null;
    const hp=elPoints(h,2); let t=-Infinity; hp.forEach(p=>{t=Math.max(t,p.y);}); const cap=hp.filter(p=>p.y>t-0.04);
    const c=new T.Vector3(); cap.forEach(p=>c.add(p)); return c.multiplyScalar(1/cap.length); })();
  bend.hip=hip; bend.verts=verts; bend.shoulder=shoulder; bend.side=side;
  /* 반투명 뼈대를 분절에 배정: -1 고정(다리), 0 골반, 1.. 척추뼈 번호, 팔은 별도 */
  const vi=k=>BD_VERT.indexOf(k)+1;
  const c1y=verts[verts.length-1].body.y;
  const rigid=[];
  ctx.forEach(o=>{
    const n=nm(o); let seg=null, arm=false, m;
    if(SQ_FOOT.test(n)||SQ_SHANK.test(n)||SQ_THIGH.test(n)) return;
    if(/^(hip bone|sacrum|coccyx)$/i.test(n)) seg=0;
    else if((m=n.match(/\((C\d|T\d+|L\d)\)$/))&&vi(m[1])) seg=vi(m[1]);
    else if((m=n.match(/^Rib \((\d+)\w*\)$/i))||(m=n.match(/^Costal cart of (\d+)\w* rib$/i))) seg=vi("T"+m[1])||vi("T12");
    else if(/sternum/i.test(n)) seg=vi("T4");
    else if(/^(clavicle|scapula)$/i.test(n)) seg=vi("T2");
    else if(BD_ARM.test(n)){ seg=vi("T2"); arm=true; }
    else {
      const c=elCenter([o]);
      if(c.y>c1y) seg=vi("C1");
      else { let best=0,bd=Infinity; verts.forEach((v,i)=>{const d=Math.abs(v.body.y-c.y); if(d<bd){bd=d;best=i+1;}}); seg=best; }
    }
    rigid.push({o:o,base:o.matrix.clone(),seg:seg,arm:arm});
  });
  /* 하지 GLB: 엉덩관절 아래는 고정, 엉덩관절 주변은 골반 회전과 섞고, 허리뼈 높이 위쪽은 해당 척추뼈를 따른다 */
  const knee=(()=>{ let b=Infinity; fp.forEach(p=>{b=Math.min(b,p.clone().sub(fa.c).dot(Af));}); const c=fp.filter(p=>p.clone().sub(fa.c).dot(Af)<b+0.045);
    const k=new T.Vector3(); c.forEach(p=>k.add(p)); return k.multiplyScalar(1/c.length); })();
  const thighUp=hip.clone().sub(knee).normalize(), Bh=0.045, l5y=verts[0].pivot.y;
  const sm=t=>{t=Math.min(1,Math.max(0,t)); return t*t*(3-2*t);};
  const segOf=p=>{
    const sh=p.clone().sub(hip).dot(thighUp);
    if(sh<-Bh) return [0,0];
    if(p.y>l5y&&Math.abs(p.x)<0.05){ let k=0; verts.forEach((v,i)=>{ if(v.pivot.y<=p.y) k=i; }); return [k+1,1]; }  /* 척주에 붙은 큰허리근 윗부분 */
    return [0,sm((sh+Bh)/(2*Bh))];
  };
  const deform=[];
  meshes.forEach(o=>{
    if(o.userData.anatomyFile!=="lower-limb") return;
    const g=BD_REAL.find(r=>r.re.test(nm(o)));
    deform.push(bdMakeDeform(o,segOf,g||null));
  });
  bend.rigid=rigid; bend.deform=deform; bend.root=root;
  bend.groups=BD_REAL.map(g=>{
    const ms=deform.filter(d=>d.muscle===g), mats=[...new Set(ms.map(d=>d.o.userData.mat0||d.o.material))];
    return {def:g,meshes:ms,mats:mats,color0:mats.map(m=>m.color.clone()),sid:ms.length?ms[0].o.userData.id:null,act:0,len:1,girth:1};
  }).filter(g=>g.meshes.length);
  bdBuildProc(sacrum,hipb,ctx.find(o=>/^body of sternum$/i.test(nm(o))));
  bend.ready=true; bend.drawn=-1;
  return true;
}
function bdMakeDeform(o,segOf,muscle){
  const base=o.matrix.clone(), geo0=o.geometry, geo=geo0.clone(); geo.applyMatrix4(base);
  if(!geo.attributes.normal) geo.computeVertexNormals();
  const pa=geo.attributes.position, n=pa.count, P0=Float32Array.from(pa.array), N0=Float32Array.from(geo.attributes.normal.array);
  const SG=new Uint8Array(n), W=new Float32Array(n), pts=[]; let moving=false;
  for(let i=0;i<n;i++){ const p=new T.Vector3(P0[i*3],P0[i*3+1],P0[i*3+2]); pts.push(p); const r=segOf(p); SG[i]=r[0]; W[i]=r[1]; if(r[0]||r[1]>0) moving=true; }
  const d={o:o,base:base,geo0:geo0,geo:geo,P0:P0,N0:N0,SG:SG,W:W,muscle:muscle,lenK:1,girth:1,still:!moving&&!muscle};
  if(muscle){
    const pca=elPCA(pts), M=pca.v, C=pca.c; let a0=Infinity,a1=-Infinity;
    pts.forEach(p=>{const a=p.clone().sub(C).dot(M); a0=Math.min(a0,a); a1=Math.max(a1,a);});
    const DA=new Float32Array(n*3), DR=new Float32Array(n*3);
    for(let i=0;i<n;i++){
      const v=pts[i].clone().sub(C), a=v.dot(M), u=(a-a0)/((a1-a0)||1);
      const bump=Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u))),0.9), r=v.clone().addScaledVector(M,-a);
      DA[i*3]=M.x*a*bump; DA[i*3+1]=M.y*a*bump; DA[i*3+2]=M.z*a*bump;
      DR[i*3]=r.x*bump; DR[i*3+1]=r.y*bump; DR[i*3+2]=r.z*bump;
    }
    d.DA=DA; d.DR=DR;
  }
  return d;
}
/* 모식 근육: 분절에 붙은 기준점들을 잇는 곡선을 따라 튜브를 만든다 */
const BD_RINGS=60, BD_SEG=22;
function bdBuildProc(sacrum,hipb,sternum){
  const V=bend.verts, side=bend.side, at=k=>BD_VERT.indexOf(k);
  const lat=side*0.032, ant=new T.Vector3(0,0,1);
  /* 척추세움근: 엉치뼈 뒤 → 허리뼈·등뼈 가시돌기 옆 */
  const sac=(()=>{ const pts=elPoints(sacrum,1); let z0=Infinity,y1=-Infinity; pts.forEach(p=>{z0=Math.min(z0,p.z); y1=Math.max(y1,p.y);});
    const c=new T.Vector3(); let n=0; pts.forEach(p=>{ if(p.z<z0+0.02&&p.y>y1-0.07){c.add(p);n++;} }); return c.multiplyScalar(1/Math.max(1,n)); })();
  /* 3갈래: 엉덩갈비근(바깥, 갈비뼈 각) · 가장긴근(가운데) · 가시근(가시돌기 바로 옆) */
  const vk=(k,l,f)=>{ const v=V[at(k)]; return {seg:at(k)+1,p:v.body.clone().lerp(v.spin,f).add(new T.Vector3(side*l,0,0))}; };
  const er=[{seg:0,p:sac.clone().add(new T.Vector3(lat,0,-0.01))}].concat(["L5","L3","L1","T11","T8","T5","T2"].map(k=>vk(k,0.032,0.78)));
  const il=[{seg:0,p:sac.clone().add(new T.Vector3(side*0.058,0.045,0.006))}].concat([["L3",0.058],["L1",0.06],["T11",0.062],["T8",0.06],["T5",0.055]].map(([k,l])=>vk(k,l,0.72)));
  const sp=["L1","T11","T8","T5","T2"].map(k=>vk(k,0.013,0.9));
  /* 배곧은근: 두덩뼈 → 배 앞벽(허리뼈에 붙여 함께 움직임) → 복장뼈 아래끝 */
  const pub=(()=>{ const pts=elPoints(hipb,1); let z1=-Infinity; pts.forEach(p=>{ if(Math.abs(p.x)<0.06) z1=Math.max(z1,p.z); });
    const c=new T.Vector3(); let n=0; pts.forEach(p=>{ if(Math.abs(p.x)<0.06&&p.z>z1-0.025){c.add(p);n++;} }); return c.multiplyScalar(1/Math.max(1,n)); })();
  const xi=(()=>{ if(!sternum) return V[at("T8")].body.clone().add(new T.Vector3(0,0,0.13));
    const pts=elPoints(sternum,1); let y0=Infinity; pts.forEach(p=>{y0=Math.min(y0,p.y);}); const c=new T.Vector3(); let n=0;
    pts.forEach(p=>{ if(p.y<y0+0.02){c.add(p);n++;} }); return c.multiplyScalar(1/n); })();
  const wall=k=>{ const v=V[at(k)]; const t=(v.body.y-pub.y)/((xi.y-pub.y)||1); const z=pub.z+(xi.z-pub.z)*t+0.035; return {seg:at(k)+1,p:new T.Vector3(side*0.035,v.body.y,z)}; };
  const rc=[{seg:0,p:pub.clone().add(new T.Vector3(side*0.03,0.01,0.012))},wall("L4"),wall("L2"),wall("T12"),{seg:at("T8")+1,p:xi.clone().add(new T.Vector3(side*0.035,0,0.01))}];
  bend.proc=[
    bdTube(BD_PROC[0],il,u=>0.016*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.04)),0.5)*(1-0.45*u),1.3,1),
    bdTube(BD_PROC[1],er,u=>0.02*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.05)),0.5)*(1-0.5*u),1.2,1),
    bdTube(BD_PROC[2],sp,u=>0.009*Math.pow(Math.sin(Math.PI*u),0.5),1.1,1),
    bdTube(BD_PROC[3],rc,u=>0.011*Math.pow(Math.sin(Math.PI*u),0.4),3.2,1)
  ];
}
function bdTube(def,anchors,radius,ex,ez){
  const n=(BD_RINGS+1)*(BD_SEG+1), g=new T.BufferGeometry(), idx=[];
  for(let i=0;i<BD_RINGS;i++) for(let j=0;j<BD_SEG;j++){ const a=i*(BD_SEG+1)+j, b=a+BD_SEG+1; idx.push(a,b,a+1,b,b+1,a+1); }
  g.setIndex(idx); g.setAttribute("position",new T.BufferAttribute(new Float32Array(n*3),3));
  const mat=new T.MeshStandardMaterial({color:EL_RELAX.clone(),roughness:.52,metalness:0,envMapIntensity:.28,side:T.DoubleSide});
  const mesh=new T.Mesh(g,mat); mesh.frustumCulled=false; mesh.matrixAutoUpdate=false;
  const id="p:"+def.key;
  S[id]={ko:def.ko,en:def.en,d:def.d,loc:def.loc,cat:"muscle",real:false,note:"기시: "+def.origin+" · 정지: "+def.insertion};
  mesh.userData.id=id; mesh.userData.anatomyName=def.en;
  const R=[]; for(let i=0;i<=BD_RINGS;i++) R.push(radius(i/BD_RINGS));
  return {def:def,mesh:mesh,mat:mat,anchors:anchors,R:R,ex:ex,ez:ez,sid:id,act:0,len:1,girth:1,L0:0,mats:[mat],color0:[mat.color.clone()]};
}
const _bT=new T.Vector3(),_bN=new T.Vector3(),_bB=new T.Vector3(),_bP=new T.Vector3();
function bdSweep(t,Ms){
  const pts=t.anchors.map(a=>a.p.clone().applyMatrix4(Ms[a.seg]));
  const curve=new T.CatmullRomCurve3(pts,false,"centripetal"); curve.arcLengthDivisions=100;
  const L=curve.getLength(); if(!t.L0) t.L0=L; t.len=L/t.L0;
  const P=t.mesh.geometry.attributes.position.array;
  for(let i=0;i<=BD_RINGS;i++){
    const u=i/BD_RINGS; curve.getPointAt(u,_bP); curve.getTangentAt(u,_bT);
    _bN.crossVectors(BD_AX,_bT).normalize(); _bB.crossVectors(_bT,_bN).normalize();
    const r=t.R[i]*t.girth, rx=r*t.ex, rz=r*t.ez;
    for(let j=0;j<=BD_SEG;j++){
      const a=j/BD_SEG*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a), k=(i*(BD_SEG+1)+j)*3;
      P[k]=_bP.x+_bB.x*ca*rx+_bN.x*sa*rz; P[k+1]=_bP.y+_bB.y*ca*rx+_bN.y*sa*rz; P[k+2]=_bP.z+_bB.z*ca*rx+_bN.z*sa*rz;
    }
  }
  t.mesh.geometry.attributes.position.needsUpdate=true; t.mesh.geometry.computeVertexNormals(); t.mesh.geometry.computeBoundingSphere(); t.mesh.geometry.computeBoundingBox();
}
/* 분절 행렬: [골반, 척추뼈1..N] */
function bdMatrices(an){
  const Ms=[bdRot(bend.hip,deg(an.H))];
  bend.verts.forEach((v,i)=>{
    const a=i<5?an.Lu/5:i<17?an.Th/12:an.Ce/7;
    Ms.push(Ms[i].clone().multiply(bdRot(v.pivot,deg(a))));
  });
  return Ms;
}
function bdApply(){
  const an=bend.ang, Ms=bdMatrices(an); bend.Ms=Ms;
  const tot=deg(an.H+an.Lu+an.Th*(11/12));       /* T2 높이까지 누적된 기울기 */
  const armFix=bend.shoulder?bdRot(bend.shoulder,-tot):new T.Matrix4();
  bend.rigid.forEach(r=>{ const M=Ms[r.seg]; r.o.matrix.multiplyMatrices(M,r.arm?armFix.clone().multiply(r.base):r.base); });
  const H=deg(an.H), hp=bend.hip, c1=Math.cos(H), s1=Math.sin(H), E=Ms.map(m=>m.elements);
  bend.deform.forEach(d=>{
    if(d.still&&d.done) return;
    const P=d.geo.attributes.position.array, N=d.geo.attributes.normal.array, P0=d.P0, N0=d.N0, W=d.W, SG=d.SG, n=W.length;
    const lk=d.muscle?d.lenK-1:0, gk=d.muscle?gVis(d.girth):0, DA=d.DA, DR=d.DR;
    for(let i=0;i<n;i++){
      const j=i*3, sg=SG[i];
      let x=P0[j],y=P0[j+1],z=P0[j+2], nx=N0[j],ny=N0[j+1],nz=N0[j+2];
      if(DA){ x+=DA[j]*lk+DR[j]*gk; y+=DA[j+1]*lk+DR[j+1]*gk; z+=DA[j+2]*lk+DR[j+2]*gk; }
      if(sg===0){
        const w=W[i];
        if(w>0){ let c=c1,s=s1; if(w<1){ c=Math.cos(H*w); s=Math.sin(H*w); }
          const vy=y-hp.y, vz=z-hp.z; y=hp.y+vy*c-vz*s; z=hp.z+vy*s+vz*c;      /* x축 회전 */
          const my=ny*c-nz*s, mz=ny*s+nz*c; ny=my; nz=mz; }
        P[j]=x;P[j+1]=y;P[j+2]=z; N[j]=nx;N[j+1]=ny;N[j+2]=nz;
      } else {
        const e=E[sg];
        P[j]=e[0]*x+e[4]*y+e[8]*z+e[12]; P[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13]; P[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
        N[j]=e[0]*nx+e[4]*ny+e[8]*nz; N[j+1]=e[1]*nx+e[5]*ny+e[9]*nz; N[j+2]=e[2]*nx+e[6]*ny+e[10]*nz;
      }
    }
    d.geo.attributes.position.needsUpdate=true; d.geo.attributes.normal.needsUpdate=true; d.done=true;
  });
  bend.proc.forEach(t=>bdSweep(t,Ms));
}
function bdSwap(on){
  bend.deform.forEach(d=>{ d.o.geometry=on?d.geo:d.geo0; d.o.matrix.copy(on?new T.Matrix4():d.base); d.o.matrixAutoUpdate=false; d.o.frustumCulled=!on; d.done=false; });
  if(on){ bend.proc.forEach(t=>{ bend.root.add(t.mesh); if(picks.indexOf(t.mesh)<0) picks.push(t.mesh); }); }
  else{
    bend.rigid.forEach(r=>r.o.matrix.copy(r.base));
    bend.groups.forEach(g=>g.mats.forEach((m,i)=>m.color.copy(g.color0[i])));
    bend.proc.forEach(t=>{ if(t.mesh.parent) t.mesh.parent.remove(t.mesh); const k=picks.indexOf(t.mesh); if(k>=0) picks.splice(k,1); });
    if(sel&&/^p:/.test(sel)){ sel=null; applySel(); renderDetail(); }
  }
}
function bdBounds(){ bend.deform.forEach(d=>{ if(!d.still){ d.geo.computeBoundingSphere(); d.geo.computeBoundingBox(); } }); }
function bdRefreshUI(){
  renderSimPick();
  const on=bend.on;
  document.getElementById("realBend").setAttribute("aria-pressed",on+"");
  document.getElementById("bendPanel").classList.toggle("on",on);
  document.getElementById("bendcard").hidden=!on;
  document.getElementById("bdPlay").textContent=bend.playing?"Ⅱ 일시정지":"▶ 자동 움직임";
  document.getElementById("bdPlay").setAttribute("aria-pressed",bend.playing+"");
  const note=document.getElementById("realisticNote");
  if(on) note.textContent="허리 숙이고 펴기 시뮬레이터 · 실제 하지 GLB + 모식 근육";
  note.hidden=!(on||squat.on||realElbow.on||pull.on);
}
function startBend(){
  if(bend.on) return;
  if(squat.on) stopSquat();
  bend.on=true; bend.failed=false;
  bend.playing=!reduce; bend.p=0; bend.target=0; bend.phase=0; bend.prev=0; bend.velS=0;
  if(sysId!=="d-lower"||(mode!=="learn"&&mode!=="move")){ sysId="d-lower"; if(mode!=="move") mode="learn"; sel=null; quiz.q=null; moveState.playing=false;
    document.getElementById("listcard").hidden=false; refresh(true); }
  bdRefreshUI();
  try{ history.replaceState(null,"","#bend"); }catch(e){}
  document.getElementById("bdHint").textContent="실제 하지 모델을 불러오는 중…";
  const wait=()=>{
    if(!bend.on) return;
    if(REAL_VIEWS["d-lower"].failed||!GLB_OK){ bdFail("실제 하지 모델을 불러오지 못해 시뮬레이터를 실행할 수 없습니다."); return; }
    if(!realCache["d-lower"]){ setTimeout(wait,150); return; }
    if(!bdSetup()){ bdFail("모델에서 척주·골반 구조를 찾지 못했습니다."); return; }
    bdSwap(true); bend.drawn=-1; bend.ang=bdAngles(bend.p); bdApply(); bdBounds(); mirrorBuild(bend.root,bend.proc.map(t=>t.mesh));
    document.getElementById("bdHint").textContent="슬라이더로 숙인 정도를 바꾸거나 자동 움직임을 재생하세요. 표에서 근육 이름을 누르면 설명이 나타납니다.";
    bdBuildRows();
    const hw=bend.hip.clone().applyMatrix4(bend.root.matrixWorld);
    flyTo(new T.Vector3(0,0.85,0.15).applyMatrix4(bend.root.matrixWorld),31,-1.15,1.45);   /* 전신 */
  };
  wait();
}
function bdFail(msg){ bend.failed=true; bend.playing=false; document.getElementById("bdHint").textContent=msg; bdRefreshUI(); }
function stopBend(){
  if(!bend.on) return;
  bend.on=false; bend.playing=false;
  mirrorClear();
  if(bend.ready){ bdSwap(false); bdBounds(); }
  bdRefreshUI();
  if(location.hash==="#bend"){ try{ history.replaceState(null,"",location.pathname+location.search); }catch(e){} }
}
function bdAllGroups(){ /* 표 순서: 척추세움근(엉덩갈비근·가장긴근·가시근), 큰볼기근, 넙다리뒤근육, 배곧은근, 엉덩허리근 */
  const g=k=>bend.groups.find(x=>x.def.key===k)||bend.proc.find(x=>x.def.key===k);
  return ["iliocost","longis","spinalis","glute","ham","rect","ilio"].map(g).filter(Boolean);
}
function bdBuildRows(){
  const rows=document.getElementById("bdRows"), list=bdAllGroups();
  rows.innerHTML=list.map((g,i)=>'<tr data-i="'+i+'"><td><button class="el-name" type="button"><span class="el-sw"></span><span><b>'+nm(g.def)
    +'</b><i translate="no">'+nm2(g.def)+'</i></span></button></td><td><span class="el-state r">이완</span></td>'
    +'<td><span class="el-bar"><i></i></span></td><td class="el-num el-gir">100%</td><td class="el-num el-len">100%</td></tr>').join("");
  list.forEach((g,i)=>{
    const tr=rows.querySelector('tr[data-i="'+i+'"]');
    g.ui={sw:tr.querySelector(".el-sw"),st:tr.querySelector(".el-state"),bar:tr.querySelector(".el-bar i"),gir:tr.querySelector(".el-gir"),len:tr.querySelector(".el-len")};
    const b=tr.querySelector(".el-name");
    b.title=g.def.ko+" — 기시: "+g.def.origin+" · 정지: "+g.def.insertion+" · 작용: "+g.def.action;
    b.onclick=()=>{ if(g.sid&&sel!==g.sid) select(g.sid); };
  });
}
function bdState(){ return bend.p<0.05?0:bend.p>0.95?1:2; }
function bdUpdatePanel(){
  const an=bend.ang, dir=bend.dir, st=bdState();
  document.getElementById("bdPct").textContent=Math.round(bend.p*100)+"%";
  [["bdH",an.H],["bdLu",an.Lu],["bdTh",an.Th],["bdTot",an.Tot]].forEach(([id,v])=>document.getElementById(id).textContent=Math.round(v)+"°");
  const ph=document.getElementById("bdPhase"), en=document.getElementById("bdPhaseEn");
  const ag=document.getElementById("bdAgonist"), sy=document.getElementById("bdSynergist"), anE=document.getElementById("bdAntagonist");
  const X="척추기립근 (척추세움근)(장늑근[엉덩갈비근]·최장근[가장긴근]·극근[가시근]) · 대둔근 (큰볼기근) · 슬굴곡근 (넙다리뒤근육)";
  if(dir>0){ ph.textContent="허리 펴기"; en.textContent="TRUNK EXTENSION";
    ag.innerHTML=X+"<small>단축성 수축 · 짧아지고 두꺼워지며 상체를 들어 올림 (엉덩관절은 대둔근[큰볼기근]·슬굴곡근[넙다리뒤근육], 허리는 척추기립근[척추세움근])</small>";
    sy.innerHTML="—<small>펴는 힘은 뒤쪽 근육이 모두 냄</small>";
    anE.innerHTML="복직근 (배곧은근) · 장요근 (엉덩허리근)<small>이완 · 몸이 펴지며 길어짐</small>"; }
  else if(dir<0){ ph.textContent="허리 숙이기"; en.textContent="TRUNK FLEXION";
    ag.innerHTML=X+"<small>신장성 수축 · 길어지면서도 힘을 내 상체가 천천히 내려가게 함 (숙이는 힘은 중력)</small>";
    sy.innerHTML="복직근 (배곧은근)<small>숙이기 시작할 때만 약하게 작용</small>";
    anE.innerHTML="장요근 (엉덩허리근)<small>대부분 이완</small>"; }
  else if(st===0){ ph.textContent="정지 · 바로 선 자세"; en.textContent="UPRIGHT";
    ag.innerHTML="척추기립근 (척추세움근)<small>약한 등척성 수축으로 바른 자세 유지</small>"; sy.innerHTML="대둔근 (큰볼기근)<small>거의 이완</small>"; anE.innerHTML="복직근 (배곧은근)<small>이완</small>"; }
  else if(st===1){ ph.textContent="정지 · 끝까지 숙인 자세"; en.textContent="FULL FLEXION";
    ag.innerHTML="슬굴곡근 (넙다리뒤근육)<small>늘어난 상태로 당기며 골반을 붙잡음</small>";
    sy.innerHTML="척추기립근 (척추세움근)<small>‘굴곡-이완 현상’ — 근육 활동이 거의 사라지고 인대·근막이 상체 무게를 버팀</small>";
    anE.innerHTML="복직근 (배곧은근)<small>이완</small>"; }
  else { ph.textContent="정지 · 숙인 채 유지"; en.textContent="ISOMETRIC";
    ag.innerHTML=X+"<small>등척성 수축 · 길이 변화 없이 힘을 내 숙인 자세 유지</small>";
    sy.innerHTML="—"; anE.innerHTML="복직근 (배곧은근) · 장요근 (엉덩허리근)<small>이완</small>"; }
  ph.dataset.dir=dir;
  bdAllGroups().forEach(g=>{
    if(!g.ui) return;
    const hex="#"+g.mats[0].color.clone().convertLinearToSRGB().getHexString();
    g.ui.st.textContent=actLabel(g.act,g.cmode);
    g.ui.st.className=actClass(g.act);
    g.ui.bar.style.width=Math.round(g.act*100)+"%"; g.ui.bar.style.background=hex; g.ui.sw.style.background=hex;
    g.ui.gir.textContent=girTxt(g.girth); g.ui.len.textContent=Math.round(g.len*100)+"%";
  });
}
function bdTick(dt){
  const E=bend; if(!E.on) return;
  const s=Math.min(.05,Math.max(.001,dt/1000));
  if(E.playing){ E.phase+=s*E.speed*(Math.PI*2/6); E.p=0.5*(1-Math.cos(E.phase));
    document.getElementById("bdSlider").value=Math.round(E.p*100); }
  else E.p+=(E.target-E.p)*(1-Math.exp(-s*8));
  const vel=(E.p-E.prev)/s; E.prev=E.p;
  E.velS+=(vel-E.velS)*(1-Math.exp(-s*8));
  E.dir=E.velS<-0.03?1:E.velS>0.03?-1:0;            /* +1 펴기(p 감소), -1 숙이기 */
  if(!E.ready) return;
  const an=E.ang=bdAngles(E.p), p=E.p, st=bdState(), dir=E.dir;
  const A={erector:0,glute:0,ham:0,rect:0,ilio:0};
  if(dir>0) Object.assign(A,{erector:.55+.4*p,glute:.45+.45*p,ham:.45+.4*p,rect:.06,ilio:.06});
  else if(dir<0) Object.assign(A,{erector:p<.8?.45+.2*p:Math.max(.08,.61-(p-.8)*2.6),glute:.3+.35*p,ham:.35+.35*p,rect:p<.25?.3:.1,ilio:.1});
  else if(st===0) Object.assign(A,{erector:.15,glute:.08,ham:.06,rect:.06,ilio:.05});
  else if(st===1) Object.assign(A,{erector:.06,glute:.2,ham:.3,rect:.05,ilio:.05});
  else Object.assign(A,{erector:.45+.3*p,glute:.3+.3*p,ham:.35+.2*p,rect:.06,ilio:.05});
  A.iliocost=A.erector; A.longis=A.erector; A.spinalis=A.erector*.8;   /* 가시근은 가장 작아 힘 기여가 적음 */
  const LEN={glute:1+0.0022*an.H, ham:1+0.0019*an.H, ilio:1-0.0017*an.H};
  const k=1-Math.exp(-s*5); let changed=Math.abs(E.p-E.drawn)>.0005;
  bdAllGroups().forEach(g=>{
    const key=g.def.key, before=g.act;
    g.act+=(A[key]-g.act)*k; if(Math.abs(g.act-before)>.002) changed=true;
    if(LEN[key]!==undefined) g.len=LEN[key];
    if(contractGirth(g,s)) changed=true;
    const col=EL_RELAX.clone().lerp(EL_CONTRACT,Math.min(1,g.act*1.1));
    g.mats.forEach(m=>m.color.copy(col));
  });
  if(changed){
    E.groups.forEach(g=>g.meshes.forEach(d=>{ d.lenK=1+(g.len-1)*0.8; d.girth=g.girth; }));
    bdApply(); E.drawn=E.p;
  }
  const now=performance.now();
  if(now-E.lastUI>90){ bdUpdatePanel(); E.lastUI=now; }
  if(changed&&now-E.lastBounds>500){ bdBounds(); E.lastBounds=now; }
}
document.getElementById("bdSlider").addEventListener("input",e=>{
  if(!bend.on) startBend();
  bend.target=Math.max(0,Math.min(1,(+e.target.value||0)/100));
  if(bend.playing){ bend.playing=false; bdRefreshUI(); }
});
document.getElementById("bdReset").addEventListener("click",()=>{ bend.target=0; bend.playing=false; document.getElementById("bdSlider").value=0; bdRefreshUI(); });
document.getElementById("bdClose").addEventListener("click",stopBend);
document.getElementById("bdPlay").addEventListener("click",()=>{
  if(!bend.on){ startBend(); return; }
  bend.playing=!bend.playing;
  if(bend.playing) bend.phase=Math.acos(Math.min(1,Math.max(-1,1-2*bend.p)));
  else bend.target=bend.p;
  bdRefreshUI();
});
document.querySelectorAll("#bdSpeed button").forEach(b=>b.addEventListener("click",()=>{
  bend.speed=+b.dataset.s;
  document.querySelectorAll("#bdSpeed button").forEach(x=>x.setAttribute("aria-pressed",(x===b)+""));
}));

/* ===================== 턱걸이 시뮬레이터 (실제 상지 GLB) =====================
   정밀 모델 › 팔(상지)의 상지 GLB와 반투명 뼈대를 쓴다. 손바닥이 몸쪽을 향하는 턱걸이(친업)를 옆에서 본 평면 동작으로 단순화했다.
   - 손은 봉을 잡은 채 제자리에 있고, 어깨관절(위팔뼈머리 중심)과 팔꿈치가 굽혀지며 몸 전체가 위로 올라간다.
   - 어깨뼈·빗장뼈는 매달릴 때 올라가고(올림) 끌어올릴 때 내려간다(내림).
   - 근육·신경·혈관은 정점마다 가장 가까운 뼈(몸통·어깨뼈·위팔뼈)와의 거리로 가중치를 정해 함께 늘어나고 휜다.
   - 근육 길이는 관절 각도와 모멘트팔로 계산하고, 굵기·색은 길이와 활성도에서 계산한다.
   교육용 시각화이며, 관절 각도·근육 활성도·굵기 수치는 모식적 추정값이다. */
const PU_GROUPS=[
 {key:"lat",role:"ag",ko:"광배근 (넓은등근)",en:"Latissimus dorsi",re:/^latissimus dorsi$/i,
  origin:"아래쪽 등뼈·허리뼈 가시돌기, 엉덩뼈능선, 아래쪽 갈비뼈",insertion:"위팔뼈 결절사이고랑",action:"어깨 폄·모음 — 올린 팔을 끌어내려 몸을 들어 올림"},
 {key:"teres",role:"ag",ko:"대원근 (큰원근)",en:"Teres major",re:/^teres major muscle$/i,
  origin:"어깨뼈 아래각 뒷면",insertion:"위팔뼈 작은결절능선",action:"어깨 폄·모음 — 광배근 (넓은등근)을 도움"},
 {key:"bic",role:"ag",ko:"상완이두근 (위팔두갈래근)",en:"Biceps brachii",re:/^(long|short) head of biceps brachii$/i,
  origin:"어깨뼈 관절위결절·부리돌기",insertion:"노뼈거친면",action:"팔꿈치 굽힘, 아래팔 뒤침 — 손바닥이 몸쪽인 턱걸이에서 크게 작용"},
 {key:"brach",role:"ag",ko:"상완근 (위팔근)",en:"Brachialis",re:/^brachialis muscle$/i,
  origin:"위팔뼈 앞면 아래쪽 절반",insertion:"자뼈거친면",action:"팔꿈치 굽힘"},
 {key:"pec",role:"syn",ko:"대흉근 흉늑부 (큰가슴근 복장갈비부분)",en:"Pectoralis major · sternocostal",re:/^(sternocostal head of pectoralis major muscle|abdominal head of pectoralis major muscle)$/i,
  origin:"복장뼈·위쪽 갈비연골·복직근초 (배곧은근집)",insertion:"위팔뼈 큰결절능선",action:"높이 올린 팔을 끌어내림(어깨 폄)"},
 {key:"brr",role:"syn",ko:"상완요골근 (위팔노근)",en:"Brachioradialis",re:/^brachioradialis muscle$/i,
  origin:"위팔뼈 가쪽관절융기위능선",insertion:"노뼈 붓돌기",action:"팔꿈치 굽힘 보조"},
 {key:"ltrap",role:"syn",ko:"승모근 상행부 (등세모근 오름부분)",en:"Trapezius · ascending",re:/^ascending part of trapezius muscle$/i,
  origin:"아래쪽 등뼈 가시돌기",insertion:"어깨뼈가시 안쪽 끝",action:"어깨뼈 내림 — 어깨가 귀 쪽으로 딸려 올라가지 않게 끌어내림"},
 {key:"pdelt",role:"syn",ko:"삼각근 후부 (어깨세모근 뒤부분)",en:"Deltoid · posterior",re:/^spinal part of deltoid muscle$/i,
  origin:"어깨뼈가시",insertion:"위팔뼈 세모근거친면",action:"어깨 폄 — 팔을 뒤·아래로 당김"},
 {key:"rhmaj",role:"syn",ko:"대능형근 (큰마름근)",en:"Rhomboid major",re:/^rhomboid major muscle$/i,
  origin:"2~5번 등뼈 가시돌기",insertion:"어깨뼈 안쪽 모서리 (어깨뼈가시 아래)",action:"어깨뼈 뒤당김·아래쪽 돌림 — 팔을 끌어내릴 때 어깨뼈를 척주 쪽으로 붙잡음"},
 {key:"rhmin",role:"syn",ko:"소능형근 (작은마름근)",en:"Rhomboid minor",re:/^rhomboid minor muscle$/i,
  origin:"7번 목뼈~1번 등뼈 가시돌기",insertion:"어깨뼈 안쪽 모서리 (어깨뼈가시 뿌리)",action:"대능형근 (큰마름근)과 함께 어깨뼈 뒤당김·아래쪽 돌림"},
 {key:"adelt",role:"ant",ko:"삼각근 전부 (어깨세모근 앞부분)",en:"Deltoid · anterior",re:/^clavicular part of deltoid muscle$/i,
  origin:"빗장뼈 가쪽 1/3",insertion:"위팔뼈 세모근거친면",action:"어깨 굽힘 — 팔을 앞·위로 올림"},
 {key:"tri",role:"ant",ko:"상완삼두근 (위팔세갈래근)",en:"Triceps brachii",re:/^(long|lateral|medial) head of triceps brachii$/i,
  origin:"어깨뼈 관절아래결절·위팔뼈 뒷면",insertion:"자뼈 팔꿈치머리",action:"팔꿈치 폄 (긴갈래는 어깨 폄 보조)"}
];
/* 근육-힘줄 길이 모식: 매달린 자세의 길이 L0(m)에서 ΔL = as·Δ어깨굽힘 + ae·Δ팔꿈치굽힘(라디안) + asc·Δ어깨뼈올림(m) */
const PU_LEN={lat:{L0:.40,as:.035,asc:1},teres:{L0:.15,as:.015},bic:{L0:.36,as:-.015,ae:-.035},brach:{L0:.16,ae:-.02},
  pec:{L0:.22,as:.03},brr:{L0:.28,ae:-.04},ltrap:{L0:.17,asc:1},pdelt:{L0:.16,as:.015},adelt:{L0:.15,as:-.02},tri:{L0:.30,as:.01,ae:.02}
,rhmaj:{L0:.12,as:.006,asc:-.4}
,rhmin:{L0:.08,as:.004,asc:-.3}};
function puLen(key,an){ const c=PU_LEN[key], a0=puAngles(0);
  return (c.L0+(c.as||0)*deg(an.S-a0.S)+(c.ae||0)*deg(an.E-a0.E)+(c.asc||0)*(an.sc-a0.sc))/c.L0; }
const pull={on:false,ready:false,failed:false,playing:false,p:0,target:0,phase:0,speed:1,prev:0,velS:0,dir:0,
  root:null,gh:null,ep:null,K:null,grip:null,bar:null,tr0:null,barMesh:null,rigid:[],deform:[],groups:[],drawn:-1,lastBounds:0,lastUI:0,
  ang:{S:165,E:8,B:0,sc:0.03},F:null,rise:0};
/* 올라간 정도 p(0=매달린 자세, 1=턱이 봉 위) → 어깨 굽힘 S, 팔꿈치 굽힘 E, 몸통 뒤로 기울기 B(도), 어깨뼈 올림 sc(m) */
function puAngles(p){
  return {S:165-147*p, E:8+132*(1-Math.pow(1-p,1.25)), B:10*Math.sin(Math.PI*p)+12*p, sc:0.03-0.04*p};
}
const PU_X=new T.Vector3(-1,0,0);   /* 이 축으로 +각도 회전하면 아래를 향한 팔이 앞(+z)으로 올라간다 */
function puRot(c,ax,a){
  return new T.Matrix4().makeTranslation(c.x,c.y,c.z).multiply(new T.Matrix4().makeRotationAxis(ax,a)).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));
}
/* 구 맞춤(최소제곱): |p|² = 2c·p + k */
function puSphere(pts){
  const A=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]], b=[0,0,0,0];
  pts.forEach(p=>{ const r=[2*p.x,2*p.y,2*p.z,1], v=p.lengthSq();
    for(let i=0;i<4;i++){ b[i]+=r[i]*v; for(let j=0;j<4;j++) A[i][j]+=r[i]*r[j]; } });
  for(let i=0;i<4;i++){ let m=i; for(let k=i+1;k<4;k++) if(Math.abs(A[k][i])>Math.abs(A[m][i])) m=k;
    [A[i],A[m]]=[A[m],A[i]]; [b[i],b[m]]=[b[m],b[i]];
    for(let k=i+1;k<4;k++){ const f=A[k][i]/A[i][i]; for(let j=i;j<4;j++) A[k][j]-=f*A[i][j]; b[k]-=f*b[i]; } }
  const x=[0,0,0,0]; for(let i=3;i>=0;i--){ let s=b[i]; for(let j=i+1;j<4;j++) s-=A[i][j]*x[j]; x[i]=s/A[i][i]; }
  const c=new T.Vector3(x[0],x[1],x[2]); return {c:c,r:Math.sqrt(Math.max(0,x[3]+c.lengthSq()))};
}
/* 뼈 무리(몸통·어깨뼈·팔)까지의 거리장. h 간격 격자에서 계산하고 정점은 삼선형 보간으로 읽는다 */
function puField(groups,box,h){
  const o=box.min, nx=Math.ceil((box.max.x-o.x)/h)+1, ny=Math.ceil((box.max.y-o.y)/h)+1, nz=Math.ceil((box.max.z-o.z)/h)+1;
  const F=groups.map(pts=>{
    const P=new Float32Array(pts.length*3); pts.forEach((p,i)=>{P[i*3]=p.x;P[i*3+1]=p.y;P[i*3+2]=p.z;});
    const out=new Float32Array(nx*ny*nz), n=pts.length;
    for(let k=0;k<nz;k++){ const z=o.z+k*h;
      for(let j=0;j<ny;j++){ const y=o.y+j*h;
        for(let i=0;i<nx;i++){ const x=o.x+i*h; let m=1e9;
          for(let q=0;q<n;q++){ const dx=P[q*3]-x, dy=P[q*3+1]-y, dz=P[q*3+2]-z, d=dx*dx+dy*dy+dz*dz; if(d<m) m=d; }
          out[(k*ny+j)*nx+i]=Math.sqrt(m); } } }
    return out;
  });
  return {o:o,h:h,nx:nx,ny:ny,nz:nz,F:F};
}
function puSample(fd,g,p){
  const fx=Math.min(fd.nx-1.001,Math.max(0,(p.x-fd.o.x)/fd.h)), fy=Math.min(fd.ny-1.001,Math.max(0,(p.y-fd.o.y)/fd.h)), fz=Math.min(fd.nz-1.001,Math.max(0,(p.z-fd.o.z)/fd.h));
  const i=fx|0,j=fy|0,k=fz|0,u=fx-i,v=fy-j,w=fz-k,F=fd.F[g],nx=fd.nx,ny=fd.ny, at=(a,b,c)=>F[(c*ny+b)*nx+a];
  const c00=at(i,j,k)*(1-u)+at(i+1,j,k)*u, c10=at(i,j+1,k)*(1-u)+at(i+1,j+1,k)*u, c01=at(i,j,k+1)*(1-u)+at(i+1,j,k+1)*u, c11=at(i,j+1,k+1)*(1-u)+at(i+1,j+1,k+1)*u;
  return (c00*(1-v)+c10*v)*(1-w)+(c01*(1-v)+c11*v)*w;
}
function puSetup(){
  const root=realCache["d-upper"]; if(!root) return false;
  if(pull.root===root&&pull.ready) return true;
  if(!realElbowSetup()) return false;                 /* 팔꿈치 관절 중심·굽힘 축은 팔꿈치 시뮬레이터와 같은 방법으로 구한다 */
  const meshes=[]; root.traverse(o=>{ if(o.isMesh) meshes.push(o); });
  const nm=o=>o.userData.anatomyName||"", isUL=o=>o.userData.anatomyFile==="upper-limb";
  const ctx=meshes.filter(o=>o.userData.ctx);
  const side=Math.sign(elCenter(realElbow.muscles.slice(0,2).map(m=>m.o)).x)||1;
  const sameSide=o=>{ const c=elCenter([o]); return c&&Math.sign(c.x)===side; };
  const humerus=ctx.find(o=>/^humerus$/i.test(nm(o))&&sameSide(o));
  const girdle=ctx.filter(o=>/^(scapula|clavicle)$/i.test(nm(o))&&sameSide(o));
  const fore=ctx.filter(o=>FOREARM_BONE.test(nm(o))&&!/of foot/i.test(nm(o))&&sameSide(o));
  const fingers=fore.filter(o=>/^proximal phalanx of (2d|3rd|4th|5th) finger$/i.test(nm(o)));
  if(!humerus||girdle.length<2||fore.length<4||fingers.length<2){ console.warn("[턱걸이] 어깨·팔 뼈를 찾지 못했습니다"); return false; }
  /* 1) 어깨관절 중심: 위팔뼈머리(위쪽 5 cm 중 안쪽 절반)에 구를 맞춘다 */
  const A=realElbow.armAxis, hp=elPoints(humerus,1), hc=elPCA(hp).c;
  let top=-Infinity; hp.forEach(p=>{top=Math.max(top,p.clone().sub(hc).dot(A));});
  const cap=hp.filter(p=>p.clone().sub(hc).dot(A)>top-0.05), mx=cap.map(p=>-side*p.x).sort((a,b)=>a-b)[cap.length>>1];
  const sph=puSphere(cap.filter(p=>-side*p.x>=mx));
  if(!(sph.r>0.012&&sph.r<0.04)){ console.warn("[턱걸이] 위팔뼈머리 맞춤 실패",sph.r); return false; }
  const gh=sph.c;
  /* 2) 손아귀 위치: 둘째~다섯째 손가락 첫마디뼈 중심 */
  const grip=realElbow.curl?realElbow.curl.grip.clone():elCenter(fingers);   /* 움켜쥔 손에서 바가 지나는 점 */
  /* 3) 반투명 뼈대 분절: 0 몸통(나머지 전부), 1 어깨뼈·빗장뼈, 2 위팔뼈, 3 아래팔·손 */
  const rigid=ctx.map(o=>({o:o,base:o.matrix.clone(),seg:o===humerus?2:girdle.indexOf(o)>=0?1:fore.indexOf(o)>=0?3:0}));
  /* 4) 거리장: 상지 모델이 차지하는 공간을 2 cm 격자로 나눠 몸통·어깨뼈·팔(위팔+아래팔+손) 뼈까지의 거리를 잰다 */
  const ul=meshes.filter(isUL), box=new T.Box3();
  ul.forEach(o=>{ if(!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrix)); });
  box.expandByScalar(0.03);
  const near=box.clone().expandByScalar(0.08);
  const sample=(list,target)=>{ let n=0; list.forEach(o=>n+=o.geometry.attributes.position.count); const st=Math.max(1,Math.round(n/target));
    const out=[]; list.forEach(o=>elPoints(o,st).forEach(p=>{ if(near.containsPoint(p)) out.push(p); })); return out; };
  const trunk=ctx.filter(o=>rigid.find(r=>r.o===o).seg===0);
  /* 어깨 둘레 근육(넓은등근·큰가슴근 등)은 위팔뼈 위쪽 2/3에만 붙으므로, 팔을 몸 옆에 내린 원래 자세에서 가까이 있는
     아래팔·손에 잘못 끌려가지 않도록 위팔뼈 위쪽만 따로 거리장을 만든다 */
  const hprox=elPoints(humerus,2).filter(p=>p.clone().sub(realElbow.pivot).dot(A)>0.1);
  const fd=puField([sample(trunk,2600),sample(girdle,700),sample([humerus].concat(fore),1600),hprox],box,0.02);
  /* 5) 정점별 가중치 */
  const pe=realElbow.pivot, K=realElbow.axis;
  const bicC=elCenter(realElbow.muscles.slice(0,2).map(m=>m.o)), ant=bicC.clone().sub(pe); ant.addScaledVector(A,-ant.dot(A)).normalize();
  const sOf=p=>{const d=p.clone().sub(pe); return d.dot(A)+0.6*Math.min(0,d.dot(ant));}, BE=0.018, SIG=0.01;
  const deform=ul.map(o=>{
    const g=PU_GROUPS.find(r=>r.re.test(nm(o))), armF=/^(pectoral girdle|thorax) -/i.test(o.userData.anatomyGroup||"")?3:2;
    const base=o.matrix.clone(), geo0=o.geometry, geo=geo0.clone(); geo.applyMatrix4(base);
    if(!geo.attributes.normal) geo.computeVertexNormals();
    const pa=geo.attributes.position, n=pa.count, P0=Float32Array.from(pa.array), N0=Float32Array.from(geo.attributes.normal.array);
    const TT=new Float32Array(n), WE=new Float32Array(n), LB=new Float32Array(n), W0=new Float32Array(n), W1=new Float32Array(n), pts=[];
    for(let i=0;i<n;i++){
      const p=new T.Vector3(P0[i*3],P0[i*3+1],P0[i*3+2]); pts.push(p);
      const d0=puSample(fd,0,p), d1=puSample(fd,1,p), d2=puSample(fd,armF,p), m=Math.min(d0,d1,d2);
      let w0=Math.exp(-(d0-m)/SIG), w1=Math.exp(-(d1-m)/SIG), w2=Math.exp(-(d2-m)/SIG); const s=w0+w1+w2; w0/=s; w1/=s; w2/=s;
      W0[i]=w0; W1[i]=w1; TT[i]=w1+2*w2;
      const e=Math.min(1,Math.max(0,(BE-sOf(p))/(2*BE))); WE[i]=armF===2?e*e*(3-2*e)*w2:0;   /* 팔꿈치 아래쪽이라도 몸통에 붙은 정점은 팔꿈치를 따라가지 않음 */
      const r=Math.min(1,Math.max(0,(p.distanceTo(gh)-0.07)/0.08)); LB[i]=r*r*(3-2*r);   /* 어깨에서 먼 정점은 위치를 선형으로 섞어 근육이 곧게 늘어나게 함 */
    }
    const d={o:o,base:base,geo0:o.userData.geoOrig||geo0,geo:geo,P0:P0,N0:N0,T:TT,WE:WE,LB:LB,W0:W0,W1:W1,muscle:g||null,girth:1};
    if(g){
      /* 굵기: 근육 배(가운데) 부분을 표면의 바깥 방향(법선)으로 부풀린다. 반지름은 근육 단면 크기에서 정하되 2 cm를 넘지 않게 해
         넓고 납작한 근육(넓은등근 등)도 두께만 늘어나게 한다 */
      const pca=elPCA(pts), M=pca.v, C=pca.c; let a0=Infinity,a1=-Infinity, rr=0;
      pts.forEach(p=>{const v=p.clone().sub(C), a=v.dot(M); a0=Math.min(a0,a); a1=Math.max(a1,a); rr+=v.lengthSq()-a*a;});
      const R=Math.min(0.018,Math.sqrt(rr/n)), DR=new Float32Array(n*3);
      for(let i=0;i<n;i++){
        const u=(pts[i].clone().sub(C).dot(M)-a0)/((a1-a0)||1), k=R*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u))),0.9);
        DR[i*3]=N0[i*3]*k; DR[i*3+1]=N0[i*3+1]*k; DR[i*3+2]=N0[i*3+2]*k;
      }
      d.DR=DR;
    }
    return d;
  });
  pull.root=root; pull.gh=gh; pull.ep=pe; pull.K=K; pull.grip=grip; pull.side=side; pull.rigid=rigid; pull.deform=deform;
  pull.groups=PU_GROUPS.map(g=>{
    const ms=deform.filter(d=>d.muscle===g), mats=[...new Set(ms.map(d=>d.o.userData.mat0||d.o.material))];
    return {def:g,meshes:ms,mats:mats,color0:mats.map(m=>m.color.clone()),sid:ms.length?ms[0].o.userData.id:null,act:0,len:1,girth:1};
  }).filter(g=>g.meshes.length);
  /* 봉 위치: 매달린 자세(p=0)에서의 손아귀 위치(발이 바닥에서 조금 뜨도록 5 cm 위) */
  pull.bar=null; const f0=puFrames(puAngles(0)); pull.bar=f0.hand.clone().add(new T.Vector3(0,realElbow.curl?0:0.05,0));
  pull.tr0=puFrames(puAngles(0)).tr.clone();
  const L=Math.max(0.5,Math.abs(pull.bar.x)+0.25);
  const bg=new T.CylinderGeometry(0.014,0.014,2*L,28); bg.rotateZ(Math.PI/2);
  const bm=new T.Mesh(bg,new T.MeshStandardMaterial({color:0x8d939b,roughness:.32,metalness:.75,envMapIntensity:.6}));
  bm.position.set(0,pull.bar.y,pull.bar.z); bm.castShadow=true; pull.barMesh=bm;
  pull.ready=true; pull.drawn=-1;
  return true;
}
/* 분절 행렬 [몸통, 어깨뼈, 위팔, 아래팔·손]. 손아귀가 봉에 고정되도록 몸 전체를 옮긴다(좌우 이동은 하지 않음) */
function puFrames(an){
  const c=pull.gh;
  const M0=puRot(c,PU_X,-deg(an.B));                                         /* 몸통을 뒤로 기울임 */
  const M1=M0.clone().multiply(new T.Matrix4().makeTranslation(0,an.sc,0));   /* 어깨뼈 올림·내림 */
  const M2=M1.clone().multiply(puRot(c,PU_X,deg(an.S)));                       /* 어깨 굽힘 */
  const M3=M2.clone().multiply(puRot(pull.ep,pull.K,deg(an.E)));               /* 팔꿈치 굽힘 */
  const hand=pull.grip.clone().applyMatrix4(M3);
  const tr=pull.bar?pull.bar.clone().sub(hand):new T.Vector3(); tr.x=0;
  const Tm=new T.Matrix4().makeTranslation(tr.x,tr.y,tr.z);
  return {M:[M0,M1,M2,M3].map(m=>Tm.clone().multiply(m)),tr:tr,hand:hand.add(tr)};
}
function puApply(){
  const an=pull.ang, F=puFrames(an); pull.F=F;
  pull.rise=pull.tr0?F.tr.y-pull.tr0.y:0;
  pull.rigid.forEach(r=>r.o.matrix.multiplyMatrices(F.M[r.seg],r.base));
  const E0=F.M[0].elements, E1=F.M[1].elements, E2=F.M[2].elements;
  const c=pull.gh, cy=c.y, cz=c.z, th=deg(an.S), sc=an.sc, pe=pull.ep, K=pull.K, kx=K.x,ky=K.y,kz=K.z, te=deg(an.E);
  const ce=Math.cos(te), se=Math.sin(te), cg=Math.cos(th), sg=Math.sin(th);
  pull.deform.forEach(d=>{
    const P=d.geo.attributes.position.array, N=d.geo.attributes.normal.array, P0=d.P0, N0=d.N0, TT=d.T, WE=d.WE, LB=d.LB, W0=d.W0, W1=d.W1, n=TT.length;
    const gk=d.muscle?gVis(d.girth):0, DR=d.DR;
    for(let i=0;i<n;i++){
      const j=i*3;
      let x=P0[j],y=P0[j+1],z=P0[j+2], nx=N0[j],ny=N0[j+1],nz=N0[j+2];
      if(DR){ x+=DR[j]*gk; y+=DR[j+1]*gk; z+=DR[j+2]*gk; }
      /* 팔꿈치: 아래팔 쪽 가중치만큼 굽힘 축으로 회전 */
      const we=WE[i];
      if(we>0){ let c1=ce,s1=se; if(we<1){ const a=te*we; c1=Math.cos(a); s1=Math.sin(a); }
        const vx=x-pe.x, vy=y-pe.y, vz=z-pe.z, kd=(kx*vx+ky*vy+kz*vz)*(1-c1);
        x=pe.x+vx*c1+(ky*vz-kz*vy)*s1+kx*kd; y=pe.y+vy*c1+(kz*vx-kx*vz)*s1+ky*kd; z=pe.z+vz*c1+(kx*vy-ky*vx)*s1+kz*kd;
        const nd=(kx*nx+ky*ny+kz*nz)*(1-c1), mx=nx*c1+(ky*nz-kz*ny)*s1+kx*nd, my=ny*c1+(kz*nx-kx*nz)*s1+ky*nd, mz=nz*c1+(kx*ny-ky*nx)*s1+kz*nd;
        nx=mx; ny=my; nz=mz; }
      /* 어깨: 사슬을 따라 몸통 → 어깨뼈 → 위팔로 이어지는 가중치(회전은 위팔뼈머리 중심) */
      const t=TT[i]; let e, rx=x, ry=y, rz=z, sx=nx, sy=ny, sz=nz;
      if(t<=1){ ry=y+t*sc; e=E0; }
      else { let c2=cg,s2=sg; if(t<2){ const a=th*(t-1); c2=Math.cos(a); s2=Math.sin(a); }
        const vy=y-cy, vz=z-cz; ry=cy+vy*c2+vz*s2; rz=cz-vy*s2+vz*c2;            /* -x 축 회전 */
        const my=ny*c2+nz*s2, mz=-ny*s2+nz*c2; sy=my; sz=mz; e=E1; }
      let px=e[0]*rx+e[4]*ry+e[8]*rz+e[12], py=e[1]*rx+e[5]*ry+e[9]*rz+e[13], pz=e[2]*rx+e[6]*ry+e[10]*rz+e[14];
      const lb=LB[i];
      if(lb>0){
        const w0=W0[i], w1=W1[i], w2=1-w0-w1;
        const qx=w0*(E0[0]*x+E0[4]*y+E0[8]*z+E0[12])+w1*(E1[0]*x+E1[4]*y+E1[8]*z+E1[12])+w2*(E2[0]*x+E2[4]*y+E2[8]*z+E2[12]);
        const qy=w0*(E0[1]*x+E0[5]*y+E0[9]*z+E0[13])+w1*(E1[1]*x+E1[5]*y+E1[9]*z+E1[13])+w2*(E2[1]*x+E2[5]*y+E2[9]*z+E2[13]);
        const qz=w0*(E0[2]*x+E0[6]*y+E0[10]*z+E0[14])+w1*(E1[2]*x+E1[6]*y+E1[10]*z+E1[14])+w2*(E2[2]*x+E2[6]*y+E2[10]*z+E2[14]);
        px+=(qx-px)*lb; py+=(qy-py)*lb; pz+=(qz-pz)*lb;
      }
      P[j]=px; P[j+1]=py; P[j+2]=pz;
      N[j]=e[0]*sx+e[4]*sy+e[8]*sz; N[j+1]=e[1]*sx+e[5]*sy+e[9]*sz; N[j+2]=e[2]*sx+e[6]*sy+e[10]*sz;
    }
    d.geo.attributes.position.needsUpdate=true; d.geo.attributes.normal.needsUpdate=true;
  });
}
function puSwap(on){
  elCurlSet(on);
  pull.deform.forEach(d=>{ d.o.geometry=on?d.geo:d.geo0; d.o.matrix.copy(on?new T.Matrix4():d.base); d.o.matrixAutoUpdate=false; d.o.frustumCulled=!on; });
  if(on){ if(pull.barMesh&&!pull.barMesh.parent) pull.root.add(pull.barMesh); }
  else{
    pull.rigid.forEach(r=>r.o.matrix.copy(r.base));
    pull.groups.forEach(g=>g.mats.forEach((m,i)=>m.color.copy(g.color0[i])));
    if(pull.barMesh&&pull.barMesh.parent) pull.barMesh.parent.remove(pull.barMesh);
  }
}
function puBounds(){ pull.deform.forEach(d=>{ d.geo.computeBoundingSphere(); d.geo.computeBoundingBox(); }); }
function puRefreshUI(){
  renderSimPick();
  const on=pull.on;
  document.getElementById("realPull").setAttribute("aria-pressed",on+"");
  document.getElementById("pullPanel").classList.toggle("on",on);
  document.getElementById("pullcard").hidden=!on;
  document.getElementById("puPlay").textContent=pull.playing?"Ⅱ 일시정지":"▶ 자동 움직임";
  document.getElementById("puPlay").setAttribute("aria-pressed",pull.playing+"");
  const note=document.getElementById("realisticNote");
  if(on) note.textContent="턱걸이 시뮬레이터 · 실제 상지 GLB";
  note.hidden=!(on||realElbow.on||squat.on||bend.on);
}
function startPull(){
  if(pull.on) return;
  if(realElbow.on) stopRealElbow();
  pull.on=true; pull.failed=false;
  pull.playing=!reduce; pull.p=0; pull.target=0; pull.phase=0; pull.prev=0; pull.velS=0;
  if(sysId!=="d-upper"||(mode!=="learn"&&mode!=="move")){ sysId="d-upper"; if(mode!=="move") mode="learn"; sel=null; quiz.q=null; moveState.playing=false;
    document.getElementById("listcard").hidden=false; refresh(true); }
  puRefreshUI();
  try{ history.replaceState(null,"","#pullup"); }catch(e){}
  document.getElementById("puHint").textContent="실제 상지 모델을 불러오는 중…";
  const wait=()=>{
    if(!pull.on) return;
    if(REAL_VIEWS["d-upper"].failed||!GLB_OK){ puFail("실제 상지 모델을 불러오지 못해 시뮬레이터를 실행할 수 없습니다."); return; }
    if(!realCache["d-upper"]){ setTimeout(wait,150); return; }
    if(!pull.ready) document.getElementById("puHint").textContent="근육과 뼈의 연결을 계산하는 중…";
    setTimeout(()=>{
      if(!pull.on) return;
      if(!puSetup()){ puFail("모델에서 어깨·팔 구조를 찾지 못했습니다."); return; }
      puSwap(true); pull.drawn=-1; pull.ang=puAngles(pull.p); puApply(); puBounds(); mirrorBuild(pull.root);
      document.getElementById("puHint").textContent="슬라이더로 올라간 정도를 바꾸거나 자동 움직임을 재생하세요. 화면을 끌면 앞·옆에서도 볼 수 있습니다.";
      puBuildRows();
      const bw=new T.Vector3(0,pull.bar.y-0.9,0).applyMatrix4(pull.root.matrixWorld);   /* 봉부터 발끝까지 전신 */
      flyTo(bw,38,-2.65*(pull.side<0?1:-1),1.45);
    },30);
  };
  wait();
}
function puFail(msg){ pull.failed=true; pull.playing=false; document.getElementById("puHint").textContent=msg; puRefreshUI(); }
function stopPull(){
  if(!pull.on) return;
  pull.on=false; pull.playing=false;
  mirrorClear();
  if(pull.ready){ puSwap(false); puBounds(); }
  puRefreshUI();
  if(location.hash==="#pullup"){ try{ history.replaceState(null,"",location.pathname+location.search); }catch(e){} }
}
function puBuildRows(){
  const rows=document.getElementById("puRows"); let r0="";
  const head={ag:"주동근 · Prime movers",syn:"협력근 · Synergists",ant:"길항근 · Antagonists"};
  rows.innerHTML=pull.groups.map((g,i)=>{
    const h=g.def.role!==r0?'<tr class="el-grp"><td colspan="5">'+head[g.def.role]+"</td></tr>":""; r0=g.def.role;
    return h+'<tr data-i="'+i+'"><td><button class="el-name" type="button"><span class="el-sw"></span><span><b>'+nm(g.def)
    +'</b><i translate="no">'+nm2(g.def)+'</i></span></button></td><td><span class="el-state r">이완</span></td>'
    +'<td><span class="el-bar"><i></i></span></td><td class="el-num el-gir">100%</td><td class="el-num el-len">100%</td></tr>'; }).join("");
  pull.groups.forEach((g,i)=>{
    const tr=rows.querySelector('tr[data-i="'+i+'"]');
    g.ui={sw:tr.querySelector(".el-sw"),st:tr.querySelector(".el-state"),bar:tr.querySelector(".el-bar i"),gir:tr.querySelector(".el-gir"),len:tr.querySelector(".el-len")};
    const b=tr.querySelector(".el-name");
    b.title=g.def.ko+" — 기시: "+g.def.origin+" · 정지: "+g.def.insertion+" · 작용: "+g.def.action;
    b.onclick=()=>{ if(g.sid&&sel!==g.sid) select(g.sid); };
  });
}
function puState(){ return pull.p<0.05?0:pull.p>0.95?1:2; }
function puUpdatePanel(){
  const an=pull.ang, dir=pull.dir, st=puState();
  document.getElementById("puPct").textContent=Math.round(pull.p*100)+"%";
  document.getElementById("puS").textContent=Math.round(an.S)+"°";
  document.getElementById("puE").textContent=Math.round(an.E)+"°";
  document.getElementById("puRise").textContent=Math.round(pull.rise*100)+"cm";
  document.getElementById("puLean").textContent=Math.round(an.B)+"°";
  const ph=document.getElementById("puPhase"), en=document.getElementById("puPhaseEn");
  const ag=document.getElementById("puAgonist"), sy=document.getElementById("puSynergist"), anE=document.getElementById("puAntagonist");
  const AG="광배근 (넓은등근) · 대원근 (큰원근) · 상완이두근 (위팔두갈래근) · 상완근 (위팔근)", SY="대흉근 흉늑부 (큰가슴근 복장갈비부분) · 상완요골근 (위팔노근) · 승모근 상행부 (등세모근 오름부분) · 큰·소능형근 (작은마름근) · 삼각근 후부 (어깨세모근 뒤부분)", AN="삼각근 전부 (어깨세모근 앞부분) · 상완삼두근 (위팔세갈래근)";
  if(dir>0){ ph.textContent="끌어올리기"; en.textContent="PULL · CONCENTRIC";
    ag.innerHTML=AG+"<small>단축성 수축 · 짧아지고 두꺼워지며 팔을 끌어내리고(어깨 폄) 팔꿈치를 굽혀 몸을 들어 올림</small>";
    sy.innerHTML=SY+"<small>어깨 폄·팔꿈치 굽힘을 돕고, 어깨뼈를 아래·안쪽으로 끌어당겨 고정</small>";
    anE.innerHTML=AN+"<small>이완 · 반대 방향 근육이라 길어지며 움직임을 허용</small>"; }
  else if(dir<0){ ph.textContent="천천히 내려가기"; en.textContent="LOWER · ECCENTRIC";
    ag.innerHTML=AG+"<small>신장성 수축 · 길어지면서도 힘을 내 몸이 천천히 내려가게 함 (내리는 힘은 중력)</small>";
    sy.innerHTML=SY+"<small>함께 길어지며 속도를 조절</small>";
    anE.innerHTML=AN+"<small>이완 · 다시 짧아짐</small>"; }
  else if(st===0){ ph.textContent="정지 · 매달리기"; en.textContent="DEAD HANG";
    ag.innerHTML="승모근 상행부 (등세모근 오름부분) · 광배근 (넓은등근)<small>약한 등척성 수축 · 어깨가 귀 쪽으로 빠지지 않게 붙잡음 (손아귀는 아래팔의 손가락 굽힘근)</small>";
    sy.innerHTML="상완이두근 (위팔두갈래근) · 상완근 (위팔근)<small>거의 이완 · 팔꿈치가 거의 펴져 있음</small>";
    anE.innerHTML=AN+"<small>이완</small>"; }
  else if(st===1){ ph.textContent="정지 · 턱이 봉 위"; en.textContent="TOP HOLD";
    ag.innerHTML="상완이두근 (위팔두갈래근) · 상완근 (위팔근) · 광배근 (넓은등근)<small>등척성 수축 · 길이 변화 없이 힘을 내 몸을 봉 높이에 붙잡음</small>";
    sy.innerHTML="대원근 (큰원근) · 승모근 상행부 (등세모근 오름부분)<small>어깨뼈를 아래로 당겨 고정</small>";
    anE.innerHTML=AN+"<small>이완</small>"; }
  else { ph.textContent="정지 · 중간에서 버티기"; en.textContent="ISOMETRIC";
    ag.innerHTML=AG+"<small>등척성 수축 · 길이 변화 없이 힘을 내 자세 유지</small>";
    sy.innerHTML=SY+"<small>자세 유지를 도움</small>"; anE.innerHTML=AN+"<small>이완</small>"; }
  ph.dataset.dir=dir;
  pull.groups.forEach(g=>{
    if(!g.ui) return;
    const hex="#"+g.mats[0].color.clone().convertLinearToSRGB().getHexString();
    g.ui.st.textContent=actLabel(g.act,g.cmode);
    g.ui.st.className=actClass(g.act);
    g.ui.bar.style.width=Math.round(g.act*100)+"%"; g.ui.bar.style.background=hex; g.ui.sw.style.background=hex;
    g.ui.gir.textContent=girTxt(g.girth); g.ui.len.textContent=Math.round(g.len*100)+"%";
  });
}
function puTick(dt){
  const E=pull; if(!E.on) return;
  const s=Math.min(.05,Math.max(.001,dt/1000));
  if(E.playing){ E.phase+=s*E.speed*(Math.PI*2/5); E.p=0.5*(1-Math.cos(E.phase));
    document.getElementById("puSlider").value=Math.round(E.p*100); }
  else E.p+=(E.target-E.p)*(1-Math.exp(-s*8));
  const vel=(E.p-E.prev)/s; E.prev=E.p;
  E.velS+=(vel-E.velS)*(1-Math.exp(-s*8));
  E.dir=E.velS>0.03?1:E.velS<-0.03?-1:0;            /* +1 끌어올리기, -1 내려가기 */
  if(!E.ready) return;
  E.ang=puAngles(E.p); const p=E.p, st=puState(), dir=E.dir;
  let A;
  if(dir>0) A={lat:.9,teres:.78,bic:.6+.35*p,brach:.65+.3*p,pec:.2+.45*(1-p),brr:.45+.3*p,ltrap:.62,pdelt:.45+.25*p,adelt:.06,tri:.14};
  else if(dir<0) A={lat:.62,teres:.52,bic:.45+.25*p,brach:.5+.25*p,pec:.15+.3*(1-p),brr:.35+.2*p,ltrap:.45,pdelt:.35+.15*p,adelt:.05,tri:.1};
  else if(st===0) A={lat:.22,teres:.15,bic:.1,brach:.1,pec:.1,brr:.12,ltrap:.32,pdelt:.08,adelt:.05,tri:.06};
  else if(st===1) A={lat:.6,teres:.5,bic:.82,brach:.86,pec:.22,brr:.6,ltrap:.5,pdelt:.4,adelt:.05,tri:.15};
  else A={lat:.66,teres:.55,bic:.6,brach:.66,pec:.35,brr:.45,ltrap:.5,pdelt:.45,adelt:.05,tri:.1};
  A.rhmaj=A.ltrap*.9; A.rhmin=A.ltrap*.8;   /* 마름근: 오름 부분 등세모근과 함께 어깨뼈를 붙잡음 */
  const k=1-Math.exp(-s*5); let changed=Math.abs(E.p-E.drawn)>.0005;
  E.groups.forEach(g=>{
    const before=g.act; g.act+=(A[g.def.key]-g.act)*k; if(Math.abs(g.act-before)>.002) changed=true;
    g.len=puLen(g.def.key,E.ang);
    if(contractGirth(g,s)) changed=true;
    const col=EL_RELAX.clone().lerp(EL_CONTRACT,Math.min(1,g.act*1.1));
    g.mats.forEach(m=>m.color.copy(col));
  });
  if(changed){
    E.groups.forEach(g=>g.meshes.forEach(d=>{ d.girth=g.girth; }));
    puApply(); E.drawn=E.p;
  }
  const now=performance.now();
  if(now-E.lastUI>90){ puUpdatePanel(); E.lastUI=now; }
  if(changed&&now-E.lastBounds>500){ puBounds(); E.lastBounds=now; }
}
document.getElementById("puSlider").addEventListener("input",e=>{
  if(!pull.on) startPull();
  pull.target=Math.max(0,Math.min(1,(+e.target.value||0)/100));
  if(pull.playing){ pull.playing=false; puRefreshUI(); }
});
document.getElementById("puReset").addEventListener("click",()=>{ pull.target=0; pull.playing=false; document.getElementById("puSlider").value=0; puRefreshUI(); });
document.getElementById("puClose").addEventListener("click",stopPull);
document.getElementById("puPlay").addEventListener("click",()=>{
  if(!pull.on){ startPull(); return; }
  pull.playing=!pull.playing;
  if(pull.playing) pull.phase=Math.acos(Math.min(1,Math.max(-1,1-2*pull.p)));
  else pull.target=pull.p;
  puRefreshUI();
});
document.querySelectorAll("#puSpeed button").forEach(b=>b.addEventListener("click",()=>{
  pull.speed=+b.dataset.s;
  document.querySelectorAll("#puSpeed button").forEach(x=>x.setAttribute("aria-pressed",(x===b)+""));
}));

/* ===================== 시뮬레이터 좌우 대칭(왼쪽 몸) =====================
   정밀 상지·하지 모델에는 몸의 오른쪽(과 가운데 뼈)만 들어 있다. 시뮬레이터가 켜져 있는 동안 오른쪽 구조를 좌우로 뒤집은
   복사본을 만들어 왼쪽 몸까지 전신을 보여준다. 복사본은 원본과 같은 형상(변형된 형상 포함)과 재질을 그대로 쓰므로
   움직임·굵기·색 변화가 양쪽에서 똑같이 보인다. */
const simMirror={root:null,pairs:[]};
function mirrorClear(){
  simMirror.pairs.forEach(([o,m])=>{ if(m.parent) m.parent.remove(m); const k=picks.indexOf(m); if(k>=0) picks.splice(k,1); });
  simMirror.pairs=[]; simMirror.root=null;
}
function mirrorBuild(root,extra){
  mirrorClear();
  const src=[]; root.children.forEach(o=>{ if(o.isMesh&&o.userData.isRight) src.push(o); });
  (extra||[]).forEach(o=>{ if(o&&o.parent===root&&src.indexOf(o)<0) src.push(o); });
  src.forEach(o=>{
    const m=new T.Mesh(o.geometry,o.material);
    m.matrixAutoUpdate=false; m.frustumCulled=false; m.castShadow=o.castShadow; m.receiveShadow=o.receiveShadow; m.renderOrder=o.renderOrder;
    m.userData={id:o.userData.id,anatomyName:o.userData.anatomyName,anatomyGroup:o.userData.anatomyGroup,anatomyFile:o.userData.anatomyFile,ctx:o.userData.ctx,mirrorOf:o};
    m.matrix.multiplyMatrices(MIRROR,o.matrix);
    root.add(m); if(o.userData.id&&picks.indexOf(o)>=0) picks.push(m);
    simMirror.pairs.push([o,m]);
  });
  simMirror.root=root;
}
function mirrorSync(){
  simMirror.pairs.forEach(([o,m])=>{
    m.geometry=o.geometry; m.material=o.material; m.visible=o.visible;
    m.matrix.multiplyMatrices(MIRROR,o.matrix);
  });
}
/* ===================== 웨이트 트레이닝 동작 정의 =====================
   keys: 시작(t=0)·끝(t=1) 자세. P=몸 전체 앞기울기(+앞으로 숙임, -90 반듯이 누움, +90 엎드림), Lu/Th/Nk=허리·등·목 굽힘.
   B=양쪽 공통, R/L=한쪽. sh=[팔 올리는 면(0 옆, 90 앞), 올림 각, 바깥돌림], elb=팔꿈치 굽힘, sc=[어깨뼈 올림, 내밈(+)/모음(-)],
   hip=[굽힘, 벌림], kn=무릎 굽힘, an=발목 발등굽힘(+)/발바닥굽힘(-), leg=[넙다리·종아리의 세상 기준 앞쪽 각] → 발이 바닥과 평행,
   shW=팔의 세상 기준 각(0 아래로 수직). anchor=고정되는 받침점(fy=바닥 위 높이 m), solve=몸 기울기를 맞춰 닿게 할 다른 받침점.
   cd=+1이면 슬라이더 0→100%가 힘을 내는(단축성) 방향, -1이면 반대. 근육: ag 주동근, syn 협력근, stab 안정근, ant 길항근. */
const exR=v=>Math.round(v)+"°";
const EXT={elb:["팔꿈치 굽힘",a=>exR(a.R.elb)], sh:["어깨 올림",a=>exR(a.R.sh[1])], pl:["팔 면(0옆·90앞)",a=>exR(a.R.sh[0])],
  hip:["엉덩관절 굽힘",a=>exR(a.R.hip[0])], kn:["무릎 굽힘",a=>exR(a.R.kn)], an:["발목 (발등+)",a=>exR(a.R.an)],
  tr:["몸통 기울기",a=>exR(a.P+a.Lu+a.Th)], sp:["척주 굽힘",a=>exR(a.Lu+a.Th+a.Nk)], knL:["뒷무릎 굽힘",a=>exR(a.L.kn)], hipL:["왼 엉덩관절",a=>exR(a.L.hip[0])]};
const EX_CATS=[{id:"chest",ko:"가슴",icon:"🫁"},{id:"back",ko:"등",icon:"🔙"},{id:"legs",ko:"하체",icon:"🦵"},{id:"shoulder",ko:"어깨",icon:"🤷"},
  {id:"arms",ko:"팔",icon:"💪"},{id:"core",ko:"복근·코어",icon:"🧘"},{id:"basic",ko:"기본 동작",icon:"🦴"}];
const EX_BASIC=[{id:"b-elbow",ko:"팔꿈치 굽히고 펴기",en:"Elbow flexion",basic:"elbow"},{id:"b-squat",ko:"앉았다 일어서기",en:"Sit-to-stand",basic:"squat"},
  {id:"b-bend",ko:"허리 숙이고 펴기",en:"Trunk flexion",basic:"bend"},{id:"b-pull",ko:"턱걸이 (친업)",en:"Chin-up",basic:"pull"}];
const EX_SUP={P:-90}, BENCH=[{t:"box",s:[0.32,0.45,1.25],c:[0,0.225,-0.08],rel:"backMid",mat:"pad"}];
const EX_DEFS=[
 /* m = 근육 역할(ag 주동근 · syn 협력근 · stab 안정근 · ant 길항근). 2026-12 근전도(EMG) 문헌과 대조해 정리 — 근거는 프로젝트지도.md "운동별 근육 역할 근거" */
 /* ---------- 가슴 ---------- */
 {id:"bench",cat:"chest",gw:0.8,ko:"벤치프레스",en:"Bench Press",cd:1,t0:"바가 가슴에",t1:"팔을 편 자세",ct:"밀어 올리기",et:"천천히 내리기",
  desc:"벤치에 누워 바벨을 가슴까지 내렸다가 밀어 올립니다. 가슴 전체·어깨 앞·상완삼두근 (위팔세갈래근)을 함께 쓰는 대표적인 복합 운동입니다.",
  keys:[{t:0,P:-90,B:{sh:[-18,72,0],elb:92,hip:[-15,0],kn:85,an:0,wr:[-15,0]}},{t:1,P:-90,B:{sh:[78,92,0],elb:5,hip:[-15,0],kn:85,an:0,wr:[-8,0]}}],
  anchor:{pt:"backT",fy:0.47},props:BENCH.concat([{t:"barbell"}]),cam:{at:"chest",th:-1.25,ph:1.2,r:26},
  m:{ag:["pecL","deltA","tri"],syn:["pecU","serr"],stab:["infra","teresMin","supra","subscap","lat"],ant:["deltP","bic"]},tiles:[EXT.elb,EXT.sh,EXT.pl]},
 {id:"incline",cat:"chest",gw:0.72,ko:"인클라인 벤치프레스",en:"Incline Bench Press",cd:1,t0:"바가 윗가슴에",t1:"팔을 편 자세",ct:"밀어 올리기",et:"천천히 내리기",
  desc:"등받이를 30~45° 세운 벤치에서 바벨을 밀어 올립니다. 팔이 머리 쪽으로 더 올라가 대흉근 (큰가슴근) 윗부분(빗장 부분)과 어깨 앞을 더 많이 씁니다.",
  keys:[{t:0,P:-45,B:{sh:[20,72,0],elb:100,leg:[90,0],wr:[-15,0]}},{t:1,P:-45,B:{sh:[80,0,0],shW:178,elb:5,leg:[90,0],wr:[-8,0]}}],
  anchor:{pt:"seat",fy:0.5},props:[{t:"box",s:[0.34,0.06,0.42],c:[0,0.47,0.08],rel:"seat",mat:"pad"},{t:"box",s:[0.32,0.06,0.95],c:[0,0.0,-0.02],rel:"backMid",relY:true,rx:45,mat:"pad"},{t:"barbell"}],
  cam:{at:"chest",th:-1.2,ph:1.3,r:27},m:{ag:["pecU","deltA","tri"],syn:["pecL","serr"],stab:["infra","teresMin","supra","subscap"],ant:["deltP","lat","bic"]},tiles:[EXT.elb,EXT.sh,EXT.pl]},
 {id:"dips",cat:"chest",ko:"딥스",en:"Dips",cd:-1,t0:"팔을 편 자세(위)",t1:"가장 내려간 자세",ct:"밀어 올리기",et:"천천히 내려가기",
  desc:"평행봉을 짚고 몸을 내렸다가 밀어 올립니다. 몸을 앞으로 기울이면 아랫가슴, 세우면 상완삼두근 (위팔세갈래근)을 더 씁니다.",
  keys:[{t:0,P:12,B:{sh:[85,0,0],shW:0,elb:5,hip:[25,0],kn:75,an:-25,wr:[-12,0]}},{t:1,P:25,B:{sh:[98,0,0],shW:-62,elb:95,hip:[30,0],kn:80,an:-25,wr:[-12,0]}}],
  anchor:{pt:"hands",fy:1.2},props:[{t:"dipbars"}],pr:90,cam:{at:"chest",th:-1.0,ph:1.42,r:30},
  m:{ag:["pecL","tri"],syn:["deltA","pecMin"],stab:["serr","trapL","rhombMaj","rhombMin","lat","subscap","rectAb"],ant:["bic","deltP"]},tiles:[EXT.elb,EXT.sh,EXT.tr]},
 {id:"fly",cat:"chest",ko:"덤벨 플라이 / 펙덱 플라이",en:"Dumbbell Fly",cd:1,t0:"팔을 벌린 자세",t1:"가슴 위에서 모은 자세",ct:"팔 모으기",et:"천천히 벌리기",
  desc:"팔꿈치를 살짝 굽힌 채 큰 원을 그리며 팔을 가슴 위로 모읍니다(수평 모음). 팔꿈치 각도는 거의 그대로이고 어깨만 움직이는 고립 운동입니다.",
  keys:[{t:0,P:-90,B:{sh:[5,88,0],elb:25,hip:[-15,0],kn:85,pr:15}},{t:1,P:-90,B:{sh:[86,92,0],elb:25,hip:[-15,0],kn:85,pr:90}}],
  anchor:{pt:"backT",fy:0.47},props:BENCH.concat([{t:"dumbbell"}]),cam:{at:"chest",th:-0.6,ph:0.95,r:28},
  m:{ag:["pecL","pecU"],syn:["deltA","bic"],stab:["brach","tri","serr","infra","teresMin"],ant:["deltP","trapM","rhombMaj","rhombMin"]},tiles:[EXT.pl,EXT.sh,EXT.elb]},
 {id:"pushup",cat:"chest",ko:"푸시업",en:"Push-up",cd:-1,t0:"팔을 편 자세",t1:"가슴이 바닥 가까이",ct:"밀어 올리기",et:"천천히 내려가기",
  desc:"손과 발끝으로 몸을 일직선으로 받친 채 팔을 굽혔다 폅니다. 가슴·어깨 앞·상완삼두근 (위팔세갈래근)과 함께 배·엉덩이 근육이 몸통을 곧게 버팁니다.",
  keys:[{t:0,P:68,B:{sh:[72,0,0],shW:0,elb:3,an:0}},{t:1,P:82,B:{sh:[55,0,0],shW:-80,elb:95,an:0}}],
  anchor:{pt:"palms",fy:0.002},solve:{pt:"toes",fy:0.01,rng:[-40,40]},hand:{pr:176,c:0.05,flat:true},cam:{at:"chest",th:-1.45,ph:1.35,r:27},
  m:{ag:["pecL","tri","deltA"],syn:["pecU","serr"],stab:["rectAb","obl","glMax","quad","subscap"],ant:["deltP","bic"]},tiles:[EXT.elb,EXT.sh,EXT.tr]},
 /* ---------- 등 ---------- */
 {id:"deadlift",cat:"back",ko:"데드리프트",en:"Deadlift",cd:1,t0:"바가 바닥 가까이",t1:"선 자세",ct:"들어 올리기",et:"천천히 내리기",
  desc:"허리를 곧게 편 채 엉덩관절과 무릎을 펴며 바닥의 바벨을 들어 올립니다. 척추기립근 (척추세움근)·대퇴사두근 (넙다리네갈래근)·대둔근 (큰볼기근)·슬굴곡근 (넙다리뒤근육)이 함께 주로 일하는 전신 운동입니다.",
  keys:[{t:0,P:62,Lu:8,B:{leg:[58,-22],sh:[90,0,0],shW:0,elb:0}},{t:1,P:0,B:{leg:[0,0],sh:[90,0,0],shW:0,elb:0}}],
  anchor:{pt:"feet"},props:[{t:"barbell",r:0.22}],cam:{at:"pelvis",th:-1.15,ph:1.45,r:30},
  m:{ag:["iliocost","longis","spinalis","quad","glMax","ham"],syn:["add"],stab:["trapU","trapM","lat","rhombMaj","rhombMin","levator","rectAb","obl","fflex","gastro","soleus"],ant:["ilio","tibA"]},tiles:[EXT.hip,EXT.kn,EXT.tr]},
 {id:"pulldown",cat:"back",gw:0.8,palm:[0,0,1],fvert:1,path:[M=>exPt("hands",M),M=>exPt("chest",M).add(new T.Vector3(0,0.05,0.08))],ko:"풀업 / 렛풀다운",en:"Lat Pulldown",cd:1,t0:"팔을 뻗은 자세",t1:"바를 가슴 앞까지",ct:"끌어내리기",et:"천천히 올리기",
  desc:"앉아서 머리 위의 바를 넓게 잡고 가슴 앞까지 끌어내립니다. 풀업과 같은 수직 끌어당기기 동작으로 광배근 (넓은등근)을 넓게 발달시킵니다. (매달려 하는 풀업은 '기본 동작 › 턱걸이'에서 볼 수 있습니다.)",
  keys:[{t:0,P:-8,B:{sh:[12,150,40],elb:8,leg:[90,0]}},{t:1,P:-12,B:{sh:[30,60,10],elb:110,leg:[90,0]}}],
  anchor:{pt:"seat",fy:0.47},props:[{t:"box",s:[0.4,0.08,0.4],c:[0,0.43,0.05],rel:"seat",mat:"pad"},{t:"cable",to:[0,2.45,0.05],len:1.1}],
  cam:{at:"chest",th:-2.55,ph:1.42,r:31},m:{ag:["lat"],syn:["teres","bic","brach","brr","infra","rhombMaj","rhombMin","trapM","trapL","deltP","pecL"],stab:["rectAb","obl"],ant:["deltA","deltM","pecU","tri"]},tiles:[EXT.sh,EXT.elb,EXT.pl]},
 {id:"bbrow",cat:"back",gw:0.54,ko:"바벨로우 / 덤벨로우",en:"Bent-over Row",cd:1,t0:"팔을 내린 자세",t1:"바를 배꼽 쪽으로",ct:"당기기",et:"천천히 내리기",
  desc:"상체를 숙인 채 바벨을 배꼽 쪽으로 당깁니다. 어깨뼈를 모으며 등 가운데(능형근[마름근]·승모근[등세모근])와 광배근 (넓은등근)이 두께를 만듭니다.",
  keys:[{t:0,P:52,Lu:5,B:{leg:[25,-15],sh:[90,0,0],shW:0,elb:0,sc:[0,5]}},{t:1,P:52,Lu:5,B:{leg:[25,-15],sh:[80,0,0],shW:-78,elb:98,sc:[0,-14]}}],
  anchor:{pt:"feet"},props:[{t:"barbell",r:0.22}],cam:{at:"chest",th:-1.25,ph:1.42,r:28},
  m:{ag:["lat","trapM","rhombMaj","rhombMin","deltP"],syn:["teres","trapL","bic","brach","brr","infra","teresMin"],stab:["iliocost","longis","spinalis","glMax","ham","rectAb"],ant:["pecL","pecU","deltA","tri"]},tiles:[EXT.elb,EXT.sh,EXT.tr]},
 {id:"cablerow",cat:"back",ko:"시티드 케이블 로우",en:"Seated Cable Row",cd:1,t0:"팔을 뻗은 자세",t1:"손잡이를 배 쪽으로",ct:"당기기",et:"천천히 보내기",
  desc:"발판에 발을 대고 앉아 케이블 손잡이를 배 쪽으로 당깁니다. 케이블이 계속 장력을 주어 등 가운데와 광배근 (넓은등근) 아래쪽을 꾸준히 자극합니다.",
  keys:[{t:0,P:14,B:{sh:[90,0,0],shW:88,elb:0,sc:[0,12],leg:[78,70],anAdd:70}},{t:1,P:0,B:{sh:[85,0,0],shW:-38,elb:100,sc:[0,-15],leg:[78,70],anAdd:70}}],
  anchor:{pt:"seat",fy:0.33},props:[{t:"box",s:[0.32,0.32,0.5],c:[0,0.16,0.05],rel:"seat",mat:"pad"},{t:"cable",to:[0,0.34,1.15],len:0.32},{t:"box",s:[0.5,0.38,0.035],c:[0,0.152,0.826],rx:20,mat:"dark"}],pr:90,
  cam:{at:"chest",th:-1.35,ph:1.4,r:28},m:{ag:["lat","rhombMaj","rhombMin","trapM"],syn:["teres","trapL","deltP","bic","brach","brr","infra","teresMin"],stab:["iliocost","longis","spinalis","rectAb"],ant:["pecL","pecU","deltA","tri"]},tiles:[EXT.elb,EXT.sh,EXT.tr]},
 {id:"onerow",cat:"back",ko:"원암 덤벨로우",en:"One-Arm Dumbbell Row",cd:1,side:{R:1,L:0.3},t0:"팔을 내린 자세",t1:"덤벨을 옆구리로",ct:"당기기",et:"천천히 내리기",
  desc:"왼손과 왼무릎을 벤치에 대고 오른팔로 덤벨을 옆구리까지 당깁니다. 한 팔씩 하므로 어깨뼈와 팔의 움직임 범위를 크게 쓸 수 있습니다.",
  keys:[{t:0,P:78,L:{leg:[2,-88],anAdd:-40,sh:[90,0,0],shW:0,elb:0},R:{leg:[12,-4],sh:[90,0,0],shW:0,elb:0,sc:[0,10]}},
        {t:1,P:78,L:{leg:[2,-88],anAdd:-40,sh:[90,0,0],shW:0,elb:0},R:{leg:[12,-4],sh:[85,0,0],shW:-82,elb:95,sc:[0,-16]}}],
  anchor:{pt:"kneeL",fy:0.5},pr:90,hand:{L:{pr:176,c:0.05,flat:true}},props:[{t:"box",s:[0.3,0.45,1.0],c:[0.12,0.225,0.32],rel:"kneeL",mat:"pad"},{t:"dumbbell",side:"R"}],
  cam:{at:"chest",th:-1.3,ph:1.38,r:28},m:{ag:["lat","rhombMaj","rhombMin","trapM","deltP"],syn:["teres","trapL","bic","brach","brr","infra","teresMin"],stab:["iliocost","longis","spinalis","rectAb","obl"],ant:["pecL","pecU","deltA","tri"]},tiles:[EXT.elb,EXT.sh,EXT.tr]},
 /* ---------- 하체 ---------- */
 {id:"squat",cat:"legs",palm:[0,0,1],ko:"스쿼트",en:"Back Squat",cd:-1,t0:"선 자세",t1:"앉은 자세(바닥)",ct:"일어서기",et:"천천히 앉기",
  desc:"바벨을 등 위쪽에 올리고 엉덩이를 뒤로 빼며 앉았다 일어섭니다. 대퇴사두근 (넙다리네갈래근)·대둔근 (큰볼기근)이 주로 일하고 척추기립근 (척추세움근)·배근육이 몸통을 지탱합니다.",
  keys:[{t:0,P:0,B:{leg:[0,0],sh:[35,40,110],elb:120}},{t:1,P:42,Lu:5,B:{leg:[102,-36],sh:[35,40,110],elb:120}}],
  anchor:{pt:"feet"},props:[{t:"barbell",r:0.22,at:"traps"}],cam:{at:"pelvis",th:-1.15,ph:1.45,r:30},
  m:{ag:["quad","glMax"],syn:["add","soleus"],stab:["iliocost","longis","spinalis","rectAb","obl","glMed","ham","gastro"],ant:["ilio","tibA"]},tiles:[EXT.kn,EXT.hip,EXT.an,EXT.tr]},
 {id:"legpress",cat:"legs",ko:"레그 프레스",en:"Leg Press",cd:-1,t0:"다리를 편 자세",t1:"무릎을 굽힌 자세",ct:"밀어내기",et:"천천히 굽히기",
  desc:"등을 기대고 앉아 발판을 밀어냅니다. 허리 부담을 줄인 채 대퇴사두근 (넙다리네갈래근)·대둔근 (큰볼기근)에 큰 무게를 줄 수 있습니다.",
  keys:[{t:0,P:-52,B:{hip:[82,0],kn:5,an:0}},{t:1,P:-52,B:{hip:[128,0],kn:98,an:28}}],
  anchor:{pt:"seat",fy:0.5},props:[{t:"box",s:[0.42,0.07,0.45],c:[0,0.46,0.05],rel:"seat",mat:"pad"},{t:"box",s:[0.4,0.06,0.85],c:[0,0.08,-0.12],rel:"backMid",relY:true,rx:52,mat:"pad"},{t:"sled"}],
  cam:{at:"pelvis",th:-1.45,ph:1.35,r:30,dy:0.25},m:{ag:["quad"],syn:["glMax","add","ham","soleus","gastro"],stab:["rectAb"],ant:["ilio","tibA"]},tiles:[EXT.kn,EXT.hip,EXT.an]},
 {id:"lunge",cat:"legs",ko:"런지",en:"Lunge",cd:-1,side:{R:1,L:0.6},t0:"선 자세(다리 앞뒤로)",t1:"뒷무릎이 바닥 가까이",ct:"일어서기",et:"천천히 내려가기",
  desc:"오른발을 앞에 두고 양 무릎을 굽혀 내려갔다 일어섭니다. 앞다리의 대퇴사두근 (넙다리네갈래근)·대둔근 (큰볼기근)이 주로 일하고, 균형을 잡기 위해 중둔근 (중간볼기근)이 함께 작용합니다.",
  keys:[{t:0,P:0,R:{leg:[24,24],sh:[90,4,0]},L:{leg:[-22,-22],anAdd:-15,sh:[90,4,0]}},{t:1,P:6,R:{leg:[86,-12],sh:[90,4,0]},L:{leg:[-12,-98],anAdd:-55,sh:[90,4,0]}}],
  anchor:{pt:"footR",restZ:true},props:[{t:"dumbbell"}],pr:90,cam:{at:"pelvis",th:-1.45,ph:1.45,r:30},
  m:{ag:["quad","glMax"],syn:["add","ham","soleus"],stab:["glMed","gastro","rectAb","obl","iliocost","longis","spinalis"],ant:["ilio"]},tiles:[EXT.kn,EXT.hip,EXT.knL,EXT.tr]},
 {id:"legext",cat:"legs",ko:"레그 익스텐션",en:"Leg Extension",cd:1,t0:"무릎을 굽힌 자세",t1:"무릎을 편 자세",ct:"다리 펴기",et:"천천히 굽히기",
  desc:"앉아서 정강이 앞의 패드를 들어 올리며 무릎을 폅니다. 대퇴사두근 (넙다리네갈래근)만 따로 쓰는 고립 운동입니다.",
  keys:[{t:0,P:-6,B:{hip:[88,0],kn:92,an:0,sh:[90,10,0],elb:20}},{t:1,P:-6,B:{hip:[88,0],kn:5,an:0,sh:[90,10,0],elb:20}}],
  anchor:{pt:"seat",fy:0.5},props:[{t:"box",s:[0.42,0.07,0.48],c:[0,0.46,0.08],rel:"seat",mat:"pad"},{t:"box",s:[0.4,0.6,0.07],c:[0,0.0,-0.17],rel:"backMid",relY:true,mat:"pad"},{t:"pad",both:true,dz:0.07}],hand:{pr:85,c:0.8},
  cam:{at:"pelvis",th:-1.4,ph:1.42,r:26},m:{ag:["quad"],syn:[],stab:["rectAb"],ant:["ham","gastro"]},tiles:[EXT.kn,EXT.hip]},
 {id:"legcurl",cat:"legs",ko:"레그 컬",en:"Lying Leg Curl",cd:1,t0:"다리를 편 자세",t1:"무릎을 굽힌 자세",ct:"다리 굽히기",et:"천천히 펴기",
  desc:"엎드려 발목 뒤의 패드를 엉덩이 쪽으로 당기며 무릎을 굽힙니다. 슬굴곡근 (넙다리뒤근육)을 따로 쓰는 고립 운동입니다.",
  keys:[{t:0,P:90,B:{hip:[0,0],kn:3,an:0,sh:[30,160,0],elb:60}},{t:1,P:90,B:{hip:[0,0],kn:115,an:0,sh:[30,160,0],elb:60}}],
  anchor:{pt:"pub",fy:0.5},props:[{t:"box",s:[0.34,0.45,1.3],c:[0,0.225,0.28],rel:"pub",mat:"pad"},{t:"pad",both:true,dz:-0.06}],hand:{pr:170,c:0.8},
  cam:{at:"pelvis",th:-1.5,ph:1.25,r:30},m:{ag:["ham"],syn:["gastro"],stab:["glMax","rectAb","tibA"],ant:["quad"]},tiles:[EXT.kn,EXT.hip]},
 {id:"calf",cat:"legs",ko:"카프 레이즈",en:"Calf Raise",cd:1,t0:"뒤꿈치를 내린 자세",t1:"까치발 자세",ct:"뒤꿈치 들기",et:"천천히 내리기",
  desc:"발판 끝에 발 앞쪽을 올리고 뒤꿈치를 들었다 내립니다. 비복근 (장딴지근)·가자미근이 발목을 발바닥 쪽으로 굽힙니다.",
  keys:[{t:0,P:0,B:{an:15}},{t:1,P:0,B:{an:-38}}],
  anchor:{pt:"toes",fy:0.11},props:[{t:"box",s:[0.55,0.1,0.22],c:[0,0.05,0.03],rel:"toes",mat:"dark"},{t:"dumbbell"}],pr:90,
  cam:{at:"pelvis",th:-1.3,ph:1.5,r:30,dy:0.05},m:{ag:["gastro","soleus"],syn:[],stab:["glMed","rectAb","quad"],ant:["tibA"]},tiles:[EXT.an,EXT.kn]},
 /* ---------- 어깨 ---------- */
 {id:"ohp",cat:"shoulder",gw:0.52,ko:"오버헤드 프레스",en:"Overhead Press",cd:1,t0:"바가 어깨 앞",t1:"머리 위로 편 자세",ct:"밀어 올리기",et:"천천히 내리기",
  desc:"선 채로 어깨 앞의 바벨을 머리 위로 밀어 올립니다. 삼각근 (어깨세모근) 앞·가운데 부분과 상완삼두근 (위팔세갈래근)이 주로 일하고, 몸통 근육이 몸을 곧게 지탱합니다.",
  keys:[{t:0,P:0,B:{sh:[50,58,0],elb:125,wr:[-25,0]}},{t:1,P:0,B:{sh:[50,172,0],elb:5,wr:[-8,0]}}],
  anchor:{pt:"feet"},props:[{t:"barbell",r:0.2}],cam:{at:"chest",th:-0.9,ph:1.45,r:31,dy:0.05},
  m:{ag:["deltA","deltM","tri"],syn:["supra","trapU","trapL","serr","pecU"],stab:["rectAb","obl","iliocost","longis","spinalis","glMax"],ant:["lat","teres","bic"]},tiles:[EXT.sh,EXT.elb]},
 {id:"latraise",cat:"shoulder",ko:"사이드 라테럴 레이즈",en:"Side Lateral Raise",cd:1,t0:"팔을 내린 자세",t1:"어깨 높이",ct:"들어 올리기",et:"천천히 내리기",
  desc:"팔꿈치를 살짝 굽힌 채 덤벨을 옆으로 어깨 높이까지 들어 올립니다. 삼각근 (어깨세모근) 가운데 부분을 따로 써서 어깨 폭을 넓힙니다.",
  keys:[{t:0,B:{sh:[15,8,0],elb:15}},{t:1,B:{sh:[15,88,0],elb:15}}],anchor:{pt:"feet"},props:[{t:"dumbbell"}],pr:90,cam:{at:"chest",th:-0.3,ph:1.45,r:28},
  m:{ag:["deltM"],syn:["supra","deltA","deltP","trapU","trapL","serr"],stab:["rectAb"],ant:["lat","teres","pecL"]},tiles:[EXT.sh,EXT.elb]},
 {id:"frontraise",cat:"shoulder",ko:"프론트 레이즈",en:"Front Raise",cd:1,t0:"팔을 내린 자세",t1:"어깨 높이",ct:"들어 올리기",et:"천천히 내리기",
  desc:"덤벨을 몸 앞으로 어깨 높이까지 들어 올립니다. 삼각근 (어깨세모근) 앞부분과 대흉근 (큰가슴근) 윗부분을 씁니다.",
  keys:[{t:0,B:{sh:[90,5,0],elb:10}},{t:1,B:{sh:[90,95,0],elb:10}}],anchor:{pt:"feet"},props:[{t:"dumbbell"}],cam:{at:"chest",th:-1.2,ph:1.45,r:28},
  m:{ag:["deltA"],syn:["pecU","deltM","serr","trapU","trapL"],stab:["rectAb","iliocost","longis","spinalis"],ant:["deltP","lat","teres"]},tiles:[EXT.sh,EXT.elb]},
 {id:"facepull",cat:"shoulder",rope:true,ko:"페이스 풀 / 리버스 펙덱 플라이",en:"Face Pull",cd:1,t0:"팔을 앞으로 뻗은 자세",t1:"손이 얼굴 옆",ct:"당기기",et:"천천히 보내기",
  desc:"얼굴 높이의 케이블 로프를 얼굴 쪽으로 당기며 팔꿈치를 벌리고 어깨를 바깥돌림합니다. 삼각근 (어깨세모근) 뒷부분과 등 위쪽을 보완합니다.",
  keys:[{t:0,B:{sh:[90,92,0],elb:8,sc:[0,10]}},{t:1,B:{sh:[-12,92,72],elb:95,sc:[0,-15]}}],anchor:{pt:"feet"},
  props:[{t:"cable",to:[0,1.62,1.0],len:0.3}],pr:90,cam:{at:"chest",th:-2.4,ph:1.4,r:28},
  m:{ag:["deltP","trapM","rhombMaj","rhombMin"],syn:["infra","teresMin","trapL","deltM","bic","brach"],stab:["rectAb","iliocost","longis","spinalis"],ant:["pecL","pecU","deltA","subscap"]},tiles:[EXT.pl,EXT.sh,EXT.elb]},
 /* ---------- 팔 ---------- */
 {id:"curl",cat:"arms",gw:0.5,ko:"바벨 컬 / 덤벨 컬",en:"Biceps Curl",cd:1,t0:"팔을 편 자세",t1:"팔꿈치를 굽힌 자세",ct:"들어 올리기",et:"천천히 내리기",
  desc:"위팔을 몸 옆에 고정한 채 팔꿈치를 굽혀 바벨을 들어 올립니다. 상완이두근 (위팔두갈래근)과 상완근 (위팔근)이 주로 일합니다.",
  keys:[{t:0,B:{sh:[90,5,0],elb:5,wr:[0,0]}},{t:1,B:{sh:[90,14,0],elb:140,wr:[4,0]}}],anchor:{pt:"feet"},props:[{t:"barbell",r:0.12}],pr:0,cam:{at:"chest",th:-1.1,ph:1.45,r:26},
  m:{ag:["bic","brach"],syn:["brr"],stab:["fflex","deltA","trapU","rectAb"],ant:["tri"]},tiles:[EXT.elb,EXT.sh]},
 {id:"hammer",cat:"arms",ko:"해머 컬",en:"Hammer Curl",cd:1,t0:"팔을 편 자세",t1:"팔꿈치를 굽힌 자세",ct:"들어 올리기",et:"천천히 내리기",
  desc:"손바닥이 서로 마주 보게 덤벨을 잡고 팔꿈치를 굽힙니다. 상완요골근 (위팔노근)과 상완근 (위팔근)을 더 많이 씁니다.",
  keys:[{t:0,B:{sh:[90,5,0],elb:5}},{t:1,B:{sh:[90,12,0],elb:135}}],anchor:{pt:"feet"},props:[{t:"dumbbell"}],pr:90,cam:{at:"chest",th:-1.1,ph:1.45,r:26},
  m:{ag:["brr","brach"],syn:["bic"],stab:["fflex","deltA","trapU","rectAb"],ant:["tri"]},tiles:[EXT.elb,EXT.sh]},
 {id:"pushdown",cat:"arms",gw:0.38,ko:"케이블 트라이셉스 푸시다운",en:"Triceps Pushdown",cd:1,t0:"팔꿈치를 굽힌 자세",t1:"팔을 아래로 편 자세",ct:"눌러 내리기",et:"천천히 올리기",
  desc:"위팔을 몸 옆에 붙인 채 높은 곳의 케이블을 아래로 눌러 팔꿈치를 폅니다. 상완삼두근 (위팔세갈래근)을 따로 씁니다.",
  keys:[{t:0,P:10,B:{leg:[0,0],sh:[90,8,0],elb:100}},{t:1,P:10,B:{leg:[0,0],sh:[90,8,0],elb:5}}],anchor:{pt:"feet"},
  props:[{t:"cable",to:[0,2.05,0.32],len:0.3}],cam:{at:"chest",th:-1.2,ph:1.45,r:27},
  m:{ag:["tri"],syn:[],stab:["lat","teres","deltP","pecL","rectAb","fflex"],ant:["bic","brach"]},tiles:[EXT.elb,EXT.sh]},
 {id:"lyingext",cat:"arms",gw:0.45,ko:"라잉 트라이셉스 익스텐션",en:"Lying Triceps Extension",cd:-1,t0:"팔을 편 자세",t1:"바가 이마 쪽으로",ct:"팔 펴기",et:"천천히 굽히기",
  desc:"벤치에 누워 위팔을 머리 쪽으로 기울인 채 팔꿈치만 굽혔다 폅니다. 어깨를 굽힌 자세라 상완삼두근 장두 (위팔세갈래근 긴갈래)가 더 늘어나 크게 자극됩니다.",
  keys:[{t:0,P:-90,B:{sh:[88,105,0],elb:5,hip:[-15,0],kn:85}},{t:1,P:-90,B:{sh:[88,110,0],elb:122,hip:[-15,0],kn:85}}],
  anchor:{pt:"backT",fy:0.47},props:BENCH.concat([{t:"barbell",r:0.12}]),cam:{at:"chest",th:-1.4,ph:1.2,r:26},
  m:{ag:["tri"],syn:[],stab:["lat","teres","deltA","deltP","pecL","fflex"],ant:["bic","brach"]},tiles:[EXT.elb,EXT.sh]},
 {id:"kickback",cat:"arms",ko:"덤벨 킥백",en:"Dumbbell Kickback",cd:1,side:{R:1,L:0.2},t0:"팔꿈치를 굽힌 자세",t1:"팔을 뒤로 편 자세",ct:"뒤로 펴기",et:"천천히 굽히기",
  desc:"왼손으로 벤치를 짚고 상체를 숙인 뒤, 위팔을 몸통과 나란히 고정한 채 팔꿈치를 뒤로 폅니다. 상완삼두근 (위팔세갈래근)이 가장 짧아지는 자세에서 강하게 수축합니다.",
  keys:[{t:0,P:55,B:{leg:[22,-10]},R:{sh:[90,0,0],shW:-88,elb:98},L:{sh:[90,0,0],shW:22,elb:10}},{t:1,P:55,B:{leg:[22,-10]},R:{sh:[90,0,0],shW:-88,elb:5},L:{sh:[90,0,0],shW:22,elb:10}}],
  anchor:{pt:"feet"},props:[{t:"dumbbell",side:"R"},{t:"box",s:[0.35,0.7,0.5],c:[0.276,0.35,0.8],mat:"pad"}],pr:90,hand:{L:{pr:176,c:0.05,flat:true}},cam:{at:"chest",th:-1.4,ph:1.4,r:27},
  m:{ag:["tri"],syn:[],stab:["deltP","lat","teres","iliocost","longis","spinalis","rectAb"],ant:["bic","brach"]},tiles:[EXT.elb,EXT.sh,EXT.tr]},
 /* ---------- 복근·코어 ---------- */
 {id:"plank",cat:"core",ko:"플랭크",en:"Plank",cd:1,iso:true,t0:"허리가 처진 자세",t1:"몸이 일직선(버티기)",ct:"자세 잡기",et:"자세 풀기",
  desc:"팔꿈치와 발끝으로 몸을 일직선으로 버팁니다. 근육 길이가 거의 변하지 않는 등척성 수축으로 복직근 (배곧은근)·외복사근 (배바깥빗근)이 주로 버티는 힘을 냅니다. 0%는 허리가 처진 잘못된 자세입니다.",
  keys:[{t:0,P:84,Lu:-20,B:{sh:[90,0,0],shW:0,elb:90,an:0}},{t:1,P:84,Lu:0,B:{sh:[90,0,0],shW:0,elb:90,an:0}}],
  anchor:{pt:"elbows",fy:0.045},hand:{pr:90,c:0.55},solve:{pt:"toes",fy:0.01,rng:[-30,30]},cam:{at:"pelvis",th:-1.45,ph:1.35,r:28},
  m:{ag:["rectAb","obl"],syn:[],stab:["serr","deltA","ilio","quad","glMax"],ant:["iliocost","longis","spinalis"]},tiles:[EXT.sp,EXT.tr,EXT.elb]},
 {id:"crunch",cat:"core",ko:"크런치",en:"Crunch",cd:1,t0:"누운 자세",t1:"어깨를 든 자세",ct:"말아 올리기",et:"천천히 내려가기",
  desc:"무릎을 세우고 누워 등 위쪽을 둥글게 말아 어깨를 바닥에서 들어 올립니다. 복직근 (배곧은근)이 주로 일하고 외복사근 (배바깥빗근)이 돕습니다.",
  keys:[{t:0,P:-90,B:{hip:[55,0],kn:95,an:10,sh:[30,150,0],elb:140}},{t:1,P:-90,Lu:12,Th:30,Nk:15,B:{hip:[55,0],kn:95,an:10,sh:[30,150,0],elb:140}}],
  anchor:{pt:"backP",fy:0.03},cam:{at:"pelvis",th:-1.5,ph:1.3,r:26,dy:0.15},
  m:{ag:["rectAb"],syn:["obl"],stab:[],ant:["iliocost","longis","spinalis"]},tiles:[EXT.sp,EXT.hip]},
 {id:"legraise",cat:"core",ko:"레그 레이즈",en:"Leg Raise",cd:1,t0:"다리를 내린 자세",t1:"다리를 든 자세",ct:"다리 들기",et:"천천히 내리기",
  desc:"바닥에 누워 무릎을 편 채 다리를 들어 올립니다. 장요근 (엉덩허리근)이 다리를 들고, 복직근 (배곧은근)은 골반이 들리지 않게 잡아 아랫배를 자극합니다.",
  keys:[{t:0,P:-90,B:{hip:[2,0],kn:3,an:-20,sh:[90,4,0]}},{t:1,P:-90,B:{hip:[85,0],kn:5,an:-20,sh:[90,4,0]}}],hand:{pr:172,c:0.1},
  anchor:{pt:"backP",fy:0.03},cam:{at:"pelvis",th:-1.5,ph:1.25,r:28},
  m:{ag:["ilio","rf"],syn:["add"],stab:["rectAb","obl","quad"],ant:["glMax","ham"]},tiles:[EXT.hip,EXT.kn]},
 {id:"hangraise",cat:"core",ko:"행잉 레그 레이즈",en:"Hanging Leg Raise",cd:1,t0:"매달린 자세",t1:"다리를 든 자세",ct:"다리 들기",et:"천천히 내리기",
  desc:"철봉에 매달려 다리를 들어 올리고 골반을 말아 올립니다. 장요근 (엉덩허리근)·복직근 (배곧은근)에 강한 자극을 주고, 광배근 (넓은등근)·손아귀가 몸을 붙잡습니다.",
  keys:[{t:0,B:{sh:[18,172,0],elb:5,hip:[2,0],kn:5}},{t:1,Lu:16,B:{sh:[18,172,0],elb:5,hip:[100,0],kn:15}}],
  anchor:{pt:"hands",fy:2.2},props:[{t:"bar"}],cam:{at:"chest",th:-1.3,ph:1.45,r:34,dy:-0.1},
  m:{ag:["ilio","rectAb","rf"],syn:["obl","add"],stab:["lat","fflex","teres","trapL"],ant:["glMax","ham","iliocost","longis","spinalis"]},tiles:[EXT.hip,EXT.sp,EXT.kn]}
];

/* ===================== 웨이트 트레이닝 시뮬레이터 (실제 전신 근육 GLB) =====================
   근육계통 실제 모델(양쪽 팔·다리 근육 + 전신 뼈대)에 16개 분절로 된 뼈대(골반·허리·가슴·목, 좌우 어깨뼈·위팔·아래팔, 넙다리·종아리·발)를
   만들고, 근육마다 가까운 뼈 분절의 가중치로 GPU 스키닝해 실제 근육이 함께 움직이게 한다.
   - 관절 중심은 모델의 뼈 모양(넙다리뼈머리, 위팔뼈머리, 척추뼈 몸통 등)에서 계산한다.
   - 운동마다 시작·끝 자세(관절 각도)와 몸의 받침점(발·손·등·엉덩이)을 정의하고, 슬라이더 값에 따라 사이를 보간한다.
   - 근육 색·굵기는 활성도에 따라, 길이는 기시·정지 분절 사이 거리로 계산한다.
   - 실제 모델에 없는 배곧은근·척추세움근은 척주를 따라 움직이는 모식 근육으로 넣는다.
   교육용 시각화이며, 각도·활성도·길이·굵기는 모식적 추정값이다. */
const EX_SEG=["pelvis","lumbar","thorax","neck","scapR","humR","foreR","femR","shankR","footR","scapL","humL","foreL","femL","shankL","footL"];
/* 손: 아래팔 비틀림(엎침) 2개 + 손 + 손가락 마디(둘째~다섯째 3마디, 엄지 2마디) — 오른쪽·왼쪽 */
const EX_XN=["twA","twB","hand","f2p","f2m","f2d","f3p","f3m","f3d","f4p","f4m","f4d","f5p","f5m","f5d","t1p","t1d"];
const exBI=(s,n)=>EX_SEG.length+(s==="L"?EX_XN.length:0)+EX_XN.indexOf(n);
const EX_NB=EX_SEG.length+2*EX_XN.length;
const EX_EQUIP=/^(barbell|dumbbell|cable|bar|dipbars|ezbar|handle)$/;
const EX_SEGKO={pelvis:"골반",lumbar:"허리",thorax:"가슴",neck:"목·머리"};
/* 근육 무리: key, 이름, 해당 메시(정규식), 기시·정지 분절(s=좌우) */
const EX_MUS=[
 {key:"pecU",ko:"대흉근 쇄골부 (큰가슴근 빗장부분)",en:"Pectoralis major · clavicular",re:/^clavicular head of pectoralis major muscle$/i,o:"thorax",i:"hum"},
 {key:"pecL",ko:"대흉근 흉늑부 (큰가슴근 복장갈비부분)",en:"Pectoralis major · sternocostal",re:/^(pectoralis major|sternocostal head of pectoralis major muscle|abdominal head of pectoralis major muscle)$/i,o:"thorax",i:"hum"},
 {key:"pecMin",ko:"소흉근 (작은가슴근)",en:"Pectoralis minor",re:/^pectoralis minor muscle$/i,o:"thorax",i:"scap"},
 {key:"serr",ko:"전거근 (앞톱니근)",en:"Serratus anterior",re:/^serratus anterior muscle$/i,o:"thorax",i:"scap"},
 {key:"deltA",ko:"삼각근 전부 (어깨세모근 앞부분)",en:"Deltoid · anterior",re:/^clavicular part of deltoid muscle$/i,o:"scap",i:"hum"},
 {key:"deltM",ko:"삼각근 중부 (어깨세모근 가운데부분)",en:"Deltoid · lateral",re:/^(acromial part of deltoid muscle|deltoid muscle)$/i,o:"scap",i:"hum"},
 {key:"deltP",ko:"삼각근 후부 (어깨세모근 뒤부분)",en:"Deltoid · posterior",re:/^spinal part of deltoid muscle$/i,o:"scap",i:"hum"},
 {key:"supra",ko:"극상근 (가시위근)",en:"Supraspinatus",re:/^supraspinatus muscle$/i,o:"scap",i:"hum"},
 {key:"infra",ko:"극하근 (가시아래근)",en:"Infraspinatus",re:/^infraspinatus muscle$/i,o:"scap",i:"hum"},
 {key:"teresMin",ko:"소원근 (작은원근)",en:"Teres minor",re:/^teres minor muscle$/i,o:"scap",i:"hum"},
 {key:"subscap",ko:"견갑하근 (어깨밑근)",en:"Subscapularis",re:/^subscapularis muscle$/i,o:"scap",i:"hum"},
 {key:"lat",ko:"광배근 (넓은등근)",en:"Latissimus dorsi",re:/^latissimus dorsi$/i,o:"lumbar",i:"hum"},
 {key:"teres",ko:"대원근 (큰원근)",en:"Teres major",re:/^teres major muscle$/i,o:"scap",i:"hum"},
 {key:"trapU",ko:"승모근 상부 (등세모근 위부분)",en:"Trapezius · upper",re:/^(descending part of trapezius muscle|trapezius muscle)$/i,o:"neck",i:"scap"},
 {key:"trapM",ko:"승모근 중부 (등세모근 가운데부분)",en:"Trapezius · middle",re:/^transverse part of trapezius muscle$/i,o:"thorax",i:"scap"},
 {key:"trapL",ko:"승모근 하부 (등세모근 아래부분)",en:"Trapezius · lower",re:/^ascending part of trapezius muscle$/i,o:"thorax",i:"scap"},
 {key:"rhombMaj",ko:"대능형근 (큰마름근)",en:"Rhomboid major",re:/^rhomboid major muscle$/i,o:"thorax",i:"scap"},
 {key:"rhombMin",ko:"소능형근 (작은마름근)",en:"Rhomboid minor",re:/^rhomboid minor muscle$/i,o:"thorax",i:"scap"},
 {key:"levator",ko:"견갑거근 (어깨올림근)",en:"Levator scapulae",re:/^levator scapulae$/i,o:"neck",i:"scap"},
 {key:"bic",ko:"상완이두근 (위팔두갈래근)",en:"Biceps brachii",re:/^(long|short) head of biceps brachii$/i,o:"scap",i:"fore"},
 {key:"brach",ko:"상완근 (위팔근)",en:"Brachialis",re:/^brachialis muscle$/i,o:"hum",i:"fore"},
 {key:"brr",ko:"상완요골근 (위팔노근)",en:"Brachioradialis",re:/^brachioradialis muscle$/i,o:"hum",i:"fore"},
 {key:"tri",ko:"상완삼두근 (위팔세갈래근)",en:"Triceps brachii",re:/^(long|lateral|medial) head of triceps brachii$/i,o:"scap",i:"fore"},
 {key:"fflex",ko:"전완굴근군 (아래팔 굽힘근)",en:"Forearm flexors",re:/^(flexor carpi radialis|flexor digitorum profundus|flexor digitorum superficialis.*|humeral head of flexor carpi ulnaris|ulnar head of flexor carpi ulnaris|palmaris longus muscle|flexor pollicis longus)$/i,o:"hum",i:"fore"},
 {key:"glMax",ko:"대둔근 (큰볼기근)",en:"Gluteus maximus",re:/^gluteus maximus muscle$/i,o:"pelvis",i:"fem"},
 {key:"glMed",ko:"중둔근·소둔근 (중간·작은볼기근)",en:"Gluteus medius · minimus",re:/^gluteus (medius|minimus) muscle$/i,o:"pelvis",i:"fem"},
 {key:"quad",ko:"대퇴사두근 (넙다리네갈래근)",en:"Quadriceps",re:/^(rectus femoris|vastus (lateralis|medialis|intermedius) muscle)$/i,o:"fem",i:"shank"},
 {key:"rf",ko:"대퇴직근 (넙다리곧은근)",en:"Rectus femoris",re:/^rectus femoris$/i,o:"pelvis",i:"shank",noMesh:true},
 {key:"ham",ko:"슬굴곡근 (넙다리뒤근육)",en:"Hamstrings",re:/^((long|short) head of biceps femoris|semitendinosus muscle|semimembranosus muscle)$/i,o:"pelvis",i:"shank"},
 {key:"add",ko:"내전근 (모음근)",en:"Adductors",re:/^(adductor (magnus|longus|brevis)|gracilis muscle|pectineus muscle)$/i,o:"pelvis",i:"fem"},
 {key:"ilio",ko:"장요근 (엉덩허리근)",en:"Iliopsoas",re:/^(iliacus muscle|psoas (major|minor))$/i,o:"lumbar",i:"fem"},
 {key:"gastro",ko:"비복근 (장딴지근)",en:"Gastrocnemius",re:/^(lateral|medial) head of gastrocnemius$/i,o:"fem",i:"foot"},
 {key:"soleus",ko:"가자미근",en:"Soleus",re:/^soleus muscle$/i,o:"shank",i:"foot"},
 {key:"tibA",ko:"전경골근 (앞정강근)",en:"Tibialis anterior",re:/^tibialis anterior muscle$/i,o:"shank",i:"foot"},
 {key:"rectAb",ko:"복직근 (배곧은근)",en:"Rectus abdominis",re:/^rectus abdominis muscle$/i,proc:"rect",o:"pelvis",i:"thorax"},
 {key:"obl",ko:"외복사근 (배바깥빗근)",en:"External oblique",re:/^external oblique muscle$/i,o:"pelvis",i:"thorax"},
 {key:"iliocost",ko:"장늑근 (엉덩갈비근, 모식)",en:"Erector spinae · iliocostalis",proc:"erector",o:"pelvis",i:"thorax"},
 {key:"longis",ko:"최장근 (가장긴근, 모식)",en:"Erector spinae · longissimus",proc:"erector",o:"pelvis",i:"thorax"},
 {key:"spinalis",ko:"극근 (가시근, 모식)",en:"Erector spinae · spinalis",proc:"erector",o:"lumbar",i:"thorax"}
];
const EX_RELAX=new T.Color("#cf8a7c").convertSRGBToLinear(), EX_CONTRACT=new T.Color("#7a0d18").convertSRGBToLinear();
const EX_X=new T.Vector3(1,0,0), EX_Y=new T.Vector3(0,1,0), EX_Z=new T.Vector3(0,0,1), EX_S=new T.Matrix4().makeScale(-1,1,1);
const ex={on:false,ready:false,failed:false,building:false,def:null,id:null,playing:false,p:0,target:0,phase:0,speed:1,prev:0,velS:0,dir:0,
  root:null,J:null,bones:[],skeleton:null,skinned:[],orig:[],rigid:[],groups:{},props:[],procs:[],M:null,an:null,tr:null,lastUI:0,drawn:-1,lastId:"bench"};
function exRotM(c,R){ return new T.Matrix4().makeTranslation(c.x,c.y,c.z).multiply(R).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z)); }
const exAx=(ax,a)=>new T.Matrix4().makeRotationAxis(ax,deg(a));
const exMir=v=>new T.Vector3(-v.x,v.y,v.z);
function exAvg(pts){ const c=new T.Vector3(); pts.forEach(p=>c.add(p)); return c.multiplyScalar(1/Math.max(1,pts.length)); }

/* ---------- 1) 관절 중심 찾기 (오른쪽에서 구하고 왼쪽은 좌우 대칭) ---------- */
function exJoints(ctxR,nm){
  const find=re=>ctxR.find(o=>re.test(nm(o)));
  const femur=find(/^femur$/i), tibia=find(/^tibia$/i), talus=find(/^talus$/i), calc=find(/^calcaneus$/i), hum=find(/^humerus$/i), clav=find(/^clavicle$/i);
  const mets=ctxR.filter(o=>/metatarsal/i.test(nm(o))), fing=ctxR.filter(o=>/^proximal phalanx of (2d|3rd|4th|5th) finger$/i.test(nm(o)));
  const radius=find(/^radius$/i), ulna=find(/^ulna$/i);
  if(!femur||!tibia||!talus||!calc||!hum||!clav||mets.length<3||fing.length<2||!radius||!ulna) return null;
  const J={};
  /* 엉덩관절: 넙다리뼈머리 */
  const fp=elPoints(femur,1), fa=elPCA(fp), Af=fa.v.clone(); if(Af.y<0) Af.negate();
  let top=-Infinity,bot=Infinity; fp.forEach(p=>{const a=p.clone().sub(fa.c).dot(Af); top=Math.max(top,a); bot=Math.min(bot,a);});
  const up=fp.filter(p=>p.clone().sub(fa.c).dot(Af)>top-0.09); let med=-Infinity; up.forEach(p=>{med=Math.max(med,p.x);});
  J.hip=exAvg(up.filter(p=>p.x>med-0.03)); J.hip.x-=0.012;
  J.knee=exAvg(fp.filter(p=>p.clone().sub(fa.c).dot(Af)<bot+0.03)); J.knee.y+=0.01;
  J.ankle=exAvg(elPoints(talus,1)); J.ankle.y+=0.005;
  const cp=elPoints(calc,1); let cy=Infinity; cp.forEach(p=>{cy=Math.min(cy,p.y);});
  J.heel=exAvg(cp.filter(p=>p.y<cy+0.01));
  const mp=[]; mets.forEach(o=>elPoints(o,1).forEach(p=>mp.push(p))); let mz=-Infinity; mp.forEach(p=>{mz=Math.max(mz,p.z);});
  J.toe=exAvg(mp.filter(p=>p.z>mz-0.02)); J.toe.y=J.heel.y;
  /* 어깨: 위팔뼈머리에 구 맞춤, 복장빗장관절은 빗장뼈 안쪽 끝 */
  const hp=elPoints(hum,1), ha=elPCA(hp), A=ha.v.clone(); if(A.y<0) A.negate();
  let ht=-Infinity,hb=Infinity; hp.forEach(p=>{const a=p.clone().sub(ha.c).dot(A); ht=Math.max(ht,a); hb=Math.min(hb,a);});
  const cap=hp.filter(p=>p.clone().sub(ha.c).dot(A)>ht-0.05), mx=cap.map(p=>p.x).sort((a,b)=>a-b)[cap.length>>1];
  const sph=puSphere(cap.filter(p=>p.x>=mx)); J.gh=(sph.r>0.012&&sph.r<0.04)?sph.c:exAvg(cap);
  const clp=elPoints(clav,1); let cxm=-Infinity; clp.forEach(p=>{cxm=Math.max(cxm,p.x);}); J.sc=exAvg(clp.filter(p=>p.x>cxm-0.015));
  /* 팔꿈치: 위팔뼈 먼쪽 끝 중심과 너비 방향(굽힘 축) */
  const slab=hp.filter(p=>p.clone().sub(ha.c).dot(A)<hb+0.022); J.elbow=exAvg(slab);
  const wide=hp.filter(p=>p.clone().sub(ha.c).dot(A)<hb+0.04); let K=elPCA(wide,A).v;
  const grip=exAvg([].concat(...fing.map(o=>elPoints(o,2)))); J.grip=grip;
  const ant=new T.Vector3(0,0,1);
  const test=s=>grip.clone().sub(J.elbow).applyAxisAngle(K,s*deg(70)).add(J.elbow).z;
  if(test(-1)>test(1)) K=K.negate();                    /* +각도 = 아래팔이 앞으로 올라감 */
  J.K=K; J.humAxis=A;
  J.wrist=exAvg(elPoints(radius,2).concat(elPoints(ulna,2)).filter(p=>p.y<grip.y+0.12));
  return J;
}
/* 손뼈에서 손가락 관절 중심·굽힘 축, 주먹 중심, 아래팔 엎침 축을 구한다 (오른쪽) */
function exHand(ctxR,nm,J){
  const palmN=new T.Vector3(0,0,1), fid=n=>{ const m=n.match(/of (1st|2d|3d|3rd|4th|5th) finger$/i); return m?{"1st":1,"2d":2,"3d":3,"3rd":3,"4th":4,"5th":5}[m[1].toLowerCase()]:0; };
  const out={bones:{},pts:{}}; const wrist=J.wrist;
  ctxR.forEach(o=>{ const n=nm(o); const f=fid(n); if(!f||!/phalanx/i.test(n)) return;
    const row=/^proximal/i.test(n)?"p":/^middle/i.test(n)?"m":/^distal/i.test(n)?"d":null; if(!row) return;
    const key=f===1?(row==="p"?"t1p":"t1d"):"f"+f+row;
    const pts=elPoints(o,1), pc=elPCA(pts), v=pc.v.clone(); if(v.dot(pc.c.clone().sub(wrist))<0) v.negate();
    let a0=Infinity,a1=-Infinity; pts.forEach(p=>{const a=p.clone().sub(pc.c).dot(v); a0=Math.min(a0,a); a1=Math.max(a1,a);});
    const c=exAvg(pts.filter(p=>p.clone().sub(pc.c).dot(v)<a0+0.18*(a1-a0)));
    const k=new T.Vector3().crossVectors(v,palmN).normalize();
    out.bones[key]={c:c,k:k,v:v,o:o}; out.pts[key]=elPoints(o,Math.max(1,Math.round(pts.length/60)));
  });
  if(EX_XN.slice(3).some(k=>!out.bones[k])) return null;
  const hb=ctxR.filter(o=>/^(scaphoid|lunate( bone)?|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate|sesamoid_bones_of_hand)$|metacarpal/i.test(nm(o)));
  out.pts.hand=[]; hb.forEach(o=>elPoints(o,3).forEach(p=>out.pts.hand.push(p)));
  const mcp=exAvg(["f2p","f3p","f4p","f5p"].map(k=>out.bones[k].c)), vd=exAvg(["f2p","f3p","f4p","f5p"].map(k=>out.bones[k].v)).normalize();
  /* 주먹 속(바가 지나가는 곳): 손가락을 굽혔을 때 둘째~다섯째 손가락 마디 뼈들이 이루는 고리의 중심 */
  const rot=(c,k,a)=>new T.Matrix4().makeTranslation(c.x,c.y,c.z).multiply(new T.Matrix4().makeRotationAxis(k,deg(a))).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));
  const ring=[];
  [2,3,4,5].forEach(f=>{ const b=k=>out.bones["f"+f+k];
    const Mp=rot(b("p").c,b("p").k,82), Mm=Mp.clone().multiply(rot(b("m").c,b("m").k,98)), Md=Mm.clone().multiply(rot(b("d").c,b("d").k,62));
    [["p",Mp],["m",Mm],["d",Md]].forEach(([k,M])=>{ const pc=exAvg(out.pts["f"+f+k]); ring.push(pc.applyMatrix4(M)); }); });
  out.fist=exAvg(ring);
  out.u=J.wrist.clone().sub(J.elbow); out.L=out.u.length(); out.u.normalize();
  const t=palmN.clone().applyAxisAngle(out.u,deg(90)); out.prSign=t.x>0?1:-1;   /* +엎침 = 손바닥이 몸쪽(안쪽)으로 돌아감 */
  /* 손목 축: wn=손바닥 방향(아래팔 축에 수직), wk=굽힘 축(+각도 = 손가락이 손바닥 쪽으로), gk=손잡이 방향(손허리손가락 관절을 잇는 축) */
  out.wn=palmN.clone().sub(out.u.clone().multiplyScalar(palmN.dot(out.u))).normalize();
  out.wk=new T.Vector3().crossVectors(out.u,out.wn).normalize();
  out.gk=exAvg(["f2p","f3p","f4p","f5p"].map(k=>out.bones[k].k)).normalize();
  out.palm=exAvg(out.pts.hand).add(out.wn.clone().multiplyScalar(0.014));   /* 손바닥 표면 */
  /* 기구 움켜쥐기: 바(반지름 약 1.5cm)를 손가락 밑마디 쪽 손바닥에 대고, 실제로 쥘 때처럼
     손가락 마디를 몸쪽 마디부터 하나씩 굽히다 바에 닿으면 멈춘다 → 손가락이 바를 감싸고 바가 손가락 사이를 뚫지 않는다 */
  const RG=0.021, gk=out.gk, palmP=out.pts.hand.filter((p,i)=>i%2===0);
  const closeChain=(grip,keys,maxA,minA)=>{ const lineD=p=>{ const v=p.clone().sub(grip); return v.sub(gk.clone().multiplyScalar(v.dot(gk))).length(); };
    const ang=keys.map((k,i)=>i===0&&minA?minA:0);
    const pose=()=>{ let M=new T.Matrix4(); return keys.map((k,i)=>{ M=M.clone().multiply(rot(out.bones[k].c,out.bones[k].k,ang[i])); return M; }); };
    const minD=from=>{ const Ms=pose(); let m=Infinity; for(let i=from;i<keys.length;i++) out.pts[keys[i]].forEach(p=>{ m=Math.min(m,lineD(p.clone().applyMatrix4(Ms[i]))); }); return m; };
    if(minA){ ang[0]=0; while(ang[0]>minA&&minD(0)<RG) ang[0]-=2; }   /* 엄지: 바에 걸리면 먼저 벌려(펴) 빼낸다 */
    keys.forEach((k,i)=>{ const a0=ang[i]; for(let a=a0+2;a<=maxA[i];a+=2){ ang[i]=a; if(minD(i)<RG){ ang[i]=a-2; break; } } });
    return ang; };
  /* 바를 대는 자리: 손가락 밑마디 앞 손바닥. 네 손가락이 고르게 바를 감싸는 자리를 조금씩 옮겨 가며 찾는다 */
  let best=null;
  for(let a=0.022;a<=0.04;a+=0.003) for(let b=-0.006;b<=0.024;b+=0.005){
    const grip=mcp.clone().add(out.wn.clone().multiplyScalar(a)).add(vd.clone().multiplyScalar(b));
    const pc=Math.min(...palmP.map(p=>{ const v=p.clone().sub(grip); return v.sub(gk.clone().multiplyScalar(v.dot(gk))).length(); }));
    if(pc<RG-0.004) continue;   /* 손바닥 뼈를 파고들면 안 됨 */
    const A={}; let sc=0;
    [2,3,4,5].forEach(f=>{ const g=closeChain(grip,["f"+f+"p","f"+f+"m","f"+f+"d"],[90,110,80]); A["f"+f]=g; sc+=Math.min(g[0],60)+Math.min(g[1],95)*0.7+Math.min(g[2],60)*0.3; });
    sc-=Math.max(0,pc-RG-0.012)*2000;   /* 손바닥에서 너무 떨어지지 않게 */
    if(!best||sc>best.sc) best={sc,grip,A};
  }
  out.gripA=best.A;
  /* 엄지: 바에 걸리면 먼저 벌려 빼낸 뒤 바에 닿을 때까지 굽힌다 */
  out.gripA.t1=closeChain(best.grip,["t1p","t1d"],[60,80],-50);
  out.grip=best.grip;
  return out;
}
function exSpine(ctx,nm){
  const V=["L5","L4","L3","L2","L1","T12","T11","T10","T9","T8","T7","T6","T5","T4","T3","T2","T1","C7"];
  const get=k=>ctx.find(o=>nm(o).indexOf("("+k+")")>=0);
  const vb=k=>{ const o=get(k); if(!o) return null; const pts=elPoints(o,1); let z0=Infinity,z1=-Infinity; pts.forEach(p=>{z0=Math.min(z0,p.z); z1=Math.max(z1,p.z);});
    return {body:exAvg(pts.filter(p=>p.z>z1-0.45*(z1-z0))),spin:exAvg(pts.filter(p=>p.z<z0+0.012))}; };
  const L5=vb("L5"),L1=vb("L1"),T12=vb("T12"),T7=vb("T7"),T1=vb("T1"),C7=vb("C7"),T2=vb("T2"),T5=vb("T5"),T8=vb("T8"),T11=vb("T11"),L3=vb("L3");
  if(!L5||!L1||!T12||!T1||!C7) return null;
  return {ls:L5.body.clone().add(new T.Vector3(0,-0.022,0)), tl:T12.body.clone().add(L1.body).multiplyScalar(.5), ct:C7.body.clone().add(T1.body).multiplyScalar(.5),
    T7:T7,L5:L5,L3:L3,L1:L1,T11:T11,T8:T8,T5:T5,T2:T2};
}
function exSegOfBone(n,c,J,SP){
  const side=c.x<0?"R":"L";
  if(/^(hip bone|sacrum|coccyx)$/i.test(n)) return "pelvis";
  if(/\(L\d\)$/.test(n)) return "lumbar";
  if(/\(T\d+\)$/.test(n)||/^rib \(/i.test(n)||/^costal cart/i.test(n)||/sternum/i.test(n)) return "thorax";
  if(/\(C\d\)$/.test(n)) return "neck";
  if(/^(clavicle|scapula)$/i.test(n)) return "scap"+side;
  if(/^humerus$/i.test(n)) return "hum"+side;
  if(/of foot|metatarsal|^(talus|calcaneus|cuboid bone|navicular bone|.*cuneiform bone|sesamoid bones of foot)$/i.test(n)) return "foot"+side;
  if(/^(radius|ulna|scaphoid|lunate( bone)?|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate|sesamoid_bones_of_hand)$|metacarpal|phalanx of .*finger$/i.test(n)) return "fore"+side;
  if(/^(femur|patella)$/i.test(n)) return "fem"+side;
  if(/^(tibia|fibula)$/i.test(n)) return "shank"+side;
  return c.y>SP.ct.y?"neck":"thorax";
}
/* ---------- 2) 모식 근육(배곧은근·척추세움근) ---------- */
function exTube(pts,R,ex,ez){
  const NR=48,NS=18, n=(NR+1)*(NS+1), pos=new Float32Array(n*3), idx=[];
  const curve=new T.CatmullRomCurve3(pts,false,"centripetal"); curve.arcLengthDivisions=80;
  const P=new T.Vector3(),Tg=new T.Vector3(),N=new T.Vector3(),B=new T.Vector3();
  for(let i=0;i<=NR;i++){ const u=i/NR; curve.getPointAt(u,P); curve.getTangentAt(u,Tg); N.crossVectors(EX_X,Tg).normalize(); B.crossVectors(Tg,N).normalize();
    const r=R(u); for(let j=0;j<=NS;j++){ const a=j/NS*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),k=(i*(NS+1)+j)*3;
      pos[k]=P.x+B.x*ca*r*ex+N.x*sa*r*ez; pos[k+1]=P.y+B.y*ca*r*ex+N.y*sa*r*ez; pos[k+2]=P.z+B.z*ca*r*ex+N.z*sa*r*ez; } }
  for(let i=0;i<NR;i++) for(let j=0;j<NS;j++){ const a=i*(NS+1)+j,b=a+NS+1; idx.push(a,b,a+1,b,b+1,a+1); }
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/* ---------- 3) 준비: 거리장 → 정점 가중치 → 스킨 메시 ---------- */
function exSetup(){
  const root=realCache["muscular"]; if(!root) return false;
  if(ex.root===root&&ex.ready) return true;
  const meshes=root.children.filter(o=>o.isMesh&&!o.userData.exSkin);
  const nm=o=>o.userData.anatomyName||"";
  const ctx=meshes.filter(o=>o.userData.ctx), mus=meshes.filter(o=>!o.userData.ctx);
  const cen=new Map(); meshes.forEach(o=>cen.set(o,elCenter([o])));
  const ctxR=ctx.filter(o=>cen.get(o).x<-0.03);
  const JR=exJoints(ctxR,nm), SP=exSpine(ctx,nm);
  if(!JR||!SP){ console.warn("[운동 시뮬레이터] 관절을 찾지 못했습니다"); return false; }
  const HR=exHand(ctxR,nm,JR); if(!HR){ console.warn("[운동 시뮬레이터] 손가락 뼈를 찾지 못했습니다"); return false; }
  JR.fist=HR.grip; JR.palm=HR.palm;   /* fist = 기구를 쥔 손 안에서 바가 지나가는 점 */
  const JL={}; Object.keys(JR).forEach(k=>{ JL[k]=exMir(JR[k]); }); JL.K=new T.Vector3(JR.K.x,-JR.K.y,-JR.K.z);
  const sac=ctx.find(o=>/^sacrum$/i.test(nm(o))), hipb=ctx.filter(o=>/^hip bone$/i.test(nm(o))), stern=ctx.find(o=>/^body of sternum$/i.test(nm(o)));
  const pelC=JR.hip.clone().add(JL.hip).multiplyScalar(.5);
  const J={R:JR,L:JL,SP:SP,pel:pelC};
  /* 받침점 */
  const sp=elPoints(sac,1); let sz0=Infinity; sp.forEach(p=>{sz0=Math.min(sz0,p.z);});
  J.backP=exAvg(sp.filter(p=>p.z<sz0+0.015)); J.backP.z-=0.01;
  J.backT=SP.T7.spin.clone(); J.backT.z-=0.015;
  const hpts=[]; hipb.forEach(o=>elPoints(o,2).forEach(p=>hpts.push(p)));
  let hy0=Infinity; hpts.forEach(p=>{hy0=Math.min(hy0,p.y);}); J.seat=new T.Vector3(0,hy0,exAvg(hpts.filter(p=>p.y<hy0+0.02)).z);
  let pz1=-Infinity; hpts.forEach(p=>{ if(Math.abs(p.x)<0.05) pz1=Math.max(pz1,p.z); }); J.pub=exAvg(hpts.filter(p=>Math.abs(p.x)<0.05&&p.z>pz1-0.02));
  const skull=ctx.filter(o=>exSegOfBone(nm(o),cen.get(o),J,SP)==="neck"); let skTop=-Infinity; skull.forEach(o=>{ const b=new T.Box3().setFromBufferAttribute(o.geometry.attributes.position).applyMatrix4(o.matrix); skTop=Math.max(skTop,b.max.y); });
  J.headTop=new T.Vector3(0,skTop,SP.ct.z+0.04);
  /* 분절 회전 중심 */
  const C={pelvis:pelC,lumbar:SP.ls,thorax:SP.tl,neck:SP.ct,scapR:JR.sc,humR:JR.gh,foreR:JR.elbow,femR:JR.hip,shankR:JR.knee,footR:JR.ankle,
    scapL:JL.sc,humL:JL.gh,foreL:JL.elbow,femL:JL.hip,shankL:JL.knee,footL:JL.ankle};
  J.C=C; J.H=HR;
  const Cb=EX_SEG.map(s=>C[s]);
  ["R","L"].forEach(sd=>{ const m=sd==="R"?(v=>v.clone()):exMir; EX_XN.forEach(n=>{ Cb.push(n==="twA"||n==="twB"||n==="hand"?m(JR.elbow):m(HR.bones[n].c)); }); });
  J.Cb=Cb;
  /* 뼈대 분절별 표본점 */
  const segPts=EX_SEG.map(()=>[]), rigid=[];
  const handKey=n=>{ const m=n.match(/^(proximal|middle|distal) phalanx of (1st|2d|3d|3rd|4th|5th) finger$/i); if(!m) return /metacarpal|^(scaphoid|lunate( bone)?|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate|sesamoid_bones_of_hand)$/i.test(n)?"hand":null;
    const f={"1st":1,"2d":2,"3d":3,"3rd":3,"4th":4,"5th":5}[m[2].toLowerCase()], r=m[1][0].toLowerCase(); return f===1?(r==="p"?"t1p":"t1d"):"f"+f+r; };
  const twistBones=[];
  ctx.forEach(o=>{ const s=exSegOfBone(nm(o),cen.get(o),J,SP); const k=EX_SEG.indexOf(s); const r={o:o,base:o.matrix.clone(),seg:k,base0:k};
    if(/^fore/.test(s)){ const hk=handKey(nm(o)); if(hk) r.seg=exBI(s.slice(-1),hk); else if(/^(radius|ulna)$/i.test(nm(o))) twistBones.push(r); }
    rigid.push(r); });
  EX_SEG.forEach((s,k)=>{ const list=rigid.filter(r=>r.base0===k).map(r=>r.o); let n=0; list.forEach(o=>n+=o.geometry.attributes.position.count);
    const st=Math.max(1,Math.round(n/650)); list.forEach(o=>elPoints(o,st).forEach(p=>segPts[k].push(p))); });
  /* 위팔뼈 위쪽(어깨 둘레 근육용) */
  const hprox=side=>{ const J0=side==="R"?JR:JL; return segPts[EX_SEG.indexOf("hum"+side)].filter(p=>p.clone().sub(J0.elbow).dot(J0.humAxis)>0.1); };
  segPts.push(hprox("R"),hprox("L"));              /* 16: 오른 위팔 위쪽, 17: 왼 위팔 위쪽 */
  const box=new T.Box3(); mus.forEach(o=>{ if(!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrix)); });
  box.expandByScalar(0.06);
  const h=0.025, o0=box.min, nx=Math.ceil((box.max.x-o0.x)/h)+1, ny=Math.ceil((box.max.y-o0.y)/h)+1, nz=Math.ceil((box.max.z-o0.z)/h)+1;
  const F=segPts.map(pts=>{
    const out=new Float32Array(nx*ny*nz).fill(0.3); if(!pts.length) return out;
    const bb=new T.Box3().setFromPoints(pts).expandByScalar(0.16);
    const P=new Float32Array(pts.length*3); pts.forEach((p,i)=>{P[i*3]=p.x;P[i*3+1]=p.y;P[i*3+2]=p.z;}); const n=pts.length;
    const i0=Math.max(0,Math.floor((bb.min.x-o0.x)/h)), i1=Math.min(nx-1,Math.ceil((bb.max.x-o0.x)/h));
    const j0=Math.max(0,Math.floor((bb.min.y-o0.y)/h)), j1=Math.min(ny-1,Math.ceil((bb.max.y-o0.y)/h));
    const k0=Math.max(0,Math.floor((bb.min.z-o0.z)/h)), k1=Math.min(nz-1,Math.ceil((bb.max.z-o0.z)/h));
    for(let k=k0;k<=k1;k++){ const z=o0.z+k*h; for(let j=j0;j<=j1;j++){ const y=o0.y+j*h; for(let i=i0;i<=i1;i++){ const x=o0.x+i*h; let m=1e9;
      for(let q=0;q<n;q++){ const dx=P[q*3]-x,dy=P[q*3+1]-y,dz=P[q*3+2]-z,d=dx*dx+dy*dy+dz*dz; if(d<m) m=d; }
      out[(k*ny+j)*nx+i]=Math.min(0.3,Math.sqrt(m)); } } }
    return out;
  });
  const samp=(g,x,y,z)=>{ const fx=Math.min(nx-1.001,Math.max(0,(x-o0.x)/h)), fy=Math.min(ny-1.001,Math.max(0,(y-o0.y)/h)), fz=Math.min(nz-1.001,Math.max(0,(z-o0.z)/h));
    const i=fx|0,j=fy|0,k=fz|0,u=fx-i,v=fy-j,w=fz-k,A=F[g], at=(a,b,c)=>A[(c*ny+b)*nx+a];
    return ((at(i,j,k)*(1-u)+at(i+1,j,k)*u)*(1-v)+(at(i,j+1,k)*(1-u)+at(i+1,j+1,k)*u)*v)*(1-w)+((at(i,j,k+1)*(1-u)+at(i+1,j,k+1)*u)*(1-v)+(at(i,j+1,k+1)*(1-u)+at(i+1,j+1,k+1)*u)*v)*w; };
  const si=s=>EX_SEG.indexOf(s);
  const allowOf=o=>{
    const side=cen.get(o).x<0?"R":"L", g=(o.userData.anatomyGroup||"").toLowerCase();
    if(o.userData.anatomyFile==="abdomen") return [[0,0],[1,1],[2,2]];
    if(o.userData.anatomyFile==="lower-limb") return [[0,0],[1,1],[si("fem"+side)],[si("shank"+side)],[si("foot"+side)]].map(a=>[a[0],a[1]===undefined?a[0]:a[1]]);
    if(/^pectoral girdle/.test(g)) return [[0,0],[1,1],[2,2],[3,3],[si("scap"+side),si("scap"+side)],[EX_SEG.length+(side==="R"?0:1),si("hum"+side)]];
    if(/^arm/.test(g)) return [[si("scap"+side)],[si("hum"+side)],[si("fore"+side)]].map(a=>[a[0],a[0]]);
    return [[si("hum"+side)],[si("fore"+side)]].map(a=>[a[0],a[0]]);
  };
  const weights=(x,y,z,allow,sig)=>{
    const d=allow.map(a=>samp(a[0],x,y,z)), m=Math.min(...d), w=d.map(v=>Math.exp(-(v-m)/sig));
    const order=w.map((v,i)=>i).sort((a,b)=>w[b]-w[a]).slice(0,3); let s=0; order.forEach(i=>s+=w[i]);
    return order.map(i=>[allow[i][1],w[i]/s]);
  };
  /* 아래팔·손: 아래팔 분절 가중치를 팔꿈치→손목 위치에 따라 비틀림 뼈로 나누고, 손목 너머는 가장 가까운 손가락 마디로 */
  const HX={R:{el:JR.elbow,u:HR.u,L:HR.L,pts:HR.pts},L:{el:exMir(JR.elbow),u:exMir(HR.u),L:HR.L,pts:{}}};
  Object.keys(HR.pts).forEach(k=>{ HX.L.pts[k]=HR.pts[k].map(exMir); });
  const HKEYS=["hand"].concat(EX_XN.slice(3));
  const refine=(list,x,y,z,side)=>{
    const out=[]; const H=HX[side], fi=si("fore"+side);
    list.forEach(([b,w])=>{
      if(b!==fi){ out.push([b,w]); return; }
      const t=((x-H.el.x)*H.u.x+(y-H.el.y)*H.u.y+(z-H.el.z)*H.u.z)/H.L;
      if(t<1){ const tt=Math.max(0,t)*3, i=Math.min(2,Math.floor(tt)), f=tt-i, seq=[fi,exBI(side,"twA"),exBI(side,"twB"),exBI(side,"hand")];
        out.push([seq[i],w*(1-f)]); out.push([seq[i+1],w*f]); return; }
      const d=HKEYS.map(k=>{ let m=1e9; const P=H.pts[k]; for(let q=0;q<P.length;q++){ const p=P[q],dx=p.x-x,dy=p.y-y,dz=p.z-z,dd=dx*dx+dy*dy+dz*dz; if(dd<m) m=dd; } return Math.sqrt(m); });
      const mn=Math.min(...d), ww=d.map(v=>Math.exp(-(v-mn)/0.004)); let sm=0; ww.forEach(v=>sm+=v);
      ww.forEach((v,i)=>{ if(v/sm>0.02) out.push([exBI(side,HKEYS[i]),w*v/sm]); });
    });
    const acc={}; out.forEach(([b,w])=>{ acc[b]=(acc[b]||0)+w; });
    const top=Object.entries(acc).map(([b,w])=>[+b,w]).sort((a,b)=>b[1]-a[1]).slice(0,4); let s2=0; top.forEach(e=>s2+=e[1]);
    return top.map(e=>[e[0],e[1]/s2]);
  };
  /* 스킨 메시 만들기 */
  const bones=Cb.map(c=>{ const b=new T.Bone(); b.matrixAutoUpdate=false; b.matrix.makeTranslation(c.x,c.y,c.z); b.userData.exSkin=true; root.add(b); return b; });
  root.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(bones);
  const groups={}; EX_MUS.forEach(g=>{ groups[g.key]={def:g,meshes:[],mats:[],color0:[],act:0,actR:0,actL:0,len:1,girth:1,sid:null}; });
  const skinned=[];
  const makeSkin=(geo,allowFn,mat0,userData,grpKeys)=>{
    const pa=geo.attributes.position, n=pa.count, SI=new Uint16Array(n*4), SW=new Float32Array(n*4);
    for(let v=0;v<n;v++){ const w=allowFn(pa.getX(v),pa.getY(v),pa.getZ(v)); w.forEach((e,i)=>{ SI[v*4+i]=e[0]; SW[v*4+i]=e[1]; }); }
    geo.setAttribute("skinIndex",new T.BufferAttribute(SI,4)); geo.setAttribute("skinWeight",new T.BufferAttribute(SW,4));
    const g=grpKeys&&grpKeys.length?groups[grpKeys[0]]:null;
    if(g){ /* 굵기: 근육 배를 표면 바깥 방향으로 부풀리는 형태 변형(morph) */
      const pts=[]; for(let v=0;v<n;v++) pts.push(new T.Vector3(pa.getX(v),pa.getY(v),pa.getZ(v)));
      const pca=elPCA(pts), M=pca.v, Cc=pca.c; let a0=Infinity,a1=-Infinity,rr=0;
      pts.forEach(p=>{const q=p.clone().sub(Cc),a=q.dot(M); a0=Math.min(a0,a); a1=Math.max(a1,a); rr+=q.lengthSq()-a*a;});
      const R=Math.min(0.018,Math.sqrt(rr/n)), D=new Float32Array(n*3), N=geo.attributes.normal;
      let e0=0,e1=0,b0=Infinity,b1=-Infinity;
      for(let v=0;v<n;v++){ const a=pts[v].clone().sub(Cc).dot(M), u=(a-a0)/((a1-a0)||1), k=R*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u))),0.9);
        D[v*3]=N.getX(v)*k; D[v*3+1]=N.getY(v)*k; D[v*3+2]=N.getZ(v)*k; if(a<b0){b0=a;e0=v;} if(a>b1){b1=a;e1=v;} }
      geo.morphAttributes.position=[new T.BufferAttribute(D,3)]; geo.morphTargetsRelative=true;
      userData.ends=[pts[e0],pts[e1]];
    }
    const mat=mat0.clone(); mat.skinning=true; mat.morphTargets=!!g; mat.needsUpdate=true;
    const sm=new T.SkinnedMesh(geo,mat); sm.matrixAutoUpdate=false; sm.frustumCulled=false; sm.castShadow=true;
    Object.assign(sm.userData,userData,{exSkin:true,mat0:mat});
    sm.userData.dim=new T.MeshStandardMaterial({color:mat.color.clone(),roughness:.75,metalness:0,side:T.DoubleSide,transparent:true,opacity:.13,depthWrite:false,skinning:true,morphTargets:!!g});
    root.add(sm); sm.updateMatrixWorld(true); sm.bind(skeleton);
    if(g){ (grpKeys||[]).forEach(k=>{ groups[k].meshes.push(sm); groups[k].mats.push(mat); groups[k].color0.push(mat.color.clone()); if(!groups[k].sid) groups[k].sid=userData.id; }); sm.morphTargetInfluences[0]=0; }
    skinned.push(sm); return sm;
  };
  mus.forEach(o=>{
    const geo=o.geometry.clone(); geo.applyMatrix4(o.matrix); if(!geo.attributes.normal) geo.computeVertexNormals();
    const allow=allowOf(o), side=cen.get(o).x<0?"R":"L";
    const keys=EX_MUS.filter(g=>g.re&&!g.noMesh&&g.re.test(nm(o))).map(g=>g.key);
    const sm=makeSkin(geo,(x,y,z)=>refine(weights(x,y,z,allow,0.012),x,y,z,side),o.userData.mat0||o.material,{id:o.userData.id,anatomyName:nm(o),anatomyGroup:o.userData.anatomyGroup,anatomyFile:o.userData.anatomyFile,side:side,src:o},keys);
  });
  /* 노뼈·자뼈: 엎침에 맞춰 함께 비틀리도록 스킨 메시로 */
  const twistSk=[];
  twistBones.forEach(r=>{ const o=r.o, side=cen.get(o).x<0?"R":"L", fi=si("fore"+side);
    const geo=o.geometry.clone(); geo.applyMatrix4(o.matrix); if(!geo.attributes.normal) geo.computeVertexNormals();
    const pa=geo.attributes.position, n=pa.count, SI=new Uint16Array(n*4), SW=new Float32Array(n*4);
    for(let v=0;v<n;v++){ const w=refine([[fi,1]],pa.getX(v),pa.getY(v),Math.min(pa.getZ(v),pa.getZ(v)),side).filter(e=>true); w.forEach((e,i)=>{ SI[v*4+i]=e[0]; SW[v*4+i]=e[1]; }); }
    geo.setAttribute("skinIndex",new T.BufferAttribute(SI,4)); geo.setAttribute("skinWeight",new T.BufferAttribute(SW,4));
    const mat=o.material.clone(); mat.skinning=true; mat.needsUpdate=true;
    const sm=new T.SkinnedMesh(geo,mat); sm.matrixAutoUpdate=false; sm.frustumCulled=false; sm.renderOrder=o.renderOrder; sm.userData={exSkin:true,ctx:true};
    root.add(sm); sm.updateMatrixWorld(true); sm.bind(skeleton); sm.visible=false; twistSk.push({src:o,sk:sm}); });
  /* 모식 근육: 배곧은근(두덩뼈→복장뼈 칼돌기), 척추세움근 3갈래(바깥→안쪽: 엉덩갈비근·가장긴근·가시근) — 양쪽 */
  const xi=stern?(()=>{ const pts=elPoints(stern,1); let y0=Infinity; pts.forEach(p=>{y0=Math.min(y0,p.y);}); return exAvg(pts.filter(p=>p.y<y0+0.02)); })():SP.T8.body.clone().add(new T.Vector3(0,0,0.13));
  const spineAllow=[[0,0],[1,1],[2,2]];
  const procDef=[
    {key:"rectAb",ko:"복직근 (배곧은근)",d:"배 앞쪽 한가운데를 세로로 지나는 근육. 이 모델에는 없어 위치와 길이를 나타내는 모식 형상으로 보여줍니다.",loc:"배 앞면",
     path:s=>{ const pub=J.pub.clone().add(new T.Vector3(s*0.03,0.01,0.012)), xp=xi.clone().add(new T.Vector3(s*0.035,0,0.01));
       const wall=v=>{ const t=(v.body.y-pub.y)/((xp.y-pub.y)||1); return new T.Vector3(s*0.035,v.body.y,pub.z+(xp.z-pub.z)*t+0.035); };
       return [pub,wall(SP.L3),wall(SP.L1),wall(SP.T11),xp]; }, R:u=>0.011*Math.pow(Math.sin(Math.PI*u),0.4), ex:3.2, ez:1},
    {key:"iliocost",ko:"장늑근 (엉덩갈비근)",d:"척추기립근 (척추세움근)의 가장 바깥쪽 갈래. 엉덩뼈능선·엉치뼈에서 갈비뼈 각을 따라 올라가며, 척주를 펴고 같은 쪽으로 굽힌다. 이 모델에는 없어 위치와 길이를 나타내는 모식 형상으로 보여줍니다.",loc:"척주 양옆 바깥쪽 (갈비뼈 각)",
     path:s=>{ const sa=J.backP.clone().add(new T.Vector3(s*0.058,0.05,0.008));
       return [sa].concat([[SP.L3,0.058],[SP.L1,0.06],[SP.T11,0.062],[SP.T8,0.06],[SP.T5,0.055]].map(([v,l])=>v.body.clone().lerp(v.spin,0.72).add(new T.Vector3(s*l,0,0)))); }
, R:u=>0.016*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.04)),0.5)*(1-0.45*u), ex:1.3, ez:1},
    {key:"longis",ko:"최장근 (가장긴근)",d:"척추기립근 (척추세움근)의 가운데 갈래로 가장 길고 두껍다. 엉치뼈·허리뼈에서 등뼈 가로돌기와 갈비뼈로 올라가 척주를 편다. 이 모델에는 없어 위치와 길이를 나타내는 모식 형상으로 보여줍니다.",loc:"척주 양옆 가운데",
     path:s=>{ const lat=s*0.032, sa=J.backP.clone().add(new T.Vector3(lat,0.03,0));
       return [sa].concat([SP.L5,SP.L3,SP.L1,SP.T11,SP.T8,SP.T5,SP.T2].map(v=>v.body.clone().lerp(v.spin,0.78).add(new T.Vector3(lat,0,0)))); }
, R:u=>0.02*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.05)),0.5)*(1-0.5*u), ex:1.2, ez:1},
    {key:"spinalis",ko:"극근 (가시근)",d:"척추기립근 (척추세움근)의 가장 안쪽 갈래로 가장 작다. 아래쪽 등뼈·위쪽 허리뼈 가시돌기에서 위쪽 등뼈 가시돌기로 이어지며 척주를 편다. 이 모델에는 없어 위치와 길이를 나타내는 모식 형상으로 보여줍니다.",loc:"가시돌기 바로 옆",
     path:s=>[SP.L1,SP.T11,SP.T8,SP.T5,SP.T2].map(v=>v.body.clone().lerp(v.spin,0.9).add(new T.Vector3(s*0.013,0,0)))
, R:u=>0.009*Math.pow(Math.sin(Math.PI*u),0.5), ex:1.1, ez:1}
  ];
  procDef.forEach(pd=>{
    if(groups[pd.key]&&groups[pd.key].meshes.length) return;   /* 실제 형상(배 근육)이 있으면 모식 튜브는 만들지 않는다 */
    const id="p:ex-"+pd.key; S[id]={ko:pd.ko,en:EX_MUS.find(g=>g.key===pd.key).en,d:pd.d,loc:pd.loc,cat:"muscle",real:false};
    [-1,1].forEach(s=>{ const geo=exTube(pd.path(s),pd.R,pd.ex,pd.ez);
      const mat=new T.MeshStandardMaterial({color:EX_RELAX.clone(),roughness:.52,metalness:0,envMapIntensity:.28,side:T.DoubleSide});
      makeSkin(geo,(x,y,z)=>weights(x,y,z,spineAllow,0.03),mat,{id:id,anatomyName:pd.ko,side:s<0?"R":"L",proc:true},[pd.key]); });
  });
  /* 길이 계산용: 근육 양 끝을 기시·정지 분절에 배정 */
  Object.values(groups).forEach(g=>{
    g.meshes.forEach(m=>{ const s=m.userData.side, so=g.def.o.length>4&&!/^(pelvis|lumbar|thorax|neck)$/.test(g.def.o)?g.def.o:g.def.o, ko=si(/^(pelvis|lumbar|thorax|neck)$/.test(g.def.o)?g.def.o:g.def.o+s), ki=si(/^(pelvis|lumbar|thorax|neck)$/.test(g.def.i)?g.def.i:g.def.i+s);
      const e=m.userData.ends; if(!e) return; const co=C[EX_SEG[ko]];
      const swap=e[1].distanceTo(co)<e[0].distanceTo(co); m.userData.len={o:swap?e[1]:e[0],i:swap?e[0]:e[1],ko:ko,ki:ki};
      /* 위팔두갈래근 형상은 힘줄이 노뼈거친면에 닿기 전, 팔꿈치 관절보다 위에서 끝난다.
         그 끝을 정지점으로 쓰면 팔꿈치를 굽힐수록 길이가 늘어나는 것처럼 계산되므로,
         관절 중심에서 2.5 cm 먼쪽(노뼈거친면 근처)으로 옮긴다. (위팔세갈래근의 팔꿈치머리는 관절 뒤쪽이 맞아 그대로 둔다) */
      const q=m.userData.len, sg=EX_INS_FIX[g.def.key]?exSegDir(J,EX_SEG[ki]):null;
      if(sg){ const t=q.i.clone().sub(sg.c).dot(sg.d); if(t<0.02) q.i=q.i.clone().addScaledVector(sg.d,0.025-t); } });
  });
  if(groups.rf){ groups.rf.meshes=groups.quad.meshes.filter(m=>/rectus femoris/i.test(m.userData.anatomyName)); groups.rf.mats=groups.rf.meshes.map(m=>m.userData.mat0); groups.rf.sid=groups.rf.meshes.length?groups.rf.meshes[0].userData.id:null; }
  J.floor=Math.min(JR.heel.y,JR.toe.y)-0.012;
  ex.root=root; ex.J=J; ex.bones=bones; ex.skeleton=skeleton; ex.skinned=skinned; ex.orig=mus; ex.rigid=rigid; ex.groups=groups; ex.twistSk=twistSk;
  ex.ready=true;
  return true;
}
const EX_INS_FIX={bic:1};   /* 형상이 실제 부착부보다 먼저 끝나 정지점을 보정할 근육 */
/* 분절의 몸쪽 관절 중심과 먼쪽 방향 (길이 계산의 정지점 보정용) */
function exSegDir(J,name){
  const sd=name.slice(-1), JJ=J[sd]; if(!JJ) return null;
  const pr={hum:["gh","elbow"],fore:["elbow","wrist"],fem:["hip","knee"],shank:["knee","ankle"],foot:["ankle","toe"]}[name.slice(0,-1)];
  if(!pr||!JJ[pr[0]]||!JJ[pr[1]]) return null;
  return {c:JJ[pr[0]],d:JJ[pr[1]].clone().sub(JJ[pr[0]]).normalize()};
}
/* ---------- 4) 자세 → 분절 행렬 ---------- */
const EX_SIDE0={sh:[90,0,0],elb:0,sc:[0,0],hip:[0,0],kn:0,an:0,wr:[0,0]};
function exSideRot(sd,J){   /* 오른쪽 기준 회전(3x3를 담은 Matrix4)들 */
  const [pl,el,ax]=sd.sh;
  const Rt=exAx(EX_Y,pl).multiply(exAx(EX_Z,-el)).multiply(exAx(EX_Y,-pl)).multiply(exAx(EX_Y,-ax));
  const scE=sd.sc[0]+0.12*Math.max(0,el), Rsc=exAx(EX_Z,-scE).multiply(exAx(EX_Y,sd.sc[1]));
  const Rgh=Rsc.clone().invert().multiply(Rt);
  return {Rsc:Rsc,Rgh:Rgh,Rel:exAx(J.R.K,sd.elb),Rhip:exAx(EX_Z,-sd.hip[1]).multiply(exAx(EX_X,-sd.hip[0])),Rkn:exAx(EX_X,sd.kn),Ran:exAx(EX_X,-sd.an)};
}
function exMats(an,tr){
  const J=ex.J, C=J.C, M=new Array(EX_NB);
  const Troot=new T.Matrix4().makeTranslation(tr.x,tr.y,tr.z);
  M[0]=Troot.multiply(exRotM(C.pelvis,exAx(EX_X,an.P)));
  M[1]=M[0].clone().multiply(exRotM(C.lumbar,exAx(EX_X,an.Lu)));
  M[2]=M[1].clone().multiply(exRotM(C.thorax,exAx(EX_X,an.Th)));
  M[3]=M[2].clone().multiply(exRotM(C.neck,exAx(EX_X,an.Nk)));
  ["R","L"].forEach((s,si)=>{
    const R=exSideRot(an[s],J), mir=m=>s==="R"?m:EX_S.clone().multiply(m).multiply(EX_S), o=si?6:0, c=k=>C[k+s];
    M[4+o]=M[2].clone().multiply(exRotM(c("scap"),mir(R.Rsc)));
    M[5+o]=M[4+o].clone().multiply(exRotM(c("hum"),mir(R.Rgh)));
    M[6+o]=M[5+o].clone().multiply(exRotM(c("fore"),mir(R.Rel)));
    M[7+o]=M[0].clone().multiply(exRotM(c("fem"),mir(R.Rhip)));
    M[8+o]=M[7+o].clone().multiply(exRotM(c("shank"),mir(R.Rkn)));
    M[9+o]=M[8+o].clone().multiply(exRotM(c("foot"),mir(R.Ran)));
    /* 아래팔 엎침(비틀림)과 손가락 굽힘(주먹 쥐기) */
    const H=J.H, g=(an.grip&&an.grip[s])||EX_HAND0, sd=an[s], Cb=J.Cb, bi=n=>exBI(s,n), fo=M[6+o];
    let prA=sd.pr!==undefined?sd.pr:g.pr;
    let wf=(sd.wr?sd.wr[0]:0)+(g.wf||0), wd=(sd.wr?sd.wr[1]:0)+(g.wd||0);
    const twP=(p,f)=>exRotM(Cb[bi("hand")],mir(new T.Matrix4().makeRotationAxis(H.u,deg(H.prSign*p*f))));
    if(g.ax&&!g.flat){ /* 고정된 바(바벨·풀업 바·평행봉 등): 손잡이 방향(gk)이 바와 나란하도록 엎침과 손목 치우침을 맞춘다 (쥐는 방식 ±80° 안에서) */
      const gk0=s==="R"?H.gk:exMir(H.gk), Rw0=d=>new T.Matrix4().makeRotationAxis(H.wk,deg(wf)).multiply(new T.Matrix4().makeRotationAxis(H.wn,deg(d)));
      const wn0=s==="R"?H.wn:exMir(H.wn);
      /* 언더·오버그립은 바와 나란한 정도가 같으므로, 손바닥 방향(g.palm)이 정해진 동작은 반대로 뒤집힌 손을 크게 감점한다 */
      const err=(p,d)=>{ const Mx=fo.clone().multiply(twP(p,1)).multiply(exRotM(J[s].wrist,mir(Rw0(d)))); let e=1-Math.abs(gk0.clone().transformDirection(Mx).dot(g.ax));
        if(g.palm){ const c=wn0.clone().transformDirection(Mx).dot(g.palm); if(c<0.3) e+=(0.3-c)*2; } return e; };
      let bp=prA,bd=Math.max(-20,Math.min(35,wd)),be=err(bp,bd);
      const span=g.palm?120:80;
      for(let p=prA-span;p<=prA+span;p+=8) for(const d of [-20,-8,4,16,28]){ const e=err(p,d); if(e<be){ be=e; bp=p; bd=d; } }
      for(const st of [4,2,1]) for(let it=0;it<3;it++) for(const q of [[st,0],[-st,0],[0,st],[0,-st]]){ const p=bp+q[0], d=Math.max(-20,Math.min(35,bd+q[1])), e=err(p,d); if(e<be){ be=e; bp=p; bd=d; } }
      prA=bp; wd=bd;
    }
    const tw=f=>twP(prA,f);
    M[bi("twA")]=fo.clone().multiply(tw(1/3)); M[bi("twB")]=fo.clone().multiply(tw(2/3));
    /* 손목: 굽힘(+)/폄(-), 자쪽(+)/노쪽(-) 치우침. 바닥을 짚으면(flat) 손바닥이 바닥을 향하도록 폄 각을 구한다 */
    const Mh=fo.clone().multiply(tw(1));
    if(g.flat){ const dw=v=>(s==="R"?v.clone():exMir(v)).transformDirection(Mh); wf=Math.atan2(dw(H.u).y,-dw(H.wn).y)*180/Math.PI; }
    wf=Math.max(-95,Math.min(80,wf)); wd=Math.max(-20,Math.min(35,wd));
    const Rw=new T.Matrix4().makeRotationAxis(H.wk,deg(wf)).multiply(new T.Matrix4().makeRotationAxis(H.wn,deg(wd)));
    M[bi("hand")]=Mh.multiply(exRotM(J[s].wrist,mir(Rw)));
    const fl=(par,n,a)=>M[par].clone().multiply(exRotM(Cb[bi(n)],mir(new T.Matrix4().makeRotationAxis(H.bones[n].k,deg(a)))));
    /* 기구를 쥔 손(c=1)은 바를 감싸 쥔 각도(exHand의 gripA), 그 밖은 주먹 쥐는 정도 c에 비례 */
    const GA=g.c>=1&&H.gripA?H.gripA:null;
    [2,3,4,5].forEach(f=>{ const a=GA?GA["f"+f]:[82*g.c,98*g.c,62*g.c];
      M[bi("f"+f+"p")]=fl(bi("hand"),"f"+f+"p",a[0]); M[bi("f"+f+"m")]=fl(bi("f"+f+"p"),"f"+f+"m",a[1]); M[bi("f"+f+"d")]=fl(bi("f"+f+"m"),"f"+f+"d",a[2]); });
    const at=GA?GA.t1:[38*g.c,52*g.c];
    M[bi("t1p")]=fl(bi("hand"),"t1p",at[0]); M[bi("t1d")]=fl(bi("t1p"),"t1d",at[1]);
  });
  return M;
}
/* 받침점 (분절, 기준점) */
function exPt(name,M){
  const J=ex.J, si=s=>typeof s==="number"?s:EX_SEG.indexOf(s), at=(p,s)=>p.clone().applyMatrix4(M[si(s)]);
  const mid=(a,b)=>a.add(b).multiplyScalar(.5);
  switch(name){
    case "feet": return mid(mid(at(J.R.heel,"footR"),at(J.R.toe,"footR")),mid(at(J.L.heel,"footL"),at(J.L.toe,"footL")));
    case "footR": return mid(at(J.R.heel,"footR"),at(J.R.toe,"footR"));
    case "toes": return mid(at(J.R.toe,"footR"),at(J.L.toe,"footL"));
    case "heels": return mid(at(J.R.heel,"footR"),at(J.L.heel,"footL"));
    case "toeL": return at(J.L.toe,"footL");
    case "hands": return mid(at(J.R.fist,exBI("R","hand")),at(J.L.fist,exBI("L","hand")));
    case "handL": return at(J.L.fist,exBI("L","hand"));
    case "palms": return mid(at(J.R.palm,exBI("R","hand")),at(J.L.palm,exBI("L","hand")));
    case "elbows": return mid(at(J.R.elbow,"foreR"),at(J.L.elbow,"foreL"));
    case "pelvis": return at(J.C.pelvis,"pelvis");
    case "backMid": return mid(at(J.backP,"pelvis"),at(J.backT,"thorax"));
    case "chest": return at(J.SP.T7.body.clone().add(new T.Vector3(0,0,0.12)),"thorax");
    case "traps": return at(J.SP.T2.spin.clone().add(new T.Vector3(0,0.03,-0.035)),"thorax");
    case "head": return at(J.SP.ct.clone().add(new T.Vector3(0,0.12,0.02)),"neck");
    case "seat": return at(J.seat,"pelvis");
    case "backP": return at(J.backP,"pelvis");
    case "backT": return at(J.backT,"thorax");
    case "pub": return at(J.pub,"pelvis");
    case "kneeL": return at(J.L.knee,"shankL");
  }
  return at(J.C.pelvis,"pelvis");
}
function exPose(def,p){
  const K=def.keys, t=Math.min(1,Math.max(0,p));
  let a=K[0],b=K[K.length-1],u=t;
  for(let i=0;i<K.length-1;i++){ if(t>=K[i].t&&t<=K[i+1].t){ a=K[i]; b=K[i+1]; u=(t-a.t)/((b.t-a.t)||1); break; } }
  u=u*u*(3-2*u);
  const res=exResolve(a), rb=exResolve(b);
  const L=(x,y)=>Array.isArray(x)?x.map((v,i)=>L(v,y[i])):typeof x==="number"?x+(y-x)*u:x;
  const out={}; Object.keys(res).forEach(k=>{ out[k]=(typeof res[k]==="object"&&!Array.isArray(res[k]))?(()=>{const o={}; Object.keys(res[k]).forEach(q=>o[q]=L(res[k][q],rb[k][q])); return o;})():L(res[k],rb[k]); });
  if(def.armFix){ /* 바를 쥔 두 손 간격을 일정하게 하는 팔 각도 보정(exArmFix) */
    const F=def.armFix, x=t*(F.length-1), i=Math.min(F.length-2,Math.floor(x)), w=x-i, f=F[i].map((v,j)=>v+(F[i+1][j]-v)*w);
    ["R","L"].forEach(sd=>{ const r=out[sd]; r.sh=[r.sh[0]+f[0],r.sh[1]+f[1],r.sh[2]+f[3]]; r.elb=Math.max(0,r.elb+f[2]); });
  }
  return out;
}
/* 바(바벨·손잡이)는 단단한 막대라 동작 내내 두 손 간격이 같아야 한다. 키프레임만 보간하면 손이 바 위에서 미끄러지므로,
   동작을 11단계로 나눠 손이 바 폭(def.gw, 없으면 시작 자세 폭)에 놓이도록 어깨(면·올림·돌림)와 팔꿈치 각을 조금씩 보정한다.
   def.path=[[y,z]끝점 기준점,...]가 있으면 손이 지나갈 높이·앞뒤 위치도 그 경로로 맞춘다. 처음 한 번만 계산해 둔다. */
function exArmFix(def){
  if(def.armFix!==undefined) return;
  const held=(def.props||[]).some(p=>/^(barbell|ezbar|handle|cable)$/.test(p.t));
  if(!held||def.rope){ def.armFix=null; return; }
  const seg=n=>EX_SEG.indexOf(n), g=exGripOf(def);
  const at=(p,f)=>{ def.armFix=f?[f,f]:null; const an=exPose(def,p); an.grip=g; return exMats(an,new T.Vector3()); };
  const fistR=M=>ex.J.R.fist.clone().applyMatrix4(M[exBI("R","hand")]), elbR=M=>ex.J.R.elbow.clone().applyMatrix4(M[seg("foreR")]);
  const M0=at(0,null), W=def.gw||fistR(M0).distanceTo(ex.J.L.fist.clone().applyMatrix4(M0[exBI("L","hand")]));
  const N=11, out=[]; let f=[0,0,0,0]; const PA=def.path?def.path[0](at(0,null)):null, PB=def.path?def.path[1](at(1,null)):null;
  for(let i=0;i<N;i++){ const p=i/(N-1), Mo=at(p,null), o=fistR(Mo), sx=Math.sign(o.x)||-1;
    let tg=new T.Vector3(sx*W/2,o.y,o.z);
    if(PA){ tg.y=PA.y+(PB.y-PA.y)*p; tg.z=PA.z+(PB.z-PA.z)*p; }
    const cost=v=>{ const M=at(p,v), q=fistR(M); let c=q.distanceToSquared(tg)+1e-7*(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]+v[3]*v[3]);
      if(def.fvert){ const d=q.clone().sub(elbR(M)).normalize(); c+=def.fvert*0.01*(1-d.y); }
      if(def.palm){ const w=ex.J.H.wn.clone().transformDirection(M[exBI("R","hand")]).dot(g.R.palm); if(w<0.3) c+=(0.3-w)*0.02; }
      return c; };
    let best=cost(f);
    for(const st of [8,4,2,1,0.5]) for(let it=0;it<6;it++){ let imp=false;
      for(let j=0;j<4;j++) for(const sg of [1,-1]){ const v=f.slice(); v[j]+=sg*st; const c=cost(v); if(c<best){ best=c; f=v; imp=true; } }
      if(!imp) break; }
    out.push(f.slice());
  }
  def.armFix=out;
}
/* 키프레임 해석: B=양쪽 공통, R/L=한쪽. leg:[넙다리 각, 종아리 각](세상 기준 앞쪽+) → 엉덩·무릎·발목, shW=팔의 세상 기준 각 */
function exResolve(k){
  const P=k.P||0, Lu=k.Lu||0, Th=k.Th||0, Nk=k.Nk||0, out={P:P,Lu:Lu,Th:Th,Nk:Nk};
  ["R","L"].forEach(s=>{
    const sd=Object.assign({},EX_SIDE0,k.B||{},k[s]||{});
    const r={sh:sd.sh.slice(),elb:sd.elb,sc:sd.sc.slice(),hip:sd.hip.slice(),kn:sd.kn,an:sd.an,wr:sd.wr.slice(),pr:sd.pr};
    if(sd.leg){ const [Tg,Sg]=sd.leg; r.hip=[P+Tg,sd.hip[1]||0]; r.kn=Tg-Sg; r.an=-Sg+(sd.anAdd||0); }
    if(sd.shW!==undefined) r.sh=[sd.sh[0],sd.shW+P+Lu+Th,sd.sh[2]];
    out[s]=r;
  });
  return out;
}
/* 기구를 잡는 손: 엎침(기본 170°, 손등이 앞·위, 오버그립)과 주먹 쥐기. 한 손 덤벨이면 그쪽 손만.
   빈손은 힘을 뺀 자세(손바닥이 몸쪽, 손가락 살짝 굽힘). def.hand={pr,c,wf,wd,flat}로 양손 또는 {R:{},L:{}}로 한쪽씩 덮어쓴다 */
const EX_HAND0={pr:80,c:0.2};
function exGripOf(def){
  if(def.gripCfg) return def.gripCfg;
  const held=(def.props||[]).filter(p=>EX_EQUIP.test(p.t)); const g={R:Object.assign({},EX_HAND0),L:Object.assign({},EX_HAND0)};
  /* 바 방향: 바벨·손잡이·케이블·풀업 바는 좌우(x), 평행봉은 앞뒤(z). 덤벨은 손에 맞춰 돌아가므로 맞출 필요 없음 */
  const ax=held.some(p=>p.t==="dipbars")?new T.Vector3(0,0,1):held.some(p=>p.t!=="dumbbell")?new T.Vector3(1,0,0):null;
  const palm=def.palm?new T.Vector3().fromArray(def.palm).normalize():null;   /* 손바닥이 향할 방향(예: 렛풀다운 오버그립 = 앞) */
  if(held.length){ const one=held.length===1&&held[0].t==="dumbbell"&&held[0].side; ["R","L"].forEach(s=>{ if(!one||one===s) g[s]={pr:def.pr!==undefined?def.pr:170,c:1,ax:ax,palm:palm}; }); }
  const hd=def.hand||{}; ["R","L"].forEach(s=>Object.assign(g[s],hd.R||hd.L?(hd[s]||{}):hd));
  def.gripCfg=g; return g;
}
function exFrame(def,p){
  const an=exPose(def,p); an.grip=exGripOf(def);
  let tr=new T.Vector3();
  const place=(an)=>{ let M=exMats(an,new T.Vector3()); const pt=exPt(def.anchor.pt,M), tg=ex.anchorTarget; const d=tg.clone().sub(pt); if(def.anchor.keepX!==false) d.x=0; return {M:exMats(an,d),d:d}; };
  if(def.solve){ /* 받침점을 고정한 채 몸 기울기를 조절해 다른 받침점(발끝 등)이 바닥에 닿게 */
    const s=def.solve; let lo=s.rng[0],hi=s.rng[1];
    const f=dp=>{ const a2=Object.assign({},an,{P:an.P+dp}); const r=place(a2); return exPt(s.pt,r.M).y-(ex.J.floor+s.fy); };
    const flo=f(lo); for(let i=0;i<26;i++){ const mid=(lo+hi)/2, fm=f(mid); if((fm>0)===(flo>0)) lo=mid; else hi=mid; }
    an.P+= (lo+hi)/2;
  }
  const r=place(an); return {an:an,M:r.M,tr:r.d};
}
/* ---------- 5) 기구 ---------- */
const EX_METAL=new T.MeshStandardMaterial({color:0x8d939b,roughness:.32,metalness:.75,envMapIntensity:.6});
const EX_DARK=new T.MeshStandardMaterial({color:0x2b333b,roughness:.6,metalness:.2});
const EX_PAD=new T.MeshStandardMaterial({color:0x2f3d4c,roughness:.75,metalness:0});
const EX_CABLE=new T.MeshBasicMaterial({color:0x222a31});
function exCyl(r,len,mat){ const g=new T.CylinderGeometry(r,r,len,20); g.rotateZ(Math.PI/2); const m=new T.Mesh(g,mat); m.castShadow=true; return m; }   /* x축 방향 */
function exBox(sx,sy,sz,mat){ const m=new T.Mesh(new T.BoxGeometry(sx,sy,sz),mat); m.castShadow=true; m.receiveShadow=true; return m; }
function exBuildProps(def,M0){
  const G=new T.Group(), dyn=[];
  const P0=n=>exPt(n,M0);
  (def.props||[]).forEach(pr=>{
    if(pr.t==="barbell"){ const g=new T.Group(); g.add(exCyl(0.014,1.9,EX_METAL));
      [-1,1].forEach(s=>{ const pl=exCyl(pr.r||0.2,0.05,EX_DARK); pl.position.x=s*0.66; g.add(pl); const c=exCyl(0.025,0.2,EX_METAL); c.position.x=s*0.8; g.add(c); });
      G.add(g); dyn.push(M=>{ g.position.copy(exPt(pr.at||"hands",M)); }); }
    else if(pr.t==="ezbar"||pr.t==="handle"){ const g=exCyl(0.013,Math.max(pr.len||0.7,(def.gw||0)+0.16),EX_METAL); G.add(g); dyn.push(M=>{ g.position.copy(exPt("hands",M)); }); }
    else if(pr.t==="dumbbell"){ (pr.side?[pr.side]:["R","L"]).forEach(s=>{ const g=new T.Group(); g.add(exCyl(0.016,0.16,EX_METAL));
      [-1,1].forEach(q=>{ const pl=exCyl(0.06,0.05,EX_DARK); pl.position.x=q*0.1; g.add(pl); }); G.add(g);
      dyn.push(M=>{ const J=ex.J[s], Mh=M[exBI(s,"hand")], gk=s==="R"?ex.J.H.gk.clone():exMir(ex.J.H.gk);
        g.position.copy(J.fist.clone().applyMatrix4(Mh)); g.quaternion.setFromUnitVectors(EX_X,gk.transformDirection(Mh)); }); }); }   /* 손잡이가 손아귀를 가로지르도록 */
    else if(pr.t==="box"){ /* c=[x, 바닥 위 높이, z], rel=그 점의 z(시작 자세)를 더함 */
      const b=exBox(pr.s[0],pr.s[1],pr.s[2],pr.mat==="metal"?EX_METAL:pr.mat==="dark"?EX_DARK:EX_PAD);
      const q=pr.rel?P0(pr.rel):new T.Vector3(); b.position.set(pr.c[0],(pr.relY?q.y:ex.J.floor)+pr.c[1],pr.c[2]+q.z);
      if(pr.rx) b.rotation.x=deg(pr.rx); G.add(b); }
    else if(pr.t==="bar"){ const p=P0(pr.at||"hands"); const b=exCyl(0.016,1.3,EX_METAL); b.position.copy(p); G.add(b);
      const f=ex.J.floor, hh=p.y-f+0.05; [-1,1].forEach(s=>{ const post=exBox(0.05,hh,0.05,EX_DARK); post.position.set(s*0.65,f+hh/2,p.z); G.add(post); }); }
    else if(pr.t==="dipbars"){ /* 봉 위치 = 동작 전체에서 손아귀 위치의 평균 (내려가며 손이 1cm쯤 움직이는 것을 양쪽으로 나눈다) */
      const avg=s=>{ const a=new T.Vector3(); [0,0.25,0.5,0.75,1].forEach(q=>{ const Mq=exFrame(def,q).M; a.add(ex.J[s].fist.clone().applyMatrix4(Mq[exBI(s,"hand")])); }); return a.multiplyScalar(0.2); };
      const pR=avg("R"), pL=avg("L");
      [pR,pL].forEach(p=>{ const b=new T.Mesh(new T.CylinderGeometry(0.018,0.018,0.7,16),EX_METAL); b.rotation.x=Math.PI/2; b.position.set(p.x,p.y,p.z); G.add(b);
        const f=ex.J.floor, hh=p.y-f; [-1,1].forEach(q=>{ const post=exBox(0.05,hh,0.05,EX_DARK); post.position.set(p.x,f+hh/2,p.z+q*0.32); G.add(post); }); }); }
    else if(pr.t==="cable"){ pr.to=[pr.to[0],pr.to[1]+(pr.toFloor===false?0:ex.J.floor),pr.to[2]]; const line=new T.Mesh(new T.CylinderGeometry(0.004,0.004,1,6),EX_CABLE); G.add(line);
      const pul=new T.Mesh(new T.SphereGeometry(0.035,12,10),EX_DARK); pul.position.set(...pr.to); G.add(pul);
      const hw=ex.J.R.fist.clone().applyMatrix4(M0[exBI("R","hand")]).distanceTo(ex.J.L.fist.clone().applyMatrix4(M0[exBI("L","hand")])); const h=exCyl(0.012,def.rope?(pr.len||0.5):Math.max(pr.len||0.5,hw+0.16),EX_METAL); G.add(h);
      dyn.push(M=>{ const a=exPt(pr.from||"hands",M), b=new T.Vector3(...pr.to); h.position.copy(a);
        line.position.copy(a).add(b).multiplyScalar(.5); line.scale.set(1,a.distanceTo(b),1); line.quaternion.setFromUnitVectors(EX_Y,b.clone().sub(a).normalize()); }); }
    else if(pr.t==="pad"){ const s=pr.side||"R"; [s].concat(pr.both?["L"]:[]).forEach(sd=>{ const c=exCyl(0.045,0.22,EX_PAD); G.add(c);
      dyn.push(M=>{ const J=ex.J[sd]; const p=J.ankle.clone().add(new T.Vector3(0,0.06,pr.dz||0.07)).applyMatrix4(M[EX_SEG.indexOf("shank"+sd)]); c.position.set(0,p.y,p.z); }); }); }
    else if(pr.t==="sled"){ const b=exBox(0.6,0.04,0.45,EX_DARK); G.add(b);
      dyn.push(M=>{ const p=exPt("feet",M), m=M[9]; const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(m)); b.quaternion.copy(q); b.position.copy(p).add(new T.Vector3(0,-0.03,0).applyQuaternion(q)); }); }
  });
  return {G:G,dyn:dyn};
}
/* ---------- 6) 적용 ---------- */
function exApply(){
  const F=exFrame(ex.def,ex.p); ex.an=F.an; ex.M=F.M; ex.tr=F.tr;
  ex.bones.forEach((b,k)=>{ const c=ex.J.Cb[k]; b.matrix.copy(F.M[k]).multiply(new T.Matrix4().makeTranslation(c.x,c.y,c.z)); b.matrixWorldNeedsUpdate=true; });
  ex.rigid.forEach(r=>r.o.matrix.multiplyMatrices(F.M[r.seg],r.base));
  if(ex.propsDyn) ex.propsDyn.forEach(f=>f(F.M));
  /* 근육 길이 */
  Object.values(ex.groups).forEach(g=>{ let L=0,n=0;
    g.meshes.forEach(m=>{ const q=m.userData.len; if(!q) return; const d=q.o.clone().applyMatrix4(F.M[q.ko]).distanceTo(q.i.clone().applyMatrix4(F.M[q.ki])); if(!m.userData.L0) m.userData.L0=d; L+=d/m.userData.L0; n++; });
    if(n) g.len=L/n; });
}
function exResetL0(){ const F=exFrame(ex.def,0);
  Object.values(ex.groups).forEach(g=>g.meshes.forEach(m=>{ const q=m.userData.len; if(q) m.userData.L0=q.o.clone().applyMatrix4(F.M[q.ko]).distanceTo(q.i.clone().applyMatrix4(F.M[q.ki])); })); }
function exSwap(on){
  const root=ex.root;
  ex.orig.forEach(o=>{ o.visible=!on; const k=picks.indexOf(o); if(on&&k>=0) picks.splice(k,1); else if(!on&&k<0&&o.userData.id) picks.push(o); });
  ex.skinned.forEach(m=>{ m.visible=on; const k=picks.indexOf(m); if(on&&k<0) picks.push(m); else if(!on&&k>=0) picks.splice(k,1); });
  (ex.twistSk||[]).forEach(t=>{ t.sk.visible=on; t.src.visible=!on; });
  if(!on){ ex.rigid.forEach(r=>r.o.matrix.copy(r.base)); if(ex.propG&&ex.propG.parent) ex.propG.parent.remove(ex.propG); ex.propG=null; ex.propsDyn=null;
    if(sel&&/^p:ex-/.test(sel)){ sel=null; applySel(); renderDetail(); } }
}
/* ---------- 7) 화면·표 ---------- */
function exRefreshUI(){
  renderSimPick();
  const on=ex.on;
  document.getElementById("exPanel").classList.toggle("on",on);
  document.getElementById("excard").hidden=!on||ex.quiz;          /* 운동 근육 퀴즈 중에는 역할 표(정답)를 숨긴다 */
  document.getElementById("exClose").hidden=!!ex.quiz;
  document.getElementById("exHint").style.display=(ex.quiz&&!exq.done)?"none":"";   /* 설명글에도 쓰는 근육이 나온다 */
  document.getElementById("exPlay").textContent=ex.playing?"Ⅱ 일시정지":"▶ 자동 움직임";
  document.getElementById("exPlay").setAttribute("aria-pressed",ex.playing+"");
  exRenderPick();
}
function exRenderPick(){
  const box=document.getElementById("exPick"); if(!box) return;
  box.hidden=(mode!=="move");
  const cat=ex.cat||(EX_DEFS.find(d=>d.id===(ex.on?ex.id:ex.lastId))||EX_DEFS[0]).cat;
  ex.cat=cat;
  document.getElementById("exCats").innerHTML=EX_CATS.map(c=>'<button data-c="'+c.id+'" aria-pressed="'+(c.id===cat)+'">'+c.icon+" "+c.ko+"</button>").join("");
  const items=c=>c==="basic"?EX_BASIC:EX_DEFS.filter(d=>d.cat===c);
  document.getElementById("exList").innerHTML=items(cat).map(d=>{
    const on=d.basic?(SIM_PICK?SIM_PICK[d.basic].on():false):(ex.on&&ex.id===d.id);
    return '<button data-x="'+d.id+'" aria-pressed="'+on+'"><b>'+nm(d)+'</b><i translate="no">'+nm2(d)+"</i></button>"; }).join("");
  document.querySelectorAll("#exCats button").forEach(b=>b.onclick=()=>{ ex.cat=b.dataset.c; exRenderPick(); });
  document.querySelectorAll("#exList button").forEach(b=>b.onclick=()=>{
    const d=EX_DEFS.find(x=>x.id===b.dataset.x)||EX_BASIC.find(x=>x.id===b.dataset.x);
    if(d.basic){ if(ex.on) stopEx(); simLast=d.basic; SIM_PICK[d.basic].start(); } else startEx(d.id);
    exRenderPick(); });
}
function exBuildCard(){
  const d=ex.def;
  document.getElementById("exCardTitle").textContent=nm(d);
  document.getElementById("exTitle").textContent=nm(d);
  document.getElementById("exT0").textContent="0% "+d.t0; document.getElementById("exT1").textContent="100% "+d.t1;
  document.getElementById("exHint").textContent=d.desc;
  for(let i=0;i<4;i++){ const t=d.tiles[i], box=document.getElementById("exL"+i).parentElement;
    box.style.display=t?"":"none"; document.getElementById("exL"+i).textContent=t?t[0]:""; if(!t) document.getElementById("exA"+i).textContent=""; }
  document.querySelector("#excard .sq-angles").style.gridTemplateColumns="repeat("+d.tiles.length+",minmax(0,1fr))";
  const roles=[["ag","주동근 · Prime movers"],["syn","협력근 · Synergists"],["stab","안정근 · Stabilizers"],["ant","길항근 · Antagonists"]];
  let html=""; ex.rows=[];
  roles.forEach(([r,label])=>{ const keys=(d.m[r]||[]).filter(k=>ex.groups[k]&&ex.groups[k].meshes.length); if(!keys.length) return;
    html+='<tr class="el-grp" data-role="'+r+'"><td colspan="5">'+label+"</td></tr>";
    keys.forEach(k=>{ const g=ex.groups[k]; ex.rows.push({k:k,r:r});
      html+='<tr data-k="'+k+'"><td><button class="el-name" type="button"><span class="el-sw"></span><span><b>'+nm(g.def)+'</b><i translate="no">'+nm2(g.def)+'</i></span></button></td><td><span class="el-state r">이완</span></td><td><span class="el-bar"><i></i></span></td><td class="el-num el-gir">100%</td><td class="el-num el-len">100%</td></tr>'; }); });
  const rows=document.getElementById("exRows"); rows.innerHTML=html;
  ex.rows.forEach(rw=>{ const tr=rows.querySelector('tr[data-k="'+rw.k+'"]'), g=ex.groups[rw.k];
    rw.ui={sw:tr.querySelector(".el-sw"),st:tr.querySelector(".el-state"),bar:tr.querySelector(".el-bar i"),gir:tr.querySelector(".el-gir"),len:tr.querySelector(".el-len")};
    tr.querySelector(".el-name").onclick=()=>{ if(g.sid&&sel!==g.sid) select(g.sid); }; });
  const names=r=>(d.m[r]||[]).filter(k=>ex.groups[k]&&ex.groups[k].meshes.length).map(k=>ex.groups[k].def.ko.replace(/ \(모식\)/,"")).join(" · ")||"—";
  ex.roleNames={ag:names("ag"),syn:names("syn"),stab:names("stab"),ant:names("ant")};
}
function exState(){ return ex.p<0.04?0:ex.p>0.96?1:2; }
function exUpdatePanel(){
  const d=ex.def, an=ex.an, dir=ex.dir, st=exState();
  document.getElementById("exPct").textContent=Math.round(ex.p*100)+"%";
  d.tiles.forEach((t,i)=>{ document.getElementById("exA"+i).textContent=t[1](an,ex); });
  const conc=dir!==0&&dir===d.cd, ecc=dir!==0&&dir!==d.cd;
  const ph=document.getElementById("exPhase"), en=document.getElementById("exPhaseEn");
  const N=ex.roleNames;
  let agT,phT,enT;
  if(d.iso){ phT=st===0?"준비 자세":"자세 유지 (버티기)"; enT="ISOMETRIC"; agT="등척성 수축 · 길이 변화 없이 힘을 내 자세를 유지"; }
  else if(conc){ phT=d.ct; enT="CONCENTRIC"; agT="단축성 수축 · 짧아지고 두꺼워지며 힘을 냄"; }
  else if(ecc){ phT=d.et; enT="ECCENTRIC"; agT="신장성 수축 · 길어지면서도 힘을 내 천천히 되돌아가게 함"; }
  else { phT="정지 · "+(st===0?d.t0:st===1?d.t1:"중간에서 버티기"); enT="ISOMETRIC"; agT="등척성 수축 · 길이 변화 없이 자세 유지"; }
  ph.textContent=phT; en.textContent=enT; ph.dataset.dir=conc?1:ecc?-1:0;
  document.getElementById("exAg").innerHTML=N.ag+"<small>"+agT+"</small>";
  document.getElementById("exSy").innerHTML=N.syn+"<small>주동근을 도와 같은 방향으로 작용</small>";
  document.getElementById("exSt").innerHTML=N.stab+"<small>관절·몸통을 고정해 자세를 버팀 (주로 등척성)</small>";
  document.getElementById("exAn").innerHTML=N.ant+"<small>반대 작용 근육 · 대부분 이완해 움직임을 허용</small>";
  ex.rows.forEach(rw=>{ const g=ex.groups[rw.k], hex=g.mats[0]?"#"+g.mats[0].color.clone().convertLinearToSRGB().getHexString():"#c0392b";
    /* 길항근은 반대 방향 근육이라 약하게 켜져 있어도 '이완'으로 표시, 안정근·버티기 운동은 등척성 */
    const md=(rw.r==="stab"||d.iso)?"iso":g.cmode;
    if(rw.r==="ant"&&g.act<ACT_ON){ rw.ui.st.textContent="이완"; rw.ui.st.className="el-state r"; }
    else { rw.ui.st.textContent=actLabel(g.act,md); rw.ui.st.className=actClass(g.act); }
    rw.ui.bar.style.width=Math.round(g.act*100)+"%"; rw.ui.bar.style.background=hex; rw.ui.sw.style.background=hex;
    rw.ui.gir.textContent=girTxt(g.girth); rw.ui.len.textContent=Math.round(g.len*100)+"%"; });
}
function exTick(dt){
  if(!ex.on||!ex.ready||!ex.def) return;
  const E=ex, d=E.def, s=Math.min(.05,Math.max(.001,dt/1000));
  if(E.playing){ E.phase+=s*E.speed*(Math.PI*2/(d.period||4.5)); E.p=0.5*(1-Math.cos(E.phase)); document.getElementById("exSlider").value=Math.round(E.p*100); }
  else E.p+=(E.target-E.p)*(1-Math.exp(-s*8));
  const vel=(E.p-E.prev)/s; E.prev=E.p; E.velS+=(vel-E.velS)*(1-Math.exp(-s*8));
  E.dir=E.velS>0.03?1:E.velS<-0.03?-1:0;
  const st=exState(), conc=E.dir!==0&&E.dir===d.cd, ecc=E.dir!==0&&E.dir!==d.cd;
  const lv=d.iso?{ag:.35+.45*E.p,syn:.25+.3*E.p,stab:.3+.35*E.p,ant:.05}
    :conc?{ag:.9,syn:.6,stab:.5,ant:.06}:ecc?{ag:.62,syn:.42,stab:.48,ant:.05}
    :(st===(d.cd>0?0:1))?(d.rest0?{ag:.18,syn:.12,stab:.35,ant:.05}:{ag:.45,syn:.28,stab:.42,ant:.05}):{ag:.55,syn:.35,stab:.45,ant:.05};
  /* 시작 자세에서 멈춰 있어도 바벨·몸무게를 버티는 동안은 주동근이 등척성으로 일한다 (rest0: 시작 자세가 정말 쉬는 자세인 운동만) */
  const hide=E.quiz&&!exq.done;   /* 퀴즈에서 답하기 전: 색·굵기로 정답이 드러나지 않게 모두 이완 모양으로 */
  const tgt={}; ["ag","syn","stab","ant"].forEach(r=>(d.m[r]||[]).forEach(k=>{ tgt[k]=Math.max(tgt[k]||0,lv[r]); }));
  const k=1-Math.exp(-s*5); let changed=Math.abs(E.p-E.drawn)>.0005;
  Object.values(E.groups).forEach(g=>{ if(!g.meshes.length) return; const before=g.act; g.act+=((tgt[g.def.key]||0.04)-g.act)*k; if(Math.abs(g.act-before)>.002) changed=true; });
  if(changed){ exApply(); E.drawn=E.p; }
  Object.values(E.groups).forEach(g=>{ if(!g.meshes.length) return;
    /* 운동 동작: 수축 종류는 운동 정의의 역할·동작 방향으로 정한다(모델 형상에서 잰 길이는 두 관절 근육에서 부정확할 수 있음) */
    const role=["ag","syn","stab","ant"].find(r=>(d.m[r]||[]).indexOf(g.def.key)>=0);
    const force=(d.iso||role==="stab")?"iso":role==="ant"||!role?undefined:conc?"conc":ecc?"ecc":"iso";
    contractGirth(g,s,.4,force);
    const gR=Math.min(1.14,Math.max(.88,1/Math.sqrt(g.len||1)))*.86;   /* 힘이 빠진(이완) 굵기 */
    g.meshes.forEach(m=>{ const sideK=(d.side&&d.side[m.userData.side]!==undefined)?d.side[m.userData.side]:1, a=g.act*sideK;
      m.userData.mat0.color.copy(EX_RELAX).lerp(EX_CONTRACT,hide?0:Math.min(1,a*1.1)); if(m.userData.exqHi) m.userData.mat0.color.copy(EXQ_HI); if(m.userData.dim) m.userData.dim.color.copy(m.userData.mat0.color);
      if(m.morphTargetInfluences) m.morphTargetInfluences[0]=gVis(hide?.86:gR+(g.girth-gR)*Math.min(1,sideK)); }); });
  const now=performance.now(); if(now-E.lastUI>90){ exUpdatePanel(); E.lastUI=now; }
}
function startEx(id){
  const d=EX_DEFS.find(x=>x.id===id); if(!d) return;
  if(ex.on&&ex.id===id) return;
  if(ex.on) stopEx(true);
  ex.on=true; ex.failed=false; ex.def=d; ex.id=id; ex.quiz=exQuizMode(); if(!ex.quiz){ ex.lastId=id; ex.cat=d.cat; }
  ex.playing=!reduce; ex.p=0; ex.target=0; ex.phase=0; ex.prev=0; ex.velS=0; ex.drawn=-1;
  if(sysId!=="muscular"||(mode!=="learn"&&mode!=="move"&&!ex.quiz)){ sysId="muscular"; if(mode!=="move"&&!ex.quiz) mode="learn"; sel=null; quiz.q=null; moveState.playing=false; refresh(false); }
  exRefreshUI();
  document.getElementById("exHint").textContent="실제 근육 모델을 불러오는 중…";
  const wait=()=>{
    if(!ex.on||ex.def!==d) return;
    if(REAL_VIEWS["muscular"].failed||!GLB_OK){ exFail("실제 근육 모델을 불러오지 못해 시뮬레이터를 실행할 수 없습니다."); return; }
    if(!realCache["muscular"]){ setTimeout(wait,150); return; }
    if(!ex.ready) document.getElementById("exHint").textContent="뼈와 근육의 연결을 계산하는 중… (처음 한 번만, 몇 초 걸립니다)";
    setTimeout(()=>{
      if(!ex.on||ex.def!==d) return;
      if(!ex.ready&&!exSetup()){ exFail("모델에서 관절 구조를 찾지 못했습니다."); return; }
      exSwap(true); exArmFix(d);
      /* 받침점 목표 */
      const Mr=exMats(exResolve({}),new T.Vector3()), M0=exMats(exPose(d,0),new T.Vector3());
      const pr0=exPt(d.anchor.pt,Mr), pp0=exPt(d.anchor.pt,M0);
      ex.anchorTarget=d.anchor.fy===undefined?pr0.clone():new T.Vector3(0,ex.J.floor+d.anchor.fy,d.anchor.z!==undefined?d.anchor.z:(d.anchor.restZ?pr0.z:pp0.z));
      const F0=exFrame(d,0);
      const pr=exBuildProps(d,F0.M); ex.propG=pr.G; ex.propsDyn=pr.dyn; ex.root.add(pr.G);
      Object.values(ex.groups).forEach(g=>{ g.act=0; g.len=1; g.girth=1; g.gPrevLen=null; g.gVel=0; });
      exResetL0(); exApply(); exBuildCard(); exUpdatePanel();
      if(ex.quiz){ exqLoadMsg(""); exqPaint(); }
      document.getElementById("exHint").textContent=d.desc;
      const c=exPt(d.cam&&d.cam.at||"pelvis",exFrame(d,0.5).M).applyMatrix4(ex.root.matrixWorld);
      const cm=d.cam||{};
      /* 몸·기구(바벨·벤치 등)가 화면에서 잘리지 않도록 동작 처음과 끝 자세를 모두 감싸는 거리로 카메라를 맞춘다 */
      const fit=exFitView(d);
      if(fit) flyTo(fit.c,Math.max((cm.r||28)*1.3,fit.r),cm.th!==undefined?cm.th:-0.9,cm.ph||1.42);
      else flyTo(c.add(new T.Vector3(0,(cm.dy||0)*10,0)),(cm.r||28)*1.3,cm.th!==undefined?cm.th:-0.9,cm.ph||1.42);
    },30);
  };
  wait();
}
function exFitView(d){
  try{
    const box=new T.Box3(), tmp=new T.Box3(), p0=ex.p;
    const grab=()=>{ ex.root.updateMatrixWorld(true);
      ex.root.traverse(o=>{ if(!o.isMesh||!o.geometry) return;
        let v=true; for(let q=o;q;q=q.parent){ if(q.visible===false){ v=false; break; } } if(!v) return;
        if(!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); box.union(tmp); }); };
    [0,1].forEach(pp=>{ ex.p=pp; exApply(); grab(); });
    ex.p=p0; exApply();
    if(box.isEmpty()) return null;
    const sph=box.getBoundingSphere(new T.Sphere());
    const asp=Math.max(.3,(canvas.clientWidth||1)/(canvas.clientHeight||1));
    const vf=camera.fov*Math.PI/360, hf=Math.atan(Math.tan(vf)*asp), f=Math.min(vf,hf);
    return {c:sph.center, r:Math.min(70,sph.radius*0.9/Math.sin(f))};
  }catch(e){ return null; }
}
function exFail(msg){ ex.failed=true; ex.playing=false; document.getElementById("exHint").textContent=msg; if(ex.quiz) exqLoadMsg("3D 운동 모델을 불러오지 못했습니다. 운동 이름을 보고 풀어 보세요."); exRefreshUI(); }
function stopEx(keep){
  if(!ex.on) return;
  ex.on=false; ex.playing=false;
  if(ex.quiz){ exqPaint(true); ex.quiz=false; }
  if(ex.ready) exSwap(false);
  if(!keep) exRefreshUI();
}
document.getElementById("exSlider").addEventListener("input",e=>{
  if(!ex.on) return;
  ex.target=Math.max(0,Math.min(1,(+e.target.value||0)/100));
  if(ex.playing){ ex.playing=false; exRefreshUI(); }
});
document.getElementById("exReset").addEventListener("click",()=>{ ex.target=0; ex.playing=false; document.getElementById("exSlider").value=0; exRefreshUI(); });
document.getElementById("exClose").addEventListener("click",()=>stopEx());
document.getElementById("exPlay").addEventListener("click",()=>{
  if(!ex.on) return;
  ex.playing=!ex.playing;
  if(ex.playing) ex.phase=Math.acos(Math.min(1,Math.max(-1,1-2*ex.p))); else ex.target=ex.p;
  exRefreshUI();
});
document.querySelectorAll("#exSpeed button").forEach(b=>b.addEventListener("click",()=>{
  ex.speed=+b.dataset.s; document.querySelectorAll("#exSpeed button").forEach(x=>x.setAttribute("aria-pressed",(x===b)+""));
}));

/* ===================== 상태 ===================== */
let sex="m", sysId="overview", sel=null, mode="learn", showSkin=false, skinTouched=false;
const cacheShell={}, cacheSys={}, cacheMoveRig={};
let shellG=null, sysG=null, moveRigG=null;
const picks=[];
let moveState={idx:0, phase:0, t:0, playing:false};
const MOVE_PHASE_MS=1400;
function currentMove(){return MOVES[moveState.idx];}
function getMoveRig(){
  if(!cacheMoveRig[sex]) cacheMoveRig[sex]=buildMoveRig(sex);
  return cacheMoveRig[sex];
}
function boxFocus(group){
  const box=new T.Box3(); let any=false;
  group.traverse(o=>{ if(o.isMesh){ o.updateWorldMatrix(true,false); box.expandByObject(o); any=true; } });
  if(!any) return {c:new T.Vector3(0,9,0), r:30};
  const c=box.getCenter(new T.Vector3()), s=box.getSize(new T.Vector3());
  return {c:c, r:Math.max(4.5, fitRadius(s)*1.15+1.0)};
}

function sysDef(){
  if(sysId==="overview") return {id:"overview",ko:"전체보기",en:"Overview",v:"--accent"};
  const dm=DETAIL_MODELS.find(x=>x.id===sysId); if(dm) return dm;
  return SYSTEMS.find(s=>s.id===sysId);
}
function partList(){
  if(realActive(sysId)) return realList[sysId]||[];
  if(sysId==="overview") return [];
  const o=ORDER[sysId]; return Array.isArray(o)?o:(o[sex]||[]);
}

function getShell(){
  if(!cacheShell[sex]){const g=buildShell(sex); cacheShell[sex]=g;}
  return cacheShell[sex];
}
function getSys(){
  if(realActive(sysId)){
    if(realCache[sysId]) return realCache[sysId];
    requestReal(sysId); return null;
  }
  const k=sex+":"+sysId;
  if(sysId==="overview"){
    if(!cacheSys[k]) cacheSys[k]=buildOverview(sex);
    return cacheSys[k];
  }
  if(!cacheSys[k]){
    const g=BUILD[sysId](sex);
    if(sysId==="muscular"){
      const ctx=BUILD.skeletal(sex);
      ctx.traverse(o=>{ if(o.isMesh){ o.userData.id=undefined; o.userData.ctx=true; o.renderOrder=-1; } });
      g.add(ctx);
    }
    if(INTERNAL[sysId]&&sex==="f"){ g.scale.set(.94,.9326,.94); }
    if(sysId==="urinary"&&sex==="f"){ g.scale.set(.94,.9326,.94); }
    g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
    cacheSys[k]=g;
  }
  return cacheSys[k];
}
function mountWorld(){
  while(world.children.length) world.remove(world.children[0]);
  picks.length=0;
  if(realActive(sysId)){
    sysG=getSys();
    if(sysG){ world.add(sysG); sysG.traverse(o=>{if(o.isMesh&&o.userData.id&&o.visible!==false) picks.push(o);}); }
    return;
  }
  shellG=getShell(); shellG.visible=showSkin;
  shellG.traverse(o=>{if(o.isMesh){o.castShadow=true;}});
  sysG=getSys();
  world.add(sysG); world.add(shellG);
  sysG.traverse(o=>{if(o.isMesh&&o.userData.id) picks.push(o);});
}

/* 부위별 시야 */
function focusOf(id,oneSide){
  let list=picks.filter(m=>m.userData.id===id);
  /* 좌우 대칭으로 복사된 구조는 한쪽만 보면 충분: 양쪽을 다 넣으면 가운데(몸통)를 비춰 엉뚱한 곳이 보인다 */
  if(oneSide){ const orig=list.filter(m=>!m.userData.mirrored); if(orig.length&&orig.length<list.length) list=orig; }
  if(!list.length) return null;
  const box=new T.Box3();
  list.forEach(m=>{m.updateWorldMatrix(true,false); box.expandByObject(m);});
  const c=box.getCenter(new T.Vector3()), s=box.getSize(new T.Vector3());
  return {c:c, r:Math.max(2.0, fitRadius(s)*1.7+0.6)};
}
function fitRadius(size){
  const fov=camera.fov*Math.PI/180, t=Math.tan(fov/2);
  const h=(size.y*.5)/t;
  const w=(Math.max(size.x,size.z)*.5)/t/Math.max(.55,camera.aspect);
  return Math.max(h,w,.6);
}
function systemFocus(){
  const box=new T.Box3();
  picks.forEach(m=>{m.updateWorldMatrix(true,false); box.expandByObject(m);});
  if(box.isEmpty()) return {c:new T.Vector3(0,9,0),r:30};
  /* 팔(상지) 모델: 어깨 위 머리뼈가 화면 위쪽에서 잘리지 않도록 위로 여유를 둠 */
  if(sysId==="d-upper"){ const h=box.max.y-box.min.y; box.max.y+=h*0.25; }
  const c=box.getCenter(new T.Vector3()), s=box.getSize(new T.Vector3());
  return {c:c, r:Math.max(4.5, fitRadius(s)*1.15+1.0)};
}

/* ===================== 선택 & 표시 ===================== */
const ray=new T.Raycaster(), ndc=new T.Vector2();
function pick(e){
  if(mode==="quiz"||mode==="move") return;
  const r=canvas.getBoundingClientRect();
  ndc.x=((e.clientX-r.left)/r.width)*2-1; ndc.y=-((e.clientY-r.top)/r.height)*2+1;
  ray.setFromCamera(ndc,camera);
  const hit=ray.intersectObjects(picks,false);
  if(hit.length) select(hit[0].object.userData.id); else select(null);
}
function select(id){
  sel=(id===sel)?null:id;
  if(sel&&mode==="learn"){ xpMark(sel); xpUpdate(); const b=document.querySelector('#parts button[data-p="'+sel+'"]'); if(b&&!b.querySelector(".seen")) b.querySelector(".chev").insertAdjacentHTML("beforebegin",'<span class="seen">탐색함</span>'); }
  applySel(); renderDetail();
  document.querySelectorAll("#parts button").forEach(b=>b.setAttribute("aria-current",b.dataset.p===sel));
  if(sel&&!ex.on){const f=focusOf(sel); if(f) flyTo(f.c,f.r);}
}
/* 퀴즈에서 맞힐 구조는 뼈에 가려도 보이도록 밝은 노란색으로 맨 위에 그린다 */
let quizHiMat=null;
function applySel(){
  const any=!!sel, qz=(mode==="quiz");
  if(qz&&!quizHiMat) quizHiMat=new T.MeshStandardMaterial({color:new T.Color("#ffb300"),emissive:new T.Color("#ff6a00"),emissiveIntensity:.45,roughness:.5,metalness:0,side:T.DoubleSide,depthTest:false,transparent:true,opacity:.98});
  picks.forEach(m=>{
    const on=m.userData.id===sel;
    if(!m.userData.mat0) m.userData.mat0=m.material;
    if(m.userData.ro0===undefined) m.userData.ro0=m.renderOrder;
    m.renderOrder=(qz&&on)?20:m.userData.ro0;
    if(qz&&on){ m.material=quizHiMat; return; }
    if(any&&!on){
      if(!m.userData.dim){
        m.userData.dim=new T.MeshStandardMaterial({color:m.userData.mat0.color.clone(),
          roughness:.75,metalness:0,side:T.DoubleSide,transparent:true,opacity:.13,depthWrite:false});
      }
      m.material=m.userData.dim;
    }else{
      m.material=m.userData.mat0;
    }
    if(m.material.emissive) m.material.emissive.setScalar(on?0.09:0);
  });
  if(showSkin&&shellG) shellG.visible=!any&&showSkin;
}
let dtab="info";
function updateDetailVis(){
  const dc=document.querySelector(".detailcard"); if(!dc) return;
  const simOn=(typeof realElbow!=="undefined")&&(realElbow.on||squat.on||bend.on||pull.on||ex.on);
  dc.style.display=(simOn&&!sel&&mode!=="quiz")?"none":"";      /* 시뮬레이터 중에는 근육을 골랐을 때만 설명 카드 표시 */
}
function renderDetail(){
  updateDetailVis();
  const iconEl=document.getElementById("detailIcon"), enEl=document.getElementById("detailEn"),
        badgeEl=document.getElementById("detailBadge"), tabsEl=document.getElementById("dtabs");
  const box=document.getElementById("detail");
  document.getElementById("detailtitle").textContent=sel?nm(S[sel]):"구조를 선택하세요";
  iconEl.textContent=ICON[sysId]||"🫀";
  if(!sel){
    enEl.textContent=""; badgeEl.hidden=true; tabsEl.hidden=true;
    box.innerHTML='<p class="empty">모형을 드래그하면 돌아가고, 휠로 확대됩니다. 구조를 클릭하거나 목록에서 고르면 설명이 나타납니다.</p>'
      +'<p class="scope-note"><b>이 사이트에서 다루는 범위</b><br>8개 계통: 뼈대·근육·신경·순환(실제 해부 모델) · 호흡·소화·비뇨·생식(모식 모형)<br>아직 없는 것: 뇌·심장·대동맥, 면역·내분비·피부계통</p>';
    return;
  }
  const s=S[sel], d=sysDef();
  enEl.textContent=mode==="quiz"?"":nm2(s);   /* 퀴즈 중에는 정답이 보이지 않게 비운다 */
  enEl.setAttribute("translate","no");
  badgeEl.hidden=false; badgeEl.textContent=s.real?(CAT_KO[s.cat]+" · 실제 모델"):d.ko;
  badgeEl.style.setProperty("--sc","var("+(s.real?(SYSTEMS.find(x=>x.id===CAT_SYS[s.cat])||d).v:d.v)+")");
  tabsEl.hidden=false;
  renderDetailBody();
}
function renderDetailBody(){
  if(!sel) return;
  const s=S[sel], box=document.getElementById("detail");
  if(dtab==="info"){
    box.innerHTML='<dl><dt>한글명</dt><dd translate="no">'+s.ko+'</dd><dt>영문명</dt><dd>'+s.en+"</dd></dl>"
      +(SEXNOTE[sel]?'<div class="sexnote"><b>남녀 차이</b>'+SEXNOTE[sel]+"</div>":"");
  }else if(dtab==="loc"){
    box.innerHTML='<p class="desc">'+(s.loc||"위치 정보가 없습니다.")+"</p>";
  }else{
    box.innerHTML='<p class="desc">'+s.d+"</p>"
      +(s.note?'<p class="desc" style="margin-top:8px;color:var(--ink3);font-size:12.5px">'+s.note+"</p>":"");
  }
}
document.querySelectorAll("#dtabs button").forEach(b=>b.onclick=()=>{
  dtab=b.dataset.tab;
  document.querySelectorAll("#dtabs button").forEach(x=>x.setAttribute("aria-pressed",(x===b)+""));
  renderDetailBody();
});
/* 3D 위치를 따라다니는 이름표 */
let tipEl=null;
function updateTip(){
  const id=(mode==="quiz")?null:sel;
  if(!id){ if(tipEl){tipEl.remove();tipEl=null;} return; }
  const f=focusOf(id); if(!f) return;
  const v=f.c.clone().project(camera);
  const r=canvas.getBoundingClientRect();
  if(!tipEl){tipEl=document.createElement("div");tipEl.className="tip";wrapEl.appendChild(tipEl);}
  tipEl.innerHTML="<b>"+nm(S[id])+'</b><span translate="no">'+nm2(S[id])+"</span>";
  tipEl.style.left=Math.max(64,Math.min(r.width-64,(v.x*.5+.5)*r.width))+"px";
  tipEl.style.top=Math.max(40,(-v.y*.5+.5)*r.height-14)+"px";
  tipEl.style.opacity=(v.z<1)?"1":"0";
}

/* ===================== UI ===================== */
function chooseSystem(id){
  if(id===sysId) return;
  quiz.kind="name";   /* 운동 근육 퀴즈는 근육계통 전용: 다른 계통을 고르면 이름 맞히기로 */
  sysId=id; sel=null; quiz.q=null; refresh(true);
}
function buildTabs(){
  document.getElementById("systabs").innerHTML=SIDE_SYSTEMS.map(s=>
    '<button class="sysrow" data-sys="'+s.id+'" style="--sc:var('+s.v+')" aria-pressed="'+(s.id===sysId)+'">'
    +'<span class="sysicon">'+ICON[s.id]+'</span><span class="systxt"><b>'+nm(s)+'</b><i translate="no">'+(LANG==="en"?s.ko:s.en.toUpperCase())+"</i></span></button>").join("");
  document.getElementById("thumbstrip").innerHTML=SIDE_SYSTEMS.map(s=>
    '<button class="thumb" data-sys="'+s.id+'" style="--sc:var('+s.v+')" aria-pressed="'+(s.id===sysId)+'">'
    +'<span class="thumbicon">'+ICON[s.id]+'</span><span>'+nm(s)+"</span></button>").join("");
  const dm=document.getElementById("detailmodels");
  if(dm){
    dm.parentElement.hidden=!GLB_OK;
    dm.innerHTML=DETAIL_MODELS.map(s=>
      '<button class="sysrow" data-sys="'+s.id+'" style="--sc:var('+s.v+')" aria-pressed="'+(s.id===sysId)+'">'
      +'<span class="sysicon">'+s.icon+'</span><span class="systxt"><b>'+nm(s)+'</b><i translate="no">'+(LANG==="en"?s.ko:s.en.toUpperCase())+"</i></span></button>").join("");
  }
  document.querySelectorAll("#systabs button,#thumbstrip button,#detailmodels button[data-sys]").forEach(b=>b.onclick=()=>chooseSystem(b.dataset.sys));
}
let searchQ="";
function buildList(){
  const list=partList();
  document.getElementById("listcount").textContent=list.length+"개";
  const real=realActive(sysId);
  if(real&&!realCache[sysId]){
    document.getElementById("parts").innerHTML='<li class="ovhint">실제 해부 모델을 불러오는 중입니다…</li>';
    return;
  }
  if(sysId==="overview"&&!real){
    document.getElementById("parts").innerHTML='<li class="ovhint">왼쪽 "인체 계통"에서 골격계·근육계 등을 선택하면 구조를 살펴볼 수 있어요.</li>';
    return;
  }
  /* 계통을 바꾸면 이전 검색어를 지운다 */
  if(buildList.lastSys!==sysId){ buildList.lastSys=sysId; if(searchQ){ searchQ=""; const si=document.getElementById("partSearch"); if(si) si.value=""; } }
  const q=searchQ.trim().toLowerCase();
  const filtered=q?list.filter(id=>{const s=S[id]; return s&&(s.ko.toLowerCase().includes(q)||s.en.toLowerCase().includes(q));}):list;
  const note=(real&&REAL_VIEWS[sysId].note)?'<li class="ovhint realnote">'+REAL_VIEWS[sysId].note+"</li>":"";
  const catIcon={bone:"🦴",cart:"◻️",muscle:"💪",nerve:"⚡",artery:"🔴",vein:"🔵",lig:"🧷",other:"·"};
  const none=(q&&!filtered.length)?'<li class="ovhint">\u201c'+searchQ.replace(/[<>&"']/g,"")+'\u201d에 맞는 구조가 이 계통에 없습니다. 다른 이름(한글·영어)으로 찾거나 왼쪽에서 다른 계통을 골라 보세요.</li>':"";
  document.getElementById("parts").innerHTML=note+none+filtered.map(id=>{
    const s=S[id]; if(!s) return "";
    const ic=s.real?catIcon[s.cat]:(ICON[sysId]||"🫀");
    const en=(s.real&&!s.hasKo)?CAT_KO[s.cat]:nm2(s);
    return '<li><button data-p="'+id+'" aria-current="'+(id===sel)+'"><span class="pico">'+ic
      +'</span><span class="ko">'+nm(s)+(SEXNOTE[id]?'<span class="tag">남녀차이</span>':"")
      +'</span><span class="en"'+((s.real&&!s.hasKo)?"":' translate="no"')+'>'+en+'</span>'+(xpSet.has(id)?'<span class="seen">탐색함</span>':'')+'<span class="chev">›</span></button></li>';
  }).join("");
  document.querySelectorAll("#parts button").forEach(b=>b.onclick=()=>select(b.dataset.p)); xpUpdate();
}
function refresh(refocus){
  if(realElbow.on&&(sysId!=="d-upper"||(mode!=="learn"&&mode!=="move"))) stopRealElbow();
  if(squat.on&&(sysId!=="d-lower"||(mode!=="learn"&&mode!=="move"))) stopSquat();
  if(bend.on&&(sysId!=="d-lower"||(mode!=="learn"&&mode!=="move"))) stopBend();
  if(pull.on&&(sysId!=="d-upper"||(mode!=="learn"&&mode!=="move"))) stopPull();
  if(ex.on&&(sysId!=="muscular"||(mode!=="learn"&&mode!=="move"&&!exQuizMode())||!!ex.quiz!==exQuizMode())) stopEx();
  const d=sysDef(), isMove=(mode==="move");
  [document.querySelector(".sidebar"),document.querySelector(".rightpanel"),wrapEl].forEach(e=>
    e&&e.style.setProperty("--sc",isMove?"var(--c-muscular)":"var("+d.v+")"));
  document.querySelectorAll("#systabs button,#thumbstrip button").forEach(b=>b.setAttribute("aria-pressed",(b.dataset.sys===sysId)+""));
  document.getElementById("sexM").setAttribute("aria-pressed",sex==="m");
  document.getElementById("sexF").setAttribute("aria-pressed",sex==="f");
  /* 실제 해부 모델(전체보기·뼈대·근육·신경·순환·정밀 모델)은 성별 구분이 없으므로 성별 버튼은 모식 계통에서만 보인다 */
  { const g2=document.querySelector(".gender2"); if(g2) g2.style.display=(mode!=="move"&&sysId!=="overview"&&!realActive(sysId))?"":"none"; }
  document.getElementById("modeLearn").setAttribute("aria-pressed",mode==="learn");
  document.getElementById("modeQuiz").setAttribute("aria-pressed",mode==="quiz");
  document.getElementById("modeMove").setAttribute("aria-pressed",isMove);
  document.getElementById("viewnote").textContent=isMove?("동작모드 · "+(realActive(sysId)?d.ko+" · 실제 해부 모델":"시뮬레이터를 고르세요"))
    :(realActive(sysId)?(d.ko+" · 실제 해부 모델"):((sex==="m"?"남성":"여성")+" · "+d.ko));
  document.getElementById("skin").closest(".opt-row").style.opacity=(realActive(sysId)&&!isMove)?".45":"1";
  document.querySelectorAll("#detailmodels button[data-sys]").forEach(b=>b.setAttribute("aria-pressed",(b.dataset.sys===sysId)+""));
  if(!skinTouched) showSkin=!(sysId==="skeletal"||sysId==="muscular"||sysId==="overview");
  document.getElementById("skin").setAttribute("aria-pressed",showSkin);
  document.getElementById("listcard").hidden=(mode==="quiz"||isMove);
  document.getElementById("movecard").hidden=!isMove;
  if(mode!=="learn"){document.getElementById("detailBadge").hidden=true; document.getElementById("dtabs").hidden=true;}
  mountWorld(); buildList();
  if(refocus){
    const f=systemFocus();
    flyTo(f.c,f.r);
  }
  if(isMove){ applySel(); renderDetail(); }
  else if(mode==="quiz") renderQuiz();
  else {applySel(); renderDetail();}
  elRefreshUI(); sqRefreshUI(); bdRefreshUI(); puRefreshUI(); exRefreshUI();
}

document.getElementById("sexM").onclick=()=>{if(sex!=="m"){sex="m";sel=null;quiz.q=null;refresh(true);}};
document.getElementById("sexF").onclick=()=>{if(sex!=="f"){sex="f";sel=null;quiz.q=null;refresh(true);}};
document.getElementById("skin").onclick=e=>{showSkin=!showSkin; skinTouched=true;
  e.currentTarget.setAttribute("aria-pressed",showSkin); if(shellG) shellG.visible=showSkin&&!sel;};
document.getElementById("spin").onclick=e=>{spinning=!spinning;e.currentTarget.setAttribute("aria-pressed",spinning);};
document.getElementById("reset").onclick=()=>{
  sel=null;applySel();renderDetail();
  document.querySelectorAll("#parts button").forEach(b=>b.setAttribute("aria-current","false"));
  const f=systemFocus(); flyTo(f.c,f.r,0,1.45);};
document.getElementById("reset2").onclick=()=>document.getElementById("reset").click();
document.getElementById("spin2").onclick=()=>{
  document.getElementById("spin").click();
  document.getElementById("spin2").setAttribute("aria-pressed",spinning+"");
};
document.getElementById("partSearch").addEventListener("input",e=>{searchQ=e.target.value; buildList();});
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{
  const v=b.dataset.view;
  const a={front:[0,1.45],back:[Math.PI,1.45],left:[Math.PI/2,1.45],right:[-Math.PI/2,1.45],top:[0,.28]}[v];
  camT.th=a[0]; camT.ph=a[1];
});

/* 탐색 기록: 눌러 본 구조를 이 브라우저에 저장하고, 계통별 진행률을 헤더에 표시 */
const XP_KEY="atlas-explored-v1";
let xpSet; try{ xpSet=new Set(JSON.parse(localStorage.getItem(XP_KEY)||"[]")); }catch(e){ xpSet=new Set(); }
function xpMark(id){ if(!id||xpSet.has(id)) return; xpSet.add(id); try{ localStorage.setItem(XP_KEY,JSON.stringify([...xpSet])); }catch(e){} }
function xpUpdate(){
  const num=document.getElementById("xpNum"), bar=document.getElementById("xpBar"); if(!num) return;
  const list=partList().filter(id=>S[id]), n=list.filter(id=>xpSet.has(id)).length;
  num.textContent=n+" / "+list.length; bar.style.width=(list.length?Math.round(n*100/list.length):0)+"%";
  /* 진행률이 '지금 보고 있는 계통' 기준임을 분명히: 라벨에 계통 이름, 툴팁에 전체 누적 수 */
  const pill=num.closest(".xp-pill"), lab=pill&&pill.querySelector("span"), d=sysDef();
  if(lab&&d) lab.textContent=nm(d);
  if(pill) pill.title=(LANG==="en"?"Structures explored in this view · total explored: ":"이 화면(계통)에서 눌러 본 구조 수 · 지금까지 전체 누적: ")+xpSet.size+(LANG==="en"?"":"개");
}
/* 오늘의 근육: 날짜마다 바뀌는 추천 (근육계통 실제 모델에서 찾아 보여줌) */
const TODAY=[
  {n:"Latissimus dorsi",d:"턱걸이할 때 몸을 끌어올리는, 등에서 가장 넓은 근육이에요. 팔을 아래·뒤로 당기고 안쪽으로 돌리며, 수영의 스트로크와 랫풀다운에서도 주동근이에요."},
  {n:"Deltoid muscle",d:"어깨를 둥글게 덮고 팔을 앞·옆·뒤로 들어 올려요. 앞부분은 오버헤드 프레스, 가운데는 사이드 레이즈, 뒷부분은 로우 동작에서 특히 많이 써요."},
  {n:"Pectoralis major",d:"팔굽혀펴기에서 몸을 밀어 올리는 가슴 근육이에요. 팔을 몸 앞·안쪽으로 모으는 일을 하며, 빗장 부분은 인클라인, 복장 부분은 벤치프레스에서 더 많이 일해요."},
  {n:"Rhomboid major muscle",d:"어깨뼈를 척주 쪽으로 모아 바른 자세를 만들어요. 오래 앉아 등이 굽으면 늘어나 약해지기 쉬워 시티드 로우·Y-T-W 운동으로 깨워 주면 좋아요."},
  {n:"Gluteus maximus muscle",d:"앉았다 일어설 때 가장 큰 힘을 내는 엉덩이 근육이에요. 엉덩관절을 펴서 계단 오르기·점프·전력질주의 추진력을 만들고, 스쿼트·힙브리지로 단련해요."},
  {n:"Rectus femoris",d:"무릎을 펴고 다리를 앞으로 차올리는 넙다리 앞 근육이에요. 넙다리네갈래근 중 유일하게 엉덩관절도 지나서 축구 킥·스프린트 출발에서 크게 일해요."},
  {n:"Long head of biceps brachii",d:"팔꿈치를 굽혀 물건을 들어 올리는 알통 근육이에요. 손바닥을 위로 돌리는(뒤침) 일도 해서 바벨컬·친업에서 강하게 수축해요."},
  {n:"Long head of triceps brachii",d:"팔꿈치를 펴는 위팔 뒤쪽 근육이에요. 어깨관절도 지나서 팔을 머리 위로 든 오버헤드 익스텐션에서 가장 길게 늘어났다가 힘을 내요."},
  {n:"Infraspinatus muscle",d:"팔을 바깥으로 돌리고 어깨관절을 붙잡아 줘요. 회전근개 중 하나라서 투구·스매시처럼 팔을 빠르게 휘두르는 운동 전에 밴드로 준비운동해 주면 부상을 줄여요."},
  {n:"Trapezius muscle",d:"어깨를 으쓱 올리고 어깨뼈를 모으는 등 위쪽 근육이에요. 위·가운데·아래 섬유가 각각 올리기·모으기·내리기를 맡아 팔을 머리 위로 들 때 어깨뼈를 함께 돌려 줘요."},
  {n:"Brachioradialis muscle",d:"망치질하듯 엄지를 위로 한 채 팔꿈치를 굽혀요. 아래팔 바깥 윤곽을 만드는 근육으로 해머컬·턱걸이에서 굵게 도드라져요."},
  {n:"Semitendinosus muscle",d:"무릎을 굽히고 엉덩관절을 펴는 넙다리 뒤 근육이에요. 전력질주에서 잘 다치는 넙다리뒤근육의 하나라서 노르딕 햄스트링 같은 신장성 운동으로 대비해요."}
];
(function initToday(){
  const day=Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000), pick=TODAY[day%TODAY.length];
  const nameEl=document.getElementById("todayName"); if(!nameEl) return;
  nameEl.dataset.n=pick.n; nameEl.textContent=LANG==="en"?pick.n:(toKo(pick.n)||pick.n); document.getElementById("todayDesc").textContent=pick.d;
  document.getElementById("todayGo").onclick=()=>{
    if(mode!=="learn") document.getElementById("modeLearn").click();
    if(sysId!=="muscular") chooseSystem("muscular");
    const id="g:"+pick.n, t0=Date.now();
    const wait=()=>{ if(realCache["muscular"]&&S[id]){ if(sel!==id) select(id); return; } if(Date.now()-t0<20000) setTimeout(wait,200); };
    wait();
  };
})();
/* 퀴즈 */
let quiz={q:null,opts:[],done:false,right:0,total:0,streak:0,hist:[],kind:"name"};
function renderQuiz(){
  if(quiz.kind==="ex"){ exqRender(); return; }
  document.getElementById("listcard").hidden=true;
  document.getElementById("detailtitle").textContent="이름 맞히기";
  let pool=partList().filter(id=>S[id]);
  const koPool=pool.filter(id=>!S[id].real||S[id].hasKo); if(koPool.length>=4) pool=koPool;
  const box=document.getElementById("detail");
  if(pool.length<4){box.innerHTML='<div class="quiz">'+quizKindHtml()+'<p class="empty">이 계통은 문항이 부족합니다. 다른 계통을 선택하세요.</p></div>';quizKindBind();return;}
  if(!quiz.q||pool.indexOf(quiz.q)<0){
    quiz.q=pool[Math.floor(Math.random()*pool.length)];
    /* 오답 보기는 정답과 같은 종류(근육·신경·동맥 등)에서 우선 뽑아 쉽게 지워지지 않게 함 */
    const qc=S[quiz.q].cat, rest=pool.filter(x=>x!==quiz.q).sort(()=>Math.random()-.5);
    const same=qc?rest.filter(x=>S[x].cat===qc):[];
    /* 이름이 같은 보기(예: '노신경 가지' 여러 개)는 하나만 남김 */
    const seen=new Set([S[quiz.q].ko]), others=[];
    same.concat(rest.filter(x=>same.indexOf(x)<0)).forEach(x=>{ if(others.length<3&&!seen.has(S[x].ko)){ seen.add(S[x].ko); others.push(x); } });
    quiz.opts=[quiz.q].concat(others).sort(()=>Math.random()-.5); quiz.done=false;
    sel=quiz.q; applySel();
    const f=focusOf(sel,true); if(f) flyTo(f.c,f.r*1.15);
  }
  quizCard(quiz,{q:"밝게 빛나는 이 구조의 이름은?",opts:quiz.opts.map(id=>({id:id,name:nm(S[id])})),ans:quiz.q,ansName:nm(S[quiz.q]),
    explain:()=>S[quiz.q].d,all:"10문제 모두 정답! 이 계통 마스터 🏅",next:()=>{quiz.q=null;renderQuiz();}});
}
/* 퀴즈 종류 전환 단추 */
function quizKindHtml(){ return '<div class="dtabs qkind" role="group" aria-label="퀴즈 종류">'
  +[["name","이름 맞히기"],["ex","운동 근육"]].map(([k,t])=>'<button data-kind="'+k+'" aria-pressed="'+(quiz.kind===k)+'">'+t+"</button>").join("")+"</div>"; }
function quizKindBind(){ document.querySelectorAll("#detail .qkind button").forEach(b=>b.onclick=()=>{
  if(quiz.kind===b.dataset.kind) return;
  quiz.kind=b.dataset.kind; quiz.q=null; exq.q=null; sel=null; refresh(quiz.kind==="name"); }); }
/* 4지선다 카드 (두 퀴즈 공용). st=점수·진행 상태, o=문제 내용 */
function quizCard(st,o){
  const box=document.getElementById("detail");
  if(st.hist.length>=10&&!st.done) st.hist=[];   /* 10문제가 한 라운드 */
  const comboTxt=()=>st.streak>=2?"연속 정답 "+st.streak:"콤보 도전";
  const dots=()=>Array.from({length:10},(_,i)=>{ const h=st.hist[i]; return '<i class="'+(h===true?"ok":h===false?"no":(i===st.hist.length&&!st.done?"cur":""))+'"></i>'; }).join("");
  box.innerHTML='<div class="quiz">'+quizKindHtml()+'<div class="qtop"><span class="qround">문제 '+Math.min(10,st.hist.length+(st.done?0:1))+' / 10</span><span class="qcombo" id="qcombo">'+comboTxt()+'</span></div>'
    +'<div class="qdots" id="qdots">'+dots()+'</div>'+(o.top||"")+'<p class="q">'+o.q+'</p><div class="choices">'
    +o.opts.map((x,i)=>'<button data-a="'+x.id+'"><span class="qk">'+"ABCD"[i]+'</span><span>'+x.name+"</span></button>").join("")
    +'</div><p class="fb" id="fb"></p><div class="score"><span>맞힘 '+st.right+" / 푼 문제 "+st.total
    +'</span><button id="nextq">다음 문제</button></div></div>';
  const show=()=>{
    const ok=st.pick===o.ans, fb=document.getElementById("fb"), nOk=st.hist.filter(Boolean).length;
    document.getElementById("qcombo").textContent=comboTxt(); document.getElementById("qdots").innerHTML=dots();
    box.querySelectorAll(".choices button").forEach(x=>{
      if(x.dataset.a===o.ans)x.classList.add("ok"); else if(x.dataset.a===st.pick)x.classList.add("no");});
    fb.className="fb "+(ok?"ok":"no");
    fb.innerHTML='<b class="fbt">'+(ok?(st.streak>=2?"정답이에요! 연속 "+st.streak+"문제째":"정답이에요!"):"아쉬워요, 정답은 "+o.ansName)+"</b>"+o.explain(st.pick)
      +(st.hist.length>=10?'<br><b class="fbt" style="margin-top:8px">'+(nOk===10?o.all:"이번 라운드 10문제 중 "+nOk+"개 정답")+"</b>":"");
    box.querySelector(".score span").textContent="맞힘 "+st.right+" / 푼 문제 "+st.total;
  };
  box.querySelectorAll(".choices button").forEach(b=>b.onclick=()=>{
    if(st.done) return;
    st.done=true; st.total++; st.pick=b.dataset.a;
    const ok=st.pick===o.ans; if(ok) st.right++;
    st.streak=ok?st.streak+1:0; st.hist.push(ok);
    show(); if(o.after) o.after();
  });
  if(st.done) show();   /* 언어를 바꿔 다시 그릴 때 채점 결과 유지 */
  quizKindBind();
  document.getElementById("nextq").onclick=o.next;
}
/* ---------- 운동 근육 퀴즈: 3D로 운동을 보여 주고 주동근을 묻는다 (문제는 EX_DEFS의 역할 표 m에서 자동으로 만든다) ---------- */
const EXQ_HI=new T.Color("#ff8a00").convertSRGBToLinear();
let exq={q:null,ans:null,opts:[],done:false,pick:null,right:0,total:0,streak:0,hist:[],bag:[]};
const exQuizMode=()=>mode==="quiz"&&quiz.kind==="ex";
/* 여러 갈래를 한 근육으로 묶어 묻는다 */
const EXQ_UNIT={pec:{keys:["pecU","pecL"],ko:"대흉근 (큰가슴근)",en:"Pectoralis major"},
  rhomb:{keys:["rhombMaj","rhombMin"],ko:"능형근 (마름근)",en:"Rhomboids"},
  erector:{keys:["iliocost","longis","spinalis"],ko:"척추기립근 (척추세움근)",en:"Erector spinae"}};
const exqUnit=k=>Object.keys(EXQ_UNIT).find(u=>EXQ_UNIT[u].keys.indexOf(k)>=0)||k;
const exqDef=u=>EXQ_UNIT[u]||EX_MUS.find(g=>g.key===u);
/* 같은 무리(예: 삼각근 앞·뒤)는 정답과 헷갈리므로 함께 보기로 내지 않는다 */
const exqFam=u=>/^pec/.test(u)?"pec":/^delt/.test(u)?"delt":/^trap/.test(u)?"trap":/^(quad|rf)$/.test(u)?"quad":/^(gastro|soleus)$/.test(u)?"calf":/^(bic|brach|brr)$/.test(u)?"flex":/^(supra|infra|teresMin|subscap)$/.test(u)?"cuff":/^(rectAb|obl)$/.test(u)?"abs":u;
/* 오답 후보: 잘 알려진 큰 근육만 */
const EXQ_WRONG=["pec","deltM","lat","trapM","bic","tri","quad","ham","glMax","gastro","tibA","rectAb","erector"];
const exqRole=(d,r)=>[...new Set((d.m[r]||[]).map(exqUnit))];
const exqShuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
function exqOptions(d,ans){
  /* 주동근·협력근·안정근과 그 무리는 오답에서 뺀다 → 길항근 먼저, 모자라면 이 운동과 관계없는 근육 */
  const used=new Set(["ag","syn","stab"].flatMap(r=>exqRole(d,r)).map(exqFam)), out=[];
  const add=(list,max)=>exqShuffle(list.slice()).forEach(u=>{ const f=exqFam(u); if(out.length<max&&!used.has(f)){ used.add(f); out.push(u); } });
  add(exqRole(d,"ant"),2); add(EXQ_WRONG,3);
  return exqShuffle([ans].concat(out));
}
function exqNext(){
  if(!exq.bag.length) exq.bag=exqShuffle(EX_DEFS.map(d=>d.id));   /* 29종을 다 돌 때까지 같은 운동은 다시 내지 않는다 */
  const id=exq.bag.pop(), d=EX_DEFS.find(x=>x.id===id), ag=exqRole(d,"ag").filter(u=>u!=="rf");   /* 대퇴직근은 따로 칠할 형상이 없어 정답으로는 묻지 않는다(해설에는 표시) */
  exq.q=d.id; exq.ans=ag[Math.floor(Math.random()*ag.length)]; exq.opts=exqOptions(d,exq.ans); exq.done=false; exq.pick=null;
}
function exqLoadMsg(t){ const e=document.getElementById("exqLoad"); if(e){ e.textContent=t; e.hidden=!t; } }
/* 답한 뒤 정답 근육만 노랗게, 나머지 근육은 흐리게. clear=true면 원래대로 */
function exqPaint(clear){
  if(!ex.ready) return;
  const d=ex.def, on=!clear&&exq.done&&exq.q===ex.id, hi=new Set();
  if(on) (d.m.ag||[]).filter(k=>exqUnit(k)===exq.ans).forEach(k=>ex.groups[k].meshes.forEach(m=>{ if(!(d.side&&d.side[m.userData.side]<.5)) hi.add(m); }));
  ex.skinned.forEach(m=>{ const h=hi.has(m), mt=m.userData.mat0; if(!mt) return;
    /* 운동 정의에 없는 근육은 원래 색이 더 붉어 "쓰는 근육"으로 오해되므로 퀴즈 동안 같은 색으로 맞춘다 */
    if(!m.userData.exqCol) m.userData.exqCol=mt.color.clone();
    mt.color.copy(clear?m.userData.exqCol:EX_RELAX); if(m.userData.dim) m.userData.dim.color.copy(mt.color);
    m.userData.exqHi=h; m.material=(on&&!h&&m.userData.dim)?m.userData.dim:mt;
    if(mt.emissive){ if(h) mt.emissive.set("#ff6a00").multiplyScalar(.2); else mt.emissive.setScalar(0); } });
}
function exqRender(){
  document.getElementById("listcard").hidden=true;
  document.getElementById("detailtitle").textContent="운동 근육 맞히기";
  document.getElementById("detailIcon").textContent="💪";
  document.getElementById("detailEn").textContent="";
  if(!exq.q){ exqNext(); sel=null; applySel(); }
  const d=EX_DEFS.find(x=>x.id===exq.q), N=u=>nm(exqDef(u)).replace(/, 모식\)/,")");
  quizCard(exq,{top:'<p class="exq-name">'+nm(d)+"</p>",q:"이 운동의 주동근은?",opts:exq.opts.map(u=>({id:u,name:N(u)})),ans:exq.ans,ansName:N(exq.ans),
    all:"10문제 모두 정답! 운동 근육 마스터 🏅",
    explain:pk=>{ const seen=new Set(), role=exqRole(d,"ant").indexOf(pk)>=0?"길항근 (반대로 작용하는 근육)":"이 운동의 주동근이 아니에요";
      return (pk!==exq.ans?'<span class="exq-l"><b>'+N(pk)+"</b> → <span>"+role+"</span></span>":"")
        +[["ag","주동근"],["syn","협력근"],["ant","길항근"]].map(([r,t])=>{ const l=exqRole(d,r).filter(u=>!seen.has(u)); l.forEach(u=>seen.add(u)); return l.length?'<span class="exq-l"><b>'+t+"</b> <span>"+l.map(N).join(" · ")+"</span></span>":""; }).join(""); },
    after:()=>{ exqPaint(); exRefreshUI(); }, next:()=>{ exq.q=null; exqRender(); }});
  document.querySelector("#detail .choices").insertAdjacentHTML("beforebegin",'<p class="exq-tip">주동근: 동작을 일으키는 데 가장 큰 힘을 내는 근육</p><p class="exq-tip" id="exqLoad" hidden></p>');
  if(!ex.ready) exqLoadMsg("3D 운동 모델을 준비하는 중… (처음 한 번만, 몇 초 걸립니다)");
  startEx(d.id);
}
document.getElementById("modeLearn").onclick=()=>{if(mode==="learn")return;
  mode="learn"; document.getElementById("listcard").hidden=false; quiz.q=null; sel=null; moveState.playing=false; refresh(true);};
document.getElementById("modeQuiz").onclick=()=>{if(mode==="quiz")return;
  mode="quiz"; sel=null; exq.q=null; moveState.playing=false; refresh(false);};
document.getElementById("modeMove").onclick=()=>{if(mode==="move")return;
  mode="move"; sel=null; quiz.q=null; moveState.playing=false;
  if(realElbow.on||squat.on||bend.on||pull.on||(ex.on&&!ex.quiz)){ refresh(false); return; }   /* 이미 켜진 시뮬레이터는 그대로 */
  refresh(false); startEx(ex.lastId);
};
/* 퀴즈·동작 탭을 눌렀을 때 3D 화면이 화면 밖에 있으면 그쪽으로 이동 */
["modeQuiz","modeMove"].forEach(id=>document.getElementById(id).addEventListener("click",()=>{
  const st=document.getElementById("stagewrap"); if(!st) return;
  const r=st.getBoundingClientRect();
  if(r.top<0||r.top>innerHeight*0.5) requestAnimationFrame(()=>st.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"}));
}));
document.getElementById("navHome").onclick=()=>{
  /* 홈 = 첫 화면과 같은 '전체보기'. 고른 성별은 그대로 둔다 */
  mode="learn"; sysId="overview"; sel=null; quiz.q=null; skinTouched=false; moveState.playing=false;
  document.getElementById("listcard").hidden=false; refresh(true);
};

/* 동작모드: 시뮬레이터 선택 */
var SIM_PICK={elbow:{on:()=>realElbow.on,start:startRealElbow},squat:{on:()=>squat.on,start:startSquat},
  bend:{on:()=>bend.on,start:startBend},pull:{on:()=>pull.on,start:startPull}};
var simLast="elbow";
function renderSimPick(){
  updateDetailVis();
  if(!SIM_PICK) return;
  exRenderPick();
  document.querySelectorAll("#simPick button").forEach(b=>{ const on=SIM_PICK[b.dataset.sim].on(); b.setAttribute("aria-pressed",on+""); if(on) simLast=b.dataset.sim; });
}
document.querySelectorAll("#simPick button").forEach(b=>b.onclick=()=>{
  simLast=b.dataset.sim; const sp=SIM_PICK[simLast];
  if(!sp.on()) sp.start(); renderSimPick();
});

document.getElementById("realElbow").onclick=toggleRealElbow;
document.getElementById("realSquat").onclick=()=>{ if(squat.on) stopSquat(); else startSquat(); };
document.getElementById("realBend").onclick=()=>{ if(bend.on) stopBend(); else startBend(); };
document.getElementById("realPull").onclick=()=>{ if(pull.on) stopPull(); else startPull(); };

/* ===================== 3D 화면 위아래 이동 스크롤바 =====================
   카메라가 바라보는 높이(바닥 0 ~ 머리 위 22)를 위아래로 옮긴다. 위로 끌면 몸의 위쪽, 아래로 끌면 아래쪽을 본다. */
const VS={min:0,max:22,drag:false};
const vsEl=document.getElementById("vscroll"), vthumb=document.getElementById("vthumb");
function vsSet(clientY){
  const r=vsEl.getBoundingClientRect(), th=vthumb.offsetHeight;
  const f=Math.min(1,Math.max(0,(clientY-r.top-th/2)/Math.max(1,r.height-th)));
  camT.tg.y=VS.max-(VS.max-VS.min)*f;
}
function vsSync(){
  const r=vsEl.clientHeight, th=vthumb.offsetHeight;
  const f=Math.min(1,Math.max(0,(VS.max-cam.tg.y)/(VS.max-VS.min)));
  vthumb.style.top=Math.round(f*(r-th))+"px";
  vsEl.setAttribute("aria-valuenow",Math.round((1-f)*100));
}
vsEl.addEventListener("pointerdown",e=>{ VS.drag=true; vsEl.classList.add("drag"); vsEl.setPointerCapture(e.pointerId); vsSet(e.clientY); e.preventDefault(); });
vsEl.addEventListener("pointermove",e=>{ if(VS.drag) vsSet(e.clientY); });
const vsEnd=()=>{ VS.drag=false; vsEl.classList.remove("drag"); };
vsEl.addEventListener("pointerup",vsEnd); vsEl.addEventListener("pointercancel",vsEnd);
vsEl.addEventListener("wheel",e=>{ camT.tg.y=Math.min(VS.max,Math.max(VS.min,camT.tg.y-e.deltaY*0.01)); e.preventDefault(); },{passive:false});
vsEl.addEventListener("keydown",e=>{
  const st={ArrowUp:1,ArrowDown:-1,PageUp:4,PageDown:-4}[e.key]; if(st===undefined) return;
  camT.tg.y=Math.min(VS.max,Math.max(VS.min,camT.tg.y+st*0.5)); e.preventDefault();
});

/* ===================== 루프 ===================== */
/* 화면 배율이 125%처럼 소수이면 canvas.width(정수)와 w×배율(소수)이 영영 같아지지 않아
   매 프레임 setSize가 다시 불렸다 → 마지막으로 맞춘 크기·배율을 기억해 바뀔 때만 다시 맞춘다 */
let lastSize="";
function resize(){
  const w=canvas.clientWidth||1, h=canvas.clientHeight||1, key=w+"x"+h+"@"+renderer.getPixelRatio();
  if(key!==lastSize){
    lastSize=key; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
  }
}
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
let lastFrameT=performance.now();
function tick(){
  requestAnimationFrame(tick);
  const nowT=performance.now(), dt=nowT-lastFrameT; lastFrameT=nowT;
  resize();
  if(spinning) camT.th+=0.011;   /* 자동 회전: 한 바퀴 약 10초 */
  const k=reduce?1:0.12;
  cam.th+=(camT.th-cam.th)*k; cam.ph+=(camT.ph-cam.ph)*k; cam.r+=(camT.r-cam.r)*k;
  cam.tg.lerp(camT.tg,k);
  applyCam(); updateTip(); vsSync();
  elTick(dt); sqTick(dt); bdTick(dt); puTick(dt); exTick(dt); if(simMirror.pairs.length) mirrorSync();
  renderer.render(scene,camera);
}

/* ===================== 시작 ===================== */
applyTheme();
const mq=matchMedia("(prefers-color-scheme: dark)");
(mq.addEventListener?mq.addEventListener("change",applyTheme):mq.addListener(applyTheme));
buildTabs(); refresh(true); resize(); applyCam();
document.getElementById("loading").remove();
tick();
/* 주소 끝의 #elbow 로 바로 시뮬레이터를 열 수 있다: https://spur76-tech.github.io/atlas/#elbow */
/* #squat 으로 앉았다 일어서기 시뮬레이터를 바로 연다: https://spur76-tech.github.io/atlas/#squat */
/* #bend 로 허리 숙이고 펴기 시뮬레이터를 바로 연다 */
/* #pullup 으로 턱걸이 시뮬레이터를 바로 연다 */
const openByHash=()=>{ const h=location.hash; if(h==="#elbow") startRealElbow(); else if(h==="#squat") startSquat(); else if(h==="#bend") startBend(); else if(h==="#pullup") startPull(); };
openByHash(); addEventListener("hashchange",openByHash);
})();
