'use strict';
// Ministry Hub Final - no service worker, no hidden auto overwrite.
if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(rs=>rs.forEach(r=>r.unregister())).catch(()=>{});

const FIREBASE_CONFIG={apiKey:'AIzaSyBzxU5UV87QyxvvpaUVW9KSqYTzguJwGOQ',authDomain:'ministry-hub-app-da2c7.firebaseapp.com',projectId:'ministry-hub-app-da2c7',storageBucket:'ministry-hub-app-da2c7.firebasestorage.app',messagingSenderId:'975594347445',appId:'1:975594347445:web:3b1354103e41a41ac817fc'};
const STORE_KEY='ministryHubFinalV1';
const LEGACY_KEYS=['ministryHubPeopleV17','ministryHubV16','ミニストリーHubV16','ministryHubV3','serviceApp'];
const CLOUD_DOC='ministryHubFinalV1';
const LEGACY_CLOUD_DOCS=['ministryHub','ministryHubV17'];

const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const today=()=>new Date().toISOString().slice(0,10);
const serviceYearStart=()=>{const d=new Date();const y=d.getMonth()>=8?d.getFullYear():d.getFullYear()-1;return `${y}-09-01`;};
const uid=()=>crypto.randomUUID?crypto.randomUUID():'id-'+Date.now()+'-'+Math.random().toString(16).slice(2);
const esc=s=>String(s??'').replace(/[&<>'"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m]));
function parseTime(v){ if(typeof v==='number') return Math.max(0,Math.round(v)); const s=String(v||'').trim().replace('：',':'); if(!s) return 0; if(s.includes(':')){const [h,m]=s.split(':').map(x=>parseInt(x,10)||0); return Math.max(0,h*60+m);} return Math.max(0,parseInt(s,10)||0); }
function fmt(min){min=Math.max(0,Math.round(+min||0));return Math.floor(min/60)+':'+String(min%60).padStart(2,'0');}
function monthKey(d=today()){return String(d||today()).slice(0,7);}

const PUBS=[
 ['p-life-forever','書籍','いつまでも幸せに暮らせます','いつまでも幸せ',true],
 ['p-life-study','パンフレット','いつまでも幸せに暮らせます 聖書レッスン案内','聖書レッスン案内',true],
 ['p-happy-family','パンフレット','あなたの家族も幸せになれます','家族も幸せ',true],
 ['p-good-news','小冊子','神からの良い知らせ','良い知らせ',true],
 ['p-listen','パンフレット','神さまの言われることを聞いていつまでも生き続けてください','聞いて生きる',true],
 ['p-bible-image','トラクト','聖書ってどんなイメージ？','聖書イメージ',true],
 ['p-help-god','トラクト','助けてくれる神はいる？','助けてくれる神',true],
 ['p-family','トラクト','家族に大切なのは？','家族に大切',true],
 ['p-future','トラクト','世の中はこれからどうなる？','世の中の将来',true],
 ['p-kingdom-heard','トラクト','神の王国について聞いたことがありますか','神の王国とは',true],
 ['p-kingdom-fix','トラクト','神の王国は全ての問題を解決してくれる','王国が解決',true],
 ['p-dead-meet','トラクト','亡くなった人にまた会えたらと思いますか','また会える',true],
 ['p-suffering-end','トラクト','苦しみはいつかなくなりますか','苦しみはなくなる',true],
 ['p-prayer','トラクト','祈りには意味がありますか','祈り',true],
 ['p-jesus','トラクト','人生にプラスになるイエスの言葉','イエスの言葉',true],
 ['p-peace','トラクト','平和な世界は実現しますか','平和な世界',false],
 ['p-bible-first','パンフレット','聖書を学ぶとよいのはどうして？','なぜ聖書',true],
 ['p-origin-life','小冊子','生命 どこから？','生命どこから',true],
 ['p-meeting-invite','招待状','会衆の集会の招待状','集会招待状',true],
 ['p-convention','招待状','大会招待状','大会招待状',true],
 ['p-memorial','招待状','記念式招待状','記念式',true],
 ['p-jw-card','カード','JW.ORG紹介カード','JW.ORGカード',true],
 ['p-awake-2024','雑誌','目ざめよ！ 最近号','目ざめよ',false],
 ['p-watchtower-public','雑誌','ものみの塔 一般用 最近号','ものみの塔一般',false],
 ['p-enjoy-life','パンフレット','人生を楽しむには','人生を楽しむ',false],
 ['p-hope','パンフレット','将来に希望を持てるのはなぜ？','希望',false],
 ['p-stress','パンフレット','ストレスに負けないために','ストレス',false],
 ['p-family-book','書籍','幸せな家庭を築くために','家庭',false],
 ['p-youth','パンフレット','若い人が知りたいこと','若い人',false],
 ['p-creation','パンフレット','生命は創造された？','創造',false]
];
const VIDS=[
 ['v-why-study','動画','聖書を学ぶとよいのはどうして？','なぜ聖書',true],
 ['v-study-enjoy','動画','聖書レッスンを楽しんでください！','レッスンを楽しむ',true],
 ['v-lesson-info','動画','聖書レッスンのご案内','レッスン案内',true],
 ['v-help-god','動画','助けてくれる神はいる？','助けてくれる神',true],
 ['v-good-news','動画','良い知らせを聞きたいと思いませんか','良い知らせ',true],
 ['v-dead-end','動画','死んだらそれで終わりですか','死んだら',true],
 ['v-dead-loved','動画','大切な人を亡くしても','大切な人',true],
 ['v-family','動画','ずっと幸せな家族でいるには？','幸せな家族',true],
 ['v-kingdom-hall','動画','王国会館においでください','王国会館',true],
 ['v-who-jw','動画','エホバの証人 どんな人たちですか','どんな人',true],
 ['v-origin','動画','「生命 どこから？」の紹介','生命紹介',false],
 ['v-convention','動画','大会にぜひおいでください','大会案内',true],
 ['v-2026conv','動画','2026年大会にお越しください','2026大会',true],
 ['v-memorial','動画','イエスの死を思い起こしましょう','記念式',true],
 ['w-friends','ホワイトボード','本当の友達とは？','本当の友達',true],
 ['w-rumor','ホワイトボード','うわさ話をやめるには？','うわさ話',false],
 ['w-pressure','ホワイトボード','仲間の圧力に負けないために','圧力',true],
 ['w-prejudice','ホワイトボード','偏見 もしかして私も？','偏見',true],
 ['w-older','ホワイトボード','年配の人たちは最高の友達！','年配の友達',false],
 ['w-parent-talk','ホワイトボード','親と上手に話すには？','親と話す',true],
 ['w-love','ホワイトボード','愛？それとも恋？','愛と恋',false],
 ['w-freedom','ホワイトボード','もっと自由がほしいなら','自由',false],
 ['w-bully','ホワイトボード','いじめっ子を殴らずに撃退する','いじめ',true],
 ['w-school','ホワイトボード','なんで学校に行かなきゃいけないの？','学校',false],
 ['w-honest','ホワイトボード','なぜ正直って大切？','正直',true],
 ['w-devices','ホワイトボード','電子機器 使っている？使われている？','電子機器',true],
 ['w-sns','ホワイトボード','SNSをスマートに','SNS',true],
 ['w-info','ホワイトボード','間違った情報に気を付けて！','情報',true],
 ['w-smile','ホワイトボード','涙から笑顔へ','涙から笑顔',false],
 ['w-lonely','ホワイトボード','寂しいと感じる時どうしたらいい？','寂しい時',false],
 ['w-money','ホワイトボード','お金を上手に使う','お金',false],
 ['w-sports','ホワイトボード','スポーツを楽しむには','スポーツ',false],
 ['w-game','ホワイトボード','ゲーム あなたは本当の勇者？','ゲーム',false],
 ['w-alcohol','ホワイトボード','お酒を勧められたら？','お酒',false],
 ['w-smoking','ホワイトボード','煙と一緒に消えないで！','たばこ',false]
];
const MEDIA=[...PUBS.map(x=>({id:x[0],kind:'publication',category:x[1],title:x[2],short:x[3],favorite:x[4]})),...VIDS.map(x=>({id:x[0],kind:'video',category:x[1],title:x[2],short:x[3],favorite:x[4]}))];
const mediaById=id=>MEDIA.find(x=>x.id===id)||{id,kind:'publication',category:'その他',title:id,short:id,favorite:false};

function thumbSvg(item){
 const palette={トラクト:['#dbeafe','#1d4ed8'],パンフレット:['#dcfce7','#047857'],小冊子:['#fef3c7','#b45309'],書籍:['#ede9fe','#6d28d9'],雑誌:['#fce7f3','#be185d'],招待状:['#ffedd5','#c2410c'],カード:['#e0f2fe','#0369a1'],動画:['#fee2e2','#b91c1c'],ホワイトボード:['#f3f4f6','#111827'],その他:['#e5e7eb','#374151']};
 const [bg,fg]=palette[item.category]||palette.その他; const title=esc(item.short||item.title); const cat=esc(item.category);
 return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(item.title)}"><rect width="240" height="160" rx="16" fill="${bg}"/><circle cx="202" cy="34" r="22" fill="${fg}" opacity=".16"/><rect x="18" y="18" width="58" height="80" rx="8" fill="white" opacity=".74"/><rect x="28" y="30" width="38" height="7" rx="3" fill="${fg}" opacity=".55"/><rect x="28" y="45" width="30" height="7" rx="3" fill="${fg}" opacity=".35"/><text x="90" y="45" font-family="sans-serif" font-size="18" font-weight="800" fill="${fg}">${cat}</text><foreignObject x="88" y="58" width="130" height="78"><div xmlns="http://www.w3.org/1999/xhtml" style="font-family:sans-serif;font-size:20px;font-weight:800;line-height:1.2;color:${fg};word-break:break-word;">${title}</div></foreignObject></svg>`;
}

let state=loadState();
let editingId='', normalMinutes=0, extraMinutes=0, currentLat=null, currentLng=null;
let selectedPublications={}, selectedVideos={}, pickerKind='publication';
let map=null, markers=[]; let auth=null, db=null, currentUser=null;

function blankState(){return {version:1,records:[],people:[],baseline:{start:serviceYearStart(),normalMinutes:0,extraMinutes:0,note:''},favorites:Object.fromEntries(MEDIA.filter(m=>m.favorite).map(m=>[m.id,true])),recent:[],updatedAt:Date.now()};}
function normalizeRecord(r){ if(!r) return null; const activity=r.activityType||r.activity||'戸別'; const isExtra=r.extra===true||/大会|メンテ|災害|付加/.test(activity); const normal=parseTime(r.normalMinutes??(isExtra?0:r.minutes)); const extra=parseTime(r.extraMinutes??(isExtra?r.minutes:0)); return {id:r.id||uid(),date:r.date||today(),activityType:activity,normalMinutes:normal,extraMinutes:extra,personId:r.personId||'',personName:r.personName||r.contactName||r.name||'',gender:r.gender||'',ageGroup:r.ageGroup||'',territory:r.territory||'',block:r.block||'',building:r.building||'',address:r.address||'',lat:r.lat??r.latitude??null,lng:r.lng??r.longitude??null,rvStatus:r.rvStatus||'関心あり',nextDate:r.nextDate||'',topics:Array.isArray(r.topics)?r.topics:[],lessonStatus:r.lessonStatus||'なし',lessonMaterial:r.lessonMaterial||'',lessonNo:r.lessonNo||'',publications:{...(r.publications||{})},videos:{...(r.videos||{})},memo:r.memo||'',createdAt:r.createdAt||Date.now(),updatedAt:r.updatedAt||Date.now()}; }
function normalizePerson(p){ if(!p) return null; return {id:p.id||uid(),name:p.name||p.personName||p.contactName||'名前未入力',gender:p.gender||'',ageGroup:p.ageGroup||'',territory:p.territory||'',block:p.block||'',building:p.building||'',address:p.address||'',lat:p.lat??null,lng:p.lng??null,rvStatus:p.rvStatus||'関心あり',nextDate:p.nextDate||'',topics:Array.isArray(p.topics)?p.topics:[],lessonStatus:p.lessonStatus||'なし',lessonMaterial:p.lessonMaterial||'',lessonNo:p.lessonNo||'',memo:p.memo||'',createdAt:p.createdAt||Date.now(),updatedAt:p.updatedAt||Date.now()}; }
function personKey(p){return [p.name||'',p.address||'',p.building||''].join('|').trim();}
function ensurePeopleFromRecords(s){ const map=new Map((s.people||[]).map(p=>[personKey(p),p])); for(const r of s.records){ if(!r.personName&&!r.address&&!r.building) continue; const key=personKey({name:r.personName,address:r.address,building:r.building}); let p=map.get(key); if(!p){p=normalizePerson({...r,name:r.personName||r.address||'名前未入力'}); s.people.push(p); map.set(key,p);} r.personId=r.personId||p.id; } }
function normalizeState(x){ const s={...blankState(),...(x||{})}; s.baseline=s.baseline||{}; s.baseline={start:s.baseline.start||serviceYearStart(),normalMinutes:parseTime(s.baseline.normalMinutes??s.baseline.serviceMinutes),extraMinutes:parseTime(s.baseline.extraMinutes),note:s.baseline.note||''}; s.records=(s.records||[]).map(normalizeRecord).filter(Boolean); s.people=(s.people||[]).map(normalizePerson).filter(Boolean); s.favorites={...Object.fromEntries(MEDIA.filter(m=>m.favorite).map(m=>[m.id,true])),...(s.favorites||{})}; s.recent=Array.isArray(s.recent)?s.recent:[]; ensurePeopleFromRecords(s); return s; }
function migrateOld(old){return normalizeState(old);}
function loadState(){ let raw=localStorage.getItem(STORE_KEY); if(raw){try{return normalizeState(JSON.parse(raw));}catch(e){console.warn(e)}} for(const k of LEGACY_KEYS){raw=localStorage.getItem(k); if(raw){try{const s=migrateOld(JSON.parse(raw)); localStorage.setItem(STORE_KEY,JSON.stringify(s)); return s;}catch(e){console.warn('legacy import failed',k,e)}}} return blankState(); }
function saveLocal(){state.updatedAt=Date.now(); localStorage.setItem(STORE_KEY,JSON.stringify(state));}
function mergeStates(a,b){a=normalizeState(a); b=normalizeState(b); const rec=new Map(a.records.map(r=>[r.id,r])); b.records.forEach(r=>rec.set(r.id,r)); const ppl=new Map(a.people.map(p=>[p.id,p])); b.people.forEach(p=>ppl.set(p.id,p)); const recent=[...(b.recent||[]),...(a.recent||[])].filter((v,i,arr)=>v&&arr.indexOf(v)===i).slice(0,60); const fav={...(a.favorites||{}),...(b.favorites||{})}; const baseline=((b.baseline.normalMinutes||0)+(b.baseline.extraMinutes||0))>=((a.baseline.normalMinutes||0)+(a.baseline.extraMinutes||0))?b.baseline:a.baseline; return normalizeState({...a,records:[...rec.values()],people:[...ppl.values()],favorites:fav,recent,baseline});}

function setTab(tab){$$('#tabs button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab)); $$('.panel').forEach(p=>p.classList.toggle('active',p.id==='tab-'+tab)); if(tab==='map') setTimeout(renderMap,80);}
function setTimes(n,e){normalMinutes=Math.max(0,n||0); extraMinutes=Math.max(0,e||0); $('#normalTime').textContent=fmt(normalMinutes); $('#extraTime').textContent=fmt(extraMinutes);}
function getTopics(){return $$('.topic:checked').map(x=>x.value);}
function setTopics(arr=[]){$$('.topic').forEach(x=>x.checked=arr.includes(x.value));}
function clearForm(){editingId=''; $('#editingRecordId').value=''; $('#recordHeading').textContent='今日の記録'; $('#recordDate').value=today(); $('#activityType').value='戸別'; setTimes(0,0); $('#personSelect').value=''; ['personName','building','address','territory','gender','ageGroup','nextDate','lessonMaterial','lessonNo','memo'].forEach(id=>$('#'+id).value=''); $('#block').value=''; $('#rvStatus').value='関心あり'; $('#lessonStatus').value='なし'; setTopics([]); selectedPublications={}; selectedVideos={}; currentLat=null; currentLng=null; renderSelectedMedia(); $('#saveRecordBtn').textContent='記録を保存';}
function applyPerson(id){const p=state.people.find(x=>x.id===id); if(!p) return; $('#personName').value=p.name||''; $('#building').value=p.building||''; $('#address').value=p.address||''; $('#territory').value=p.territory||''; $('#block').value=p.block||''; $('#gender').value=p.gender||''; $('#ageGroup').value=p.ageGroup||''; $('#rvStatus').value=p.rvStatus||'関心あり'; $('#nextDate').value=p.nextDate||''; $('#lessonStatus').value=p.lessonStatus||'なし'; $('#lessonMaterial').value=p.lessonMaterial||''; $('#lessonNo').value=p.lessonNo||''; $('#memo').value=p.memo||''; setTopics(p.topics||[]); currentLat=p.lat; currentLng=p.lng;}
function buildRecord(){return normalizeRecord({id:editingId||uid(),date:$('#recordDate').value||today(),activityType:$('#activityType').value,normalMinutes,extraMinutes,personId:$('#personSelect').value,personName:$('#personName').value.trim(),building:$('#building').value.trim(),address:$('#address').value.trim(),territory:$('#territory').value.trim(),block:$('#block').value,gender:$('#gender').value,ageGroup:$('#ageGroup').value,lat:currentLat,lng:currentLng,rvStatus:$('#rvStatus').value,nextDate:$('#nextDate').value,topics:getTopics(),lessonStatus:$('#lessonStatus').value,lessonMaterial:$('#lessonMaterial').value.trim(),lessonNo:$('#lessonNo').value.trim(),publications:selectedPublications,videos:selectedVideos,memo:$('#memo').value.trim(),createdAt:editingId?(state.records.find(r=>r.id===editingId)?.createdAt||Date.now()):Date.now(),updatedAt:Date.now()});}
function upsertPerson(r){ if(!$('#savePersonInfo').checked) return r.personId||''; if(!r.personName&&!r.address&&!r.building) return r.personId||''; let p=r.personId?state.people.find(x=>x.id===r.personId):null; if(!p){const key=personKey({name:r.personName,address:r.address,building:r.building}); p=state.people.find(x=>personKey(x)===key);} if(!p){p=normalizePerson({name:r.personName||r.address||'名前未入力'}); state.people.push(p);} Object.assign(p,{name:r.personName||p.name,building:r.building,address:r.address,territory:r.territory,block:r.block,gender:r.gender||p.gender,ageGroup:r.ageGroup||p.ageGroup,lat:r.lat??p.lat,lng:r.lng??p.lng,rvStatus:r.rvStatus,nextDate:r.nextDate,topics:r.topics,lessonStatus:r.lessonStatus,lessonMaterial:r.lessonMaterial,lessonNo:r.lessonNo,memo:r.memo||p.memo,updatedAt:Date.now()}); return p.id;}
function saveRecord(){const r=buildRecord(); r.personId=upsertPerson(r); const i=state.records.findIndex(x=>x.id===r.id); if(i>=0) state.records[i]=r; else state.records.push(r); addRecent(Object.keys(r.publications)); addRecent(Object.keys(r.videos)); saveLocal(); clearForm(); renderAll(); alert('保存しました');}
function editRecord(id){const r=state.records.find(x=>x.id===id); if(!r) return; editingId=r.id; $('#editingRecordId').value=r.id; $('#recordHeading').textContent='記録を編集'; $('#recordDate').value=r.date; $('#activityType').value=r.activityType; setTimes(r.normalMinutes,r.extraMinutes); renderPersonSelect(); $('#personSelect').value=r.personId||''; $('#personName').value=r.personName||''; $('#building').value=r.building||''; $('#address').value=r.address||''; $('#territory').value=r.territory||''; $('#block').value=r.block||''; $('#gender').value=r.gender||''; $('#ageGroup').value=r.ageGroup||''; currentLat=r.lat; currentLng=r.lng; $('#rvStatus').value=r.rvStatus||'関心あり'; $('#nextDate').value=r.nextDate||''; setTopics(r.topics||[]); $('#lessonStatus').value=r.lessonStatus||'なし'; $('#lessonMaterial').value=r.lessonMaterial||''; $('#lessonNo').value=r.lessonNo||''; selectedPublications={...(r.publications||{})}; selectedVideos={...(r.videos||{})}; renderSelectedMedia(); $('#memo').value=r.memo||''; $('#saveRecordBtn').textContent='更新する'; setTab('record'); window.scrollTo({top:0,behavior:'smooth'});}

function addRecent(ids){state.recent=[...ids,...(state.recent||[])].filter((v,i,a)=>v&&a.indexOf(v)===i).slice(0,60);}
function renderSelectedMedia(){ const render=(obj,elId)=>{$('#'+elId).innerHTML=Object.entries(obj).map(([id,count])=>`<span class="selected-pill">${esc(mediaById(id).short||mediaById(id).title)} ×${count}<button type="button" data-remove-media="${id}">×</button></span>`).join('')||'<span class="muted">未選択</span>';}; render(selectedPublications,'selectedPublications'); render(selectedVideos,'selectedVideos');}
function filteredMedia(kind,filter,query){query=(query||'').toLowerCase(); let arr=MEDIA.filter(m=>kind==='all'||m.kind===kind); if(filter==='favorite') arr=arr.filter(m=>state.favorites[m.id]); if(filter==='recent') arr=arr.filter(m=>(state.recent||[]).includes(m.id)).sort((a,b)=>state.recent.indexOf(a.id)-state.recent.indexOf(b.id)); if(query) arr=arr.filter(m=>(m.title+' '+m.short+' '+m.category).toLowerCase().includes(query)); return arr;}
function mediaCard(m,selected=false){return `<div class="media-card ${selected?'selected':''}" data-media-id="${m.id}"><span class="fav-star" data-fav-id="${m.id}">${state.favorites[m.id]?'★':'☆'}</span><div class="media-thumb">${thumbSvg(m)}</div><div class="media-title">${esc(m.title)}</div><div class="media-meta">${esc(m.category)}</div></div>`;}
function openPicker(kind){pickerKind=kind; $('#mediaDialogTitle').textContent=kind==='publication'?'配布物を選択':'動画を選択'; $('#pickerFilter').value='favorite'; $('#pickerSearch').value=''; renderPicker(); $('#mediaDialog').showModal();}
function renderPicker(){const filter=$('#pickerFilter').value, q=$('#pickerSearch').value; const selected=pickerKind==='publication'?selectedPublications:selectedVideos; $('#pickerGrid').innerHTML=filteredMedia(pickerKind,filter,q).map(m=>mediaCard(m,!!selected[m.id])).join('')||'<p class="muted">該当なし</p>';}
function renderLibrary(){const kind=$('#libraryKind')?.value||'all', filter=$('#libraryFilter')?.value||'favorite', q=$('#librarySearch')?.value||''; $('#libraryGrid').innerHTML=filteredMedia(kind,filter,q).map(m=>mediaCard(m,false)).join('')||'<p class="muted">該当なし</p>';}

function renderPersonSelect(){const cur=$('#personSelect').value; $('#personSelect').innerHTML='<option value="">新規または未選択</option>'+state.people.slice().sort((a,b)=>(a.name||'').localeCompare(b.name||'ja')).map(p=>`<option value="${p.id}">${esc(p.name)}${p.territory?' / '+esc(p.territory):''}${p.block?'-'+esc(p.block):''}</option>`).join(''); $('#personSelect').value=cur;}
function personHistory(p){return state.records.filter(r=>r.personId===p.id).sort((a,b)=>(b.date||'').localeCompare(a.date||''));}
function mediaSummary(obj){return Object.entries(obj||{}).map(([id,c])=>`${mediaById(id).short||mediaById(id).title}×${c}`).join('、');}
function renderPeople(){const q=($('#peopleSearch').value||'').toLowerCase(); const rows=state.people.filter(p=>JSON.stringify(p).toLowerCase().includes(q)).sort((a,b)=>(a.nextDate||'9999').localeCompare(b.nextDate||'9999')||(a.name||'').localeCompare(b.name||'ja')); $('#peopleList').innerHTML=rows.length?rows.map(p=>{const hist=personHistory(p); const last=hist[0]; const media=hist.slice(0,3).map(r=>[mediaSummary(r.publications),mediaSummary(r.videos)].filter(Boolean).join(' / ')).filter(Boolean).join('\n'); return `<div class="row"><div><div class="row-title">${esc(p.name)} ${p.lessonStatus==='レッスン中'?'<span class="badge">レッスン中</span>':''}</div><div class="row-meta">${esc([p.gender,p.ageGroup,p.territory,p.block].filter(Boolean).join(' / '))}\n${esc([p.address,p.building].filter(Boolean).join(' '))}\n次回: ${esc(p.nextDate||'未定')} / 記録 ${hist.length}件 / 最新 ${esc(last?.date||'なし')}\n${esc(media)}</div></div><div class="row-actions"><button data-person-record="${p.id}">記録</button><button data-person-edit="${p.id}">編集</button><button class="danger" data-person-delete="${p.id}">削除</button></div></div>`;}).join(''):'<p class="muted">人物はまだありません。</p>';}
function renderHistory(){const q=($('#historySearch').value||'').toLowerCase(); const rows=state.records.filter(r=>JSON.stringify(r).toLowerCase().includes(q)).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.createdAt||0)-(a.createdAt||0)); $('#historyList').innerHTML=rows.length?rows.map(r=>`<div class="row"><div><div class="row-title">${esc(r.date)}　${esc(r.activityType)}　通常 ${fmt(r.normalMinutes)}　付加 ${fmt(r.extraMinutes)}</div><div class="row-meta">${esc([r.personName,r.gender,r.ageGroup].filter(Boolean).join(' / '))}\n${esc([r.territory,r.block,r.address,r.building].filter(Boolean).join(' / '))}\n配布物: ${esc(mediaSummary(r.publications)||'なし')}\n動画: ${esc(mediaSummary(r.videos)||'なし')}\n${esc(r.memo||'')}</div></div><div class="row-actions"><button data-edit-record="${r.id}">編集</button><button class="danger" data-delete-record="${r.id}">削除</button></div></div>`).join(''):'<p class="muted">記録はまだありません。</p>';}
function sums(){const m=monthKey(), start=state.baseline.start||serviceYearStart(); let mn=0,me=0,yn=state.baseline.normalMinutes||0,ye=state.baseline.extraMinutes||0; for(const r of state.records){if((r.date||'').slice(0,7)===m){mn+=r.normalMinutes||0; me+=r.extraMinutes||0;} if((r.date||'')>=start){yn+=r.normalMinutes||0; ye+=r.extraMinutes||0;}} return {mn,me,yn,ye};}
function renderSummary(){const s=sums(); $('#monthNormal').textContent=fmt(s.mn); $('#monthExtra').textContent=fmt(s.me); $('#monthTotal').textContent=fmt(s.mn+s.me); $('#yearNormal').textContent=fmt(s.yn); $('#yearExtra').textContent=fmt(s.ye); $('#yearTotal').textContent=fmt(s.yn+s.ye); $('#peopleCount').textContent=state.people.length; $('#lessonPeopleCount').textContent=state.people.filter(p=>p.lessonStatus==='レッスン中').length;}
function renderStats(){const by={}; for(const r of state.records){const k=(r.date||'').slice(0,7)||'未日付'; by[k]??={n:0,e:0,c:0,pub:0,vid:0}; by[k].n+=r.normalMinutes||0; by[k].e+=r.extraMinutes||0; by[k].c++; by[k].pub+=Object.values(r.publications||{}).reduce((a,b)=>a+(+b||0),0); by[k].vid+=Object.values(r.videos||{}).reduce((a,b)=>a+(+b||0),0);} $('#statsBox').innerHTML='<table class="stats-table"><tr><th>月</th><th>通常</th><th>付加</th><th>合計</th><th>記録</th><th>配布物</th><th>動画</th></tr>'+Object.entries(by).sort().reverse().map(([k,x])=>`<tr><td>${esc(k)}</td><td>${fmt(x.n)}</td><td>${fmt(x.e)}</td><td>${fmt(x.n+x.e)}</td><td>${x.c}</td><td>${x.pub}</td><td>${x.vid}</td></tr>`).join('')+'</table>';}
function loadBaseline(){ $('#baselineStart').value=state.baseline.start||serviceYearStart(); $('#baselineNormal').value=fmt(state.baseline.normalMinutes||0); $('#baselineExtra').value=fmt(state.baseline.extraMinutes||0); $('#baselineNote').value=state.baseline.note||'';}
function saveBaseline(){state.baseline={start:$('#baselineStart').value||serviceYearStart(),normalMinutes:parseTime($('#baselineNormal').value),extraMinutes:parseTime($('#baselineExtra').value),note:$('#baselineNote').value||''}; saveLocal(); renderAll(); alert('保存しました');}

async function geocodeAddress(){const addr=$('#address').value.trim(); if(!addr){alert('住所を入力してください');return;} try{const res=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(addr)); const arr=await res.json(); if(!arr.length){alert('見つかりませんでした');return;} currentLat=+arr[0].lat; currentLng=+arr[0].lon; alert('ピン位置を取得しました');}catch(e){alert('住所検索に失敗しました: '+e.message);}}
function currentLocation(){if(!navigator.geolocation){alert('位置情報が使えません');return;} navigator.geolocation.getCurrentPosition(pos=>{currentLat=pos.coords.latitude; currentLng=pos.coords.longitude; alert('現在地を取得しました');},err=>alert('取得できません: '+err.message),{enableHighAccuracy:true,timeout:10000});}
function openGoogleMap(){const addr=$('#address').value.trim(); if(currentLat&&currentLng) window.open(`https://www.google.com/maps/search/?api=1&query=${currentLat},${currentLng}`,'_blank'); else if(addr) window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(addr),'_blank'); else alert('住所かピン位置が必要です');}
function mapPeople(){const t=$('#mapTerritory')?.value.trim()||'', st=$('#mapStatus')?.value||'', lf=$('#mapLesson')?.value||''; return state.people.filter(p=>p.lat&&p.lng).filter(p=>!t||p.territory===t).filter(p=>!st||p.rvStatus===st).filter(p=>lf!=='lesson'||p.lessonStatus==='レッスン中').filter(p=>lf!=='next'||!!p.nextDate);}
function renderMap(){if(!window.L) return; if(!map){map=L.map('map').setView([34.7108,137.7261],12); L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);} markers.forEach(m=>m.remove()); markers=[]; const pts=mapPeople(); pts.forEach(p=>markers.push(L.marker([p.lat,p.lng]).addTo(map).bindPopup(`<b>${esc(p.name)}</b><br>${esc(p.address||'')}<br>${esc(p.rvStatus||'')}`))); if(pts.length) map.fitBounds(pts.map(p=>[p.lat,p.lng]),{padding:[30,30]}); $('#mapList').innerHTML=pts.map(p=>`<div class="row"><div><div class="row-title">${esc(p.name)}</div><div class="row-meta">${esc(p.address||'')}\n${esc([p.territory,p.block,p.rvStatus,p.nextDate].filter(Boolean).join(' / '))}</div></div><div class="row-actions"><button data-person-record="${p.id}">記録</button></div></div>`).join('')||'<p class="muted">ピン登録済みの人物がありません。</p>'; setTimeout(()=>map.invalidateSize(),100);}

function renderAll(){renderSummary(); renderPersonSelect(); renderSelectedMedia(); renderPeople(); renderHistory(); renderLibrary(); renderStats(); loadBaseline(); if($('#tab-map').classList.contains('active')) renderMap();}
function exportJson(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='service-record-backup.json'; a.click();}
async function importJson(file){try{const txt=await file.text(); const incoming=normalizeState(JSON.parse(txt)); if(!confirm('バックアップを現在のデータと統合しますか？')) return; state=mergeStates(state,incoming); saveLocal(); renderAll(); alert('復元しました');}catch(e){alert('復元に失敗しました: '+e.message);}}

function initFirebase(){try{const cfg=JSON.parse(localStorage.getItem('ministryHubFirebaseConfig')||'null')||FIREBASE_CONFIG; $('#firebaseConfigText').value=JSON.stringify(cfg,null,2); if(window.firebase){if(!firebase.apps.length) firebase.initializeApp(cfg); auth=firebase.auth(); db=firebase.firestore(); auth.onAuthStateChanged(u=>{currentUser=u; $('#loginBtn').hidden=!!u; $('#logoutBtn').hidden=!u; setSyncStatus(u?'ログイン中: '+(u.email||u.displayName):'未ログイン');});}else setSyncStatus('Firebaseライブラリ未読込');}catch(e){setSyncStatus('Firebase設定エラー: '+e.message);}}
function setSyncStatus(t){$('#syncStatus').textContent=t;}
async function pushCloud(){if(!currentUser||!db){alert('先にログインしてください');return;} await db.collection('users').doc(currentUser.uid).collection('apps').doc(CLOUD_DOC).set({state,updatedAt:firebase.firestore.FieldValue.serverTimestamp()}); setSyncStatus('クラウドへ保存しました: '+(currentUser.email||'')); alert('クラウドへ保存しました');}
async function pullCloudDoc(docName){if(!currentUser||!db){alert('先にログインしてください');return null;} const snap=await db.collection('users').doc(currentUser.uid).collection('apps').doc(docName).get(); return snap.exists?(snap.data()?.state||null):null;}
async function pullCloud(){const cloud=await pullCloudDoc(CLOUD_DOC); if(!cloud){alert('クラウドにデータがありません');return;} if(!confirm('クラウドのデータをこの端末に統合しますか？')) return; state=mergeStates(state,cloud); saveLocal(); renderAll(); alert('クラウドから読み込みました');}
async function pullLegacyCloud(){let got=null; for(const d of LEGACY_CLOUD_DOCS){got=await pullCloudDoc(d); if(got) break;} if(!got){alert('旧クラウドデータが見つかりません');return;} if(!confirm('旧クラウドデータを統合しますか？')) return; state=mergeStates(state,got); saveLocal(); renderAll(); alert('旧データを取り込みました');}

function bind(){
 $('#tabs').onclick=e=>{const b=e.target.closest('button[data-tab]'); if(b) setTab(b.dataset.tab);};
 document.body.onclick=e=>{const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.time){let n=normalMinutes,e2=extraMinutes; const target=b.dataset.time; let val=target==='normal'?n:e2; if(b.dataset.set!=null) val=parseTime(b.dataset.set); else val+=parseInt(b.dataset.delta,10)||0; if(target==='normal') n=val; else e2=val; setTimes(n,e2);}
  if(b.dataset.removeMedia){delete selectedPublications[b.dataset.removeMedia]; delete selectedVideos[b.dataset.removeMedia]; renderSelectedMedia();}
  if(b.dataset.editRecord) editRecord(b.dataset.editRecord);
  if(b.dataset.deleteRecord&&confirm('削除しますか？')){state.records=state.records.filter(r=>r.id!==b.dataset.deleteRecord); saveLocal(); renderAll();}
  if(b.dataset.personRecord){$('#personSelect').value=b.dataset.personRecord; applyPerson(b.dataset.personRecord); setTab('record');}
  if(b.dataset.personEdit){$('#personSelect').value=b.dataset.personEdit; applyPerson(b.dataset.personEdit); setTab('record');}
  if(b.dataset.personDelete&&confirm('人物を削除しますか？ 記録は残ります。')){state.people=state.people.filter(p=>p.id!==b.dataset.personDelete); saveLocal(); renderAll();}
  if(b.dataset.favId){state.favorites[b.dataset.favId]=!state.favorites[b.dataset.favId]; saveLocal(); renderPicker(); renderLibrary();}
 };
 $('#personSelect').onchange=e=>applyPerson(e.target.value);
 $('#saveRecordBtn').onclick=saveRecord; $('#clearFormBtn').onclick=clearForm; $('#currentLocationBtn').onclick=currentLocation; $('#geocodeBtn').onclick=geocodeAddress; $('#openGoogleMapBtn').onclick=openGoogleMap; $('#saveBaselineBtn').onclick=saveBaseline;
 $('#openPublicationsBtn').onclick=()=>openPicker('publication'); $('#openVideosBtn').onclick=()=>openPicker('video'); $('#closeMediaDialogBtn').onclick=()=>$('#mediaDialog').close(); $('#pickerFilter').onchange=renderPicker; $('#pickerSearch').oninput=renderPicker;
 $('#pickerGrid').onclick=e=>{const card=e.target.closest('.media-card'); if(!card||e.target.closest('[data-fav-id]')) return; const obj=pickerKind==='publication'?selectedPublications:selectedVideos; obj[card.dataset.mediaId]=(obj[card.dataset.mediaId]||0)+1; renderSelectedMedia(); renderPicker();};
 $('#libraryKind').onchange=renderLibrary; $('#libraryFilter').onchange=renderLibrary; $('#librarySearch').oninput=renderLibrary; $('#peopleSearch').oninput=renderPeople; $('#historySearch').oninput=renderHistory; ['mapTerritory','mapStatus','mapLesson'].forEach(id=>$('#'+id).oninput=renderMap);
 $('#exportJsonBtn').onclick=exportJson; $('#importJsonBtn').onclick=()=>$('#importJsonFile').click(); $('#importJsonFile').onchange=e=>{const f=e.target.files[0]; if(f) importJson(f); e.target.value='';};
 $('#loginBtn').onclick=()=>auth?auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>alert(e.message)):alert('Firebase未設定'); $('#logoutBtn').onclick=()=>auth?.signOut(); $('#pushCloudBtn').onclick=pushCloud; $('#pullCloudBtn').onclick=pullCloud; $('#pullLegacyCloudBtn').onclick=pullLegacyCloud; $('#saveFirebaseConfigBtn').onclick=()=>{try{const cfg=JSON.parse($('#firebaseConfigText').value); localStorage.setItem('ministryHubFirebaseConfig',JSON.stringify(cfg)); alert('保存しました。再読み込みします'); location.reload();}catch(e){alert('JSONを確認してください: '+e.message);}};
}
function init(){clearForm(); bind(); renderAll(); initFirebase();}
document.addEventListener('DOMContentLoaded',init);
