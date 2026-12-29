const $=id=>document.getElementById(id);
let recs=JSON.parse(localStorage.recs||'[]'), activeId=null;
const save=()=>localStorage.recs=JSON.stringify(recs);
['lang','autoMic','autoOk'].forEach(k=>{const e=$(k);if(localStorage[k]!=null){e.type==='checkbox'?e.checked=localStorage[k]==='1':e.value=localStorage[k]}
 e.onchange=()=>localStorage[k]=e.type==='checkbox'?(e.checked?'1':'0'):e.value});
const status=t=>$('status').textContent=t;
const beep=(f=880,d=70)=>{try{const a=beep.c||(beep.c=new AudioContext()),o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.15;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d/1000)}catch(e){}};

function render(){
 $('tb').innerHTML=recs.map((r,i)=>`<tr data-id="${r.id}" class="${r.id===activeId?'act':''}"><td>${recs.length-i}</td><td class="b">${esc(r.barcode)}</td>
 <td><input class="q" inputmode="numeric" value="${r.qty??''}" data-id="${r.id}"></td><td>${new Date(r.t).toLocaleTimeString('fa-IR')}</td>
 <td><button data-del="${r.id}">✕</button></td></tr>`).join('');
 $('cnt').textContent=recs.length;
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const qtyInput=id=>document.querySelector(`input.q[data-id="${id}"]`);

function newRecord(code){
 code=normDigits(code.trim()); if(!code)return;
 stopMic();
 const r={id:Date.now()+Math.random(),barcode:code,qty:null,t:Date.now()};
 recs.unshift(r);activeId=r.id;save();render();beep();
 const q=qtyInput(r.id);q.focus();q.select();
 status('بارکد '+code+' ثبت شد — عدد را وارد کنید');
 if($('autoMic').checked)startMic();
}
function commitQty(id,val,back=true){
 const r=recs.find(x=>x.id===id);if(!r)return;
 val=normDigits(String(val)).trim();
 if(val===''){r.qty=null}else if(!/^\d+(\.\d+)?$/.test(val)){status('عدد نامعتبر');beep(200,200);return false}else r.qty=Number(val);
 save();
 if(back){activeId=null;render();$('scan').focus();beep(1200,40);status('ثبت شد: '+r.barcode+' = '+(r.qty??'-'))}
 return true;
}
$('scan').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const v=e.target.value;e.target.value='';newRecord(v)}});

// تشخیص اسکن بارکد داخل فیلد عدد (تایپ خیلی سریع = بارکدخوان)
let burst='',burstSnap='',lastT=0;
document.addEventListener('keydown',e=>{
 const t=e.target;
 if(!(t.classList&&t.classList.contains('q'))){
  if(t!==$('scan')&&t.tagName!=='SELECT'&&t.tagName!=='INPUT'&&e.key.length===1&&!e.ctrlKey&&!e.metaKey)$('scan').focus();
  return;
 }
 const id=Number(t.dataset.id),now=performance.now();
 if(e.key.length===1&&!e.ctrlKey&&!e.metaKey){
  if(e.key===' '){e.preventDefault();toggleMic();return}
  if(now-lastT>45){burst='';burstSnap=t.value}
  burst+=e.key;lastT=now;return;
 }
 if(e.key==='F2'){e.preventDefault();toggleMic();return}
 if(e.key==='Escape'){stopMic();activeId=null;render();$('scan').focus();return}
 if(e.key==='Enter'){
  e.preventDefault();
  const fast=now-lastT<80&&burst.length>=4;
  if(fast){ // بارکد جدید است نه عدد
   t.value=burstSnap;commitQty(id,burstSnap,false);const code=burst;burst='';newRecord(code);return;
  }
  burst='';commitQty(id,t.value);
 }
},true);
document.addEventListener('focusin',e=>{if(e.target.classList.contains('q')){const id=Number(e.target.dataset.id);if(activeId!==id){activeId=id;document.querySelectorAll('tr').forEach(tr=>tr.classList.toggle('act',tr.dataset.id==id))}}});
document.addEventListener('change',e=>{if(e.target.classList.contains('q'))commitQty(Number(e.target.dataset.id),e.target.value,false)});
$('tb').addEventListener('click',e=>{const d=e.target.dataset.del;if(d){recs=recs.filter(r=>r.id!=d);save();render();$('scan').focus()}});
$('clr').onclick=()=>{if(confirm('همه رکوردها پاک شوند؟')){recs=[];save();render();$('scan').focus()}};

// ---------- تبدیل گفتار به عدد ----------
function normDigits(s){return s.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٬,]/g,'').replace(/٫/g,'.')}
const FA={صفر:0,یک:1,یه:1,یکی:1,دو:2,دوتا:2,سه:3,چهار:4,چار:4,پنج:5,شش:6,شیش:6,هفت:7,هشت:8,نه:9,ده:10,یازده:11,دوازده:12,سیزده:13,چهارده:14,پانزده:15,پونزده:15,شانزده:16,شونزده:16,هفده:17,هیفده:17,هجده:18,هیجده:18,هیژده:18,نوزده:19,
 بیست:20,سی:30,چهل:40,پنجاه:50,شصت:60,هفتاد:70,هشتاد:80,نود:90,صد:'H',یکصد:100,دویست:200,سیصد:300,چهارصد:400,پانصد:500,پونصد:500,ششصد:600,شیشصد:600,هفتصد:700,هشتصد:800,نهصد:900,هزار:'K',میلیون:'M'};
const EN={zero:0,oh:0,one:1,won:1,two:2,to:2,too:2,three:3,tree:3,four:4,for:4,five:5,six:6,seven:7,eight:8,ate:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,
 twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:'H',thousand:'K',million:'M',a:1};
function parseNumber(text){
 let s=normDigits(text.toLowerCase()).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[‌\-]/g,' ').trim();
 const m=s.match(/\d+(\.\d+)?/g);
 if(m&&!/[a-z\u0600-\u06FF]{3,}/.test(s.replace(/\d/g,'')))return Number(m.join(''));
 let total=0,cur=0,found=false;
 for(let w of s.split(/\s+/)){
  w=w.replace(/^و/,w.length>2&&!(w in FA)?'':'$&');
  if(w==='و'||w==='and'||w==='تا'||w==='عدد'||w==='دونه'||w==='تعداد'||!w)continue;
  if(w.endsWith('تا')&&FA[w.slice(0,-2)]!==undefined)w=w.slice(0,-2);
  let v=/^\d+$/.test(w)?Number(w):(FA[w]??EN[w]);
  if(v===undefined)continue;found=true;
  if(v==='H')cur=(cur||1)*100;else if(v==='K'){total+=(cur||1)*1000;cur=0}else if(v==='M'){total+=(cur||1)*1e6;cur=0}else cur+=v;
 }
 return found?total+cur:null;
}

// ---------- تشخیص گفتار (Web Speech API - موتور گوگل در Chrome) ----------
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,listening=false;
function startMic(){
 if(!SR){status('مرورگر از تشخیص صدا پشتیبانی نمی‌کند (از Google Chrome استفاده کنید)');return}
 if(!activeId){status('اول بارکد اسکن کنید');return}
 stopMic();
 const targetId=activeId;rec=new SR();rec.lang=$('lang').value;rec.interimResults=true;rec.maxAlternatives=5;rec.continuous=false;
 rec.onstart=()=>{listening=true;$('micDot').classList.add('on');status('🎤 در حال گوش دادن ('+(rec.lang==='fa-IR'?'فارسی':'English')+')...')};
 rec.onresult=e=>{
  const res=e.results[e.results.length-1];
  const q=qtyInput(targetId);
  let n=null,heard=res[0].transcript;
  for(let i=0;i<res.length&&n===null;i++)n=parseNumber(res[i].transcript);
  if(!res.isFinal){if(n!==null&&q)q.value=n;status('🎤 '+heard);return}
  if(n===null){status('عدد تشخیص داده نشد: «'+heard+'» — دوباره بگویید (Space)');beep(200,200);return}
  if(q)q.value=n;
  if($('autoOk').checked)commitQty(targetId,n);else{status('شنیده شد: '+n+' — Enter برای ثبت');q&&q.focus()}
 };
 rec.onerror=e=>status('خطای میکروفون: '+e.error+(e.error==='not-allowed'?' (اجازه میکروفون بدهید)':e.error==='network'?' (اینترنت لازم است)':''));
 rec.onend=()=>{listening=false;$('micDot').classList.remove('on')};
 rec.start();
}
function stopMic(){if(rec){try{rec.abort()}catch(e){}rec=null}listening=false;$('micDot').classList.remove('on')}
const toggleMic=()=>listening?stopMic():startMic();

// ---------- خروجی XLSX بدون کتابخانه ----------
function crc32(b){let c,t=crc32.t;if(!t){t=crc32.t=[];for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}}c=-1;for(const x of b)c=(c>>>8)^t[(c^x)&255];return(c^-1)>>>0}
function zip(files){const en=new TextEncoder(),parts=[],cd=[];let off=0;
 for(const[name,str]of files){const n=en.encode(name),d=en.encode(str),crc=crc32(d);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);
  parts.push(h.buffer,n,d);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,n.length,true);c.setUint32(42,off,true);
  cd.push(c.buffer,n);off+=30+n.length+d.length}
 const cdSize=cd.reduce((a,b)=>a+(b.byteLength),0),e=new DataView(new ArrayBuffer(22));
 e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdSize,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cd,e.buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
const x=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function sheet(rows){return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="25" customWidth="1"/><col min="2" max="2" width="15" customWidth="1"/></cols><sheetData>'+
 rows.map((r,i)=>`<row r="${i+1}">`+r.map((v,j)=>{const ref=String.fromCharCode(65+j)+(i+1);return typeof v==='number'?`<c r="${ref}"><v>${v}</v></c>`:`<c r="${ref}" t="inlineStr"><is><t>${x(v??'')}</t></is></c>`}).join('')+'</row>').join('')+'</sheetData></worksheet>'}
$('xls').onclick=()=>{
 if(!recs.length)return alert('رکوردی وجود ندارد');
 const ordered=[...recs].reverse();
 const all=[['Barcode','Count'],...ordered.map(r=>[r.barcode,r.qty??''])];
 const sum={};ordered.forEach(r=>sum[r.barcode]=(sum[r.barcode]||0)+(r.qty||0));
 const agg=[['Barcode','Total Count'],...Object.entries(sum)];
 const b=zip([
 ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
 ['_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
 ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Records" sheetId="1" r:id="rId1"/><sheet name="Summary" sheetId="2" r:id="rId2"/></sheets></workbook>'],
 ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/></Relationships>'],
 ['xl/worksheets/sheet1.xml',sheet(all)],['xl/worksheets/sheet2.xml',sheet(agg)]]);
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='inventory-'+new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')+'.xlsx';a.click();
};
render();$('scan').focus();
