/* V2.6: fixed diagnostic hypotheses on real and independent fair histories.
   No ticket-generation or model-selection changes. */
const mechanismVersion26='2.6 / 엔진 1.3';
const features26=['출현 간격(경과 회차)','두 번호 동시 출현','세 번호 동시 출현','직전 회차 일치','최근 30회 빈도','최근 100회 빈도','최근 200회 빈도'];
let mechanismToken26=0,mechanismResult26=null;
function featureStats26(draws,kind){
 const p=kind==='P',d=p?60:45,w=200,q=p?.1:6/45,ids=draws.map(a=>a.map((x,j)=>p?j*10+x:x-1).sort((a,b)=>a-b)),n=ids.length-w;
 if(n<=0)throw Error('201회 이상 자료가 필요합니다.');
 let c30=new Int32Array(d),c100=new Int32Array(d),c200=new Int32Array(d),last=new Int32Array(d).fill(-1),pair=new Uint16Array(d*d),triple=new Uint16Array(d*d*d),scores=Array(7).fill(0),parts=Array.from({length:7},()=>[0,0,0]),counts=[0,0,0];
 const pairDen=p?1500:990,tripleDen=p?20000:14190;
 function change(a,delta){for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){let key=a[i]*d+a[j];pair[key]+=delta;for(let l=j+1;l<6;l++)triple[key*d+a[l]]+=delta}}
 for(let t=0;t<ids.length;t++){
  let a=ids[t];
  if(t>=w){
   let age=0,allAge=0,ps=0,ts=0,over=0,f30=0,f100=0,f200=0;
   for(let j=0;j<d;j++)allAge+=Math.min(w,t-1-last[j]);
   for(let i=0;i<6;i++){
    let x=a[i];age+=Math.min(w,t-1-last[x]);over+=+ids[t-1].includes(x);f30+=c30[x];f100+=c100[x];f200+=c200[x];
    for(let j=i+1;j<6;j++){let key=x*d+a[j];ps+=pair[key];for(let l=j+1;l<6;l++)ts+=triple[key*d+a[l]]}
   }
   let v=[age/6-allAge/d,ps/15-w*15/pairDen,ts/20-w*20/tripleDen,over-6*q,f30/6-30*q,f100/6-100*q,f200/6-200*q],part=Math.min(2,Math.floor(3*(t-w)/n));
   counts[part]++;v.forEach((x,i)=>{scores[i]+=x;parts[i][part]+=x});
  }
  if(t>=30)for(let x of ids[t-30])c30[x]--;
  if(t>=100)for(let x of ids[t-100])c100[x]--;
  if(t>=w){for(let x of ids[t-w])c200[x]--;change(ids[t-w],-1)}
  for(let x of a){c30[x]++;c100[x]++;c200[x]++;last[x]=t}change(a,1)
 }
 return {mean:scores.map(x=>x/n),parts:parts.map(a=>a.map((x,i)=>counts[i]?x/counts[i]:null)),n}
}
function fairHistory26(n,kind,r){
 return Array.from({length:n},()=>{if(kind==='P')return Array.from({length:6},()=>Math.floor(r()*10));let a=[];while(a.length<6){let x=1+Math.floor(r()*45);if(!a.includes(x))a.push(x)}return a.sort((a,b)=>a-b)})
}
function probabilities26(kind){let a=[];for(let m=0;m<=6;m++)a.push(kind==='L'?combinations25(6,m)*combinations25(39,6-m)/8145060:m===6?1e-6:.9*10**(-m));return a}
function highHits26(rows,kind,start,end){
 let p=probabilities26(kind),count=kind==='L'?10:5,n=end-start,den=n*count,all=backtest(rows,kind,start,end);
 return {start:rows[start][0],last:rows[end-1][0],n,count,p,expected:p.map(x=>x*den),models:all.map(v=>{let hist=Array(7).fill(0),round4=0;for(let j=0;j<n;j++){let hit=false;for(let a of v.history[j].picks){let m=result(a,rows[start+j],kind)[2];hist[m]++;hit||=m>=4}round4+=+hit}return {hist,round4,mean:v.match/den}})}
}
async function runMechanism26(){
 let kind=k,rows=state.data[kind].slice(),B=Number($('mechanismB26').value),token=++mechanismToken26;mechanismResult26=null;$('saveMechanism26').disabled=true;
 if(rows.length<201||![199,499,999].includes(B)){$('mechanismOut26').textContent='자료 또는 설정 확인';return}
 $('mechanismOut26').textContent='실제 자료와 4개 이상 일치 기록 계산 중…';await new Promise(r=>setTimeout(r,30));
 try{
  if(token!==mechanismToken26)return;
  let draws=rows.map(r=>r[2]),obs=featureStats26(draws,kind),high=highHits26(rows,kind,30,rows.length),sims=features26.map(()=>[]),r=auditRng24(0x26b41);
  for(let b=0;b<B;b++){
   if(token!==mechanismToken26||kind!==k)return;
   let z=featureStats26(fairHistory26(draws.length,kind,r),kind);
   z.mean.forEach((x,i)=>sims[i].push(x));
   if(b%5===0){$('mechanismOut26').textContent='가상 추첨 자료 독립 재계산 '+(b+1)+'/'+B;await new Promise(r=>setTimeout(r,0))}
  }
  if(token!==mechanismToken26||kind!==k)return;
  let results=obs.mean.map((x,i)=>{let s=sims[i],p=(1+s.filter(v=>Math.abs(v)>=Math.abs(x)-1e-12).length)/(B+1);return {obs:x,parts:obs.parts[i],sim:auditStats24(s),p,adj:Math.min(1,p*features26.length)}});
  mechanismResult26={kind,B,version:mechanismVersion26,date:new Date().toISOString(),start:rows[200][0],last:rows.at(-1)[0],n:obs.n,results,high};
  $('mechanismOut26').innerHTML=mechanismHTML26(mechanismResult26);$('saveMechanism26').disabled=false
 }catch(e){$('mechanismOut26').textContent='계산 오류: '+e.message}
}
function mechanismHTML26(z){
 let f=x=>x===null?'—':x.toFixed(4),h=z.high,den=h.n*h.count,total4=a=>a.slice(4).reduce((s,x)=>s+x,0),p=h.p,match=z.kind==='L'?'본번호':'끝자리 연속',sig=z.results.filter(v=>v.adj<=.05).length;
 return '<h3>1. 특성 검증: 실제 자료와 공정 추첨 가상자료</h3><p>'+z.start+'~'+z.last+'회 · '+z.n+'회 평가 (최초 200회 공통 학습) · 독립 가상 이력 '+z.B+'개</p><p><b>7개 가설 중 보정 후 유의 '+sig+'개</b></p><div class="scroll"><table><tr><th>특성 (관측 − 이론)</th><th>실제 평균</th><th>전/중/후</th><th>가상 평균</th><th>가상 5~95%</th><th>양측 p값</th><th>보정 p값</th></tr>'+z.results.map((v,i)=>'<tr><td>'+features26[i]+'</td><td>'+f(v.obs)+'</td><td>'+v.parts.map(f).join(' / ')+'</td><td>'+f(v.sim.mean)+'</td><td>'+f(v.sim.low)+' ~ '+f(v.sim.high)+'</td><td>'+f(v.p)+'</td><td>'+f(v.adj)+'</td></tr>').join('')+'</table></div><small>매 회차 이전 200회 안의 특성을 재계산합니다. 최근 30/100/200회 빈도는 해당 학습창만 사용합니다. 가상 이력도 처음부터 같은 절차로 학습합니다. 7개 양측 검정 Bonferroni 보정이며, 과거 탐색 및 반복 검정 전체에 대한 보정은 아닙니다. 번호 간 동시 출현은 같은 회차의 과거 빈도 특성이고 실제 예측 모델의 우위를 뜻하지 않습니다.</small><h3>2. 4개·5개 이상 일치 연구 ('+match+')</h3><p>'+h.start+'~'+h.last+'회 · 모델당 '+fmt(den)+'개 모의 조합 · 최초 30회 학습 이후 기존 12개 모델 그대로 평가</p><div class="scroll"><table><tr><th>구분</th><th>정확히 4개</th><th>정확히 5개</th><th>정확히 6개</th><th>4개 이상</th><th>4개 이상 일치 회차</th><th>조합당 평균 일치</th></tr><tr><td>이론 기대 조합 수</td><td>'+h.expected[4].toFixed(3)+'</td><td>'+h.expected[5].toFixed(3)+'</td><td>'+h.expected[6].toFixed(3)+'</td><td>'+total4(h.expected).toFixed(3)+'</td><td>—</td><td>'+theoryMean25(z.kind).toFixed(4)+'</td></tr>'+h.models.map((v,i)=>'<tr><td>'+String(i+1).padStart(2,'0')+'. '+names[i]+'</td><td>'+v.hist[4]+'</td><td>'+v.hist[5]+'</td><td>'+v.hist[6]+'</td><td>'+total4(v.hist)+'</td><td>'+v.round4+'</td><td>'+f(v.mean)+'</td></tr>').join('')+'</table></div><p>공정 추첨에서 단일 조합의 4개 이상 일치 확률: '+(100*total4(p)).toFixed(6)+'% (약 1/'+fmt(Math.round(1/total4(p)))+')</p><small>기대값은 조합 수 기준이며 회차별 조합의 중복 의존성을 고려한 적중 회차 확률이 아닙니다. 4·5·6개 사건은 희귀하고, 실제 횟수는 기술통계입니다. 이 표의 숫자로 모델을 선택하거나 구입을 권고하지 않습니다. 기존 V2.5 검정은 평균 일치 기준이며 희귀 적중의 유의성 검정이 아닙니다.</small>'
}
function stopMechanism26(){mechanismToken26++;mechanismResult26=null;$('saveMechanism26').disabled=true;$('mechanismOut26').textContent='중단됨'}
function resetMechanism26(){mechanismToken26++;mechanismResult26=null;$('saveMechanism26').disabled=true;$('mechanismOut26').textContent='';historyMechanism26()}
function historyMechanism26(){let a=(state.mechanism26||[]).filter(x=>x.kind===k);$('mechanismHistory26').innerHTML=a.slice().reverse().map(z=>'<details><summary>'+escape24(z.last)+'회까지 · '+escape24(z.B)+'개 가상 이력 · '+escape24(z.date.slice(0,10))+'</summary>'+mechanismHTML26(z)+'</details>').join('')||'저장 기록 없음'}
function saveMechanism26(){let z=mechanismResult26;if(!z||z.kind!==k)return;let a=state.mechanism26??=[];if(a.some(x=>x.kind===z.kind&&x.last===z.last&&x.B===z.B&&x.version===z.version)){alert('동일 검증 결과가 이미 저장되었습니다.');return}a.push(z);try{save()}catch(e){a.pop();alert('저장 실패: '+e.message);return}historyMechanism26();summary22();$('saveMechanism26').disabled=true}
