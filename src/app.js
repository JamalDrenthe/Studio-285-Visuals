const $=id=>document.getElementById(id), media=matchMedia('(prefers-reduced-motion: reduce)');
const surface=$('scene'), r=createRenderer(surface);
const state={idx:0,group:0,query:'',mode:media.matches?'2d':'3d',paused:media.matches,compare:false,profile:'Vocal',time:0,yaw:.31,pitch:.375,zoom:1,probe:null};
const settings=catalog.map(s=>s.controls.map(p=>p.value));
const fmt=(n,p)=>Number.isInteger(n)?n+p.unit:Number(n).toFixed(1)+p.unit;
let raf=0,last=0,visible=true,isDirty=true,paintTick=0,dispatchCounter=0;
const selected=()=>catalog[state.idx], value=()=>settings[state.idx];
const uiButton=(name,cb)=>{const a=document.createElement('button');a.type='button';a.textContent=name;a.addEventListener('click',cb);return a;};
function validatedIdx(i){return Number.isInteger(i)&&i>=0&&i<catalog.length;}
function redraw(){isDirty=true;if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(loop);}
function loop(ms){
 raf=0;if(!visible||document.hidden){last=0;return;}
 const since=(ms-(last||ms))/1000;last=ms;if(!state.paused){state.time+=Math.min(.07,since);paintTick+=since;}
 if(isDirty||(!state.paused&&paintTick>1/38)){
  paintTick=0;isDirty=false;
  const s=selected(), f=frame(s,value(),state.time,state.profile,state.compare);
  r.draw(s,f,state);
 }
 if(!state.paused)raf=requestAnimationFrame(loop);
}
function getCategory(){return state.query?-1:state.group;}
function matches(){
 const t=state.query.toLocaleLowerCase().trim();
 return catalog.filter(s=>(t||state.group<0||s.group===state.group)&&(!t||(s.name+' '+s.description+' '+groups[s.group][0]).toLocaleLowerCase().includes(t)));
}
function categoryUI(){
 $('categories').replaceChildren(...[[-1,'Alle effecten',catalog.length,'#a4bfed'],...groups.map((g,i)=>[i,g[0],breaks[i+1]-breaks[i],g[1]])].map(([i,name,total,col])=>{
  const b=uiButton('',()=>{state.group=i;state.query='';$('find').value='';const results=matches();if(!results.some(x=>x.index-1===state.idx))selectIndex(results[0].index-1,false);else refreshBrowse();bFocus(i);});
  b.dataset.cat=i;b.setAttribute('aria-pressed',String(i===getCategory()));b.style.setProperty('--tab-color',col);const badge=document.createElement('span');badge.textContent=String(total).padStart(2,'0');b.append(badge,name);return b;
 }));
}
function bFocus(i){$('categories').querySelector('[data-cat="'+i+'"]')?.focus();}
function rackUI(){
 const a=matches();$('results').textContent=String(a.length).padStart(2,'0');
 $('rack-items').replaceChildren();$('picker').replaceChildren();
 if(!a.length){const p=document.createElement('p');p.className='help';p.textContent='Geen effecten gevonden.';$('rack-items').append(p);const o=new Option('Geen resultaten','');o.disabled=true;$('picker').add(o);$('picker').disabled=true;return;}
 $('picker').disabled=false;
 if(!a.includes(selected())){const o=new Option('Kies een resultaat','');o.disabled=true;o.selected=true;$('picker').add(o);}
 for(const s of a){
  const n=s.index-1,b=uiButton('',()=>{selectIndex(n);$('rack-items').querySelector('[data-index="'+n+'"]')?.focus({preventScroll:true});});
  b.className='rack-item';b.dataset.index=n;b.setAttribute('aria-current',String(n===state.idx));const i=document.createElement('i');i.setAttribute('aria-hidden','true');i.textContent=String(s.index).padStart(2,'0');b.append(i,s.name);$('rack-items').append(b);
  $('picker').add(new Option(s.name,String(n),false,n===state.idx));
 }
}
function refreshBrowse(){categoryUI();rackUI();}
function controlsUI(){
 $('controls').replaceChildren(...selected().controls.map((p,i)=>{
 const parent=document.createElement('div'), label=document.createElement('label'), out=document.createElement('output'), input=document.createElement('input');
 parent.className='param';const id='value-'+i;label.htmlFor=id;label.textContent=p.label;
 out.id='out-'+i;out.setAttribute('for',id);out.value=fmt(value()[i],p);
 input.type='range';input.id=id;input.min=p.min;input.max=p.max;input.step=p.step;input.value=value()[i];input.setAttribute('aria-valuetext',fmt(value()[i],p));
 input.oninput=()=>{value()[i]=Number(input.value);out.value=fmt(value()[i],p);input.setAttribute('aria-valuetext',out.value);readoutsUI();redraw();};
 parent.append(label,out,input);return parent;
 }));
}
function readoutsUI(){
 $('readouts').replaceChildren(...selected().controls.map((p,i)=>{const d=document.createElement('div'),l=document.createElement('span'),v=document.createElement('strong');l.textContent=p.label;v.textContent=fmt(value()[i],p);d.append(l,v);return d;}));
}
function legendUI(){
 const z=frame(selected(),value(),state.time,state.profile,state.compare);
 const labels=z.arr?z.arr.map(x=>[x.label,x.color]).slice(0,4):(z.labels??['Bron','Weergave']).map((x,i)=>[x,i%2?groups[selected().group][1]:'#9ab3da']);
 $('legend').replaceChildren(...labels.map(([x,c])=>{const s=document.createElement('span'),d=document.createElement('i');d.style.setProperty('--legend-color',c);d.setAttribute('aria-hidden','true');s.append(d,x);return s;}));
}
function modeUI(){
 const d=state.mode==='3d';document.body.dataset.mode=state.mode;
 $('mode-3d').setAttribute('aria-pressed',String(d));$('mode-2d').setAttribute('aria-pressed',String(!d));
 $('view-label').textContent=d?'3D / PERSPECTIEF':'2D / MEETGRAFIEK';
 $('help').textContent=d?'Draai met horizontaal slepen of de pijlen. De cameraknoppen werken ook met aanraking.':'Tik, klik of gebruik de pijlen om een meetpunt op de horizontale as te kiezen.';
 document.querySelector('.camera').hidden=!d;
 surface.setAttribute('aria-label',selected().name+' · '+(d?'3D scène':'2D meetgrafiek')+' · '+selected().axis.join(' / ')+' · gesimuleerde meetdata');
 redraw();
}
function selectIndex(i,refresh=true){
 if(!validatedIdx(i))return;
 state.idx=i;state.probe=null;const s=selected(),g=groups[s.group];document.documentElement.style.setProperty('--accent',g[1]);
 $('fx-index').textContent=String(s.index).padStart(2,'0')+' / 62';$('fx-group').textContent=g[2];$('fx-name').textContent=s.name;$('fx-description').textContent=s.description;
 if(refresh)refreshBrowse();else{categoryUI();rackUI();}
 controlsUI();readoutsUI();legendUI();modeUI();
}
$('find').addEventListener('input',e=>{state.query=e.target.value;refreshBrowse();});
$('find').addEventListener('keydown',e=>{if(e.key==='Enter'){const m=matches()[0];if(m){e.preventDefault();selectIndex(m.index-1);$('workbench').focus();}}});
$('picker').onchange=e=>{if(e.target.value!=='')selectIndex(Number(e.target.value));};
$('mode-2d').onclick=()=>{state.mode='2d';state.probe=null;modeUI();};
$('mode-3d').onclick=()=>{state.mode='3d';state.probe=null;modeUI();};
$('reset').onclick=()=>{settings[state.idx]=selected().controls.map(p=>p.value);controlsUI();readoutsUI();redraw();};
$('profile').onchange=e=>{state.profile=e.target.value;redraw();};
function pauseUI(){$('pause').setAttribute('aria-pressed',String(state.paused));$('pause').textContent=state.paused?'Speel animatie':'Pauzeer';}
$('pause').onclick=()=>{state.paused=!state.paused;pauseUI();last=0;redraw();};
$('compare').onclick=()=>{state.compare=!state.compare;$('compare').setAttribute('aria-pressed',String(state.compare));$('demo-label').textContent=state.compare?'BRONWEERGAVE':'DEMO DATA';redraw();};
function camera(y,p,z){state.yaw+=y;state.pitch=clamp(state.pitch+p,-.80,.95);state.zoom=clamp(state.zoom*z,.70,1.35);redraw();}
$('cam-left').onclick=()=>camera(-.15,0,1);$('cam-right').onclick=()=>camera(.15,0,1);
$('cam-in').onclick=()=>camera(0,0,1.10);$('cam-out').onclick=()=>camera(0,0,1/1.10);
$('cam-reset').onclick=()=>{state.yaw=.31;state.pitch=.375;state.zoom=1;redraw();};
let drag=null;
function probe(e){const a=surface.getBoundingClientRect();return clamp((e.clientX-a.left)/a.width);}
surface.addEventListener('pointerdown',e=>{
 if(e.button!==0&&e.pointerType!=='touch')return;
 if(state.mode==='2d'){state.probe=probe(e);redraw();return;}
 drag={id:e.pointerId,x:e.clientX,y:e.clientY};surface.setPointerCapture(e.pointerId);
});
surface.addEventListener('pointermove',e=>{
 if(drag?.id===e.pointerId&&state.mode==='3d'){camera((e.clientX-drag.x)*.012,(e.clientY-drag.y)*.009,1);drag={id:e.pointerId,x:e.clientX,y:e.clientY};}
});
['pointercancel','lostpointercapture','pointerup'].forEach(ev=>surface.addEventListener(ev,e=>{if(drag?.id===e.pointerId)drag=null;}));
surface.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
 e.preventDefault();
 if(state.mode==='2d'){state.probe=e.key==='Home'?null:clamp((state.probe??.5)+(e.key==='ArrowLeft'||e.key==='ArrowDown'?-.035:.035));redraw();return;}
 if(e.key==='Home')$('cam-reset').click();else camera(e.key==='ArrowLeft'?-.13:e.key==='ArrowRight'?.13:0,e.key==='ArrowUp'?.09:e.key==='ArrowDown'?-.09:0,1);
});
media.addEventListener?.('change',()=>{if(media.matches){state.paused=true;state.mode='2d';pauseUI();modeUI();}});
new ResizeObserver(()=>{r.resize();redraw();}).observe(surface);
new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)redraw();else{if(raf)cancelAnimationFrame(raf);raf=0;last=0;}}).observe(surface);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=0;redraw();}else if(raf){cancelAnimationFrame(raf);raf=0;}});
pauseUI();selectIndex(0);
