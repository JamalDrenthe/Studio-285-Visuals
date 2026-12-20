const $=id=>document.getElementById(id), media=matchMedia('(prefers-reduced-motion: reduce)');
const surface=$('scene'), r=createRenderer(surface);
const cymCanvas=$('cymatic-gl'), cymGL=typeof createCymaticGLRenderer==='function'?createCymaticGLRenderer(cymCanvas):null;
const cymAudio=typeof createCymaticAudioEngine==='function'?createCymaticAudioEngine():null;
const nodeEngine=typeof createNodeEngine==='function'?createNodeEngine(catalog,groups):null;
let nodeUI=null;
const wPlanes=[['dual','Dual'],['xw','XW'],['zw','ZW'],['yw','YW']];
const state={
 idx:0,group:0,query:'',mode:media.matches?'2d':'3d',paused:media.matches,compare:false,profile:'Vocal',
 time:0,yaw:.31,pitch:.375,zoom:1,wAngle:.42,probe:null,hoverX:null,orbit:false,impulse:0,impulseOrigin:{x:0,z:0},
 explode:false,scanner:false,wPlane:'dual',wSlice:-1,focusIdx:-1,hoverHit:null,activeHitId:null,values:null,
 cymPreset:'jd-vocal-cymascope',cymShape:'circle',cymMedium:'water',cymFourD:'hypersphere-slice',cymSource:'studio-feed',
 cymaticGLReady:false,syncBadge:null,page:'studio'
};
const settings=catalog.map(s=>s.controls.map(p=>p.value));
const fmt=(n,p)=>Number.isInteger(n)?n+p.unit:Number(n).toFixed(1)+p.unit;
let raf=0,last=0,visible=true,isDirty=true,paintTick=0,pulseTimer=0,syncTimer=0,dspNodeSyncTick=0;
const selected=()=>catalog[state.idx], value=()=>settings[state.idx];
const uiButton=(name,cb)=>{const a=document.createElement('button');a.type='button';a.textContent=name;a.addEventListener('click',cb);return a;};
function validatedIdx(i){return Number.isInteger(i)&&i>=0&&i<catalog.length;}
function redraw(){isDirty=true;if(!raf&&visible&&!document.hidden&&state.page==='studio')raf=requestAnimationFrame(loop);}
function setPage(nextPage){
 const target=nextPage==='nodes'?'nodes':'studio';
 if(state.page===target)return;
 state.page=target;
 document.body.dataset.page=target;
 document.querySelector('.skip').setAttribute('href',target==='nodes'?'#node-page':'#workbench');
 $('nav-studio')?.setAttribute('aria-pressed',String(target==='studio'));
 $('nav-nodes')?.setAttribute('aria-pressed',String(target==='nodes'));
 const nodePage=$('node-page');
 if(nodePage)nodePage.hidden=target!=='nodes';
 if(target==='nodes'){
  if(raf){cancelAnimationFrame(raf);raf=0;}
  last=0;
  nodeUI?.onShow();
 }else{
  nodeUI?.onHide();
  r.resize();
  last=0;
  redraw();
 }
}
function fireImpulse(nx=0,nz=0){
 state.impulse=1;
 state.impulseOrigin={x:clamp(nx,-.9,.9),z:clamp(nz,-.9,.9)};
 const btn=$('fx-impulse');
 if(btn){btn.classList.add('pulse-lit');clearTimeout(pulseTimer);pulseTimer=setTimeout(()=>btn.classList.remove('pulse-lit'),260);}
 nodeEngine?.fireSignalPulse(state.idx,'Booth Drop');
 last=0;
 redraw();
}
function triggerSyncBadge(pIdx,nextVal){
 const p=selected().controls[pIdx];
 if(!p)return;
 const pct=clamp((nextVal-p.min)/Math.max(1e-6,p.max-p.min));
 state.syncBadge={label:p.label,text:fmt(nextVal,p),pct,until:performance.now()+2400};
 document.querySelectorAll('#controls .param').forEach((el,idx)=>el.classList.toggle('is-active',idx===pIdx));
 clearTimeout(syncTimer);
 syncTimer=setTimeout(()=>{
  document.querySelectorAll('#controls .param.is-active').forEach(el=>el.classList.remove('is-active'));
  redraw();
 },2450);
 if(selected().model==='cymatics'&&pIdx===4&&cymAudio&&cymAudio.getMode()==='test-synth'){
  cymAudio.updateSynthHz(nextVal);
 }
}
function setCymStatus(msg){
 const el=$('cym-status');
 if(el)el.textContent=msg||'';
}
function loop(ms){
 raf=0;if(!visible||document.hidden||state.page!=='studio'){last=0;return;}
 const since=(ms-(last||ms))/1000;last=ms;
 const dt=Math.min(.07,Math.max(.004,since));
 if(!state.paused){
  state.time+=dt;paintTick+=dt;
  if(state.orbit&&selected().model!=='cymatics'){
   if(state.mode==='4d')state.wAngle+=dt*.45;
   if(state.mode==='3d'||state.mode==='4d')state.yaw+=dt*.28;
  }
 }else if(state.impulse>0||(state.syncBadge&&state.syncBadge.until>performance.now())){
  paintTick+=dt;
 }
 if(state.impulse>0){
  state.impulse=Math.max(0,state.impulse-dt*1.25);
  isDirty=true;
 }
 const syncActive=Boolean(state.syncBadge&&state.syncBadge.until>performance.now());
 const isCymSoft=selected().model==='cymatics'&&cymGL?.isSoftware?.();
 const minInterval=isCymSoft?(1/6):(1/30);
 if(isDirty||((!state.paused||syncActive)&&paintTick>minInterval)){
  paintTick=0;isDirty=false;
  const s=selected(), vals=value();
  state.values=vals;
  let f=frame(s,vals,state.time,state.profile,state.compare,state.impulse);
  if(s.model==='cymatics'){
   const live=cymAudio?cymAudio.sampleLive(dt,vals[2]):null;
   if(live){
    f={
     ...f,
     rms:clamp(live.rms*(0.45+f.drive*0.95),0.02,1),
     dbFS:live.dbFS,
     subBass:live.subBass,lowMid:live.lowMid,highMid:live.highMid,air:live.air,
     spectralCentroid:live.spectralCentroid,stereoCoherence:live.stereoCoherence,
     wCoordinate:live.wCoordinate,
     peaks:live.peaks.map(pk=>({...pk,amplitude:clamp(pk.amplitude*(0.55+f.drive*0.85),0,1)}))
    };
   }
   const rendered=cymGL?cymGL.render(f,{shape:state.cymShape,medium:state.cymMedium,fourDMode:state.cymFourD},state):false;
   state.cymaticGLReady=Boolean(rendered);
   if(cymCanvas)cymCanvas.classList.toggle('gl-ready',state.cymaticGLReady);
  }else{
   state.cymaticGLReady=false;
   if(cymCanvas)cymCanvas.classList.remove('gl-ready');
  }
  const slices=state.mode==='4d'?build4DSlices(s,vals,state.time,state.profile,state.compare,state.impulse):null;
  r.draw(s,f,state,slices);
  updateDeskVU(f);
  if(nodeEngine&&ms-dspNodeSyncTick>420){
   dspNodeSyncTick=ms;
   nodeEngine.updateLiveDsp(state.idx,f,vals);
  }
 }
 if(!state.paused||state.impulse>0||syncActive)raf=requestAnimationFrame(loop);
}
const KNOB_CIRC=144.513, KNOB_ARC=108.385;
function updateDeskVU(f){
 const lEl=$('desk-vu-l'), rEl=$('desk-vu-r');
 if(!lEl||!rEl)return;
 let base=.42;
 if(f.type==='cymatics')base=clamp(f.rms??.48,.14,.96);
 else if(f.nodes&&f.nodes.length)base=f.nodes.reduce((acc,n)=>acc+(n.level||.4),0)/f.nodes.length;
 else if(f.bars&&f.bars.length)base=f.bars.reduce((acc,b)=>acc+(b.h||.4),0)/f.bars.length;
 else if(f.arr&&f.arr.length){
  const fn=f.arr[f.arr.length-1].fn;
  if(fn){
   const min=f.min??-1, span=Math.max(1e-4,(f.max??1)-min);
   base=clamp(((fn(.32)+fn(.66))*.5-min)/span,.14,.92);
  }
 }else if(typeof f.value==='number')base=clamp(Math.abs(f.value),.18,.92);
 const t=state.time, imp=state.impulse;
 const beat=.11*Math.sin(t*5.4)+.07*Math.cos(t*9.1);
 const lVal=clamp((state.compare?.36:base)+beat+imp*.36,.08,.99);
 const rVal=clamp((state.compare?.35:base)-beat*.7+.06*Math.sin(t*7.3+1.1)+imp*.34,.08,.99);
 lEl.style.setProperty('--vu',lVal.toFixed(3));
 rEl.style.setProperty('--vu',rVal.toFixed(3));
}
function getCategory(){return state.query?-1:state.group;}
function matches(){
 const t=state.query.toLocaleLowerCase().trim();
 return catalog.filter(s=>(t||state.group<0||s.group===state.group)&&(!t||(s.name+' '+s.description+' '+groups[s.group][0]).toLocaleLowerCase().includes(t)));
}
function categoryUI(){
 $('categories').replaceChildren(...[[-1,'Full Vault',catalog.length,'#a4bfed'],...groups.map((g,i)=>[i,g[0],breaks[i+1]-breaks[i],g[1]])].map(([i,name,total,col])=>{
  const b=uiButton('',()=>{state.group=i;state.query='';$('find').value='';const results=matches();if(!results.some(x=>x.index-1===state.idx))selectIndex(results[0].index-1,false);else refreshBrowse();bFocus(i);});
  b.dataset.cat=i;b.setAttribute('aria-pressed',String(i===getCategory()));b.style.setProperty('--tab-color',col);const badge=document.createElement('span');badge.textContent=String(total).padStart(2,'0');b.append(badge,name);return b;
 }));
}
function bFocus(i){$('categories').querySelector('[data-cat="'+i+'"]')?.focus();}
function rackUI(){
 const a=matches();$('results').textContent=String(a.length).padStart(2,'0');
 $('rack-items').replaceChildren();$('picker').replaceChildren();
 if(!a.length){const p=document.createElement('p');p.className='help';p.textContent='Nothing found in the vault.';$('rack-items').append(p);const o=new Option('Nothing found','');o.disabled=true;$('picker').add(o);$('picker').disabled=true;return;}
 $('picker').disabled=false;
 if(!a.includes(selected())){const o=new Option('Pick an fx','');o.disabled=true;o.selected=true;$('picker').add(o);}
 for(const s of a){
  const n=s.index-1,b=uiButton('',()=>{selectIndex(n);$('rack-items').querySelector('[data-index="'+n+'"]')?.focus({preventScroll:true});});
  b.className='rack-item';b.dataset.index=n;b.setAttribute('aria-current',String(n===state.idx));const i=document.createElement('i');i.setAttribute('aria-hidden','true');i.textContent=String(s.index).padStart(2,'0');b.append(i,s.name);$('rack-items').append(b);
  $('picker').add(new Option(s.name,String(n),false,n===state.idx));
 }
}
function refreshBrowse(){categoryUI();rackUI();}
function setKnobVisual(pIdx,pct){
 const cap=$('knob-cap-'+pIdx), arc=$('knob-arc-'+pIdx);
 if(cap)cap.style.setProperty('--rot',(-135+pct*270).toFixed(1)+'deg');
 if(arc)arc.setAttribute('stroke-dasharray',(pct*KNOB_ARC).toFixed(1)+' '+KNOB_CIRC);
}
function syncParam(pIdx,rawVal){
 const p=selected().controls[pIdx];
 if(!p)return;
 const stepped=Math.round((rawVal-p.min)/p.step)*p.step+p.min;
 const next=clamp(Number(stepped.toFixed(3)),p.min,p.max);
 if(value()[pIdx]===next)return;
 value()[pIdx]=next;
 const pct=(next-p.min)/(p.max-p.min);
 const input=$('value-'+pIdx), out=$('out-'+pIdx);
 if(input){
  input.value=next;
  input.style.setProperty('--pct',(pct*100).toFixed(1)+'%');
  input.setAttribute('aria-valuetext',fmt(next,p));
 }
 setKnobVisual(pIdx,pct);
 if(out)out.value=fmt(next,p);
 triggerSyncBadge(pIdx,next);
 nodeEngine?.syncKnob(state.idx,pIdx,next,p.label,fmt(next,p));
 readoutsUI();
 redraw();
}
function controlsUI(){
 const NS='http://www.w3.org/2000/svg';
 $('controls').replaceChildren(...selected().controls.map((p,i)=>{
  const parent=document.createElement('div'), head=document.createElement('div'), label=document.createElement('label'), out=document.createElement('output'), input=document.createElement('input');
  parent.className='param';head.className='param-head';
  const id='value-'+i;label.htmlFor=id;label.textContent=p.label;
  out.id='out-'+i;out.setAttribute('for',id);out.value=fmt(value()[i],p);
  input.type='range';input.id=id;input.min=p.min;input.max=p.max;input.step=p.step;input.value=value()[i];input.setAttribute('aria-valuetext',fmt(value()[i],p));

  const knobWrap=document.createElement('div');
  knobWrap.className='knob-wrap';
  knobWrap.title=`Drag up/down to twist ${p.label} · Double-tap to reset`;
  const svg=document.createElementNS(NS,'svg');
  svg.setAttribute('class','knob-svg');svg.setAttribute('viewBox','0 0 54 54');svg.setAttribute('aria-hidden','true');
  const trk=document.createElementNS(NS,'circle');
  trk.setAttribute('class','knob-track-arc');trk.setAttribute('cx','27');trk.setAttribute('cy','27');trk.setAttribute('r','23');
  trk.setAttribute('transform','rotate(135 27 27)');trk.setAttribute('stroke-dasharray',KNOB_ARC+' '+KNOB_CIRC);
  const arc=document.createElementNS(NS,'circle');
  arc.id='knob-arc-'+i;arc.setAttribute('class','knob-val-arc');arc.setAttribute('cx','27');arc.setAttribute('cy','27');arc.setAttribute('r','23');
  arc.setAttribute('transform','rotate(135 27 27)');
  svg.append(trk,arc);
  const body=document.createElement('div');body.className='knob-3d';
  const cap=document.createElement('div');cap.className='knob-cap';cap.id='knob-cap-'+i;
  body.append(cap);knobWrap.append(svg,body);

  const syncAll=()=>{
   const pct=(Number(input.value)-p.min)/(p.max-p.min);
   input.style.setProperty('--pct',(pct*100).toFixed(1)+'%');
   cap.style.setProperty('--rot',(-135+pct*270).toFixed(1)+'deg');
   arc.setAttribute('stroke-dasharray',(pct*KNOB_ARC).toFixed(1)+' '+KNOB_CIRC);
  };
  syncAll();

  let kDrag=null;
  knobWrap.addEventListener('pointerdown',e=>{
   if(e.button!==0&&e.pointerType!=='touch')return;
   e.preventDefault();
   kDrag={id:e.pointerId,y:e.clientY,startVal:value()[i]};
   knobWrap.classList.add('dragging');
   knobWrap.setPointerCapture?.(e.pointerId);
  });
  knobWrap.addEventListener('pointermove',e=>{
   if(!kDrag||e.pointerId!==kDrag.id)return;
   const dy=kDrag.y-e.clientY;
   const sens=e.shiftKey?260:120;
   syncParam(i,kDrag.startVal+(dy/sens)*(p.max-p.min));
  });
  const endKnob=e=>{
   if(!kDrag||e.pointerId!==kDrag.id)return;
   kDrag=null;knobWrap.classList.remove('dragging');
   if(knobWrap.hasPointerCapture?.(e.pointerId))knobWrap.releasePointerCapture(e.pointerId);
  };
  knobWrap.addEventListener('pointerup',endKnob);
  knobWrap.addEventListener('pointercancel',endKnob);
  knobWrap.addEventListener('lostpointercapture',endKnob);
  knobWrap.addEventListener('dblclick',()=>syncParam(i,p.value));
  knobWrap.addEventListener('wheel',e=>{
   e.preventDefault();
   const dir=e.deltaY<0?1:-1;
   const delta=(p.max-p.min)*(e.shiftKey?.015:.04);
   syncParam(i,value()[i]+dir*Math.max(p.step,delta));
  },{passive:false});

  input.oninput=()=>{
   const next=Number(input.value);
   value()[i]=next;syncAll();out.value=fmt(next,p);input.setAttribute('aria-valuetext',out.value);
   triggerSyncBadge(i,next);
   nodeEngine?.syncKnob(state.idx,i,next,p.label,out.value);
   readoutsUI();redraw();
  };
  head.append(label,out);
  parent.append(knobWrap,head,input);return parent;
 }));
}
function readoutsUI(){
 $('readouts').replaceChildren(...selected().controls.map((p,i)=>{const d=document.createElement('div'),l=document.createElement('span'),v=document.createElement('strong');l.textContent=p.label;v.textContent=fmt(value()[i],p);d.append(l,v);return d;}));
}
function legendUI(){
 const z=frame(selected(),value(),state.time,state.profile,state.compare,state.impulse);
 const labels=(z.type==='paths'&&z.arr)?z.arr.map(x=>[x.label,x.color]).slice(0,4):(z.labels??['Raw','Wet']).map((x,i)=>[x,i%2?groups[selected().group][1]:'#9ab3da']);
 $('legend').replaceChildren(...labels.map(([x,c])=>{const s=document.createElement('span'),d=document.createElement('i');d.style.setProperty('--legend-color',c);d.setAttribute('aria-hidden','true');s.append(d,x);return s;}));
}
function cymaticPanelUI(){
 const presetSel=$('cym-preset');
 if(presetSel&&!presetSel.options.length&&typeof STUDIO_285_CYMATIC_PRESETS!=='undefined'){
  for(const pr of STUDIO_285_CYMATIC_PRESETS)presetSel.add(new Option(pr.name,pr.id));
 }
 if(presetSel)presetSel.value=state.cymPreset;
 document.querySelectorAll('[data-cym-shape]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cymShape===state.cymShape)));
 document.querySelectorAll('[data-cym-med]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cymMed===state.cymMedium)));
 document.querySelectorAll('[data-cym-4d]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cym4d===state.cymFourD)));
 document.querySelectorAll('[data-cym-src]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cymSrc===state.cymSource)));
}
function dockUI(){
 const expBtn=$('fx-explode'), scanBtn=$('fx-scan'), planeBtn=$('fx-plane'), sliceBtn=$('fx-wslice');
 if(expBtn)expBtn.setAttribute('aria-pressed',String(state.explode));
 if(scanBtn)scanBtn.setAttribute('aria-pressed',String(state.scanner));
 if(planeBtn){
  const cur=wPlanes.find(p=>p[0]===state.wPlane)||wPlanes[0];
  planeBtn.textContent='Axis: '+cur[1];
  planeBtn.setAttribute('aria-pressed',String(state.wPlane!=='dual'));
 }
 if(sliceBtn){
  sliceBtn.textContent=state.wSlice<0?'Slice: All':'Slice: '+(state.wSlice+1);
  sliceBtn.setAttribute('aria-pressed',String(state.wSlice>=0));
 }
}
function modeUI(){
 const m=state.mode,is3=m==='3d',is4=m==='4d',spatial=is3||is4;
 document.body.dataset.mode=m;
 $('mode-2d').setAttribute('aria-pressed',String(m==='2d'));
 $('mode-3d').setAttribute('aria-pressed',String(is3));
 $('mode-4d').setAttribute('aria-pressed',String(is4));
 $('view-label').textContent=is4?'4D / HYPER':is3?'3D / BOOTH':'2D / SCOPE';
 $('help').textContent=selected().model==='cymatics'
  ?'Cymatic Engine: twist any of the 6 Studio Desk knobs, flip Circle/Square plates, Sand/Water/Plasma media, 2D/3D/4D shaders or optional Test Synth / Live Mic.'
  :is4?'4D hyper: drag glow nodes or twist any of the 6 desk knobs to sync live, tap W slices on the right, tap empty space for a beat drop or hold Shift to warp W.'
  :is3?'3D booth: drag glow nodes or twist any of the 6 desk knobs to sync live, tap stages or stems to solo, tap empty floor for a beat drop or drag to spin.'
  :'2D scope: twist any of the 6 desk knobs to sculpt live, drag glow nodes or tap the graph to lock a probe point.';
 document.querySelector('.camera').hidden=!spatial;
 surface.setAttribute('aria-label',selected().name+' · '+(is4?'4D hyper view':is3?'3D booth view':'2D scope view')+' · '+selected().axis.join(' / ')+' · studio test feed');
 dockUI();
 cymaticPanelUI();
 redraw();
}
function selectIndex(i,refresh=true){
 if(!validatedIdx(i))return;
 const prevModel=selected()?.model;
 state.idx=i;state.probe=null;state.focusIdx=-1;state.wSlice=-1;state.hoverHit=null;state.activeHitId=null;state.syncBadge=null;surface.dataset.cursor='';
 const s=selected(),g=groups[s.group];
 if(s.model==='cymatics'){state.orbit=false;orbitUI();}
 if(prevModel==='cymatics'&&s.model!=='cymatics'&&cymAudio){
  cymAudio.stop();
  state.cymSource='studio-feed';
  setCymStatus('');
 }
 document.body.dataset.fx=s.model;
 document.documentElement.style.setProperty('--accent',g[1]);
 $('fx-index').textContent=String(s.index).padStart(2,'0')+' / '+catalog.length;$('fx-group').textContent=g[2];$('fx-name').textContent=s.name;$('fx-description').textContent=s.description;
 nodeEngine?.setNodeStatus(i,'active',true);
 nodeEngine?.selectNode(i,'studio booth');
 if(refresh)refreshBrowse();else{categoryUI();rackUI();}
 controlsUI();readoutsUI();legendUI();modeUI();
}

// Cymatic Console handlers
$('cym-preset')?.addEventListener('change',e=>{
 if(typeof STUDIO_285_CYMATIC_PRESETS==='undefined')return;
 const pr=STUDIO_285_CYMATIC_PRESETS.find(x=>x.id===e.target.value);
 if(!pr)return;
 state.cymPreset=pr.id;
 state.cymShape=pr.shape;
 state.cymMedium=pr.medium;
 state.cymFourD=pr.fourDMode;
 state.mode=pr.mode;
 if(selected().model==='cymatics'){
  settings[state.idx][0]=pr.sharp;
  settings[state.idx][1]=pr.harm;
  settings[state.idx][2]=pr.wOff;
  controlsUI();readoutsUI();
 }
 modeUI();
 setCymStatus('Loaded: '+pr.name);
});
document.querySelectorAll('[data-cym-shape]').forEach(btn=>btn.addEventListener('click',()=>{
 state.cymShape=btn.dataset.cymShape;cymaticPanelUI();redraw();
}));
document.querySelectorAll('[data-cym-med]').forEach(btn=>btn.addEventListener('click',()=>{
 state.cymMedium=btn.dataset.cymMed;cymaticPanelUI();redraw();
}));
document.querySelectorAll('[data-cym-4d]').forEach(btn=>btn.addEventListener('click',()=>{
 state.cymFourD=btn.dataset.cym4d;cymaticPanelUI();redraw();
}));
document.querySelectorAll('[data-cym-src]').forEach(btn=>btn.addEventListener('click',async()=>{
 const nextSrc=btn.dataset.cymSrc;
 if(!cymAudio)return;
 try{
  const pitchHz=selected().model==='cymatics'?(value()[4]||220):220;
  await cymAudio.setSource(nextSrc,pitchHz);
  state.cymSource=nextSrc;
  $('demo-label').textContent=nextSrc==='vocal-mic'?'LIVE MIC':nextSrc==='test-synth'?'TEST SYNTH':'STUDIO FEED';
  setCymStatus(nextSrc==='test-synth'?`Test Synth active (${Math.round(pitchHz)} Hz)`:nextSrc==='vocal-mic'?'Live Mic analyzer active':'Studio Feed active');
  if(state.paused){state.paused=false;pauseUI();}
 }catch(err){
  state.cymSource='studio-feed';
  cymAudio.stop();
  setCymStatus(err?.message||'Audio input unavailable.');
 }
 cymaticPanelUI();redraw();
}));
$('cym-snap')?.addEventListener('click',()=>{
 const srcCanvas=(state.cymaticGLReady&&cymCanvas)?cymCanvas:surface;
 try{
  const a=document.createElement('a');
  a.download=`studio285-cymatics-${state.mode}-${Date.now()}.png`;
  a.href=srcCanvas.toDataURL('image/png');
  a.click();
  setCymStatus('PNG snapshot saved.');
 }catch{
  setCymStatus('Snapshot unavailable in this browser.');
 }
});

$('find').addEventListener('input',e=>{state.query=e.target.value;refreshBrowse();});
$('find').addEventListener('keydown',e=>{if(e.key==='Enter'){const m=matches()[0];if(m){e.preventDefault();selectIndex(m.index-1);$('workbench').focus();}}});
$('picker').onchange=e=>{if(e.target.value!=='')selectIndex(Number(e.target.value));};
$('mode-2d').onclick=()=>{state.mode='2d';state.probe=null;state.hoverHit=null;modeUI();};
$('mode-3d').onclick=()=>{state.mode='3d';state.probe=null;state.hoverHit=null;modeUI();};
$('mode-4d').onclick=()=>{state.mode='4d';state.probe=null;state.hoverHit=null;modeUI();};
$('reset').onclick=()=>{
 settings[state.idx]=selected().controls.map(p=>p.value);
 state.focusIdx=-1;state.wSlice=-1;state.syncBadge=null;
 if(selected().model==='cymatics'&&cymAudio&&cymAudio.getMode()==='test-synth')cymAudio.updateSynthHz(value()[4]||220);
 nodeEngine?.syncResetSingle(state.idx);
 controlsUI();readoutsUI();dockUI();redraw();
};
$('profile').onchange=e=>{state.profile=e.target.value;nodeEngine?.pushEvent('desk','TRACK',state.idx,'Booth input feed -> '+state.profile);redraw();};
function pauseUI(){$('pause').setAttribute('aria-pressed',String(state.paused));$('pause').textContent=state.paused?'Run beat':'Freeze';}
$('pause').onclick=()=>{state.paused=!state.paused;pauseUI();last=0;redraw();};
$('compare').onclick=()=>{state.compare=!state.compare;$('compare').setAttribute('aria-pressed',String(state.compare));$('demo-label').textContent=state.compare?'RAW TAKE':state.cymSource==='vocal-mic'?'LIVE MIC':state.cymSource==='test-synth'?'TEST SYNTH':'STUDIO FEED';nodeEngine?.setNodeStatus(state.idx,state.compare?'bypassed':'active');redraw();};
$('fx-impulse').onclick=()=>fireImpulse(0,0);
$('fx-explode').onclick=()=>{state.explode=!state.explode;dockUI();redraw();};
$('fx-scan').onclick=()=>{state.scanner=!state.scanner;dockUI();redraw();};
$('fx-plane').onclick=()=>{
 const idx=wPlanes.findIndex(p=>p[0]===state.wPlane);
 state.wPlane=wPlanes[(idx+1)%wPlanes.length][0];
 dockUI();redraw();
};
$('fx-wslice').onclick=()=>{
 state.wSlice=state.wSlice>=4?-1:state.wSlice+1;
 dockUI();redraw();
};
const camPresets=[[.31,.375,1,'BOOTH'],[-.52,.22,1.08,'LOW ANGLE'],[0,.86,.96,'TOP DOWN'],[0,.04,1.06,'FRONT']];
const camPresets4D=[[.36,.34,1,'HYPER',.42],[-.58,.24,1.06,'CUBE',1.15],[.14,.76,.98,'XW DRIFT',2.05],[.62,-.18,1.05,'WARP',2.85]];
let camPresetIdx=0;
function orbitUI(){const btn=$('cam-orbit');if(btn)btn.setAttribute('aria-pressed',String(state.orbit));}
function camera(y,p,z){state.yaw+=y;state.pitch=clamp(state.pitch+p,-.80,.95);state.zoom=clamp(state.zoom*z,.70,1.45);redraw();}
$('cam-angle').onclick=()=>{
 state.orbit=false;orbitUI();
 const list=state.mode==='4d'?camPresets4D:camPresets;
 camPresetIdx=(camPresetIdx+1)%list.length;
 const item=list[camPresetIdx];
 state.yaw=item[0];state.pitch=item[1];state.zoom=item[2];
 if(item[4]!=null)state.wAngle=item[4];
 $('view-label').textContent=(state.mode==='4d'?'4D / ':'3D / ')+item[3];
 redraw();
};
$('cam-orbit').onclick=()=>{
 if(selected().model==='cymatics'){state.orbit=false;orbitUI();setCymStatus('Cymatic rotation locked steady.');redraw();return;}
 state.orbit=!state.orbit;if(state.orbit&&state.paused){state.paused=false;pauseUI();last=0;}orbitUI();redraw();
};
$('cam-left').onclick=()=>{state.orbit=false;orbitUI();camera(-.15,0,1);};$('cam-right').onclick=()=>{state.orbit=false;orbitUI();camera(.15,0,1);};
$('cam-in').onclick=()=>camera(0,0,1.10);$('cam-out').onclick=()=>camera(0,0,1/1.10);
$('cam-reset').onclick=()=>{state.orbit=false;orbitUI();camPresetIdx=0;state.yaw=.31;state.pitch=.375;state.zoom=1;state.wAngle=.42;state.wSlice=-1;state.focusIdx=-1;dockUI();if(state.mode!=='2d')$('view-label').textContent=state.mode==='4d'?'4D / HYPER':'3D / BOOTH';redraw();};

let drag=null;
function canvasPos(e){const a=surface.getBoundingClientRect();return [e.clientX-a.left,e.clientY-a.top,a];}
function probe(e){const a=surface.getBoundingClientRect();return clamp((e.clientX-a.left)/a.width);}

surface.addEventListener('pointerdown',e=>{
 if(e.button!==0&&e.pointerType!=='touch')return;
 const [cx,cy,rect]=canvasPos(e);
 const hit=r.hitTest(cx,cy);
 if(hit&&(hit.paramX!=null||hit.paramY!=null||hit.kind==='dial')){
  state.orbit=false;orbitUI();
  state.activeHitId=hit.id;state.hoverHit=hit;
  drag={mode:'handle',id:e.pointerId,hit,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,moved:false,startXVal:hit.paramX!=null?value()[hit.paramX]:0,startYVal:hit.paramY!=null?value()[hit.paramY]:0};
  surface.setPointerCapture(e.pointerId);
  redraw();
  return;
 }
 if(hit&&(hit.kind==='focus'||hit.kind==='wslice')){
  state.hoverHit=hit;
  drag={mode:'click',id:e.pointerId,hit,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,moved:false,cx,cy,rect};
  surface.setPointerCapture(e.pointerId);
  redraw();
  return;
 }
 if(state.mode==='2d'){state.probe=probe(e);redraw();return;}
 state.orbit=false;orbitUI();
 drag={mode:'cam',id:e.pointerId,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,moved:false,cx,cy,rect};
 surface.setPointerCapture(e.pointerId);
});

surface.addEventListener('pointermove',e=>{
 if(drag?.id===e.pointerId){
  const dist=Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy);
  if(dist>5)drag.moved=true;
  if(drag.mode==='handle'){
   const h=drag.hit;
   if(h.paramX!=null){
    const p=selected().controls[h.paramX];
    const dir=h.invertX?-1:1;
    syncParam(h.paramX,drag.startXVal+((e.clientX-drag.sx)/190)*(p.max-p.min)*dir);
   }
   if(h.paramY!=null){
    const p=selected().controls[h.paramY];
    const dir=h.invertY?-1:1;
    syncParam(h.paramY,drag.startYVal+((drag.sy-e.clientY)/165)*(p.max-p.min)*dir);
   }
   drag.x=e.clientX;drag.y=e.clientY;
   return;
  }
  if(drag.mode==='click'&&drag.moved&&state.mode!=='2d'){
   drag.mode='cam';
  }
  if(drag.mode==='cam'&&(state.mode==='3d'||state.mode==='4d')){
   if(state.mode==='4d'&&e.shiftKey){state.wAngle+=(e.clientX-drag.x)*.015;redraw();}
   else camera((e.clientX-drag.x)*.012,(e.clientY-drag.y)*.009,1);
   drag.x=e.clientX;drag.y=e.clientY;
  }
  return;
 }
 const [cx,cy]=canvasPos(e);
 const hit=r.hitTest(cx,cy);
 const prevId=state.hoverHit?.id||null, nextId=hit?.id||null;
 state.hoverHit=hit;
 surface.dataset.cursor=hit?(hit.cursor||'pointer'):'';
 if(state.mode==='2d'){state.hoverX=hit?null:probe(e);redraw();return;}
 if(prevId!==nextId)redraw();
});

surface.addEventListener('pointerleave',()=>{
 let need=false;
 if(state.hoverX!=null){state.hoverX=null;need=true;}
 if(state.hoverHit&&!state.activeHitId){state.hoverHit=null;surface.dataset.cursor='';need=true;}
 if(need)redraw();
});

surface.addEventListener('dblclick',()=>{if(state.mode!=='2d')$('cam-reset').click();else{state.probe=null;redraw();}});
surface.addEventListener('wheel',e=>{if(state.mode==='2d'||document.activeElement!==surface||e.ctrlKey||e.metaKey)return;e.preventDefault();camera(0,0,e.deltaY<0?1.07:1/1.07);},{passive:false});

function finishDrag(e,isUp){
 if(drag?.id!==e.pointerId)return;
 const d=drag;
 drag=null;
 state.activeHitId=null;
 if(isUp&&!d.moved){
  if(d.hit?.kind==='wslice'){
   state.wSlice=state.wSlice===d.hit.index?-1:d.hit.index;
   dockUI();redraw();
   return;
  }
  if(d.hit&&(d.hit.kind==='focus'||d.hit.kind==='focus-drag')){
   state.focusIdx=state.focusIdx===d.hit.index?-1:d.hit.index;
   redraw();
   return;
  }
  if(d.mode==='cam'&&(state.mode==='3d'||state.mode==='4d')){
   fireImpulse((d.cx/d.rect.width)*2-1,(d.cy/d.rect.height)*2-1);
   return;
  }
 }
 redraw();
}
surface.addEventListener('pointerup',e=>finishDrag(e,true));
surface.addEventListener('pointercancel',e=>finishDrag(e,false));
surface.addEventListener('lostpointercapture',e=>finishDrag(e,false));

surface.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
 e.preventDefault();
 if(state.mode==='2d'){state.probe=e.key==='Home'?null:clamp((state.probe??.5)+(e.key==='ArrowLeft'||e.key==='ArrowDown'?-.035:.035));redraw();return;}
 if(e.key==='Home')$('cam-reset').click();
 else if(state.mode==='4d'&&e.shiftKey){state.wAngle+=e.key==='ArrowLeft'?-.18:.18;redraw();}
 else camera(e.key==='ArrowLeft'?-.13:e.key==='ArrowRight'?.13:0,e.key==='ArrowUp'?.09:e.key==='ArrowDown'?-.09:0,1);
});

document.addEventListener('keydown',e=>{
 const tag=document.activeElement?.tagName;
 if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA')return;
 if(e.code==='Space'&&tag!=='BUTTON'){e.preventDefault();fireImpulse(0,0);}
 else if((e.key==='e'||e.key==='E')&&state.mode!=='2d'){state.explode=!state.explode;dockUI();redraw();}
 else if(e.key==='s'||e.key==='S'){state.scanner=!state.scanner;dockUI();redraw();}
});

const deskEl=$('studio-desk');
if(deskEl){
 deskEl.addEventListener('pointermove',e=>{
  if(media.matches||e.pointerType==='touch'||window.innerWidth<=720)return;
  const rc=deskEl.getBoundingClientRect();
  const nx=((e.clientX-rc.left)/rc.width)*2-1;
  const ny=((e.clientY-rc.top)/rc.height)*2-1;
  deskEl.style.setProperty('--tilt-x',(3.2-ny*2.2).toFixed(2)+'deg');
  deskEl.style.setProperty('--tilt-y',(-2.4+nx*2.6).toFixed(2)+'deg');
 });
 deskEl.addEventListener('pointerleave',()=>{
  deskEl.style.setProperty('--tilt-x','3.2deg');
  deskEl.style.setProperty('--tilt-y','-2.4deg');
 });
}
media.addEventListener?.('change',()=>{if(media.matches){state.paused=true;state.mode='2d';pauseUI();modeUI();}});
$('nav-studio')?.addEventListener('click',()=>setPage('studio'));
$('nav-nodes')?.addEventListener('click',()=>setPage('nodes'));
if(nodeEngine&&typeof createNodeMatrixUI==='function'){
 nodeUI=createNodeMatrixUI(nodeEngine,{
  openInBooth:(idx)=>{
   selectIndex(idx);
   state.group=-1;state.query='';if($('find'))$('find').value='';
   refreshBrowse();
   setPage('studio');
   $('workbench').focus();
  },
  fireBoothPulse:(idx)=>{
   if(idx===state.idx)fireImpulse(0,0);
  }
 });
}
new ResizeObserver(()=>{r.resize();redraw();}).observe(surface);
new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)redraw();else{if(raf)cancelAnimationFrame(raf);raf=0;last=0;}}).observe(surface);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=0;if(state.page==='nodes')nodeUI?.onShow();else redraw();}else{if(raf){cancelAnimationFrame(raf);raf=0;}nodeUI?.onHide();}});
pauseUI();selectIndex(0);
