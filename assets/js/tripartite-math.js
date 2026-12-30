// Explicit teaching examples, independent of the paper's research software.
const Tripartite = (() => {
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  function intersection(K,e) {
    // t = a0²/D = u/20 seconds on X = [0.1,1] × [20,80].
    const lo=Math.max(30,20*(1-e)/K), hi=70;
    return {lo,hi,empty:lo>hi+1e-10,width:Math.max(0,hi-lo)};
  }
  function rank(beta,b) {
    const k=beta===0?2:3;
    const ok=Math.abs(b)<=beta+1e-10;
    return {k,ok,dim:ok?3-k:null,w:ok&&beta?b/beta:null};
  }
  function spectrum(alpha,e) {
    const K=.9-.54*alpha;
    const band=intersection(K,e);
    const cost=f=>Math.min(((f-38)/12)**2+alpha,((f-62)/12)**2+1-alpha);
    const score=f=>{
      const q=cost(f), second=.15+.7*q/(1+q);
      return 1/(1+second**2);
    };
    // Each branch has one minimum at its center clipped to the interval.
    const candidates=[...new Set([38,62].map(f=>clamp(f,band.lo,band.hi)))];
    const max=Math.max(...candidates.map(score));
    return {...band,K,score,max,peaks:candidates.filter(f=>max-score(f)<1e-12)};
  }
  function descent(goal,step,n,start) {
    const project=([x,y])=>[clamp(x,-1,1),clamp(y,-.75,.75)];
    const phi=([x,y])=>((x-goal)**2+2*(y-.25)**2)/2;
    const best=project([goal,.25]), points=[project(start)];
    for(let i=0;i<n;i++){
      const [x,y]=points[i];
      points.push(project([x-step*(x-goal),y-2*step*(y-.25)]));
    }
    return {best,points,phi,gap:Math.max(0,phi(points[n])-phi(best))};
  }
  return {clamp,intersection,rank,spectrum,descent};
})();
if(typeof module!=='undefined') module.exports=Tripartite;
