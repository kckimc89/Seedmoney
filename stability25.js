/* V2.5: conditional fair-draw distributions and sequential e-tests.
   Model portfolios are fixed before each historical draw by engine 1.3. */
const stabilityVersion25='2.5 / 엔진 1.3',lambda25=[.005,.01,.02,.04,.08,.16,.32];
let stabilityToken25=0,stabilityResult25=null;
function theoryMean25(kind){return kind==='L'?36/45:(1-1e-6)/9}
function combinations25(n,r){if(r<0||r>n)return 0;let v=1;for(let i=1;i<=r;i++)v=v*(n-i+1)/i;return Math.round(v)}
function conditional25(picks,kind){
 if(kind==='L'){
  let weights=Array(45).fill(0);for(let a of picks)for(let x of a)weights[x-1]++;
  let hist=Array(picks.length+1).fill(0);weights.forEach(w=>hist[w]++);
  let size=6*picks.length+1,dp=Array.from({length:7},()=>new Float64Array(size));dp[0][0]=1;
  for(let w=0;w<hist.length;w++)if(hist[w]){
   let next=Array.from({length:7},()=>new Float64Array(size)),cs=Array.from({length:7},(_,j)=>combinations25(hist[w],j));
   for(let j=0;j<=6;j++)for(let s=0;s<size;s++)if(dp[j][s])for(let q=0;q<=Math.min(hist[w],6-j);q++)if(s+q*w<size)next[j+q][s+q*w]+=dp[j][s]*cs[q];dp=next
  }
  return Array.from(dp[6],x=>x/8145060)
 }
 let a=Array(picks.length*6+1).fill(0);
 function visit(sub,depth,sum,prob){
  if(depth===6||sub.length===0){a[sum]+=prob;return}
  let groups=Array.from({length:10},()=>[]);for(let p of sub)groups[p[5-depth]].push(p);
  for(let g of groups)visit(g,depth+1,sum+g.length,prob/10)
 }
 visit(picks,0,0,1);return a
}
function score25(picks,row,kind){return picks.reduce((s,a)=>s+result(a,row,kind)[2],0)}
function logMeanExp25(a){let max=Math.max(...a);return max+Math.log(a.reduce((s,x)=>s+Math.exp(x-max),0)/a.length)}
function pFromLog25(log){return Math.min(1,Math.exp(-log))}
function holm25(ps){let a=ps.map((p,i)=>({p,i})).sort((x,y)=>x.p-y.p),out=Array(ps.length),last=0;a.forEach((v,j)=>{last=Math.min(1,Math.max(last,(a.length-j)*v.p));out[v.i]=last});return out}
function rolling25(values,w,count,expected){if(w>values.length)return {n:0,above:0,min:null,max:null,points:[]};let points=[],sum=values.slice(0,w).reduce((a,b)=>a+b,0);points.push(sum/(w*count));for(let i=w;i<values.length;i++){sum+=values[i]-values[i-w];points.push(sum/(w*count))}return {n:points.length,above:points.filter(x=>x>expected+1e-12).length,min:Math.min(...points),max:Math.max(...points),points}}
function cdf25(d){let s=0;return d.map((v,i)=>i===d.length-1?1:(s+=v))}
function sampleCDF25(c,r){let u=r(),lo=0,hi=c.length-1;while(lo<hi){let m=(lo+hi)>>1;if(u<c[m])hi=m;else lo=m+1}return lo}
function stopStability25(){stabilityToken25++;stabilityResult25=null;$('saveStability25').disabled=true;$('stabilityOut25').textContent='중단됨';$('stabilityGraph25').innerHTML=''}
async function runStability25(){
 let kind=k,rows=state.data[kind].slice(),mode=$('stabilityPeriod25').value,B=Number($('stabilityB25').value),[start,end]=auditRange24(rows.length,mode),count=kind==='L'?10:5,n=end-start,expected=theoryMean25(kind),token=++stabilityToken25;
 stabilityResult25=null;$('saveStability25').disabled=true;$('stabilityGraph25').innerHTML='';
 if(n<1||![199,999,1999].includes(B)){$('stabilityOut25').textContent='검증 자료 또는 설정 확인';return}
 $('stabilityOut25').textContent='이전 회차로만 모델 조합 계산 중…';await new Promise(r=>setTimeout(r,30));
 try{
  if(token!==stabilityToken25)return;
  let all=backtest(rows,kind,start,end),models=[];
  for(let i=0;i<all.length;i++){
   if(token!==stabilityToken25||kind!==k)return;
   let logs=lambda25.map(()=>0),values=[],sims=new Float64Array(B),r=auditRng24((0x2539+Math.imul(i+1,2654435761))>>>0);
   for(let j=0;j<n;j++){
    let h=all[i].history[j],x=score25(h.picks,rows[start+j],kind),d=conditional25(h.picks,kind),c=cdf25(d);
    values.push(x);
    for(let l=0;l<lambda25.length;l++){let t=lambda25[l],mgf=0;for(let s=0;s<d.length;s++)if(d[s])mgf+=d[s]*Math.exp(t*(s-count*expected));logs[l]+=t*(x-count*expected)-Math.log(mgf)}
    for(let q=0;q<B;q++)sims[q]+=sampleCDF25(c,r);
    if(j%100===0){$('stabilityOut25').textContent='조건부 분포 및 모의시험 · 모델 '+(i+1)+'/12 · '+(j+1)+'/'+n+'회';await new Promise(r=>setTimeout(r,0));if(token!==stabilityToken25)return}
   }
   let total=values.reduce((s,x)=>s+x,0),logE=logMeanExp25(logs),sim=auditStats24(Array.from(sims));
   if(total!==all[i].match)throw Error('일치 합계 불일치');
   models.push({values,total,p:pFromLog25(logE),logE,sim})
  }
  if(token!==stabilityToken25||kind!==k)return;
  let adj=holm25(models.map(x=>x.p));models.forEach((v,i)=>v.adj=adj[i]);
  stabilityResult25={kind,mode,B,start:rows[start][0],last:rows[end-1][0],sourceLast:rows.at(-1)[0],n,version:stabilityVersion25,date:new Date().toISOString(),models};
  renderStability25();$('saveStability25').disabled=false
 }catch(e){$('stabilityOut25').textContent='계산 오류: '+e.message}
}
function formatP25(p){return p<.0001?p.toExponential(2):p.toFixed(4)}
function tableStability25(z,w){
 let count=z.kind==='L'?10:5,expected=theoryMean25(z.kind),den=z.n*count,f=x=>x.toFixed(4),sig=z.models.filter(v=>v.adj<=.05).length;
 return '<p>'+z.start+'~'+z.last+'회 · '+z.n+'회 · 조건부 모의 '+z.B+'회 · 이론 평균 '+f(expected)+'</p><p><b>12개 모델 중 보정 후 유의 '+sig+'개</b> · 검정 방향: 이론 평균보다 높은 일치</p><div class="scroll"><table><tr><th>모델 (고정 순서)</th><th>평균 일치</th><th>이동 '+w+'회 초과 구간</th><th>이동 최저~최고</th><th>모의 5~95% 평균</th><th>p 상계</th><th>Holm 보정</th></tr>'+z.models.map((v,i)=>{let r=rolling25(v.values,w,count,expected);return '<tr><td>'+String(i+1).padStart(2,'0')+'. '+names[i]+'</td><td>'+f(v.total/den)+'</td><td>'+(r.n?r.above+'/'+r.n+' ('+(r.above/r.n*100).toFixed(1)+'%)':'표본 부족')+'</td><td>'+(r.n?f(r.min)+'~'+f(r.max):'—')+'</td><td>'+f(v.sim.low/den)+'~'+f(v.sim.high/den)+'</td><td>'+formatP25(v.p)+'</td><td>'+formatP25(v.adj)+(v.adj<=.05?' · 추가 검증':'')+'</td></tr>'}).join('')+'</table></div><small>이동구간은 서로 겹치므로 초과 비율은 기술통계입니다. 모의 범위는 실제 과거 조합을 고정한 참고값으로, 적응형 모델 전체를 재학습한 결과가 아닙니다. p 상계는 공정 독립 추첨 가정의 조건부 점수 분포로 계산한 순차 e-검정(7개 고정 지수의 혼합)의 보수적 단측 p값입니다. Holm 보정은 이 표의 12개 모델에 한정됩니다. 기간·버전 반복 탐색 및 기존 과거 자료는 독립적 미래 검증이 아닙니다.</small>'
}
function renderStability25(){let z=stabilityResult25;if(!z||z.kind!==k)return;let w=Number($('stabilityWindow25').value);$('stabilityOut25').innerHTML=tableStability25(z,w);graphStability25()}
function graphStability25(){
 let z=stabilityResult25;if(!z||z.kind!==k)return;
 let w=Number($('stabilityWindow25').value),i=Number($('stabilityModel25').value)||0,count=z.kind==='L'?10:5,e=theoryMean25(z.kind),v=z.models[i],r=rolling25(v.values,w,count,e),out=$('stabilityGraph25');
 if(!r.n){out.textContent='선택한 이동구간 길이보다 검증 회차가 적습니다. 더 긴 기간 또는 짧은 이동구간을 선택하세요.';return}
 let lo=Math.min(e,r.min),hi=Math.max(e,r.max),pad=Math.max((hi-lo)*.12,.005);lo=Math.max(0,lo-pad);hi+=pad;
 let X=j=>65+575*j/Math.max(1,r.n-1),Y=x=>215-180*(x-lo)/(hi-lo),pts=r.points.map((x,j)=>X(j).toFixed(2)+','+Y(x).toFixed(2)).join(' ');
 out.innerHTML='<h3>'+names[i]+' · '+w+'회 이동 평균</h3><p>이론 평균 '+e.toFixed(4)+' · 최근 이동 평균 '+r.points.at(-1).toFixed(4)+'</p><svg viewBox="0 0 680 255" style="width:100%;max-height:320px" role="img" aria-label="이동 평균과 이론 평균 비교 그래프"><line x1="65" x2="640" y1="'+Y(e)+'" y2="'+Y(e)+'" stroke="#a06414" stroke-dasharray="7 5"/><line x1="65" x2="640" y1="215" y2="215" stroke="#9aa5a0"/>'+[lo,e,hi].map(x=>'<text x="59" y="'+(Y(x)+4)+'" text-anchor="end" font-size="12" fill="currentColor">'+x.toFixed(3)+'</text>').join('')+'<polyline points="'+pts+'" fill="none" stroke="var(--accent)" stroke-width="2"/>'+(r.n===1?'<circle cx="65" cy="'+Y(r.points[0])+'" r="4" fill="var(--accent)"/>':'')+'<text x="65" y="237" font-size="12" fill="currentColor">'+(z.start+w-1)+'회</text><text x="640" y="237" text-anchor="end" font-size="12" fill="currentColor">'+z.last+'회</text></svg><small>실선: 이동 평균 · 점선: 이론 평균 · 가로축: 이동구간 마지막 회차</small>'
}
function historyStability25(){let a=(state.stability25||[]).filter(x=>x.kind===k);$('stabilityHistory25').innerHTML=a.slice().reverse().map(z=>'<details><summary>'+escape24(z.start)+'~'+escape24(z.last)+'회 · '+escape24(z.B)+'회 모의 · '+escape24(z.date.slice(0,10))+'</summary>'+tableStability25(z,z.window||50)+'</details>').join('')||'저장 기록 없음'}
function saveStability25(){let z=stabilityResult25;if(!z||z.kind!==k)return;let a=state.stability25??=[];if(a.some(x=>x.kind===z.kind&&x.start===z.start&&x.last===z.last&&x.B===z.B&&x.version===z.version)){alert('동일 검증 결과가 이미 저장되었습니다.');return}a.push({...z,window:Number($('stabilityWindow25').value)});try{save()}catch(e){a.pop();alert('저장 실패: '+e.message);return}historyStability25();summary22();$('saveStability25').disabled=true}
function resetStability25(){stabilityToken25++;stabilityResult25=null;$('saveStability25').disabled=true;$('stabilityOut25').textContent='';$('stabilityGraph25').innerHTML='';historyStability25()}
function initStability25(){$('stabilityModel25').innerHTML=names.map((n,i)=>'<option value="'+i+'">'+String(i+1).padStart(2,'0')+'. '+n+'</option>').join('')}
