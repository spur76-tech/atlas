/* 인체 아틀라스 3D · 구조 이름·설명 보강 데이터
   - KO_ADD : 실제 모델(GLB)에 한글명이 없던 구조의 우리말 이름 (근육은 '한자어 (우리말)')
   - enFix  : 원본 모델 이름의 영문 철자 오류를 화면에서만 바로잡음 (모델 파일 이름은 그대로 둠)
   - DESC   : 근육·뼈 개별 설명 (위치 · 하는 일 · 운동/생활과의 연결)
   - describe(): 개별 설명이 없는 신경·혈관·인대·연골 등을 이름 규칙으로 2~3문장 설명 */
(function(){
"use strict";
const KO_ADD={
/* 신경 */
"Lateral root of median nerve":"정중신경 가쪽뿌리","Medial root of median nerve":"정중신경 안쪽뿌리",
"Medial brachial cutaneous nerve":"안쪽위팔피부신경","Medial antebrachial cutaneous nerve":"안쪽아래팔피부신경",
"Lower subscapular nerve":"아래어깨밑신경","Upper subscapular nerve":"위어깨밑신경","Subclavian nerve":"빗장밑근신경",
"Coccygeal nerve":"꼬리신경","Common plantar digital nerves":"온바닥쪽발가락신경",
"Deep branch of Lateral plantar nerve":"가쪽발바닥신경 깊은가지","Superficial branch of Lateral plantar nerve":"가쪽발바닥신경 얕은가지",
"Dorsal digital branches of deep fibular nerve":"깊은종아리신경 등쪽발가락가지","Dorsal digital branches of superficial fibular nerve":"얕은종아리신경 등쪽발가락가지",
"Genitofemoral nerve, femoral branch.r":"음부넙다리신경 넙다리가지","Genitofemoral nerve, genital branch.r":"음부넙다리신경 음부가지",
"Iliohypogastric nerve, anterior branch":"엉덩아랫배신경 앞피부가지","Iliohypogastric nerve, lateral cutaneous branch.r":"엉덩아랫배신경 가쪽피부가지",
"Inferior clunial br. of Post. cutaneous nerve of the thigh.":"아래볼기피부신경","Superior clunial nerve (posterior rami)":"위볼기피부신경",
"Infrapatellar branch of Saphenous nerve":"두렁신경 무릎아래가지","Saphenous branch of Femoralis nerve":"두렁신경",
"Lateral branch of deep fibular nerve":"깊은종아리신경 가쪽가지","Medial branch of deep fibular nerve":"깊은종아리신경 안쪽가지",
"Lateral calcaneal nerves":"가쪽발꿈치신경","Medial calcaneal branches of Tibial nerve":"정강신경 안쪽발꿈치가지",
"Lateral dorsal cutaneous nerve":"가쪽발등피부신경","Medial dorsal cutaneous nerve":"안쪽발등피부신경",
"Sural nerve, Lateral dorsal cutaneous nerve":"장딴지신경 (가쪽발등피부신경)",
"Lateral plantar nerve":"가쪽발바닥신경","Medial plantar nerve":"안쪽발바닥신경",
"Lateral sural cutaneous nerve":"가쪽장딴지피부신경","Medial sural cutaneous nerve":"안쪽장딴지피부신경",
"Nerve to Levator ani and coccygeus":"항문올림근·꼬리근 신경","Nerve to obturator internus (and superior gemellus)":"속폐쇄근신경",
"Nerve to psoas major and iliacus":"큰허리근·엉덩근 신경가지","Nerve to quadratus femoris":"넙다리네모근신경",
"Proper plantar digital branches (Lateral plantar nerve)":"고유바닥쪽발가락신경 (가쪽발바닥신경)",
"Proper plantar digital branches (Medial plantar nerve)":"고유바닥쪽발가락신경 (안쪽발바닥신경)",
/* 팔·손 혈관 */
"Superficial veins of upper limb":"팔 얕은정맥","Inferior ulnar collateral artery":"아래자쪽곁동맥","Superior ulnar collateral artery":"위자쪽곁동맥",
"Medial collateral artery":"안쪽곁동맥","Middle collateral artery":"중간곁동맥","Radial collateral artery":"노쪽곁동맥",
"Posterior ulnar recurrent artery":"뒤자쪽되돌이동맥","Anterior ulnar recurrent artery":"앞자쪽되돌이동맥",
"Interosseous recurrent artery":"뼈사이되돌이동맥","Radial recrurrent artery":"노쪽되돌이동맥","Ulnar artery (dorsal carpal br)":"자동맥 등쪽손목가지",
"Anterior interosseous veins":"앞뼈사이정맥","Posterior interosseous veins":"뒤뼈사이정맥",
"Common palmar digital arteries":"온바닥쪽손가락동맥","Proper palmar digital arteries":"고유바닥쪽손가락동맥",
"Dorsal carpal arch":"등쪽손목동맥활","Dorsal carpal network":"등쪽손목동맥그물","Dorsal digital arteries":"등쪽손가락동맥",
"Dorsal digital arteries of hand":"등쪽손가락동맥","Dorsal metacarpal arteries":"등쪽손허리동맥","Dorsal metacarpal artery":"등쪽손허리동맥",
"Dorsalis indicis":"집게손가락등쪽동맥","Dorsalis pollicis":"엄지손가락등쪽동맥","Radialis indicis":"집게손가락노쪽동맥",
"Palmar carpal branches":"바닥쪽손목가지","Palmar metacarpal arteries":"바닥쪽손허리동맥",
"Perforating arteries":"관통동맥 (손)","Perforating arteries of hand":"관통동맥 (손)",
"Princeps pollicis arteries":"엄지으뜸동맥","Princeps pollicis artery":"엄지으뜸동맥",
"Deep venous palmar arch":"깊은손바닥정맥활","Superficial palmar venous arch":"얕은손바닥정맥활",
"Dorsal digital veins":"등쪽손가락정맥","Palmal digital veins":"바닥쪽손가락정맥","Palmar metacarpal veins":"바닥쪽손허리정맥",
"Intercapitular veins":"머리사이정맥 (손)","Intercapitular veins of hand":"머리사이정맥 (손)","Dorsal metatarsal veins":"등쪽발허리정맥",
/* 어깨·가슴 혈관 */
"Circumflex scapular artery":"어깨뼈휘돌이동맥","Dorsal scapular artery (Deep br of transverse cervical a.)":"등쪽어깨동맥",
"Superficial branch of Transverse cervical artery":"가로목동맥 얕은가지","Superior thoracic artery":"위가슴동맥",
"Thoracoacromial artery Acromial br":"가슴봉우리동맥 봉우리가지","Thoracoacromial artery Deltoid br":"가슴봉우리동맥 어깨세모근가지",
"Thoracoacromial artery Pectoral br":"가슴봉우리동맥 가슴근가지",
/* 다리·발 동맥 */
"1th to 4th perforating branches of the deep femoral artery":"깊은넙다리동맥 관통가지 (1~4)",
"Anterior lateral malleolar artery":"앞가쪽복사동맥","Anterior medial malleolar artery":"앞안쪽복사동맥",
"Anterior tibial recurrent artery":"앞정강되돌이동맥","Posterior tibial recurrent artery":"뒤정강되돌이동맥","Arcuate artery":"활꼴동맥",
"Ascending branch of lateral circumflex femoral artery":"가쪽넙다리휘돌이동맥 오름가지",
"Descending branch of lateral circumflex femoral artery":"가쪽넙다리휘돌이동맥 내림가지",
"Communicating br.of Posterior tibial a. and Femoral a.":"뒤정강동맥 교통가지",
"Deep branch of Medial plantar artery":"안쪽발바닥동맥 깊은가지","Superficial branch of Medial planter artery":"안쪽발바닥동맥 얕은가지",
"Deep plantar artery":"깊은발바닥동맥","Descending genicular artery":"내림무릎동맥","Middle genicular artery":"중간무릎동맥",
"Inferior lateral genicular artery":"아래가쪽무릎동맥","Inferior medial genicular artery":"아래안쪽무릎동맥",
"Superior lateral genicular artery":"위가쪽무릎동맥","Superior medial genicular artery":"위안쪽무릎동맥",
"Dorsal digital arteries of foot":"등쪽발가락동맥","Dorsal metatarsal arteries":"등쪽발허리동맥","Plantar metatarsal arteries":"바닥쪽발허리동맥",
"Femoral neck vessels":"넙다리뼈목 혈관","Lateral calcaneal branch of fibular artery":"종아리동맥 가쪽발꿈치가지",
"Lateral malleolar branches of Fibular artery":"종아리동맥 가쪽복사가지","Perforating branches of fibular artery":"종아리동맥 관통가지",
"Medial calcaneal artery":"안쪽발꿈치동맥","Medial malleolar artery of Posterior tibial artery":"뒤정강동맥 안쪽복사가지",
"Lateral tarsal artery":"가쪽발목동맥","Medial tarsal arteries":"안쪽발목동맥",
"Perforating br. between Arcuate a. and Deep plantar arch":"관통가지 (활꼴동맥–발바닥동맥활)",
"Superficial circumflex iliac artery":"얕은엉덩휘돌이동맥","Superficial epigastric artery":"얕은배벽동맥",
"Superficial external pudendal artery":"얕은바깥음부동맥","Sural artery":"장딴지동맥",
/* 다리·발 정맥 */
"1th to 4th perforating branches of the deep femoral vein":"깊은넙다리정맥 관통정맥 (1~4)",
"Accompanying veins of arcuate and dorsal arteries":"활꼴동맥·발등동맥 동반정맥","Accompanying veins of dorsal digital metatarsal arteries":"등쪽발허리·발가락 동반정맥",
"Anterior femoral cutaneous vein":"앞넙다리피부정맥","Dorsal digital vein of medial side of great toe":"엄지발가락 안쪽 등쪽정맥",
"Dorsal venous network of foot":"발등정맥그물","Intercapitular veins of foot":"머리사이정맥 (발)",
"Inferior lateral genicular vein":"아래가쪽무릎정맥","Inferior medial genicular vein":"아래안쪽무릎정맥","Middle genicular vein":"중간무릎정맥",
"Superior lateral genicular vein":"위가쪽무릎정맥","Superior medial genicular vein":"위안쪽무릎정맥",
"Lateral circumflex femoral vein":"가쪽넙다리휘돌이정맥","Medial circumflex femoral vein":"안쪽넙다리휘돌이정맥",
"Lateral marginal vein":"가쪽모서리정맥","Medial marginal vein":"안쪽모서리정맥","Lateral plantar vein":"가쪽발바닥정맥","Medial plantar vein":"안쪽발바닥정맥",
"Perforating branches (Boyds veins)":"관통정맥 (보이드정맥)","Perforating branches (Cocketts veins)":"관통정맥 (코켓정맥)","Perforating branches (Dodds veins)":"관통정맥 (도드정맥)",
"Plantar digital veins":"바닥쪽발가락정맥","Plantar metatarsal veins":"바닥쪽발허리정맥","Posterior arch veins":"뒤활정맥",
"Superficial circumflex iliac vein":"얕은엉덩휘돌이정맥","Superficial epigastric vein":"얕은배벽정맥","Superficial external pudendal vein":"얕은바깥음부정맥",
"Sural vein":"장딴지정맥","Tributary veins of Great and small saphenous veins":"큰·작은두렁정맥 곁가지정맥",
/* 관절연골 */
"Articular cartiage of ulna distal end":"자뼈 먼쪽끝 관절연골","Articular cartilage of radius distal end":"노뼈 먼쪽끝 관절연골",
"Articular cartilage of capitate bone":"알머리뼈 관절연골","Articular cartilage of hamate bone":"갈고리뼈 관절연골",
"Articular cartilage of lunate bone":"반달뼈 관절연골","Articular cartilage of pisiform bone":"콩알뼈 관절연골",
"Articular cartilage of scaphoid bone":"손배뼈 관절연골","Articular cartilage of trapezium bone":"큰마름뼈 관절연골",
"Articular cartilage of trapezoid bone":"작은마름뼈 관절연골","Articular cartilage of triquetrum bone":"세모뼈 관절연골",
"Articular cartilages of distal phalanges":"끝마디뼈 관절연골","Articular cartilages of middle phalanges":"중간마디뼈 관절연골",
"Articular cartilages of proximal phalanges":"첫마디뼈 관절연골","Articular cartilages of metacarpal bones":"손허리뼈 관절연골",
/* 손목·손 인대와 관절주머니 */
"Articular capsule of radiocarpal joint":"노손목관절 관절주머니",
"Articular capsules of distal interphalangeal joints":"먼쪽손가락뼈사이관절 관절주머니","Articular capsules of proximal interphalangeal joints":"몸쪽손가락뼈사이관절 관절주머니",
"Capitohamate interosseus ligament":"알머리갈고리뼈사이인대","Deep transverse metacarpal ligament":"깊은가로손허리인대",
"Dorsal carpometacarpal ligaments":"등쪽손목손허리인대","Palmar carpometacarpal ligaments":"바닥쪽손목손허리인대",
"Dorsal intercarpal ligaments":"등쪽손목뼈사이인대","Dorsal metacarpal ligaments":"등쪽손허리인대","Palmar metacarpal ligaments":"바닥쪽손허리인대",
"Interosseous metacarpal ligaments":"뼈사이손허리인대","Dorsal radio-ulnar ligament":"등쪽노자인대","Palmar radio-ulnar ligament":"바닥쪽노자인대",
"Dorsal scaphotriquetral ligament":"등쪽손배세모인대","Palmar scaphotriquetral ligament":"바닥쪽손배세모인대","Dorsal ulnocarpal ligament":"등쪽자손목인대",
"Fibrous sheath of digits of hand":"손가락섬유집","Fibrous sheath of digits of hand thumb":"엄지손가락섬유집",
"Intertendinous connections of extensor digitorum":"손가락폄근 힘줄사이연결",
"Lateral band of 2nd finger":"가쪽띠 (집게손가락)","Lateral band of 3rd finger":"가쪽띠 (가운데손가락)",
"Lateral band of 4th finger":"가쪽띠 (약손가락)","Lateral band of 5th finger":"가쪽띠 (새끼손가락)",
"Lunotriquetral interosseous ligament":"반달세모뼈사이인대","Palmar lunotriquetral ligament":"바닥쪽반달세모인대",
"Palmar capitohamate ligament":"바닥쪽알머리갈고리인대","Palmar trapezoideocapitate ligament":"바닥쪽작은마름알머리인대",
"Pisohamate ligament":"콩알갈고리인대","Pisotriquetral ligament":"콩알세모인대","Radiate carpal ligament":"부챗살손목인대",
"Radioscaphocapitate ligament":"노손배알머리인대","Scaphocapitate ligament":"손배알머리인대","Scapholunate interosseus ligament":"손배반달뼈사이인대",
"Scaphotrapeziotrapezoidal ligament":"손배큰마름작은마름인대","Transverse carpal ligament":"횡수근인대 (굽힘근지지띠)",
"Trapeziotrapezoidal interosseous ligament":"큰마름작은마름뼈사이인대","Trapezoideocapitate interosseous ligament":"작은마름알머리뼈사이인대",
"Triquetrocapitate ligament":"세모알머리인대","Triquetrohamate ligament":"세모갈고리인대","Ulnopisiform ligament":"자콩알인대","Ulnotriquetral ligament":"자세모인대",
/* 근육 표기 통일 (한자어 (우리말)) */
"Fibularis brevis muscle":"단비골근 (짧은종아리근)","Soleus muscle":"가자미근 (넙치근)"
};

/* 원본 모델 이름의 영문 철자·약어 오류를 화면 표시용으로 바로잡는다 */
const ORD_TOE={first:"great",second:"2nd",third:"3rd",fourth:"4th",fifth:"5th"};
function enFix(n){
  return String(n)
    .replace(/\.r$/,"").replace(/\.$/,"")
    .replace(/\b2d\b/g,"2nd").replace(/\b3d\b/g,"3rd").replace(/\b1th\b/g,"1st")
    .replace(/\bCostal cart of\b/g,"Costal cartilage of").replace(/cartiage/g,"cartilage")
    .replace(/Sympathic/g,"Sympathetic").replace(/Musculocutaneus/g,"Musculocutaneous").replace(/cuteneous/g,"cutaneous")
    .replace(/recrurrent/g,"recurrent").replace(/\bPalmal\b/g,"Palmar").replace(/\bplanter\b/g,"plantar")
    .replace(/interosseus/g,"interosseous").replace(/Femoralis nerve/g,"femoral nerve").replace(/br\.of/g,"br. of")
    .replace(/\bBoyds\b/g,"Boyd's").replace(/\bCocketts\b/g,"Cockett's").replace(/\bDodds\b/g,"Dodd's")
    .replace(/\b(first|second|third|fourth|fifth) finger of foot\b/gi,(m,o)=>(o.toLowerCase()==="first"?"great toe":ORD_TOE[o.toLowerCase()]+" toe"))
    .replace(/\s{2,}/g," ").trim();
}

/* ---------- 근육 개별 설명 ---------- */
const D={
"Bicipital aponeurosis":"위팔두갈래근 힘줄에서 팔오금 안쪽으로 부채꼴로 퍼지는 널힘줄. 아래팔 굽힘근을 덮어 위팔동맥·정중신경을 보호하고, 두갈래근의 힘을 자뼈 쪽으로도 전달한다.",
"Brachialis muscle":"위팔두갈래근 바로 밑에 있는 팔꿈치의 가장 강한 굽힘근. 아래팔이 엎침·뒤침 어느 자세여도 팔꿈치를 굽히므로 턱걸이·해머컬에서 크게 일한다.",
"Common tendon of biceps brachii":"위팔두갈래근이 노뼈거친면에 붙는 힘줄. 팔꿈치를 굽히고 아래팔을 뒤치는(손바닥을 위로) 힘을 뼈에 전달한다.",
"Common tendon of triceps brachii":"위팔세갈래근 세 갈래가 모여 자뼈 팔꿈치머리에 붙는 힘줄. 팔꿈치를 펴는 힘이 이 힘줄로 전달된다(푸시업·딥스).",
"Coracobrachialis muscle":"어깨뼈 부리돌기에서 위팔뼈 가운데로 가는 근육. 팔을 앞으로 들고(굽힘) 몸쪽으로 모으며, 근육피부신경이 이 근육을 뚫고 지나간다.",
"Long head of biceps brachii tendon sheath":"위팔두갈래근 긴갈래 힘줄이 위팔뼈 결절사이고랑을 지날 때 감싸는 윤활 힘줄집. 어깨를 반복해 쓰면 이곳에 염증이 생기기 쉽다.",
"Abductor pollicis longus":"아래팔 뒤쪽 깊은 층에서 엄지 쪽으로 내려가는 근육. 엄지를 벌리고(바깥으로) 손목을 노쪽으로 기울인다.",
"Anconeus muscle":"팔꿈치 뒤 바깥쪽의 작은 세모꼴 근육. 위팔세갈래근을 도와 팔꿈치를 펴고 팔꿈치 관절을 안정시킨다.",
"Brachioradialis muscle":"팔꿈치 바깥에서 노뼈 끝까지 아래팔 바깥 가장자리를 이루는 근육. 엄지를 위로 한 '망치 잡는 자세'에서 팔꿈치를 굽힐 때 가장 강하게 일한다(해머컬).",
"Common tendon of extensor carpi ulnaris":"자쪽손목폄근이 다섯째 손허리뼈에 붙는 힘줄. 손목을 펴고 새끼손가락 쪽으로 기울이는 힘을 전달한다.",
"Common tendon of flexor carpi ulnaris":"자쪽손목굽힘근이 콩알뼈에 붙는 힘줄. 손목을 굽히고 새끼손가락 쪽으로 기울이는 힘을 전달한다.",
"Extensor carpi radialis brevis":"팔꿈치 바깥(가쪽위관절융기)에서 셋째 손허리뼈로 가는 근육. 손목을 펴며, 라켓 운동에서 많이 써서 '테니스엘보'가 잘 생기는 근육이다.",
"Extensor carpi radialis longus":"위팔노근 바로 아래에서 둘째 손허리뼈로 가는 근육. 손목을 펴고 엄지 쪽으로 기울이며 주먹을 쥘 때 손목을 받쳐 준다.",
"Extensor digiti minimi":"손가락폄근 옆의 가느다란 근육. 새끼손가락을 따로 펴는 일을 한다.",
"Extensor digitorum":"아래팔 뒤쪽 한가운데의 근육으로 네 갈래 힘줄이 손가락 등쪽으로 간다. 둘째~다섯째 손가락과 손목을 편다.",
"Extensor indicis":"아래팔 뒤쪽 깊은 층의 근육. 집게손가락을 따로 펴서 '가리키기' 동작을 만든다.",
"Extensor pollicis brevis":"아래팔 뒤쪽 깊은 층에서 엄지 첫마디로 가는 근육. 엄지를 편다. 엄지를 세우면 손목 노쪽에 생기는 오목(코담배갑)의 앞벽을 이룬다.",
"Extensor pollicis longus":"아래팔 뒤쪽 깊은 층에서 엄지 끝마디로 가는 근육. 엄지 끝까지 펴며, 코담배갑의 뒤벽을 이룬다.",
"Flexor carpi radialis":"팔꿈치 안쪽에서 둘째 손허리뼈로 가는 근육. 손목을 굽히고 엄지 쪽으로 기울인다. 손목 앞에서 이 힘줄 바로 옆에서 맥박(노동맥)을 짚는다.",
"Flexor digitorum profundus":"아래팔 앞쪽 가장 깊은 층의 근육. 네 손가락의 끝마디까지 굽혀 물건을 단단히 쥐게 하는 '악력'의 핵심 근육이다.",
"Flexor digitorum superficialis humero-ulnar head":"얕은손가락굽힘근의 위팔·자뼈 쪽 갈래. 네 손가락의 중간마디를 굽혀 쥐는 힘을 낸다.",
"Flexor digitorum superficialis radial head":"얕은손가락굽힘근의 노뼈 쪽 갈래. 위팔자갈래와 합쳐져 손가락 중간마디를 굽힌다.",
"Flexor digitorum superficialis humeral head":"얕은손가락굽힘근의 위팔 쪽 갈래. 손가락 중간마디를 굽히고 손목 굽힘을 돕는다.",
"Flexor pollicis longus":"아래팔 앞쪽 깊은 층에서 엄지 끝마디로 가는 근육. 엄지 끝을 굽혀 집기·쥐기에 쓴다.",
"Humeral head of extensor carpi ulnaris":"자쪽손목폄근의 위팔 쪽 갈래. 팔꿈치 바깥에서 일어나 손목을 펴고 새끼손가락 쪽으로 기울인다.",
"Ulnar head of extensor carpi ulnaris":"자쪽손목폄근의 자뼈 쪽 갈래. 손목을 펴고 새끼손가락 쪽으로 기울인다.",
"Humeral head of flexor carpi ulnaris":"자쪽손목굽힘근의 위팔 쪽 갈래. 팔꿈치 안쪽에서 일어나 손목을 굽히고 새끼손가락 쪽으로 기울인다. 두 갈래 사이로 자신경이 지난다.",
"Ulnar head of flexor carpi ulnaris":"자쪽손목굽힘근의 자뼈 쪽 갈래. 손목을 굽히고 새끼손가락 쪽으로 기울이며, 자신경이 두 갈래 사이를 지난다.",
"Humeral head of pronator teres":"원엎침근의 위팔 쪽 갈래. 아래팔을 엎쳐(손바닥을 아래로) 돌리고 팔꿈치 굽힘을 돕는다.",
"Ulnar head of pronator teres":"원엎침근의 자뼈 쪽 갈래. 두 갈래 사이로 정중신경이 지나며, 아래팔을 엎치는 일을 한다.",
"Palmaris longus muscle":"손바닥널힘줄을 당기는 가느다란 근육. 손목을 약하게 굽히며, 엄지와 새끼손가락을 맞대면 손목 가운데에 힘줄이 도드라진다. 없는 사람도 10~15% 있다.",
"Pronator quadratus":"아래팔 끝 앞쪽에서 노뼈와 자뼈를 가로로 잇는 네모꼴 근육. 아래팔을 엎치는 주된 근육이다.",
"Supinator":"팔꿈치 바깥 깊은 곳에서 노뼈를 감싸는 근육. 아래팔을 뒤쳐(손바닥을 위로) 돌려 드라이버를 돌리거나 문손잡이를 돌릴 때 쓴다.",
"Abductor digiti minimi":"손바닥 새끼손가락 쪽 두덩(새끼두덩)의 근육. 새끼손가락을 벌린다.",
"Abductor pollicis brevis":"엄지두덩 가장 바깥의 근육. 엄지를 손바닥 앞쪽으로 벌려 물건을 감싸 쥘 준비를 한다.",
"Adductor pollicis":"엄지와 집게손가락 사이 물갈퀴 속의 근육. 엄지를 손바닥 쪽으로 모아 열쇠 쥐기·꼬집기 힘을 낸다.",
"Oblique head of adductor pollicis":"엄지모음근의 빗갈래. 손목뼈 쪽에서 일어나 엄지를 모은다.",
"Transverse head of adductor pollicis":"엄지모음근의 가로갈래. 셋째 손허리뼈에서 일어나 엄지를 손바닥 쪽으로 강하게 모은다.",
"Aponeurosis palmaris":"손바닥 가운데 피부 밑의 단단한 널힘줄. 손바닥 피부를 고정하고 그 밑의 힘줄·혈관·신경을 보호한다.",
"Deep head of flexor pollicis brevis":"짧은엄지굽힘근의 깊은갈래. 엄지 첫마디를 굽히고 엄지 맞섬을 돕는다.",
"Superficial head of flexor pollicis brevis":"짧은엄지굽힘근의 얕은갈래. 엄지 첫마디를 굽혀 엄지두덩을 이룬다.",
"Flexor digiti minimi brevis of hand":"새끼두덩의 근육. 새끼손가락 첫마디를 굽힌다.",
"Opponens digiti minimi muscle of hand":"새끼두덩 깊은 곳의 근육. 다섯째 손허리뼈를 앞으로 돌려 새끼손가락을 엄지 쪽으로 맞서게 한다.",
"Opponens pollicis muscle":"엄지두덩 깊은 곳의 근육. 엄지를 돌려 다른 손가락 끝과 마주 대는 '맞섬'을 만든다. 사람 손의 정교한 집기를 가능하게 한다.",
"Palmaris brevis muscle":"새끼두덩 피부 밑의 얇은 근육. 손바닥 피부를 주름지게 해 쥐는 면을 깊게 한다.",
"Abdominal head of pectoralis major muscle":"큰가슴근의 가장 아래쪽 섬유(배부분). 위로 든 팔을 아래·앞으로 끌어내리며 딥스·디클라인 프레스에서 강하게 일한다.",
"Clavicular head of pectoralis major muscle":"큰가슴근의 빗장뼈 쪽 섬유(윗가슴). 팔을 앞으로·위로 들어 올리며 인클라인 프레스에서 많이 쓰인다.",
"Sternocostal head of pectoralis major muscle":"큰가슴근에서 가장 큰 복장뼈·갈비연골 쪽 섬유. 팔을 몸 앞쪽·안쪽으로 모으고 미는 힘을 낸다(벤치프레스·푸시업).",
"Acromial part of deltoid muscle":"어깨세모근의 가운데(봉우리) 부분. 팔을 옆으로 들어 올리는 주동근으로, 사이드 레터럴 레이즈에서 집중적으로 쓰인다.",
"Clavicular part of deltoid muscle":"어깨세모근의 앞(빗장) 부분. 팔을 앞으로 들고 안쪽으로 돌리며 벤치프레스·오버헤드 프레스에서 함께 일한다.",
"Spinal part of deltoid muscle":"어깨세모근의 뒤(가시) 부분. 팔을 뒤로 당기고 바깥으로 돌리며 로우·리어 델트 플라이에서 쓰인다.",
"Deltoid muscle":"어깨를 둥글게 덮는 세모꼴 근육. 앞·가운데·뒤 부분이 각각 팔을 앞·옆·뒤로 들어 올린다.",
"Pectoralis minor muscle":"큰가슴근 밑에 숨은 작은 근육. 어깨뼈를 앞·아래로 당기며, 깊게 숨쉴 때 갈비뼈를 들어 올린다. 짧아지면 둥근 어깨 자세가 된다.",
"Serratus anterior muscle":"옆구리 갈비뼈에 톱니 모양으로 붙어 어깨뼈 안쪽 모서리로 가는 근육. 어깨뼈를 앞으로 밀고 위로 돌려 펀치·푸시업 마지막 밀기에 쓰이며, 약하면 어깨뼈가 날개처럼 들린다.",
"Subclavius muscle":"빗장뼈 밑의 작은 근육. 빗장뼈를 아래·안쪽으로 당겨 복장빗장관절을 안정시킨다.",
"1st Dorsal interossei muscles of foot":"발허리뼈 사이 등쪽의 근육. 둘째 발가락을 엄지발가락 쪽으로 벌리고 발의 가로 아치를 받친다.",
"2nd Dorsal interossei muscles of foot":"발허리뼈 사이 등쪽의 근육. 둘째 발가락을 바깥쪽으로 벌린다.",
"3rd Dorsal interossei muscles of foot":"발허리뼈 사이 등쪽의 근육. 셋째 발가락을 바깥쪽으로 벌린다.",
"4th Dorsal interossei muscles of foot":"발허리뼈 사이 등쪽의 근육. 넷째 발가락을 바깥쪽으로 벌린다.",
"Abductor digiti minimi of foot":"발바닥 바깥 가장자리의 근육. 새끼발가락을 벌리고 굽히며 발의 바깥 세로 아치를 받친다.",
"Abductor hallucis":"발바닥 안쪽 가장자리의 근육. 엄지발가락을 벌리고 안쪽 세로 아치(발바닥 활)를 받쳐 평발을 막는다.",
"Adductor brevis":"넙다리 안쪽 모음근 무리의 가운데 층 근육. 넓적다리를 안쪽으로 모은다.",
"Adductor longus":"넙다리 안쪽 앞에서 잘 만져지는 모음근. 넓적다리를 모으고 굽히며, 축구 슈팅·방향 전환에서 사타구니 부상이 잘 생긴다.",
"Adductor magnus":"모음근 무리 가운데 가장 크고 깊은 근육. 넓적다리를 모으고, 뒤쪽 섬유는 넙다리뒤근육처럼 엉덩관절을 펴 스쿼트에서 크게 일한다.",
"Articularis genus":"중간넓은근 밑의 작은 근육. 무릎을 펼 때 무릎위주머니를 위로 당겨 관절 사이에 끼지 않게 한다.",
"Calcaneal tendon":"장딴지근과 가자미근이 모여 발꿈치뼈에 붙는 몸에서 가장 굵고 강한 힘줄(아킬레스힘줄). 발끝으로 서기·점프·달리기의 힘을 전달한다.",
"Coccygeus muscle":"골반 바닥 뒤쪽의 근육. 꼬리뼈를 받치고 항문올림근과 함께 골반 장기를 떠받친다.",
"Common tendon of biceps femoris":"넙다리두갈래근 두 갈래가 모여 종아리뼈머리에 붙는 힘줄. 무릎 뒤 바깥쪽에서 만져진다.",
"Common tendon of Semitendinosus and Long head of biceps femoris":"반힘줄근과 넙다리두갈래근 긴갈래가 궁둥뼈결절에서 함께 시작하는 힘줄. 전력질주에서 넙다리뒤근육 부상이 자주 생기는 곳이다.",
"Extensor digitorum brevis":"발등에 있는 작은 근육. 둘째~넷째 발가락을 편다.",
"Extensor digitorum longus":"정강이 앞 바깥쪽의 근육. 네 발가락을 펴고 발등을 들어 올린다(발등굽힘).",
"Extensor digitorum longus tendons":"긴발가락폄근의 네 갈래 힘줄. 발등을 지나 둘째~다섯째 발가락 등쪽에 붙는다.",
"Extensor hallucis brevis":"발등의 작은 근육. 엄지발가락 첫마디를 편다.",
"Extensor hallucis longus":"앞정강근과 긴발가락폄근 사이 깊은 곳의 근육. 엄지발가락을 펴고 발등을 들어 올린다.",
"Fibularis brevis muscle":"종아리 바깥쪽 깊은 층의 근육. 발바닥을 바깥으로 돌리고(가쪽번짐) 발목이 안쪽으로 접질리지 않게 막는다.",
"Fibularis longus muscle":"종아리 바깥쪽 얕은 층의 근육. 힘줄이 발바닥을 가로질러 엄지발가락 쪽까지 가서 발을 바깥으로 돌리고 가로 아치를 받친다. 발목 염좌 예방 훈련의 핵심이다.",
"Fibularis tertius muscle":"긴발가락폄근 아래쪽에서 갈라진 작은 근육. 발등을 들고 바깥으로 돌린다.",
"Flexor digiti minimi brevis of foot":"발바닥 바깥쪽의 작은 근육. 새끼발가락 첫마디를 굽힌다.",
"Flexor digitorum brevis":"발바닥 가운데 얕은 층의 근육. 네 발가락을 굽히고 발바닥 아치를 받친다.",
"Flexor digitorum longus":"종아리 뒤쪽 깊은 층의 근육. 네 발가락 끝마디를 굽혀 땅을 움켜쥐고 발목을 발바닥 쪽으로 굽힌다.",
"Flexor hallucis longus":"종아리 뒤쪽 깊은 층의 근육. 엄지발가락을 굽혀 걷기·달리기의 마지막 '차고 나가기'를 만든다.",
"Gluteus medius muscle":"엉덩이 옆 위쪽의 부채꼴 근육. 넓적다리를 벌리고, 한 발로 설 때 골반이 반대쪽으로 처지지 않게 잡아 준다(걷기·달리기의 안정).",
"Gluteus minimus muscle":"중간볼기근 밑의 가장 작은 볼기근. 중간볼기근을 도와 넓적다리를 벌리고 안쪽으로 돌린다.",
"Gracilis muscle":"넙다리 안쪽을 길게 지나는 가느다란 근육. 넓적다리를 모으고 무릎을 굽히며, 정강뼈 안쪽에서 거위발을 이룬다.",
"Iliacus muscle":"엉덩뼈 안쪽 오목을 채운 근육. 큰허리근과 합쳐 엉덩허리근이 되어 넓적다리를 들어 올린다(무릎 올리기·윗몸일으키기).",
"Inferior gemellus muscle":"속폐쇄근 힘줄 아래를 따라가는 작은 근육. 넓적다리를 바깥으로 돌리고 엉덩관절을 안정시킨다.",
"Superior gemellus muscle":"속폐쇄근 힘줄 위를 따라가는 작은 근육. 넓적다리를 바깥으로 돌린다.",
"Infrapatellar fat pad":"무릎뼈 아래 무릎인대 뒤에 있는 지방 덩어리(근육 아님). 무릎관절 앞쪽 빈 곳을 채워 충격을 완화한다.",
"Lateral head of flexor hallucis brevis":"짧은엄지발가락굽힘근의 가쪽갈래. 엄지발가락 첫마디를 굽힌다.",
"Medial head of flexor hallucis brevis":"짧은엄지발가락굽힘근의 안쪽갈래. 엄지발가락 첫마디를 굽힌다.",
"Lumbrical muscles of foot":"긴발가락굽힘근 힘줄에서 일어나는 네 개의 가는 근육. 발가락 첫마디를 굽히고 나머지 마디를 편다.",
"Oblique head of adductor hallucis":"엄지발가락모음근의 빗갈래. 엄지발가락을 모으고 발의 세로 아치를 받친다.",
"Transverse head of adductor hallucis":"엄지발가락모음근의 가로갈래. 발허리뼈머리를 가로로 묶어 가로 아치를 유지한다.",
"Obturator externus":"폐쇄구멍 바깥면을 덮는 근육. 넓적다리를 바깥으로 돌린다.",
"Obturator internus":"골반 안쪽 벽에서 일어나 넙다리뼈 큰돌기로 가는 근육. 넓적다리를 바깥으로 돌리고 넙다리뼈머리를 관절에 붙잡는다.",
"Opponens digiti minimi muscle of foot":"발바닥 바깥쪽의 작은 근육. 다섯째 발허리뼈를 당겨 바깥 아치를 받친다.",
"Pectineus muscle":"넙다리 안쪽 위의 납작한 근육. 넓적다리를 모으고 굽힌다.",
"Pes anserinus common tendon":"넙다리빗근·두덩정강근·반힘줄근의 힘줄이 정강뼈 안쪽에 모여 붙는 '거위발'. 무릎 안쪽을 받치고 무릎을 굽힌다.",
"Piriformis muscle":"엉치뼈 앞면에서 큰돌기로 가는 배 모양 근육. 넓적다리를 바깥으로 돌리며, 바로 밑으로 궁둥신경이 지나 '이상근 증후군'이 생길 수 있다.",
"Plantar aponeurosis":"발꿈치에서 발가락까지 발바닥을 덮는 두꺼운 널힘줄. 활시위처럼 발바닥 아치를 유지하며, 과사용하면 족저근막염이 생긴다.",
"Plantar interossei muscles":"발허리뼈 사이 바닥쪽의 근육. 셋째~다섯째 발가락을 둘째 발가락 쪽으로 모은다.",
"Plantaris muscle":"장딴지근 가쪽갈래 옆의 작은 근육으로 아주 긴 힘줄을 가진다. 발바닥 굽힘과 무릎 굽힘을 약하게 돕는다.",
"Popliteus muscle":"무릎 뒤 깊은 곳의 작은 근육. 쭉 편 무릎을 '잠금 해제'하듯 정강뼈를 안쪽으로 돌려 굽히기 시작하게 한다.",
"Psoas major":"허리뼈 옆면에서 넙다리뼈 작은돌기로 가는 긴 근육. 엉덩관절을 굽혀 다리를 들어 올리는 가장 강한 근육이며, 허리 자세에도 영향을 준다.",
"Psoas minor":"큰허리근 앞의 가늘고 작은 근육(없는 사람도 많다). 골반을 약하게 위로 당긴다.",
"Quadratus femoris muscle":"궁둥뼈결절에서 넙다리뼈 뒤로 가는 네모꼴 근육. 넓적다리를 바깥으로 돌린다.",
"Quadratus plantae muscle":"발바닥 깊은 층의 네모꼴 근육. 긴발가락굽힘근 힘줄을 뒤로 당겨 발가락이 곧게 굽혀지도록 방향을 잡아 준다.",
"Quadriceps common tendon and patellar ligament":"넙다리네갈래근이 무릎뼈를 감싸고 정강뼈거친면까지 이어지는 힘줄·인대. 무릎을 펴는 힘이 이 길로 전달되며, 점프를 많이 하면 '점퍼스니(무릎힘줄염)'가 생긴다.",
"Sartorius muscle":"엉덩뼈 앞에서 정강뼈 안쪽까지 넓적다리를 비스듬히 가로지르는 몸에서 가장 긴 근육. 양반다리 자세(굽힘·벌림·가쪽돌림)를 만든다.",
"Semimembranosus muscle tendon":"반막근이 정강뼈 안쪽 뒤에 붙는 힘줄. 무릎을 굽히고 무릎관절 뒤 안쪽을 받친다.",
"Soleus muscle":"장딴지근 밑의 넓적한 근육. 무릎을 굽혀도 발끝으로 서는 힘을 내며, 오래 서 있을 때 종아리 정맥 피를 심장으로 밀어 올리는 '제2의 심장' 역할을 한다.",
"Synovial sheaths of toes":"발가락 굽힘근 힘줄을 감싸는 윤활 힘줄집. 힘줄이 마찰 없이 미끄러지게 한다.",
"Tensor fasciae latae":"엉덩이 앞 바깥쪽의 근육. 엉덩정강근막띠(IT 밴드)를 팽팽하게 당겨 넓적다리를 벌리고 무릎 바깥을 안정시킨다.",
"Tibialis posterior muscle":"종아리 뒤쪽 가장 깊은 층의 근육. 발바닥을 안쪽으로 돌리고 안쪽 세로 아치를 들어 올려 평발을 막는다.",
"Superficial transverse metacarpal lig.":"손바닥널힘줄 아래쪽에서 손가락 뿌리를 가로로 잇는 섬유띠. 손가락 사이 물갈퀴를 지지한다.",
"Superficial transverse metacarpal ligament":"손바닥널힘줄 아래쪽에서 손가락 뿌리를 가로로 잇는 섬유띠. 손가락 사이 물갈퀴를 지지한다.",
"External oblique muscle":"옆구리 가장 바깥층에서 아래·안쪽으로 비스듬히 달리는 근육. 몸통을 반대쪽으로 비틀고 옆으로 굽히며, 복압을 높여 허리를 보호한다(러시안 트위스트·사이드 플랭크).",
"Articular capsules of metacarpophalangeal joints":"손허리뼈와 손가락 첫마디뼈 사이 관절(주먹 마디)을 감싸는 관절주머니. 관절액을 담고 곁인대와 함께 관절을 붙잡는다.",
"Common flexor tendon sheath":"손목굴(수근관)을 지나는 손가락 굽힘근 힘줄을 함께 감싸는 윤활 힘줄집. 힘줄이 좁은 굴 안에서 마찰 없이 미끄러지게 한다."
};
/* 손 사이근·벌레근, 폄근덮개, 힘줄집은 규칙으로 */
function muscleRule(n){
  let m;
  if((m=n.match(/^(\d)\w* dorsal interosseus of hand$/))) return "손허리뼈 사이 등쪽의 근육("+m[1]+"번째). 셋째 손가락 중심선에서 손가락을 벌리고, 첫마디는 굽히며 나머지 마디는 편다.";
  if((m=n.match(/^(\d)\w* palmar interosseus of hand$/))) return "손허리뼈 사이 바닥쪽의 근육("+m[1]+"번째). 손가락을 셋째 손가락 쪽으로 모으고 첫마디를 굽힌다.";
  if((m=n.match(/^(\d)\w* lumbrical of hand$/))) return "깊은손가락굽힘근 힘줄에서 일어나는 가는 근육("+m[1]+"번째). 손허리손가락관절은 굽히고 손가락 마디는 펴서, 펜을 쥐거나 피아노를 칠 때의 손 모양을 만든다.";
  if(/^Extensor hood of/.test(n)) return "손가락 등쪽을 덮는 폄근 힘줄의 막. 손가락폄근·사이근·벌레근의 힘을 모아 손가락 마디를 펴게 한다.";
  if(/tendon sheath$/i.test(n)) return "손목을 지나는 힘줄을 감싸는 윤활 힘줄집. 손목을 굽히고 펼 때 힘줄이 뼈·지지띠와 마찰 없이 미끄러지게 하며, 과사용하면 건초염이 생긴다.";
  return null;
}

/* ---------- 뼈 개별 설명 ---------- */
const DB={
"Atlas (C1)":"첫째 목뼈(고리뼈). 몸통이 없는 고리 모양으로 머리뼈를 떠받치며, 고개를 끄덕이는 움직임이 이 관절에서 일어난다.",
"Axis (C2)":"둘째 목뼈(중쇠뼈). 위로 솟은 치아돌기를 축으로 고리뼈가 돌아 고개를 좌우로 돌릴 수 있다.",
"Coccyx":"척주 맨 아래 3~5개의 작은 뼈가 합쳐진 꼬리뼈. 앉을 때 체중 일부를 받고 골반 바닥 근육·인대가 붙는다.",
"Sacrum":"다섯 개의 엉치척추가 하나로 합쳐진 세모꼴 뼈. 양쪽 엉덩뼈와 엉치엉덩관절을 이뤄 상체의 무게를 골반과 다리로 전달한다.",
"Ethmoid Bone":"두 눈 사이 깊은 곳의 가벼운 벌집 모양 뼈. 코안의 위쪽 벽과 눈확 안쪽 벽을 이루며, 후각신경이 지나는 구멍이 있다.",
"Mandible bone":"머리뼈에서 유일하게 움직이는 아래턱뼈. 턱관절로 씹기·말하기를 하고 아래 치아가 박혀 있다.",
"Parietal bone left":"머리 꼭대기와 옆을 덮는 왼쪽 마루뼈. 뇌를 보호하는 머리덮개의 가장 넓은 부분이다.",
"Parietal bone right":"머리 꼭대기와 옆을 덮는 오른쪽 마루뼈. 뇌를 보호하는 머리덮개의 가장 넓은 부분이다.",
"Sphenoid bone":"머리뼈 바닥 한가운데의 나비 모양 뼈. 여러 머리뼈를 잇는 '쐐기' 역할을 하며 뇌하수체가 놓이는 안장 모양 오목이 있다.",
"Vomer":"코안을 좌우로 나누는 코중격 뒤아래쪽의 얇은 뼈(보습뼈).",
"Temporal bone":"머리 옆 귀 주변의 관자뼈. 속귀(듣기·평형감각)를 품고 있고 아래턱과 턱관절을 이룬다.","Temporal bones":"머리 옆 귀 주변의 관자뼈. 속귀(듣기·평형감각)를 품고 있고 아래턱과 턱관절을 이룬다.",
"Zygomatic bone":"뺨을 도드라지게 하는 광대뼈. 눈확 바깥 아래 테두리를 이룬다.","Zygomatic bones":"뺨을 도드라지게 하는 광대뼈. 눈확 바깥 아래 테두리를 이룬다.",
"Maxilla bone":"얼굴 가운데의 위턱뼈. 위쪽 치아가 박혀 있고 입천장 앞부분과 코안 바깥벽, 눈확 바닥을 이룬다.",
"Nasal bone":"콧등 위쪽을 이루는 작은 코뼈. 얼굴에 공을 맞으면 잘 부러진다.",
"Palatine bone":"입천장 뒷부분을 이루는 L자 모양의 입천장뼈.",
"Lacrimal bone":"눈확 안쪽 벽의 아주 작은 눈물뼈. 눈물이 코로 내려가는 길(코눈물관)이 지난다.","Lacrimal bones":"눈확 안쪽 벽의 아주 작은 눈물뼈. 눈물이 코로 내려가는 길(코눈물관)이 지난다.",
"Inferior nasal concha bone":"코안 바깥벽에 붙은 말린 모양의 아래코선반. 들이마신 공기를 데우고 적신다.","Inferior nasal concha bones":"코안 바깥벽에 붙은 말린 모양의 아래코선반. 들이마신 공기를 데우고 적신다.",
"Calcaneus":"발에서 가장 큰 발꿈치뼈. 걸을 때 땅에 가장 먼저 닿고, 아킬레스힘줄이 붙어 종아리 근육의 지렛대가 된다.",
"Talus":"정강뼈·종아리뼈와 발목관절을 이루는 목말뼈. 근육이 하나도 붙지 않고 체중을 발 전체로 나누어 전달한다.",
"Navicular bone":"발 안쪽의 배 모양 발배뼈. 안쪽 세로 아치의 꼭대기를 이루며 뒤정강근이 붙는다.",
"Cuboid bone":"발 바깥쪽의 주사위 모양 입방뼈. 바깥 세로 아치를 받치고 긴종아리근 힘줄이 아래를 지난다.",
"Medial cuneiform bone":"발등 안쪽의 가장 큰 쐐기뼈. 첫째 발허리뼈와 관절하며 앞정강근·긴종아리근이 붙는다.",
"Intermediate cuneiform bone":"세 쐐기뼈 가운데 가장 작은 중간쐐기뼈. 둘째 발허리뼈와 관절한다.",
"Lateral cuneiform bone":"발등의 가쪽쐐기뼈. 셋째 발허리뼈와 관절하며 가로 아치를 이룬다.",
"Fibula":"종아리 바깥쪽의 가는 종아리뼈. 체중은 거의 받지 않지만 바깥복사뼈를 이뤄 발목을 안정시키고 여러 근육이 붙는다.",
"Tibia":"종아리 안쪽의 굵은 정강뼈. 체중의 대부분을 받치며 앞모서리는 피부 바로 밑이라 정강이를 부딪치면 매우 아프다.",
"Capitate":"손목뼈 가운데 가장 큰 알머리뼈. 셋째 손허리뼈와 관절하며 손목 움직임의 중심축이 된다.",
"Hamate":"갈고리 모양 돌기가 있는 손목의 갈고리뼈. 갈고리는 손목굴의 안쪽 벽을 이루며 골프·야구 배트에 눌려 부러지기도 한다.",
"Lunate bone":"반달 모양의 손목 반달뼈. 노뼈와 관절하며 넘어질 때 손을 짚으면 잘 빠진다(탈구).",
"Pisiform":"콩알만 한 콩알뼈. 자쪽손목굽힘근 힘줄 안에 생긴 종자뼈로 손바닥 새끼손가락 쪽 아래에서 만져진다.",
"Scaphoid":"엄지 쪽 손목의 배 모양 손배뼈. 넘어지며 손을 짚을 때 가장 잘 부러지는 손목뼈이고, 혈액 공급이 적어 잘 붙지 않는다.",
"Trapezium":"엄지 밑의 큰마름뼈. 첫째 손허리뼈와 안장관절을 이뤄 엄지가 맞섬 운동을 할 수 있게 한다.",
"Trapezoid":"큰마름뼈 옆의 작은마름뼈. 둘째 손허리뼈와 관절한다.",
"Triquetrum":"새끼손가락 쪽 손목의 세모뼈. 콩알뼈와 관절한다.",
"Sesamoid bones of foot":"엄지발가락 밑 힘줄 안의 작은 종자뼈들. 힘줄의 지렛대 각도를 키우고 발볼에 실리는 압력을 받는다.",
"Sesamoid bones of hand":"엄지 뿌리 힘줄 안의 작은 종자뼈들. 힘줄이 미끄러지는 면을 만들고 지렛대 효과를 키운다.",
"Sesamoid bones":"힘줄 안에 생긴 작은 종자뼈. 무릎뼈가 가장 큰 종자뼈이며, 힘줄의 마찰을 줄이고 지렛대 효과를 키운다."
};
const FING={1:"엄지",2:"집게",3:"가운데",4:"약",5:"새끼"};
const NUMW={first:1,second:2,third:3,fourth:4,fifth:5};
function boneRule(n){
  let m;
  if((m=n.match(/^Cervical vertebra[e]? \(C(\d)\)$/))) return "목뼈("+"C"+m[1]+"). 일곱 개의 목뼈는 작고 가로돌기에 구멍이 있어 뇌로 가는 척추동맥이 지난다. 목의 넓은 움직임을 만들지만 그만큼 다치기 쉽다."+(m[1]==="7"?" 일곱째 목뼈는 가시돌기가 길어 목 뒤에서 툭 튀어나와 만져진다(솟을뼈).":"");
  if((m=n.match(/^Thoracic vertebra[e]? \(T(\d+)\)$/))) return "등뼈(T"+m[1]+"). 열두 개의 등뼈는 갈비뼈와 관절해 가슴우리를 이루며, 가시돌기가 아래로 기울어 비틀기는 되지만 앞뒤 굽힘은 제한된다.";
  if((m=n.match(/^Lumbar vertebra[e]? \(L(\d)\)$/))) return "허리뼈(L"+m[1]+"). 다섯 개의 허리뼈는 몸통이 가장 크고 두꺼워 상체의 무게를 받친다. 무거운 물건을 들 때 허리를 굽히면 이 사이 원반(디스크)에 큰 압력이 걸린다.";
  if((m=n.match(/^Rib \((\d+)\w*\)$/))){ const k=+m[1];
    return k+"번째 갈비뼈. "+(k<=7?"앞쪽 갈비연골로 복장뼈에 바로 붙는 '참갈비뼈'로,":k<=10?"갈비연골이 위쪽 연골에 이어져 간접적으로 복장뼈에 붙는 '거짓갈비뼈'로,":"앞쪽 끝이 어디에도 붙지 않는 '뜬갈비뼈'로,")+" 숨을 들이쉴 때 들어 올려져 가슴우리를 넓힌다."; }
  if((m=n.match(/^(\d)\w* metacarpal bone$/))) return FING[m[1]]+"손가락 쪽 손허리뼈("+m[1]+"번째). 손바닥의 뼈대를 이루며 주먹을 쥐면 머리 부분이 손등 마디로 도드라진다."+(m[1]==="5"?" 주먹으로 단단한 것을 치면 잘 부러진다(복서 골절).":"");
  if((m=n.match(/^(First|Second|Third|Fourth|Fifth) metatarsal bone$/i))){ const k=NUMW[m[1].toLowerCase()];
    return k+"번째 발허리뼈. 발의 아치를 이루며 걷고 달릴 때 체중을 발가락 쪽으로 전달한다."+(k===1?" 가장 짧고 굵어 차고 나가는 힘을 가장 많이 받는다.":k===5?" 바깥쪽 바닥의 돌기에 짧은종아리근이 붙는다.":k===2?" 가장 길어 오래 달리면 피로골절이 잘 생긴다.":""); }
  if((m=n.match(/^(Proximal|Middle|Distal) phalanx of (\w+) finger( of foot)?$/i))){
    const part={proximal:"첫마디뼈",middle:"중간마디뼈",distal:"끝마디뼈"}[m[1].toLowerCase()];
    const k=NUMW[m[2].toLowerCase()]||parseInt(m[2]);
    if(m[3]) return (k===1?"엄지발가락":k+"번째 발가락")+"의 "+part+". 발가락뼈는 걸을 때 땅을 밀어내며 균형을 잡는다."+(k===1?" 엄지발가락은 마디가 두 개뿐이다.":"");
    return (FING[k]||k)+"손가락의 "+part+". 손가락뼈 사이 관절이 굽고 펴져 쥐기·집기를 한다."+(k===1?" 엄지는 마디가 두 개뿐이다.":"");
  }
  if(/^(Upper|Lower) /.test(n)){
    const up=/^Upper/.test(n)?"위턱":"아래턱";
    if(/incisor/i.test(n)) return up+"의 앞니. 끝이 납작한 끌 모양으로 음식을 자른다.";
    if(/canine/i.test(n)) return up+"의 송곳니. 뿌리가 가장 길고 끝이 뾰족해 음식을 찢는다.";
    if(/premolar/i.test(n)) return up+"의 작은어금니. 씹는 면에 두 개의 솟음이 있어 음식을 부수기 시작한다.";
    if(/molar/i.test(n)) return up+"의 큰어금니. 넓은 씹는 면으로 음식을 잘게 간다.";
  }
  return null;
}

/* ---------- 신경·혈관·인대·연골 규칙 설명 ---------- */
function where(n){
  if(/digit|finger|toe|hallu|pollic|indic/i.test(n)) return /foot|plantar|metatars|toe|hallu/i.test(n)?"발가락":"손가락";
  if(/plantar|metatars|tars|calcane|malleol|dorsal venous network of foot|arcuate|of foot|marginal/i.test(n)) return "발";
  if(/palmar|metacarp|carp|radiocarp|hand/i.test(n)) return "손·손목";
  if(/genicul|patell|sural|popl/i.test(n)) return "무릎·종아리";
  if(/femor|saphen|circumflex iliac|epigastric|pudendal|obturator|psoas|iliacus|clunial|coccyg|levator ani/i.test(n)) return "엉덩이·넓적다리";
  if(/ulnar|radial|interosse|collateral|recurrent|antebrach|median/i.test(n)) return "팔꿈치·아래팔";
  if(/scapul|subscap|thoracoacrom|thoracic|cervical|subclav|brach/i.test(n)) return "어깨·가슴";
  return "";
}
function describe(n,cat,ko){
  if(cat==="muscle") return D[n]||muscleRule(n);
  if(cat==="bone") return DB[n]||boneRule(n);
  const w=where(n), at=w?w+" 부위의 ":"";
  if(cat==="nerve"){
    if(/^Nerve to /i.test(n)) return at+"근육으로 가는 운동신경. 이름에 적힌 근육을 수축시키는 신호를 전달한다.";
    if(/root of median/i.test(n)) return "팔신경얼기의 가쪽·안쪽 다발에서 나와 합쳐져 정중신경을 만드는 뿌리. 겨드랑동맥 앞에서 V자 모양으로 만난다.";
    if(/subscapular/i.test(n)) return "팔신경얼기 뒤다발의 가지. 어깨밑근"+(/Lower/.test(n)?"과 큰원근":"")+"을 움직여 팔을 안쪽으로 돌린다.";
    if(/cutaneous|clunial|sural|calcaneal/i.test(n)) return at+"피부 감각(만짐·아픔·온도)을 뇌로 전달하는 피부신경. 근육은 움직이지 않으며, 이 신경이 눌리면 그 부위가 저리거나 감각이 무뎌진다.";
    if(/plantar/i.test(n)) return "정강신경에서 갈라져 발바닥으로 가는 신경. 발바닥 작은 근육을 움직이고 발바닥·발가락 피부 감각을 맡아 균형 잡기에 중요하다.";
    if(/digital/i.test(n)) return at+"양쪽 가장자리를 따라가는 가는 신경. 손끝·발끝의 섬세한 감각을 전달한다.";
    if(/fibular/i.test(n)) return "종아리신경에서 갈라진 가지. "+(/deep/i.test(n)?"발등을 드는 근육과 엄지·둘째 발가락 사이 피부를 맡는다.":"종아리 바깥 근육과 발등 피부를 맡는다.");
    if(/genitofemoral|iliohypogastric/i.test(n)) return "허리신경얼기에서 나와 아랫배·사타구니·넓적다리 앞 위쪽의 피부 감각을 맡는 신경 가지. 일부 가지는 배벽 아래쪽 근육도 움직인다.";
    if(/saphenous/i.test(n)) return "넙다리신경에서 갈라진 가장 긴 피부신경. 무릎 안쪽에서 종아리·발 안쪽까지 피부 감각을 맡는다.";
    if(/coccygeal/i.test(n)) return "척수에서 나오는 가장 아래쪽 척수신경. 꼬리뼈 주변 피부와 골반 바닥 근육 일부를 맡는다.";
    if(/subclavian/i.test(n)) return "팔신경얼기 위줄기의 작은 가지. 빗장밑근을 움직인다.";
    return at+"신경 가지. 척수에서 나온 신호를 근육과 피부로 전달한다.";
  }
  if(cat==="artery"){
    if(/genicul/i.test(n)) return "무릎관절 주위를 감싸는 동맥그물(무릎동맥그물)의 한 가지. 무릎을 깊게 굽혀 오금동맥이 눌려도 혈액이 돌아갈 곁길을 만든다.";
    if(/collateral|recurrent/i.test(n)) return "팔꿈치·무릎 같은 관절 둘레에서 위아래 동맥을 서로 잇는 곁순환 동맥. 한 길이 막혀도 다른 길로 혈액이 흐르게 한다.";
    if(/malleol/i.test(n)) return "발목 복사뼈 둘레로 가는 동맥 가지. 발목관절 주위 동맥그물을 이룬다.";
    if(/digital/i.test(n)) return at+"양옆을 따라가는 가는 동맥. 손끝·발끝까지 산소가 많은 혈액을 보낸다. 추우면 이 혈관이 좁아져 손발이 차가워진다.";
    if(/metacarp|metatars/i.test(n)) return at+"뼈 사이를 따라가는 동맥. 손바닥·발바닥 동맥활에서 갈라져 손가락·발가락 동맥으로 이어진다.";
    if(/carpal/i.test(n)) return "노동맥·자동맥에서 갈라져 손목 앞·뒤로 가는 가지. 서로 이어져 손목동맥그물을 이루고 손목뼈와 관절에 혈액을 보낸다.";
    if(/arch|network/i.test(n)) return at+"동맥끼리 서로 이어진 활·그물 모양 혈관. 여러 방향에서 혈액이 들어와 한쪽이 눌려도 혈류가 유지된다.";
    if(/perforat/i.test(n)) return "근육이나 막을 뚫고 지나 앞뒤 혈관을 잇는 관통 동맥. 깊은 근육에 혈액을 공급한다.";
    if(/circumflex/i.test(n)) return "뼈나 관절 둘레를 휘감아 도는 동맥. 주변 근육과 관절에 혈액을 공급한다.";
    if(/epigastric|pudendal/i.test(n)) return "넙다리동맥에서 갈라져 아랫배·사타구니 피부와 피부밑조직으로 가는 얕은 동맥. 같은 이름의 정맥이 나란히 지나 큰두렁정맥으로 모인다.";
    if(/thoracoacrom|thoracic|scapul|cervical/i.test(n)) return "어깨·가슴 근육에 혈액을 보내는 동맥 가지. 어깨뼈 주위에서 서로 이어져 곁순환을 이룬다.";
    if(/plantar/i.test(n)) return "뒤정강동맥에서 갈라져 발바닥으로 가는 동맥(가지). 발바닥 근육과 피부에 혈액을 보내고, 서로 이어져 발바닥동맥활을 이룬다.";
    if(/tars/i.test(n)) return "발등동맥에서 갈라져 발목뼈(발목 부위) 위를 지나는 동맥. 발등의 뼈·관절과 짧은 발가락 근육에 혈액을 보낸다.";
    if(/calcane/i.test(n)) return "발꿈치 둘레로 가는 동맥 가지. 체중을 가장 먼저 받는 발꿈치의 피부와 지방 쿠션에 혈액을 보낸다.";
    if(/sural/i.test(n)) return "오금동맥에서 갈라져 장딴지근·가자미근으로 들어가는 동맥.";
    return at+"동맥 가지. 심장에서 나온 산소가 풍부한 혈액을 주변 조직으로 나른다.";
  }
  if(cat==="vein"){
    if(/perforat/i.test(n)) return "얕은정맥과 깊은정맥을 잇는 관통정맥. 판막이 있어 피가 바깥에서 안쪽(깊은정맥)으로만 흐르게 하며, 판막이 망가지면 하지정맥류가 생긴다.";
    if(/accompany/i.test(n)) return "같은 이름의 동맥 옆을 나란히 따라가는 동반정맥. 근육이 수축하며 눌러 주어 혈액을 심장 쪽으로 올려 보낸다.";
    if(/marginal|arch|network|tributar|saphen/i.test(n)) return at+"얕은정맥. 큰·작은두렁정맥으로 모여 다리의 혈액을 심장 쪽으로 돌려보낸다. 오래 서 있으면 이 정맥에 피가 고이기 쉽다.";
    if(/genicul|circumflex|sural/i.test(n)) return "같은 이름의 동맥을 따라가는 깊은정맥. 근육 펌프로 다리의 혈액을 위로 올려 보낸다.";
    if(/superficial/i.test(n)) return at+"피부 밑 얕은정맥. 피부에서 비쳐 보이며 혈액을 깊은정맥으로 넘겨 심장으로 보낸다.";
    return at+"정맥. 조직에서 쓰고 난 혈액을 모아 심장 쪽으로 돌려보낸다. 안쪽 판막이 피가 거꾸로 흐르는 것을 막는다.";
  }
  if(cat==="cart"){
    if(/Costal cart/i.test(n)) return "갈비뼈 앞쪽 끝과 복장뼈를 잇는 유리연골. 탄력이 있어 숨쉴 때 가슴우리가 넓어졌다 좁아질 수 있게 한다.";
    if(/articular/i.test(n)) return "관절면을 덮는 매끈한 유리연골. 뼈끼리 직접 부딪히지 않게 마찰을 줄이고 충격을 흡수한다. 혈관이 없어 한번 닳으면 잘 회복되지 않는다.";
    return "뼈와 뼈 사이를 잇거나 덮는 연골. 탄력으로 충격을 흡수한다.";
  }
  if(cat==="lig"){
    if(/capsul/i.test(n)) return "관절을 자루처럼 감싸는 관절주머니. 안쪽 윤활막이 관절액을 만들어 관절을 매끄럽게 하고, 바깥 섬유층이 뼈를 붙잡는다.";
    if(/Transverse carpal/i.test(n)) return "손목 앞쪽 손목뼈 사이를 가로로 덮는 두꺼운 인대(굽힘근지지띠). 그 밑의 손목굴(수근관)로 손가락 굽힘근 힘줄과 정중신경이 지나며, 여기가 좁아지면 손목굴증후군이 생긴다.";
    if(/fibrous sheath/i.test(n)) return "손가락 바닥쪽에서 굽힘근 힘줄을 뼈에 붙잡아 두는 섬유 터널(도르래). 손가락을 굽힐 때 힘줄이 활시위처럼 들뜨지 않게 한다.";
    if(/Lateral band/i.test(n)) return "손가락 옆을 따라가며 폄근덮개와 이어지는 힘줄 띠. 손가락 끝마디를 펴는 데 관여한다.";
    if(/Intertendinous/i.test(n)) return "손등에서 손가락폄근 힘줄끼리 비스듬히 잇는 띠. 그래서 약손가락만 따로 펴기가 어렵다.";
    if(/radio-ulnar/i.test(n)) return "노뼈와 자뼈의 아래끝을 잇는 인대. 아래팔을 엎치고 뒤칠 때 두 뼈가 벌어지지 않게 붙잡는다.";
    if(/metacarpal/i.test(n)) return "손허리뼈 사이를 묶는 인대. 손바닥의 뼈대가 부채처럼 벌어지지 않게 붙잡는다.";
    if(/interosse/i.test(n)) return (ko?ko.replace(/\s*\(.*\)/,"")+": ":"")+"이웃한 두 뼈 사이 깊은 곳을 직접 묶는 짧은 인대. 손목뼈들이 한 덩어리처럼 움직이게 해 손목을 안정시키며, 넘어져 손을 짚으면 끊어질 수 있다.";
    return (ko?ko.replace(/\s*\(.*\)/,"")+": ":"")+"이름에 들어 있는 손목뼈끼리(또는 노뼈·자뼈와 손목뼈를) 잇는 인대. 손목이 지나치게 꺾이지 않도록 제한해 관절을 안정시킨다.";
  }
  return null;
}
/* 모델 이름에 밑줄(_)이 들어간 경우도 같은 이름으로 찾도록 */
Object.keys(KO_ADD).forEach(k=>{ if(k.indexOf(" ")>=0) KO_ADD[k.replace(/ /g,"_")]=KO_ADD[k]; });
/* 직접 쓴 개별 설명(근육·뼈)은 짧은 기존 설명보다 우선 */
function preferred(n){ n=String(n).replace(/_/g," "); return D[n]||DB[n]||null; }
window.ATLAS_CONTENT={KO_ADD:KO_ADD,enFix:enFix,describe:(n,c,k)=>describe(String(n).replace(/_/g," "),c,k),preferred:preferred};
})();
