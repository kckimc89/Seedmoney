/* V2.8: descriptive joint probability structure for fixed historical portfolios.
   No generation, optimization, or recommendation of new combinations. */
const structureVersion28='2.8 / 엔진 1.3';
let structureToken28=0,structureResult28=null;
function overlap28(a,b,kind){return kind==='L'?a.filter(x=>b.includes(x)).length:a.filter((x,i)=>x===b[i]).length}
function portfolioShape28(picks,kind){
 let count=picks.length,d=kind==='L'?45:60,freq=Array(d).fill(0),hist=Array(7).fill(0),matrix=Array.from({length:count},()=>Array(count).fill(0)),suffix4=new Set(),suffix5=new Set();
 picks.forEach((a,i)=>{a.forEach((x,j)=>freq[kind==='L'?x-1:j*10+x]++);matrix[i][i]=6;suffix4.add(a.slice(-4).join(''));suffix5.add(a.slice(-5).join(''));for(let j=0;j<i;j++){let v=overlap28(a,picks[j],kind);hist[v]++;matrix[i][j]=matrix[j][i]=v}});
 return {covered:freq.filter(x=>x>0).length,spread:Math.sqrt(freq.reduce((s,x)=>s+(x-6*count/d)**2,0)/d),hist,matrix,suffix4:suffix4.size,suffix5:suffix5.size}
}
function blankShape28(count){return {covered:0,spread:0,hist:Array(7).fill(0),matrix:Array.from({length:count},()=>Array(count).fill(0)),suffix4:0,suffix5:0}}
function addShape28(a,b){a.covered+=b.covered;a.spread+=b.spread;a.suffix4+=b.suffix4;a.suffix5+=b.suffix5;for(let i=0;i<7;i++)a.hist[i]+=b.hist[i];for(let i=0;i<a.matrix.length;i++)for(let j=0;j<a.matrix.length;j++)a.matrix[i][j]+=b.matrix[i][j]}
function avgShape28(a,n){return {covered:a.covered/n,spread:a.spread/n,hist:a.hist,matrix:a.matrix.map(r=>r.map(x=>x/n)),suffix4:a.suffix4/n,suffix5:a.suffix5/n}}
function statsJoint28(d,count,p){let mean=d.reduce((s,x,i)=>s+i*x,0),m2=d.reduce((s,x,i)=>s+i*i*x,0),pair=d.reduce((s,x,i)=>s+i*(i-1)*x,0)/(count*(count-1));return {any:d.slice(1).reduce((s,x)=>s+x,0),multi:d.slice(2).reduce((s,x)=>s+x,0),mean,variance:Math.max(0,m2-mean*mean),pair,cov:pair-p*p,corr:(pair-p*p)/(p*(1-p))}}
function fairOne28(kind,r){if(kind==='P')return Array.from({length:6},()=>Math.floor(r()*10));let a=[];while(a.length<6){let x=1+Math.floor(r()*45);if(!a.includes(x))a.push(x)}return a}
function hitCounts28(picks,draw,kind){let a=0,b=0;if(kind==='L'){let present=new Uint8Array(46);for(let x of draw)present[x]=1;for(let p of picks){let s=0;for(let x of p)s+=present[x];a+=Number(s>=4);b+=Number(s>=5)}}else for(let p of picks){let s=0;while(s<6&&p[5-s]===draw[5-s])s++;a+=Number(s>=4);b+=Number(s>=5)}return [a,b]}
function resetStructure28(){structureToken28++;structureResult28=null;$('saveStructure28').disabled=true;$('structureOut28').textContent='';$('structureDetail28').innerHTML='';historyStructure28()}
function stopStructure28(){resetStructure28();$('structureOut28').textContent='중단됨'}
function initStructure28(){$('structureModel28').innerHTML=names.map((n,i)=>'<option value="'+i+'">'+String(i+1).padStart(2,'0')+'. '+n+'</option>').join('')}
async function runStructure28(){
 let kind=k,rows=state.data[kind].slice(),count=kind==='L'?10:5,mode=$('structurePeriod28').value,B=Number($('structureB28').value),end=rows.length,start=mode==='all'?30:Math.max(30,end-Number(mode)),n=end-start,token=++structureToken28;
 structureResult28=null;$('saveStructure28').disabled=true;$('structureDetail28').innerHTML='';
 if(n<=0||![10000,50000,100000].includes(B)||!['100','300','all'].includes(mode)){$('structureOut28').textContent='자료나 설정 확인';return}
 $('structureOut28').textContent='과거 자료에서 고정 모델 조합 불러오는 중…';await new Promise(r=>setTimeout(r,30));
 try{
  if(token!==structureToken28)return;
  let all=backtest(rows,kind,start,end),models=[],prob=probabilities26(kind),p=[prob.slice(4).reduce((a,b)=>a+b,0),prob.slice(5).reduce((a,b)=>a+b,0)];
  for(let i=0;i<all.length;i++){
   let shape=blankShape28(count),d=[Array(count+1).fill(0),Array(count+1).fill(0)],observed=[Array(count+1).fill(0),Array(count+1).fill(0)];
   for(let j=0;j<n;j++){
    let h=all[i].history[j];addShape28(shape,portfolioShape28(h.picks,kind));
    let hits=hitCounts28(h.picks,rows[start+j][2],kind);
    for(let t=0;t<2;t++){let x=distributionRare27(h.picks,kind,t+4);x.forEach((v,m)=>d[t][m]+=v);observed[t][hits[t]]++}
    if(j%50===0){$('structureOut28').textContent='정확한 공동확률 · 모델 '+(i+1)+'/12 · '+(j+1)+'/'+n;await new Promise(r=>setTimeout(r,0));if(token!==structureToken28||kind!==k)return}
   }
   models.push({shape:avgShape28(shape,n),exact:d.map(a=>a.map(x=>x/n)),observed,sim:[Array(count+1).fill(0),Array(count+1).fill(0)]})
  }
  // Independent fair draws on random historical portfolio indices, shared by all models.
  // This estimates a mixture over fixed historical portfolios, not a re-trained model.
  let r=auditRng24(0x28cc17);
  for(let b=0;b<B;b++){
   let j=Math.floor(r()*n),draw=fairOne28(kind,r);
   for(let i=0;i<models.length;i++){let m=hitCounts28(all[i].history[j].picks,draw,kind);models[i].sim[0][m[0]]++;models[i].sim[1][m[1]]++}
   if(b%1000===0){$('structureOut28').textContent='독립 공정 추첨 '+(b+1)+'/'+fmt(B);await new Promise(r=>setTimeout(r,0));if(token!==structureToken28||kind!==k)return}
  }
  if(token!==structureToken28||kind!==k)return;
  structureResult28={kind,B,mode,version:structureVersion28,start:rows[start][0],last:rows[end-1][0],sourceLast:rows.at(-1)[0],date:new Date().toISOString(),n,count,p,models};
  renderStructure28();$('saveStructure28').disabled=false
 }catch(e){$('structureOut28').textContent='계산 오류: '+e.message}
}
function percent28(x){return (100*x).toFixed(6)+'%'}
function structureHTML28(z,threshold){
 let t=threshold===5?1:0,p=z.p[t],count=z.count,n=z.n,pairCount=count*(count-1)/2,f=x=>x.toFixed(3),ind=1-(1-p)**count;
 return '<p>'+z.start+'~'+z.last+'회 · '+n+'회 · '+count+'조합/모델 · 독립 공정 추첨 '+fmt(z.B)+'회</p><p><b>단일 조합 '+threshold+'개 이상 일치 확률 '+percent28(p)+'</b> · 가상의 독립 조합 '+count+'개 기준 한 조합 이상 '+percent28(ind)+'</p><div class="scroll"><table><tr><th>모델 (고정 순서)</th><th>평균 '+(z.kind==='L'?'고유 번호 수':'고유 자리-숫자 수')+'</th><th>번호 빈도 표준편차*</th><th>쌍 평균 일치</th><th>한 조합 이상 정확 확률</th><th>두 조합 이상 정확 확률</th><th>조합 적중 기대 수</th><th>적중 수 분산</th><th>쌍 적중 상관</th><th>공정 추첨 관측 확률</th></tr>'+z.models.map((m,i)=>{let a=statsJoint28(m.exact[t],count,p);return '<tr><td>'+String(i+1).padStart(2,'0')+'. '+names[i]+'</td><td>'+f(m.shape.covered)+'</td><td>'+f(m.shape.spread)+'</td><td>'+f(m.shape.hist.reduce((s,v,j)=>s+v*j,0)/(pairCount*n))+'</td><td>'+percent28(a.any)+'</td><td>'+percent28(a.multi)+'</td><td>'+a.mean.toFixed(6)+'</td><td>'+a.variance.toFixed(6)+'</td><td>'+a.corr.toFixed(6)+'</td><td>'+percent28(m.sim[t].slice(1).reduce((s,v)=>s+v,0)/z.B)+'</td></tr>'}).join('')+'</table></div><small>* 번호 빈도 표준편차는 조합 내 번호 또는 자리-숫자 출현 횟수의 표준편차를 회차별 평균한 값입니다. 연금의 쌍 일치는 동일 자리의 숫자 일치이고, 적중은 끝자리 연속 일치입니다. 정확 확률은 각 회차의 중복 전체를 반영한 공정 추첨 확률을 동일 가중 평균합니다. 공정 추첨은 과거 고정 조합 중 무작위 회차를 선택하고 독립적인 가상 당첨번호를 뽑아 비교한 것으로 모델 재학습이나 미래검증이 아닙니다. 희귀 확률은 반복 수가 적으면 크게 흔들립니다. 조합 구조를 비교하는 기술통계이며 최적 조합·구매 권고를 제공하지 않습니다.</small>'
}
function renderStructure28(){let z=structureResult28;if(!z||z.kind!==k)return;$('structureOut28').innerHTML=structureHTML28(z,Number($('structureThreshold28').value));detailStructure28()}
function detailStructure28(){
 let z=structureResult28;if(!z||z.kind!==k)return;
 let t=Number($('structureThreshold28').value)===5?1:0,i=Number($('structureModel28').value)||0,m=z.models[i],p=z.p[t],d=m.exact[t],count=z.count,out=$('structureDetail28'),stats=statsJoint28(d,count,p),f=x=>x.toFixed(3);
 let pair=m.shape.hist.reduce((a,b)=>a+b,0),singleTable='<h3>동시에 기준을 충족한 조합 수의 분포</h3><div class="scroll"><table><tr><th>적중 조합 수</th><th>이론 정확 확률</th><th>과거 관측 회차</th><th>공정 추첨 관측 수</th></tr>'+d.map((x,j)=>'<tr><td>'+j+'개</td><td>'+percent28(x)+'</td><td>'+m.observed[t][j]+'</td><td>'+fmt(m.sim[t][j])+'</td></tr>').join('')+'</table></div>';
 let overlapTable='<h3>조합 쌍 일치 분포</h3><div class="scroll"><table><tr>'+m.shape.hist.map((_,j)=>'<th>'+j+'개</th>').join('')+'</tr><tr>'+m.shape.hist.map(v=>'<td>'+fmt(v)+' ('+((v/pair)*100).toFixed(1)+'%)</td>').join('')+'</tr></table></div>';
 let matrix='<h3>조합 쌍 평균 일치 행렬</h3><div class="scroll"><table><tr><th>조합</th>'+Array.from({length:count},(_,j)=>'<th>'+(j+1)+'</th>').join('')+'</tr>'+m.shape.matrix.map((a,j)=>'<tr><td>'+(j+1)+'</td>'+a.map((x,l)=>'<td style="background:rgba(30,90,120,'+(j===l?0:Math.min(.28,x*.1)).toFixed(3)+')">'+(j===l?'—':f(x))+'</td>').join('')+'</tr>').join('')+'</table></div><small>조합 번호는 각 회차 모델 내부의 생성 순서이며, 같은 숫자 조합을 뜻하지 않습니다.</small>';
 out.innerHTML='<h2>'+names[i]+' · '+(t+4)+'개 이상 세부 연구</h2><p>한 조합 이상 '+percent28(stats.any)+' · 두 조합 이상 '+percent28(stats.multi)+' · 기대 적중수 '+stats.mean.toFixed(6)+(z.kind==='P'?' · 끝 4자리 고유 수 '+f(m.shape.suffix4)+' · 끝 5자리 고유 수 '+f(m.shape.suffix5):'')+'</p>'+singleTable+overlapTable+matrix
}
function historyStructure28(){let a=(state.structure28||[]).filter(x=>x.kind===k);$('structureHistory28').innerHTML=a.slice().reverse().map(z=>'<details><summary>'+escape24(z.start)+'~'+escape24(z.last)+'회 · '+fmt(z.B)+'회 추첨 · '+escape24(z.date.slice(0,10))+'</summary>'+structureHTML28(z,z.threshold||4)+'</details>').join('')||'저장 기록 없음'}
function saveStructure28(){let z=structureResult28;if(!z||z.kind!==k)return;let a=state.structure28??=[];if(a.some(x=>x.kind===z.kind&&x.start===z.start&&x.last===z.last&&x.B===z.B&&x.version===z.version)){alert('동일 검증 결과가 이미 저장되었습니다.');return}a.push({...z,threshold:Number($('structureThreshold28').value)});try{save()}catch(e){a.pop();alert('저장 실패: '+e.message);return}historyStructure28();summary22();$('saveStructure28').disabled=true}
