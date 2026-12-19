function createRenderer(canvas){
 const q=canvas.getContext('2d',{alpha:false});
 let W=600,H=400,D=1;
 const round=(n)=>Math.round(n*100)/100;
 function resize(){const r=canvas.getBoundingClientRect();D=Math.min(1.7,devicePixelRatio||1);W=Math.max(1,r.width);H=Math.max(1,r.height);const w=Math.round(W*D),h=Math.round(H*D);if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;}}
 function draw(s,f,state){
  const ink=groups[s.group][1],purple='#907bf2',grid='#294160',muted='#a3bad7';
  const compact=W<450, is3=state.mode==='3d';
  q.setTransform(D,0,0,D,0,0);
  q.clearRect(0,0,W,H);q.fillStyle='#080e1a';q.fillRect(0,0,W,H);
  let halo=q.createRadialGradient(W*.5,H*.48,0,W*.5,H*.48,Math.min(W,H)*.79);
  halo.addColorStop(0,ink+'18');halo.addColorStop(.52,'#17224152');halo.addColorStop(1,'#080e1a00');q.fillStyle=halo;q.fillRect(0,0,W,H);
  const x0=compact?33:61,y0=49,x1=W-(compact?20:52),y1=H-62;
  const left=.052*W,right=.948*W;
  const cx=W*.5,cy=H*.499;
  const sc=Math.min((W-24)/2.86,(H-77)/2.11)*state.zoom;
  const yaw=state.yaw,pitch=state.pitch;
  const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const at=(x,y,z=0)=>{if(!is3)return [lerp(x0,x1,(x+1)/2),lerp(y1,y0,(y+1)/2),1];const xx=x*co+z*si, zz=z*co-x*si, yy=y*cp-zz*sp, d=y*sp+zz*cp;const k=5.1/(5.1-d);return [cx+xx*sc*k,cy-yy*sc*k,k];};
  function path(ps,color,width=1,opacity=1,opts={}){
    q.save();q.strokeStyle=color;q.globalAlpha=opacity;q.lineWidth=width;q.lineJoin='round';q.lineCap='round';
    if(opts.glow){q.shadowColor=color;q.shadowBlur=opts.glow;}
    if(opts.dash)q.setLineDash([5,5]);
    q.beginPath();for(let j=0;j<ps.length;j++)j?q.lineTo(ps[j][0],ps[j][1]):q.moveTo(ps[j][0],ps[j][1]);
    if(opts.fill){q.closePath();q.fillStyle=opts.fill;q.fill();}
    q.stroke();q.restore();
  }
  function dot(pt,r,color,o=1){q.save();q.globalAlpha=clamp(o);q.fillStyle=color;q.beginPath();q.arc(pt[0],pt[1],Math.max(.4,r),0,tau);q.fill();q.restore();}
  function label(msg,x,y,color=muted,align='left',size=compact?10:11){q.save();q.fillStyle=color;q.font=size+'px ui-monospace, Menlo, monospace';q.textAlign=align;q.fillText(msg,x,y);q.restore();}
  const range=[f.min??-1,f.max??1], Y=v=>clamp((v-range[0])/(range[1]-range[0]))*2-1;
  function backdrop(){
    if(is3){
      for(let j=0;j<=10;j++){const v=-1+j*.2;path([at(-1,-.77,v),at(1,-.77,v)],grid,1,j===0||j===10?.74:.43);path([at(v,-.77,-1),at(v,-.77,1)],grid,1,j===0||j===10?.74:.43);}
      for(const x of [-1,1])path([at(x,-.77,-1),at(x,.71,-1)],grid,1,.65);
      path([at(-1,.71,-1),at(1,.71,-1)],grid,1,.58);
      for(let i=0;i<32;i++){const a=rnd(i+282),b=rnd(i+7),c=rnd(i+55);dot(at((a-.5)*2.65,(b-.5)*1.75,(c-.5)*2.1),i%4?1:1.55,ink,i%3?.14:.27);}
      label('Z  /  LAGEN',right,25,ink,'right');
    }else{
      for(let i=0;i<=8;i++){const x=lerp(x0,x1,i/8);path([[x,y0],[x,y1]],grid,1,i%4===0?.73:.45);}
      for(let i=0;i<=6;i++){const y=lerp(y0,y1,i/6);path([[x0,y],[x1,y]],grid,1,i%3===0?.75:.43);}
      label('Y',x0-18,y0+3,ink);
    }
    label(s.axis[0],left,H-22,muted);label(s.axis[1],right,H-22,muted,'right');
    if(!compact)label(s.axis[2],cx,24,ink,'center');
  }
  backdrop();
  const barBox=(x,y,z,width,height,depth,color,opacity)=>{
   if(!is3){const p0=at(x-width/2,y,z),p1=at(x+width/2,y+height,z);q.save();q.globalAlpha=clamp(opacity);let g=q.createLinearGradient(0,p1[1],0,p0[1]+.1);g.addColorStop(0,color);g.addColorStop(1,color+'31');q.fillStyle=g;q.fillRect(p0[0],p1[1],Math.max(1,p1[0]-p0[0]),Math.max(1,p0[1]-p1[1]));q.restore();return;}
   const l=x-width/2,r=x+width/2,zz=z+depth/2,zb=z-depth/2,top=y+height;
   path([at(l,y,zz),at(r,y,zz),at(r,top,zz),at(l,top,zz)],color,.8,opacity,{fill:color+'39'});
   path([at(r,y,zz),at(r,y,zb),at(r,top,zb),at(r,top,zz)],color,.8,opacity*.62,{fill:color+'27'});
   path([at(l,top,zz),at(r,top,zz),at(r,top,zb),at(l,top,zb)],color,1,opacity,{fill:color+'88'});
  };
  if(f.type==='paths'){
   if(f.mid!==undefined){const y=Y(f.mid);path([at(-1,y,.05),at(1,y,.05)],ink,1,.27,{dash:true});}
   for(const v of f.bands??[])path([at(v*2-1,-1,.19),at(v*2-1,1,.19)],purple,1,.50,{dash:true});
   for(const v of f.markers??[]){const g=v*2-1;path([at(g-.029,-.91,-.1),at(g+.029,-.91,-.1),at(g+.029,.93,-.1),at(g-.029,.93,-.1)],'#f5a2a3',1,.33,{fill:'#f5a2a31c'});}
   let arr=is3?[...f.arr].sort((a,b)=>a.z-b.z):f.arr.slice(0,f.frontOnly??f.arr.length);
   for(const l of arr){
     const pts=Array.from({length:l.steps+1},(_,i)=>{const xx=i/l.steps;return at(xx*2-1,Y(l.fn(xx))*(is3?.83:1),l.z);});
     if(!l.dash&&is3){const a=pts[0],b=pts[pts.length-1];path([...pts,at(1,-.77,l.z),at(-1,-.77,l.z),a],l.color,.65,.29,{fill:l.color+'1a'});}
     path(pts,l.color,l.dash?1.15:2.1,l.alpha??(l.dash?.64:.97),{dash:l.dash,glow:l.dash?0:8});
     if(f.points&&!l.dash)for(const v of f.bands??[])dot(at(v*2-1,Y(l.fn(v))*(is3?.83:1),l.z),4,l.color);
   }
   if(f.orbit&&is3){const p=at(f.orb,.30,.83);dot(p,12,ink,.2);dot(p,5,ink);}
  }else if(f.type==='bars'){
   for(const b of f.arr){
    const space=2/f.arr.length,x=2*b.x-1;
    if(is3)barBox(x,-.77,-.44,space*.69,b.dry*1.12,.28,muted,.55);
    else path([at(x-2/f.arr.length*.35,-.84+b.dry*1.52),at(x+2/f.arr.length*.35,-.84+b.dry*1.52)],whiteBar,1,.7);
    barBox(x,-.81,is3?.30:0,space*.74,b.wet*1.52,.39,b.color,.93);
   }
  }else if(f.type==='cloud'){
   const ring=Array.from({length:77},(_,i)=>{const t=i/76*tau;return at(Math.cos(t)*.88,Math.sin(t)*.88,0);});
   path(ring,purple,1.3,.65);
   if(is3)path(Array.from({length:77},(_,i)=>{const t=i/76*tau;return at(Math.cos(t)*.92,0,Math.sin(t)*.92);}),ink,1.2,.54,{dash:true});
   path([at(-.96,0,0),at(.96,0,0)],muted,1,.48);path([at(0,-.96,0),at(0,.96,0)],muted,1,.48);
   for(const z of [...f.points].sort((a,b)=>a.z-b.z)){const point=at(z.x,z.y,z.z);dot(point,(compact?1.2:1.8)*point[2],z.color,z.alpha);}
  }else if(f.type==='chain'){
   const N=f.nodes.length,wrap=compact&&N>6;
   const cell=(i)=>wrap?[-.82+(i%5)*.406,i<5?.45:-.40]:[-.91+i*1.82/(N-1),0];const pos=f.nodes.map((n,i)=>{const [x,y]=cell(i);return at(x,y,(i%3)*.10);});
   path(pos,ink,1.8,.74,{glow:7});
   f.nodes.forEach((n,i)=>{const p=pos[i],size=compact?13:18;dot(p,size+5,n.color,.13);dot(p,size,n.color,.23);dot(p,4+n.level*8,n.color,.90);
    if(is3){const [x,y]=cell(i);barBox(x,y-.22,.08,.08,n.level*.32,.18,n.color,.58);}
    label(n.name,p[0],p[1]+(wrap?27:32),muted,'center',Math.min(compact?9:10,(W-30)/N/3.5));label(String(i+1).padStart(2,'0'),p[0],p[1]-(wrap?25:30),n.color,'center',9);
   });
  }else if(f.type==='lanes'){
   const N=f.lanes.length;
   f.lanes.forEach((lane,i)=>{const base=.69-i*(1.38/Math.max(1,N-1)),z=.61-i*.39, high=[],low=[];
    for(let j=0;j<=88;j++){const t=j/88,x=t*2-1,amp=lane.fn(t)*(.58/N+.12);high.push(at(x,base+amp,z));low.push(at(x,base-amp,z));}
    path([...high,...low.reverse()],lane.color,1,.86,{fill:lane.color+'3c',glow:4});const pt=at(-.96,base+.14,z);label(lane.label,clamp(pt[0],13,W-75),pt[1]-5,lane.color,'left',compact?9:11);
   });
   for(const x of f.markers){path([at(x*2-1,-.9,.45),at(x*2-1,.88,.45)],amberColor,1,.60,{dash:true});}
  }else if(f.type==='tiles'){
   const cells=[...f.chunks].sort((a,b)=>a.y-b.y);
   for(const b of cells){const x=b.x*2-1,y=b.y*1.58-.79;
    if(is3)barBox(x,-.75,y,b.w*1.7,b.z*.92,b.h*1.35,b.color,b.alpha*.95);
    else path([at(x-b.w,y-b.h*.5),at(x+b.w,y-b.h*.5),at(x+b.w,y+b.h*.5),at(x-b.w,y+b.h*.5)],b.color,.7,b.alpha,{fill:b.color+'99'});
   }
  }else if(f.type==='dial'){
   const c=at(0,0,.1);const baseR=is3?.79:.69;
   const ring=(r,z)=>Array.from({length:81},(_,i)=>{const t=tau*i/80;return at(Math.sin(t)*r,Math.cos(t)*r,z);});
   if(!is3){
     // Use an equal screen aspect dial in graph coordinates.
     const aspect=(x1-x0)/(y1-y0);for(let i=0;i<49;i++){const a=i/48*tau;const pt=at(Math.sin(a)*baseR/Math.max(1,aspect),Math.cos(a)*baseR,.1);dot(pt,i%4?1.3:2,ink,.66);}
   }else{
     path(ring(.80,-.25),purple,11,.48,{glow:19});path(ring(.80,-.02),purple,5.5,.85,{glow:15});path(ring(.68,.27),ink,2.4,.95,{glow:13});
     for(let i=0;i<42;i++){const a=i/42*tau;path([at(Math.sin(a)*.78,Math.cos(a)*.78,.31),at(Math.sin(a)*.91,Math.cos(a)*.91,.31)],ink,1,i%3?.36:.78);}
   }
   const a=f.amount*1.38,z=.35;const p=at(Math.sin(a)*.68/(is3?1:Math.max(1,(x1-x0)/(y1-y0))),Math.cos(a)*.68,z);
   path([c,p],ink,2.1,.95,{glow:8});dot(p,8,purple,.56);dot(p,3.8,ink);label(f.readout,c[0],c[1]+35,ink,'center',compact?15:19);
  }else if(f.type==='scores'){
   for(const [i,n] of f.rows.entries()){const y=is3?-.79:.68-i*.47,z=.69-i*.38,x=-.88+n.score*.86;
    if(is3)barBox(x,y,z,n.score*1.72,.24,.13,n.color,.86);
    else {const start=at(-.86,y);const stop=at(-.86+n.score*1.56,y);path([start,stop],n.color,7,.80,{glow:6});}
    const pos=at(is3?-.86:-.84,is3?-.34:y+.16,z);
    label(n.name+' · '+Math.round(n.score*100)+'%',clamp(pos[0],14,W-125),pos[1],n.color,'left');
   }
  }
  if(state.probe!=null){const x=(state.probe*2-1);path([at(x,-.92,.8),at(x,.90,.8)],ink,1,.8,{dash:true});const p=at(x,.90,.8);dot(p,3.1,ink);label('MEETPUNT '+Math.round(state.probe*100)+'%',x0,H-42,ink);}
  canvas.dataset.drawn=s.model+':'+state.mode;canvas.dataset.key=String(round(state.yaw))+','+String(round(state.pitch))+':'+(state.compare?1:0);
 }
 return {resize,draw};
}
const whiteBar='#728ea9',amberColor='#ffc887';
