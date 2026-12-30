// Depth in camera coordinates controls ink only. Batch by near/far intensity.
function spectralInk(ctx,points,color,width,opacity,stride=10) {
  const alpha=ctx.globalAlpha;
  ctx.strokeStyle=color;
  for(let a=0;a<points.length-1;a+=stride){
    const b=Math.min(a+stride,points.length-1);
    const z=Math.max(-1,Math.min(1,points[(a+b)>>1][2]));
    ctx.globalAlpha=alpha*opacity*(.62+.36*z);
    ctx.lineWidth=width*(.91+.20*z);
    ctx.beginPath();
    for(let k=a;k<=b;k++)ctx.lineTo(points[k][0],points[k][1]);
    ctx.stroke();
  }
  ctx.globalAlpha=alpha;
}
