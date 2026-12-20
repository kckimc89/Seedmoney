/* MASTER: append-only draw data, source diagnostics, non-destructive backup merge, dashboard. */
const sourceURLs30={L:'https://cashlogy.kr/lotto/excel.csv',P:'https://cashlogy.kr/lotto/pension/excel.csv'};
const sourceFiles30={L:'cashlogy-lotto-all.csv',P:'cashlogy-pension720-all.csv'};
const official30='https://www.dhlottery.co.kr/';
const studyRows30=[['심층 무작위성','extraHistory','research'],['지속성·재현성','persistHistory','persist'],['번호 구성·조합','compositionHistory','composition'],['분포 차이·복합특성','distributionHistory','distribution23'],['모델 종합평가','audit24','audit24'],['모델 안정성','stability25','stability25'],['예측 원리·일치','mechanism26','mechanism26'],['4~5개 집중검증','rare27','rare27'],['조합 확률구조','structure28','structure28']];
const listKeys30=[...studyRows30.map(x=>x[1]),'future22','prospective29','hypothesis24','ledger'];
let updating30=false,dashboardToken30=0;
function todayKST30(now=Date.now()){return new Date(now+9*3600000).toISOString().slice(0,10)}
function validateRow30(r,kind,last,now=Date.now()){
 if(!Array.isArray(r)||r.length!==5||!Number.isInteger(r[0])||r[0]!==last[0]+1||typeof r[1]!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r[1])||Date.parse(r[1])-Date.parse(last[1])!==604800000||r[1]>todayKST30(now))throw Error('회차/날짜 불일치 또는 미래 자료: '+(r?.[0]??''));
 let p=kind==='P';if(!Array.isArray(r[2])||r[2].length!==6||!r[2].every(x=>Number.isInteger(x)&&x>=(p?0:1)&&x<=(p?9:45)))throw Error('당첨번호 형식 오류: '+r[0]);
 if(p){if(typeof r[3]!=='string'||!/^\d{6}$/.test(r[3])||!Number.isInteger(r[4])||r[4]<1||r[4]>5)throw Error('연금 보너스/조 오류: '+r[0])}
 else if(!Number.isInteger(r[3])||r[3]<1||r[3]>45||new Set([...r[2],r[3]]).size!==7||!Array.isArray(r[4])||r[4].length!==5||!r[4].every(x=>Number.isSafeInteger(x)&&x>=0))throw Error('로또 보너스/당첨금 오류: '+r[0]);
 return r
}
function stageRows30(incoming,kind,old,now=Date.now()){
 let next=old.slice(),seen=new Set();
 for(let r of incoming){if(!Array.isArray(r)||!Number.isInteger(r[0])||r[0]<1||seen.has(r[0]))throw Error('회차 형식 오류 또는 중복');seen.add(r[0]);
  if(r[0]<=old.length){if(JSON.stringify(old[r[0]-1])!==JSON.stringify(r))throw Error('기존 자료와 불일치: '+r[0]+'회');continue}
  validateRow30(r,kind,next.at(-1),now);next.push(r)
 }return next
}
function prefixEqual30(a,b){let n=Math.min(a.length,b.length);return a.slice(0,n).every((x,i)=>JSON.stringify(x)===JSON.stringify(b[i]))}
function commitData30(kind,rows){let old=state.data[kind];state.data[kind]=rows;try{save()}catch(e){state.data[kind]=old;throw e}return rows.length-old.length}
function sourceList30(kind){return [
 {label:'캐시로지 직접 CSV',url:sourceURLs30[kind]},
 {label:'GitHub 원본 CSV',url:'https://raw.githubusercontent.com/kckimc89/Seedmoney/HEAD/'+sourceFiles30[kind]},
 {label:'앱 내 제공 CSV',url:'./'+sourceFiles30[kind]}
]}
function error30(e){if(e?.name==='TimeoutError'||e?.name==='AbortError')return '응답 시간 초과';if(e instanceof TypeError||e?.name==='TypeError')return '네트워크·CORS·접근 제한 가능 (브라우저에서 특정 원인 구분 불가)';return String(e?.message||e).slice(0,180)}
async function getCandidate30(kind,source,old){try{let res=await fetch(source.url,{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!res.ok)throw Error('HTTP '+res.status);let t=await res.text();if(!t.trim())throw Error('빈 응답');let rows=parseCSV(t,kind);if(!rows.length)throw Error('회차 없음');let next=stageRows30(rows,kind,old);return {label:source.label,ok:true,last:rows.at(-1)[0],date:rows.at(-1)[1],next}}
 catch(e){return {label:source.label,ok:false,error:error30(e)}}}
async function updateMaster30(){
 if(updating30)return;updating30=true;$('masterUpdate30').disabled=true;$('updateStatus').textContent='자료원 3곳 확인 중…';
 try{
  let results=await Promise.all(['L','P'].map(async kind=>{let old=state.data[kind].slice(),checks=await Promise.all(sourceList30(kind).map(s=>getCandidate30(kind,s,old))),good=checks.filter(x=>x.ok),conflict=good.some((a,i)=>good.slice(i+1).some(b=>!prefixEqual30(a.next,b.next))),added=0,message='';
   if(conflict)message='자료원 신규 회차 불일치 — 자동 추가 보류';
   else if(good.length){let best=good.reduce((a,b)=>a.next.length>=b.next.length?a:b);try{let current=state.data[kind];if(!prefixEqual30(current,best.next))throw Error('동시 등록 자료와 충돌');if(best.next.length>current.length)added=commitData30(kind,best.next);message=added?added+'회 추가 ('+best.label+')':'등록된 회차보다 새 자료 없음';}catch(e){message='등록 보류: '+error30(e)}}
   else message='모든 자료원 확인 실패 — 기존 자료 유지';
   return {kind,added,message,checked:new Date().toISOString(),sources:checks.map(({next,...r})=>r)}
  }));
  let status=state.update30??={};for(let z of results)status[z.kind]=z;try{save()}catch(e){$('updateStatus').textContent='상태 저장 실패: '+error30(e)}
  $('updateStatus').textContent=results.map(z=>(z.kind==='L'?'로또':'연금')+': '+z.message).join(' / ');
  if(results.some(z=>z.added>0))switchK(k);else{summary22();future22();renderProspective29();renderMaster30()}
 }finally{updating30=false;$('masterUpdate30').disabled=false}
}
function exportDataLinks30(){return '<div class="tools"><a href="'+sourceURLs30.L+'" target="_blank" rel="noopener noreferrer">로또 CSV 직접 다운로드</a><a href="'+sourceURLs30.P+'" target="_blank" rel="noopener noreferrer">연금 CSV 직접 다운로드</a><a href="'+official30+'" target="_blank" rel="noopener noreferrer">동행복권 공식 확인</a><button onclick="page(\'data\')">직접 등록</button></div>'}
function renderSources30(){
 let a=['L','P'].map(kind=>{let z=state.update30?.[kind];return '<h3>'+(kind==='L'?'로또':'연금복권')+' · 자료원 기록</h3>'+(z?'<p><small>'+escape24(z.checked)+' UTC · '+escape24(z.message)+'</small></p><div class="scroll"><table><tr><th>자료원</th><th>상태</th></tr>'+z.sources.map(s=>'<tr><td>'+escape24(s.label)+'</td><td>'+escape24(s.ok?s.last+'회 · '+s.date:s.error)+'</td></tr>').join('')+'</table></div>':'<p>아직 확인 기록 없음</p>')}).join('');
 $('masterSources30').innerHTML=a+exportDataLinks30()+'<small>CSV 출처: 캐시로지(cashlogy.kr), CC BY 4.0, 동행복권 공개 자료를 집계한 제3자 자료. 자료원에 접근하지 못해도 기존 기록은 유지됩니다. GitHub 원본은 자동갱신 설정 시 갱신되며 앱 내 제공 CSV는 배포 시점 자료입니다. 공식 자료와 별도로 대조하세요.</small>'
}
async function renderMaster30(){
 let token=++dashboardToken30,kind=k,rows=state.data[kind].slice();
 $('masterCards30').innerHTML=['L','P'].map(x=>{let a=state.data[x],last=a.at(-1),next=nextDate29(last);return '<div class="masterCard30"><b>'+(x==='L'?'로또 6/45':'연금복권 720+')+'</b><strong>'+fmt(last[0])+'회</strong><small>보유 최신 '+escape24(last[1])+' · 다음 예정 '+next+'</small><p>'+ (todayKST30()>next?'다음 추첨일 경과 · 신규 자료 확인 필요':todayKST30()===next?'다음 예정일 당일 · 발표 후 확인':'다음 추첨일 전')+'</p></div>'}).join('');
 renderSources30();
 let studies=studyRows30.map(([label,key,page])=>{let a=(state[key]||[]).filter(z=>z.kind===kind),z=a.at(-1);return '<tr><td><button onclick="page(\''+page+'\')">'+label+'</button></td><td>'+a.length+'</td><td>'+(z?escape24(String(z.last??z.n??'—')):'—')+'</td><td>'+(a.length?'저장된 연구':'미저장')+'</td></tr>'}).join('');
 $('masterStudies30').innerHTML='<div class="scroll"><table><tr><th>연구실</th><th>저장 건수</th><th>최근 기록 기준 회차/수</th><th>상태</th></tr>'+studies+'</table></div><small>미저장은 연구 미실행과 동일하지 않습니다. 검정 완료 기록은 예측 우위 입증을 의미하지 않습니다.</small>';
 let records=(state.prospective29||[]).filter(r=>r?.payload?.kind===kind);$('masterFuture30').textContent='사전 기록 '+records.length+'건 · 무결성 확인 중…';
 let seen=new Map(),pending=0,done=0,invalid=0;for(let r of records)seen.set(r.payload.round,(seen.get(r.payload.round)||0)+1);
 for(let r of records){let v=await verifyProspective29(r,kind,rows);if(token!==dashboardToken30||kind!==k)return;if(!v.valid||seen.get(r.payload.round)>1)invalid++;else if(v.row)done++;else pending++}
 if(token!==dashboardToken30||kind!==k)return;$('masterFuture30').textContent='사전 기록 '+records.length+'건 · 평가 완료 '+done+'건 · 결과 대기 '+pending+'건 · 제외 '+invalid+'건 (로컬 검증)';
 $('masterBackup30').textContent='최근 백업 생성: '+(state.backup30?.created||'기록 없음')+' · 저장된 자료는 이 브라우저에 보존됩니다.';
}
function mergeBackup30(current,incoming,now=Date.now()){
 if(!incoming||!incoming.data||!['L','P'].every(x=>Array.isArray(incoming.data[x])&&incoming.data[x].length>=ORIGINAL[x].length&&prefixEqual30(ORIGINAL[x],incoming.data[x]))||!Array.isArray(incoming.ledger)||typeof incoming.note!=='string')throw Error('백업 형식 또는 원본 자료 불일치');
 for(let key of listKeys30)if(incoming[key]!==undefined&&(!Array.isArray(incoming[key])||!incoming[key].every(v=>v&&typeof v==='object'&&!Array.isArray(v))))throw Error('백업 연구기록 형식 오류: '+key);
 let next=structuredClone(current);for(let kind of ['L','P']){let a=current.data[kind],b=incoming.data[kind];if(!prefixEqual30(a,b))throw Error('기존 당첨자료 충돌: '+kind);next.data[kind]=stageRows30(b,kind,a,now)}
 for(let key of listKeys30){let a=Array.isArray(next[key])?next[key]:[],b=incoming[key]||[],seen=new Set(a.map(canonical29));for(let v of b){let h=canonical29(v);if(seen.has(h))continue;
  if(key==='prospective29'){if(!v.payload||!v.hash)throw Error('사전 기록 형식 오류');if(a.some(x=>x?.payload?.kind===v.payload.kind&&x.payload.round===v.payload.round))throw Error('사전 확정 기록 충돌 — 복원 중단');}
  a.push(v);seen.add(h)}if(a.length||next[key]!==undefined||incoming[key]!==undefined)next[key]=a}
 if(incoming.note&&incoming.note!==next.note&&!next.note.includes(incoming.note))next.note=next.note?next.note+'\n\n[복원된 연구일지]\n'+incoming.note:incoming.note;
 return next
}
function backupMaster30(){try{let old=state.backup30,oldNote=state.note;state.note=$('note').value;state.backup30={created:new Date().toISOString()};try{save()}catch(e){state.backup30=old;state.note=oldNote;throw e}let a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.href=url;a.download='seed-backup-'+todayKST30()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);renderMaster30()}catch(e){alert(error30(e))}}
async function restoreMaster30(){let input=$('restore');try{let s=JSON.parse(await input.files[0].text()),merged=mergeBackup30(state,s);if(!confirm('현재 기록을 삭제하지 않고 백업의 신규 자료·연구기록을 합칠까요? 충돌 시 추가하지 않습니다.'))return;let old=state;state=merged;try{save()}catch(e){state=old;throw e} $('note').value=state.note;switchK(k);alert('병합 복원 완료')}catch(e){alert('복원 실패: '+error30(e))}finally{input.value=''}}
