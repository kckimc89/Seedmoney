/* Local prospective research commitment. SHA-256 detects changed bytes against a saved receipt;
   neither a local hash nor the device clock proves an external pre-draw timestamp. */
const protocol29='SEED-2.9-PROSPECTIVE-1',engine29='1.3';
let prospectiveToken29=0,prospectiveView29=null,prospectiveBusy29=false;
function canonical29(v){if(Array.isArray(v))return '['+v.map(canonical29).join(',')+']';if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical29(v[k])).join(',')+'}';return JSON.stringify(v)}
async function hash29(v){if(!globalThis.crypto?.subtle)throw Error('SHA-256 기능이 지원되지 않습니다. HTTPS에서 실행하세요.');let bytes=new TextEncoder().encode(canonical29(v)),d=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(d),x=>x.toString(16).padStart(2,'0')).join('')}
function nextDate29(last){return new Date(Date.parse(last[1])+604800000).toISOString().slice(0,10)}
function cutoff29(date){return Date.parse(date+'T00:00:00+09:00')}
function validModels29(models,kind){let p=kind==='P',count=p?5:10;return Array.isArray(models)&&models.length===12&&models.every(a=>Array.isArray(a)&&a.length===count&&a.every(x=>Array.isArray(x)&&x.length===6&&x.every(v=>Number.isInteger(v)&&v>=(p?0:1)&&v<=(p?9:45))&&(p||new Set(x).size===6&&x.every((v,j)=>!j||v>x[j-1])))&&new Set(a.map(x=>x.join(','))).size===count)}
async function buildProspective29(kind,rows,now){
 let last=rows.at(-1),date=nextDate29(last),round=last[0]+1;
 if(now>=cutoff29(date)||now<cutoff29(last[1])+86400000)throw Error('추첨일 이전, 직전 추첨일 이후에만 기록을 확정할 수 있습니다. 자료 최신 여부를 확인하세요.');
 let models=scores(rows,kind).map((w,m)=>picks(w,kind,(round*10007+m*7919)>>>0,m));
 if(!validModels29(models,kind))throw Error('조합 검증 실패');
 let payload={protocol:protocol29,engine:engine29,kind,round,date,created:new Date(now).toISOString(),sourceCount:rows.length,sourceLast:last[0],sourceHash:await hash29(rows),rules:{thresholds:[4,5],roundMetric:'at-least-one',baseline:'model-12-and-exact-fair',match:kind==='L'?'main':'suffix'},models};
 return {payload,hash:await hash29(payload)}
}
async function verifyProspective29(record,kind,rows,now=Date.now()){
 try{
  let p=record?.payload;if(!p||p.protocol!==protocol29||p.engine!==engine29||p.kind!==kind||!Number.isInteger(p.round)||!Number.isInteger(p.sourceCount)||p.sourceCount<30||p.sourceCount>rows.length||p.round!==p.sourceLast+1||!validModels29(p.models,kind)||canonical29(p.rules)!==canonical29({thresholds:[4,5],roundMetric:'at-least-one',baseline:'model-12-and-exact-fair',match:kind==='L'?'main':'suffix'}))return {status:'형식 오류',valid:false};
  let prev=rows[p.sourceCount-1];if(!prev||prev[0]!==p.sourceLast||p.date!==nextDate29(prev)||!Number.isFinite(Date.parse(p.created))||Date.parse(p.created)>=cutoff29(p.date)||Date.parse(p.created)<cutoff29(prev[1])+86400000||Date.parse(p.created)>now)return {status:'시점 또는 회차 불일치',valid:false};
  if(!/^[a-f0-9]{64}$/.test(record.hash)||await hash29(p)!==record.hash)return {status:'해시 불일치',valid:false};
  if(await hash29(rows.slice(0,p.sourceCount))!==p.sourceHash)return {status:'학습 원자료 변경',valid:false};
  let row=rows.find(r=>r[0]===p.round);if(row&&row[1]!==p.date)return {status:'결과 날짜 불일치',valid:false};
  return {status:row?'평가 완료':now>=cutoff29(p.date)?'결과 자료 대기':'추첨 전 기록',valid:true,row:row||null}
 }catch(e){return {status:'검증 실패: '+e.message,valid:false}}
}
async function lockProspective29(){
 if(prospectiveBusy29)return;let kind=k,rows=state.data[kind].slice(),round=rows.at(-1)[0]+1,a=state.prospective29??=[];
 if(a.some(x=>x?.payload?.kind===kind&&x.payload.round===round)){alert('이미 이 회차의 연구기록이 있습니다. 덮어쓰지 않습니다.');return}
 if(Date.now()>=cutoff29(nextDate29(rows.at(-1)))){alert('추첨일 이전까지만 확정할 수 있습니다. 최신 당첨자료를 확인하세요.');return}
 if(!confirm('12개 모델의 검증 규칙과 모의 조합을 사전 기록할까요? 실제 구매와 무관하며 로컬 기록입니다.'))return;
 prospectiveBusy29=true;$('lockProspective29').disabled=true;
 try{let z=await buildProspective29(kind,rows,Date.now());if(Date.now()>=cutoff29(z.payload.date)||state.data[kind].at(-1)[0]!==rows.at(-1)[0]||await hash29(state.data[kind])!==z.payload.sourceHash)throw Error('확정 중 자료 또는 날짜가 변경되었습니다. 다시 확인하세요.');
  if((state.prospective29??=[]).some(x=>x?.payload?.kind===kind&&x.payload.round===round))throw Error('이미 기록된 회차입니다.');
  state.prospective29.push(z);try{save()}catch(e){state.prospective29.pop();throw e}
  summary22();alert('사전 연구기록을 확정했습니다. 해시 영수증을 별도로 보관하세요.')
 }catch(e){alert(e.message)}finally{prospectiveBusy29=false;renderProspective29()}
}
function evaluateProspective29(p,row){
 return p.models.map(a=>{let hist=Array(7).fill(0);for(let b of a)hist[result(b,row,p.kind)[2]]++;
  let metrics=[4,5].map(t=>{let d=distributionRare27(a,p.kind,t),tickets=hist.slice(t).reduce((s,x)=>s+x,0),q=d.slice(1).reduce((s,x)=>s+x,0);return {hit:Number(tickets>0),tickets,q,expected:d.reduce((s,x,j)=>s+j*x,0)}});
  return {hist,match:hist.reduce((s,x,i)=>s+i*x,0),count:a.length,metrics}
 })
}
function sumProspective29(entries,i,t){
 let z={n:0,actual:0,expected:0,tickets:0,expectedTickets:0,match:0,count:0};
 for(let e of entries){let m=e.eval[i],v=m.metrics[t];z.n++;z.actual+=v.hit;z.expected+=v.q;z.tickets+=v.tickets;z.expectedTickets+=v.expected;z.match+=m.match;z.count+=m.count}return z
}
function receiptProspective29(index){let r=(state.prospective29||[])[index];if(!r?.payload)return;let p=r.payload,text=JSON.stringify({protocol:p.protocol,engine:p.engine,kind:p.kind,round:p.round,date:p.date,created:p.created,sourceHash:p.sourceHash,commitmentSHA256:r.hash,notice:'Local commitment only; not a trusted timestamp. Preserve independently before the draw.'},null,2),a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.href=url;a.download='SEED-research-'+p.kind+'-'+p.round+'-receipt.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function compareReceipt29(){let h=$('receiptHash29').value.trim().toLowerCase(),matches=(state.prospective29||[]).filter(r=>r?.payload?.kind===k&&r.hash===h);$('receiptCheck29').textContent=!/^[a-f0-9]{64}$/.test(h)?'64자리 SHA-256을 입력하세요.':matches.length===1?'저장된 해시와 일치 · '+matches[0].payload.round+'회. 외부 보관 시점은 별도로 확인해야 합니다.':matches.length>1?'중복 해시 기록이 있습니다.':'일치하는 해시 없음'}
function initProspective29(){$('prospectiveModel29').innerHTML=names.map((n,i)=>'<option value="'+i+'">'+String(i+1).padStart(2,'0')+'. '+n+'</option>').join('')}
async function renderProspective29(){
 let kind=k,rows=state.data[kind].slice(),token=++prospectiveToken29,last=rows.at(-1),next=last[0]+1,date=nextDate29(last),list=(state.prospective29||[]).map((r,i)=>({r,i})).filter(x=>x.r?.payload?.kind===kind);
 prospectiveView29=null;$('prospectiveReport29').innerHTML='';$('prospectiveGraph29').innerHTML='';$('receiptHash29').value='';$('receiptCheck29').textContent='';
 $('prospectiveNext29').textContent='다음 연구 회차 '+next+'회 · 예정일 '+date+' · 엔진 '+engine29;
 $('lockProspective29').disabled=prospectiveBusy29||list.some(x=>x.r.payload.round===next)||Date.now()>=cutoff29(date);
 $('prospectiveStatus29').textContent='기록 무결성 확인 중…';$('prospectiveHistory29').innerHTML='';
 let counts=new Map();for(let x of list){let n=x.r.payload.round;counts.set(n,(counts.get(n)||0)+1)}
 let items=[],evaluated=[];
 for(let x of list){
  if(token!==prospectiveToken29||kind!==k)return;
  let p=x.r.payload,v=await verifyProspective29(x.r,kind,rows);
  if(counts.get(p.round)>1)v={status:'중복 회차 — 평가 제외',valid:false};
  let e=null;if(v.valid&&v.row){try{e=evaluateProspective29(p,v.row);evaluated.push({round:p.round,date:p.date,eval:e})}catch(err){v={status:'평가 오류: '+err.message,valid:false}}}
  items.push({x,v,e})
 }
 if(token!==prospectiveToken29||kind!==k)return;
 evaluated.sort((a,b)=>a.round-b.round);
 prospectiveView29={kind,evaluated};
 let legacy=(state.future22||[]).filter(x=>x.kind===kind).length,invalid=items.filter(x=>!x.v.valid).length,pending=items.length-invalid-evaluated.length;
 $('prospectiveStatus29').textContent='새 프로토콜 기록 '+items.length+'회 · 평가 완료 '+evaluated.length+'회 · 대기 '+pending+'회 · 제외 '+invalid+'회 · 기존 미래 모의기록 '+legacy+'건 (별도 보존)';
 $('prospectiveHistory29').innerHTML=items.slice().reverse().map(({x,v,e})=>{let p=x.r.payload;return '<details><summary>'+escape24(p.round)+'회 · '+escape24(p.date)+' · '+escape24(v.status)+'</summary><p>확정 시각(UTC): '+escape24(p.created)+'</p><p>SHA-256: <code style="overflow-wrap:anywhere">'+escape24(x.r.hash)+'</code></p><button onclick="receiptProspective29('+x.i+')">해시 영수증 다운로드</button>'+(e?'<div class="scroll"><table><tr><th>모델</th><th>4개 이상 조합</th><th>5개 이상 조합</th><th>일치 합계</th></tr>'+e.map((m,i)=>'<tr><td>'+names[i]+'</td><td>'+m.metrics[0].tickets+'</td><td>'+m.metrics[1].tickets+'</td><td>'+m.match+'</td></tr>').join('')+'</table></div>':'')+'</details>'}).join('')||'아직 사전 확정 기록이 없습니다.';
 renderReport29()
}
function renderReport29(){
 let z=prospectiveView29;if(!z||z.kind!==k)return;let a=z.evaluated,t=Number($('prospectiveThreshold29').value)===5?1:0,i=Number($('prospectiveModel29').value)||0,period=$('prospectivePeriod29').value,group=new Map();
 for(let e of a){let key=period==='week'?e.round+'회 · '+e.date:period==='year'?e.date.slice(0,4):e.date.slice(0,7);if(!group.has(key))group.set(key,[]);group.get(key).push(e)}
 function f(x){return x.toFixed(4)}
 $('prospectiveReport29').innerHTML='<h3>누적 '+(t+4)+'개 이상 실증 평가</h3><p>검증된 로컬 기록 '+a.length+'회 · 기존 기록과 구분 · 동일 조건의 12번 무작위 비교군 포함</p><div class="scroll"><table><tr><th>모델 (고정 순서)</th><th>실제 적중 회차</th><th>조건부 기대 회차</th><th>실제 적중 조합</th><th>기대 적중 조합</th><th>조합당 평균 일치</th></tr>'+names.map((n,j)=>{let v=sumProspective29(a,j,t);return '<tr><td>'+String(j+1).padStart(2,'0')+'. '+n+'</td><td>'+v.actual+'</td><td>'+f(v.expected)+'</td><td>'+v.tickets+'</td><td>'+f(v.expectedTickets)+'</td><td>'+(v.count?f(v.match/v.count):'—')+'</td></tr>'}).join('')+'</table></div><h3>'+names[i]+' · '+(period==='week'?'회차별':period==='year'?'연간':'월간')+' 연구보고서</h3><div class="scroll"><table><tr><th>기간</th><th>평가 회차</th><th>실제 적중 회차</th><th>기대 회차</th><th>무작위 모델 적중</th></tr>'+([...group].map(([key,arr])=>{let v=sumProspective29(arr,i,t),b=sumProspective29(arr,11,t);return '<tr><td>'+escape24(key)+'</td><td>'+v.n+'</td><td>'+v.actual+'</td><td>'+f(v.expected)+'</td><td>'+b.actual+'</td></tr>'}).join('')||'<tr><td colspan="5">검증된 완료 기록 없음</td></tr>')+'</table></div><small>기대 회차는 조합 중 하나 이상이 기준을 충족할 공정 추첨 확률의 합입니다. 4·5개 일치는 희귀 사건이며 통계적 우위 판정이나 구매 권고를 제공하지 않습니다. 사전 기록 누락이나 자료 변경은 해석에 영향을 줍니다.</small>';
 let out=$('prospectiveGraph29');if(!a.length){out.textContent='당첨자료가 등록된 검증 완료 기록부터 누적 그래프가 표시됩니다.';return}
 let actual=0,expected=0,base=0,aa=[0],bb=[0],cc=[0];
 for(let e of a){actual+=e.eval[i].metrics[t].hit;expected+=e.eval[i].metrics[t].q;base+=e.eval[11].metrics[t].hit;aa.push(actual);bb.push(expected);cc.push(base)}
 let hi=Math.max(1,...aa,...bb,...cc)*1.1,X=j=>65+575*j/a.length,Y=x=>215-180*x/hi,pts=v=>v.map((x,j)=>X(j).toFixed(2)+','+Y(x).toFixed(2)).join(' ');
 out.innerHTML='<h3>누적 적중 회차 · '+names[i]+'</h3><svg viewBox="0 0 680 255" style="width:100%;max-height:320px" role="img" aria-label="실제와 조건부 기대 및 무작위 누적 적중"><line x1="65" x2="640" y1="215" y2="215" stroke="#9aa5a0"/><text x="59" y="219" text-anchor="end" font-size="12" fill="currentColor">0</text><text x="59" y="39" text-anchor="end" font-size="12" fill="currentColor">'+hi.toFixed(1)+'</text><polyline points="'+pts(aa)+'" fill="none" stroke="var(--accent)" stroke-width="2"/><polyline points="'+pts(bb)+'" fill="none" stroke="#a06414" stroke-width="2" stroke-dasharray="6 4"/><polyline points="'+pts(cc)+'" fill="none" stroke="#8c659e" stroke-width="2" stroke-dasharray="2 4"/><text x="65" y="237" font-size="12" fill="currentColor">시작</text><text x="640" y="237" text-anchor="end" font-size="12" fill="currentColor">'+a.at(-1).round+'회</text></svg><small>실선: 실제 · 긴 점선: 이론 기대 · 짧은 점선: 무작위 모델 · 가로축은 기록된 평가 순서(누락 회차는 제외됨)</small>'
}
function exportReport29(){
 let z=prospectiveView29;if(!z||z.kind!==k||!z.evaluated.length){alert('평가 완료 기록이 없습니다.');return}
 let t=Number($('prospectiveThreshold29').value)===5?1:0,period=$('prospectivePeriod29').value,group=new Map();
 for(let e of z.evaluated){let key=period==='week'?e.round+'회 '+e.date:period==='year'?e.date.slice(0,4):e.date.slice(0,7);if(!group.has(key))group.set(key,[]);group.get(key).push(e)}
 let csv=[['복권','기간','기준','모델','검증 회차','실제 적중 회차','조건부 기대 회차','실제 적중 조합','기대 적중 조합','무작위 기준 적중 회차','기록 검증 범위']];
 for(let [key,arr] of group)names.forEach((name,i)=>{let v=sumProspective29(arr,i,t),b=sumProspective29(arr,11,t);csv.push([z.kind==='L'?'로또':'연금복권',key,(t+4)+'개 이상',name,v.n,v.actual,v.expected.toFixed(6),v.tickets,v.expectedTickets.toFixed(6),b.actual,'로컬 무결성 검증; 외부 시점 미인증'])});
 let encode=x=>'"'+String(x).replace(/"/g,'""')+'"',url=URL.createObjectURL(new Blob(['\uFEFF'+csv.map(row=>row.map(encode).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='SEED-research-'+z.kind+'-'+period+'-report.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
