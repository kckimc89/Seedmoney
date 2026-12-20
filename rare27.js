/* Exact conditional distribution of simultaneous >=4/5 matches, including overlapping tickets.
  A draw with m successful tickets appears in C(m,2) pair intersections.
  Counting pair intersections avoids enumerating the entire 8,145,060 draw space. */
const rareVersion27='2.7 / 엔진 1.3',rareLambda27=[.125,.25,.5,1,1.5,2];
let rareToken27=0,rareResult27=null;
function maskSubsets27(a,n){if(n<0||n>a.length)return [];let out=[];function visit(i,left,sum){if(!left){out.push(sum);return}for(let j=i;j<=a.length-left;j++)visit(j+1,left-1,sum+2**(a[j]-1))}visit(0,n,0);return out}
function pairOutcomes27(a,b,threshold,cb){
 const c=a.filter(x=>b.includes(x));if(c.length<2*threshold-6)return;
 const u=a.filter(x=>!b.includes(x)),v=b.filter(x=>!a.includes(x)),other=Array.from({length:45},(_,i)=>i+1).filter(x=>!a.includes(x)&&!b.includes(x));
 let groups=[c,u,v,other],memo=groups.map(()=>[]);
 function masks(g,n){return memo[g][n]??=maskSubsets27(groups[g],n)}
 for(let i=0;i<=c.length;i++)for(let j=Math.max(0,threshold-i);j<=Math.min(u.length,6-i);j++)for(let k=Math.max(0,threshold-i);k<=Math.min(v.length,6-i-j);k++){
  let l=6-i-j-k;if(l<0||l>other.length)continue;
  for(let x of masks(0,i))for(let y of masks(1,j))for(let z of masks(2,k))for(let w of masks(3,l))cb(x+y+z+w)
 }
}
function distributionRare27(picks,kind,threshold){
 let count=picks.length,dist=Array(count+1).fill(0);
 if(kind==='P'){
  let suffix=new Map();for(let a of picks){let s=a.slice(-threshold).join('');suffix.set(s,(suffix.get(s)||0)+1)}
  for(let m of suffix.values())dist[m]+=10**(-threshold);
  dist[0]=1-suffix.size*10**(-threshold);return dist
 }
 let N=8145060,one=0;for(let m=threshold;m<=6;m++)one+=combinations25(6,m)*combinations25(39,6-m);
 let collisions=new Map();
 for(let i=0;i<count;i++)for(let j=i+1;j<count;j++)pairOutcomes27(picks[i],picks[j],threshold,key=>collisions.set(key,(collisions.get(key)||0)+1));
 let singles=count*one;
 for(let pairs of collisions.values()){
  let m=Math.round((1+Math.sqrt(1+8*pairs))/2);
  if(m*(m-1)/2!==pairs||m>count)throw Error('중복 조합 계수 오류');
  dist[m]++;singles-=m
 }
 if(singles<0)throw Error('단일 적중 계수 오류');
 dist[1]=singles;dist[0]=N-dist.slice(1).reduce((a,b)=>a+b,0);return dist.map(x=>x/N)
}
function observedRare27(picks,row,kind,threshold){return picks.reduce((s,a)=>s+Number(result(a,row,kind)[2]>=threshold),0)}
function gapsRare27(values){let prev=-1,gaps=[],maxMiss=0,streak=0;values.forEach((x,i)=>{if(x){if(prev>=0)gaps.push(i-prev);prev=i;streak=0}else{streak++;maxMiss=Math.max(maxMiss,streak)}});return {mean:gaps.length?gaps.reduce((a,b)=>a+b,0)/gaps.length:null,maxMiss,lastWait:prev<0?values.length:values.length-1-prev}}
function movingRare27(a,w){if(a.length<w)return [];let s=a.slice(0,w).reduce((x,y)=>x+y,0),out=[s];for(let i=w;i<a.length;i++){s+=a[i]-a[i-w];out.push(s)}return out}
function rareStop27(){rareToken27++;rareResult27=null;$('saveRare27').disabled=true;$('rareOut27').textContent='중단됨';$('rareGraph27').innerHTML=''}
function rareReset27(){rareToken27++;rareResult27=null;$('saveRare27').disabled=true;$('rareOut27').textContent='';$('rareGraph27').innerHTML='';rareHistory27()}
function rareInit27(){$('rareModel27').innerHTML=names.map((n,i)=>'<option value="'+i+'">'+String(i+1).padStart(2,'0')+'. '+n+'</option>').join('')}
async function runRare27(){
 let kind=k,rows=state.data[kind].slice(),mode=$('rarePeriod27').value,B=Number($('rareB27').value),[start,end]=auditRange24(rows.length,mode),n=end-start,count=kind==='L'?10:5,token=++rareToken27;
 rareResult27=null;$('saveRare27').disabled=true;$('rareGraph27').innerHTML='';
 if(n<=0||![199,999,1999].includes(B)){$('rareOut27').textContent='자료 또는 설정 확인';return}
 $('rareOut27').textContent='기존 12개 모델의 과거 모의 조합 계산 중…';await new Promise(r=>setTimeout(r,30));
 try{
  if(token!==rareToken27)return;
  let all=backtest(rows,kind,start,end),models=[];
  for(let i=0;i<all.length;i++){
   let ms={hist:Array(7).fill(0),metrics:[],mean:all[i].match/(n*count)};
   for(let threshold of [4,5]){
    let r=auditRng24((0x27f0+Math.imul(i+1,2654435761)+threshold*8191)>>>0),sim=new Float64Array(B),simTickets=new Float64Array(B),values=[],probs=[],ticketCounts=[],logs=rareLambda27.map(()=>0),expectedTickets=0;
    for(let j=0;j<n;j++){
     let h=all[i].history[j],row=rows[start+j],d=distributionRare27(h.picks,kind,threshold),q=d.slice(1).reduce((a,b)=>a+b,0),hits=observedRare27(h.picks,row,kind,threshold),y=Number(hits>0);
     if(threshold===4)for(let p of h.picks)ms.hist[result(p,row,kind)[2]]++;
     values.push(y);probs.push(q);ticketCounts.push(hits);
     expectedTickets+=d.reduce((s,x,m)=>s+m*x,0);
     for(let l=0;l<logs.length;l++)logs[l]+=rareLambda27[l]*y-Math.log1p(q*Math.expm1(rareLambda27[l]));
     let c=cdf25(d);
     for(let b=0;b<B;b++){let m=sampleCDF25(c,r);sim[b]+=Number(m>0);simTickets[b]+=m}
     if(j%50===0){$('rareOut27').textContent='정확한 중복 확률 및 모의검증 · '+(i+1)+'/12 모델 · '+threshold+'개 이상 · '+(j+1)+'/'+n+'회';await new Promise(r=>setTimeout(r,0));if(token!==rareToken27||kind!==k)return}
    }
    let total=values.reduce((a,b)=>a+b,0),tickets=ticketCounts.reduce((a,b)=>a+b,0),expect=probs.reduce((a,b)=>a+b,0);
    ms.metrics.push({threshold,values,probs,total,tickets,expect,expectedTickets,gap:gapsRare27(values),sim:auditStats24(Array.from(sim)),simTickets:auditStats24(Array.from(simTickets)),p:pFromLog25(logMeanExp25(logs))})
   }
   models.push(ms)
  }
  if(token!==rareToken27||kind!==k)return;
  const tests=models.flatMap(m=>m.metrics),adj=holm25(tests.map(v=>v.p));tests.forEach((v,i)=>v.adj=adj[i]);
  rareResult27={kind,B,mode,version:rareVersion27,start:rows[start][0],last:rows[end-1][0],sourceLast:rows.at(-1)[0],date:new Date().toISOString(),n,count,models};
  rareRender27();$('saveRare27').disabled=false
 }catch(e){$('rareOut27').textContent='계산 오류: '+e.message}
}
function rareHTML27(z,threshold){
 let t=threshold===5?1:0,n=z.n,tests=z.models.flatMap(m=>m.metrics),sig=tests.filter(v=>v.adj<=.05).length,fp=x=>formatP25(x),f=x=>x.toFixed(2),p=probabilities26(z.kind);
 return '<p>'+z.start+'~'+z.last+'회 · '+n+'회 · 조합 '+fmt(n*z.count)+'개/모델 · 조건부 모의 '+z.B+'회 · '+(z.kind==='L'?'본번호':'끝자리 연속')+' 일치</p><p><b>24개 가설(12모델 × 2기준) 중 Holm 보정 유의 '+sig+'개</b></p><h3>'+threshold+'개 이상 일치 · 회차 기준 검증</h3><div class="scroll"><table><tr><th>모델 (고정 순서)</th><th>적중 조합 수 / 기대</th><th>적중 회차 / 정확 기대</th><th>조건부 모의 5~95% 회차</th><th>p 상계</th><th>Holm 보정</th><th>평균 적중 간격</th><th>최장 미적중</th><th>최근 미적중</th></tr>'+z.models.map((m,i)=>{let v=m.metrics[t];return '<tr><td>'+String(i+1).padStart(2,'0')+'. '+names[i]+'</td><td>'+v.tickets+' / '+f(v.expectedTickets)+'</td><td>'+v.total+' / '+f(v.expect)+'</td><td>'+v.sim.low+'~'+v.sim.high+'</td><td>'+fp(v.p)+'</td><td>'+fp(v.adj)+'</td><td>'+(v.gap.mean===null?'—':f(v.gap.mean)+'회')+'</td><td>'+v.gap.maxMiss+'회</td><td>'+v.gap.lastWait+'회</td></tr>'}).join('')+'</table></div><small>정확 기대 회차는 각 회차의 조합 중 적어도 하나가 기준을 충족할 조건부 확률의 합입니다. 조합 간 모든 중복을 반영합니다. 조건부 모의 범위는 관측 이력에서 생성된 조합을 고정한 참고 분포로, 전체 모델을 가상 이력에서 재학습하지 않습니다. e-검정은 각 회차 조건부 적중 확률로 계산한 보수적 단측 p 상계입니다. 과거 탐색 및 기간 반복 검정은 독립 미래검증이 아닙니다. 평균 간격·미적중 기간은 미래 적중을 예고하지 않습니다.</small><h3>전체 일치 개수 분포 (조합 수)</h3><div class="scroll"><table><tr><th>모델</th>'+p.map((_,i)=>'<th>'+i+'개</th>').join('')+'</tr><tr><td>이론 기대 수</td>'+p.map(x=>'<td>'+f(x*n*z.count)+'</td>').join('')+'</tr>'+z.models.map((m,i)=>'<tr><td>'+String(i+1).padStart(2,'0')+'. '+names[i]+'</td>'+m.hist.map(x=>'<td>'+fmt(x)+'</td>').join('')+'</tr>').join('')+'</table></div><small>전체 일치 분포 표는 조합 단위 기술통계입니다. 구입 또는 모델 선정 권고가 아닙니다.</small>'
}
function rareRender27(){let z=rareResult27;if(!z||z.kind!==k)return;$('rareOut27').innerHTML=rareHTML27(z,Number($('rareThreshold27').value));rareGraph27()}
function rareGraph27(){
 let z=rareResult27;if(!z||z.kind!==k)return;
 let t=Number($('rareThreshold27').value)===5?1:0,w=Number($('rareWindow27').value),i=Number($('rareModel27').value)||0,v=z.models[i].metrics[t],a=movingRare27(v.values,w),b=movingRare27(v.probs,w),out=$('rareGraph27');
 if(!a.length){out.textContent='선택한 이동구간 길이보다 검증 자료가 적습니다.';return}
 let hi=Math.max(1,...a,...b)*1.12,X=j=>65+575*j/Math.max(1,a.length-1),Y=x=>215-180*x/hi,pts=x=>x.map((v,j)=>X(j).toFixed(2)+','+Y(v).toFixed(2)).join(' ');
 out.innerHTML='<h3>'+names[i]+' · '+v.threshold+'개 이상 · '+w+'회 이동 적중 횟수</h3><p>최근 '+w+'회: 실제 '+a.at(-1)+'회 / 조건부 기대 '+b.at(-1).toFixed(2)+'회</p><svg viewBox="0 0 680 255" style="width:100%;max-height:320px" role="img" aria-label="이동 적중 회차와 기대 회차 그래프"><line x1="65" x2="640" y1="215" y2="215" stroke="#9aa5a0"/><text x="59" y="219" text-anchor="end" font-size="12" fill="currentColor">0</text><text x="59" y="39" text-anchor="end" font-size="12" fill="currentColor">'+hi.toFixed(1)+'</text><polyline points="'+pts(a)+'" fill="none" stroke="var(--accent)" stroke-width="2"/><polyline points="'+pts(b)+'" fill="none" stroke="#a06414" stroke-width="2" stroke-dasharray="6 4"/>'+(a.length===1?'<circle cx="65" cy="'+Y(a[0])+'" r="4" fill="var(--accent)"/><circle cx="65" cy="'+Y(b[0])+'" r="3" fill="#a06414"/>':'')+'<text x="65" y="237" font-size="12" fill="currentColor">'+(z.start+w-1)+'회</text><text x="640" y="237" text-anchor="end" font-size="12" fill="currentColor">'+z.last+'회</text></svg><small>실선: 실제 적중 회차 · 점선: 조건부 기대 회차 · 가로축: 이동구간 마지막 회차. 겹치는 구간은 독립 표본이 아닙니다.</small>'
}
function rareHistory27(){let a=(state.rare27||[]).filter(x=>x.kind===k);$('rareHistory27').innerHTML=a.slice().reverse().map(z=>'<details><summary>'+escape24(z.start)+'~'+escape24(z.last)+'회 · '+escape24(z.B)+'회 모의 · '+escape24(z.date.slice(0,10))+'</summary>'+rareHTML27(z,z.threshold||4)+'</details>').join('')||'저장 기록 없음'}
function rareSave27(){let z=rareResult27;if(!z||z.kind!==k)return;let a=state.rare27??=[];if(a.some(x=>x.kind===z.kind&&x.start===z.start&&x.last===z.last&&x.B===z.B&&x.version===z.version)){alert('동일 검증 결과가 이미 저장되었습니다.');return}a.push({...z,threshold:Number($('rareThreshold27').value)});try{save()}catch(e){a.pop();alert('저장 실패: '+e.message);return}rareHistory27();summary22();$('saveRare27').disabled=true}
