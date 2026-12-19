const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v)), lerp=(a,b,t)=>a+(b-a)*t, tau=2*Math.PI;
const gauss=(x,m,w)=>Math.exp(-(((x-m)/Math.max(.001,w))**2));
const rnd=i=>{const h=Math.sin(i*12.9898+78.233)*43758.5453;return h-Math.floor(h);};
const soft=(x,k)=>Math.tanh(x*k)/Math.tanh(k);
const normFreq=x=>clamp(Math.log(Math.max(20,x)/20)/Math.log(1000));
function frame(s,params,t,profile,compare){
 const n=s.controls.map((r,i)=>(params[i]-r.min)/(r.max-r.min));const [a,b,c]=n,[A,B,C]=params,k=s.model;
 const col=groups[s.group][1], cyan='#68dff4', purple='#947aff', mint='#83edd0', amber='#ffca83', pink='#f496e5', white='#e1ecff', dim='#6883a6';
 const sig=profile==='Vocal'?1:profile==='Drums'?2:3;
 const rate=profile==='Vocal'?1.1:profile==='Drums'?1.5:.85;
 const ref=x=> clamp(.51+.12*Math.sin(x*12+rate)+.08*Math.sin(x*23-1.6)+.13*gauss(x,.40,.22)-.20*x,0,1);
 const env=x=>.16+.63*(.75*gauss(x,.15,.11)+.85*gauss(x,.40,.13)+gauss(x,.69,.14)+.46*gauss(x,.91,.08));
 const w=(x,p=0)=>{const u=(29+sig*6)*x+p;return (Math.sin(u)+.30*Math.sin(u*2.01+.7)+.13*Math.sin(u*3.07))*env(x)*.63;};
 const h=(x,c0=.2)=>.25+.51*gauss(x,c0,.16)+.10*Math.sin(x*18)+.05*Math.cos(x*63);
 const lobes=(x,shift=0)=>clamp(.10+.58*gauss(x,.27+shift,.085)+.41*gauss(x,.52+shift,.11)+.24*gauss(x,.77+shift,.08));
 const notch=(x,f,d=.18,width=.06)=>d*gauss(x,f,width);
 const wave=x=>w(x,t*.35);
 const layer=(fn,label,color,z=.0,opt={})=>({fn,label,color,z,steps:102,...opt});
 const p=(a1,a2)=>[layer(a1,'Referentie',dim,-.52,{dash:true}),layer(a2,'Weergave',col,.32)];
 const paths=(arr,detail={})=>({type:'paths',arr,...detail});
 const tracks=(curves)=>paths(curves.map(([f,l,x,z])=>layer(f,l,x,z)));
 const mix=(orig,fn,x,m=c)=>compare?orig(x):lerp(orig(x),fn(x),m);
 const id=x=>x;
 const simple=(f,other=x=>0)=>paths([layer(other,'Referentie',dim,-.48,{dash:true}),layer(f,'Weergave',col,.30)]);
 const r=(f)=>compare?ref:f;
 const rr=(f)=>compare?wave:f;
 if(k==='eq'||k==='master-eq'||k==='eq-dyn'||k==='ai-eq'){
   let f;
   if(k==='eq')f=x=>.5+A/34*(1-sigmoid((x-.26)*13))+B/29*gauss(x,.49,.13)+C/34*sigmoid((x-.68)*14);
   if(k==='master-eq')f=x=>.5+A/23*(1-sigmoid((x-.23)*12))+B/16*gauss(x,.50,.20)+C/23*sigmoid((x-.68)*10);
   if(k==='eq-dyn')f=x=>.51-.42*c*(.38+.55*(1-b)*(.62+.37*Math.sin(t*2.2)**2))*gauss(x,normFreq(A),.075);
   if(k==='ai-eq')f=x=>clamp(ref(x)+a*(b-.48)*.26*Math.sin(x*6)+a*(.10-.18*c)*Math.cos(x*12));
   return paths(p(k==='ai-eq'?ref:x=>.5,compare?(k==='ai-eq'?ref:x=>.5):f),{min:0,max:1,bands:[.20,k==='eq-dyn'?normFreq(A):.49,.78],points:true});
 }
 if(k==='compress'||k==='master-comp'){
   const threshold=a*.82, ratio=compare?1:B;
   const fn=x=>{const knee=k==='compress'?c*.31:.19,d=x-threshold,after=d>knee/2?threshold+d/ratio:d< -knee/2||knee<1e-5?x:x+(1/ratio-1)*(d+knee/2)**2/(2*knee);return clamp(after+(k==='master-comp'?c*.22:0));};
   return paths(p(id,fn),{min:0,max:1,bands:[threshold],points:true});
 }
 if(k==='tanh'||k==='clip'||k==='distort'){
   const fn=x=>{const xx=2*x-1;const drive=1+a*(k==='distort'?10:5);let q;
     if(k==='clip'){const ceiling=Math.pow(10,B/20);q=lerp(clamp(xx*drive,-ceiling,ceiling),soft(xx*drive/ceiling,1)*ceiling,c);}
     else if(k==='distort')q=lerp(xx,2/(1+Math.exp(-(xx+(b-.5)*.49)*drive*3))-1,c);
     else q=lerp(xx,soft((xx+(b-.5)*.45)*drive,1),c);return (q+1)/2;};
   return paths(p(id,compare?id:fn),{min:0,max:1,mid:.5,bands:[.5]});
 }
 if(k==='bands'||k==='vocoder'||k==='v-exciter'||k==='m-exciter'||k==='shift'||k==='dither'||k==='ai-mix'){
   const arr=[];
   const count=k==='vocoder'?Math.round(A):k==='shift'?32:36;
   for(let j=0;j<count;j++){
     const x=(j+.5)/count,g=x<.33?0:x<.66?1:2;
     const dry=ref(x)*(.64+.36*rnd(j+2));
     let wet=dry;
     if(k==='bands')wet=dry*(1-n[g]*.55);
     if(k==='vocoder')wet=.1+(.75*lobes(x)*(.45+.5*b)+.13*c)*(.53+.47*rnd(j));
     if(k==='v-exciter')wet=clamp(dry+(x>normFreq(A)?(.16+.27*b)*c*(.5+.5*rnd(j+9)):0));
     if(k==='m-exciter')wet=clamp(dry+a*c*.52*gauss(x,.30+.50*b,.22)*(.35+.65*rnd(j+12)));
     if(k==='shift')wet=.10+.76*gauss(((x-(a-.5)*.58)+1)%1,.4,.19)*(.35+b*.57)*(.4+.6*rnd(j+15*c));
     if(k==='dither')wet=(.08+.43*(1-a))*((1-b)*(.64+.34*rnd(j)) + b*(.18+Math.pow(x,3)))*(.4+.6*c);
     if(k==='ai-mix')wet=clamp(dry+(.20*(n[g]-.4))+.09*gauss(x,.50,.36));
     arr.push({x,dry,wet:compare?dry:clamp(wet),color:[amber,col,cyan][g]});
   }return {type:'bars',arr,labels:k==='dither'?['Ruisreferentie','Gevormde ruis']:k.includes('exciter')?['Bron','Boventonen']:['Bron','Doelvorm']};
 }
 if(k==='gate'||k==='transient'||k==='rider'||k==='breath'||k==='declick'||k==='deplosive'||k==='maximizer'||k==='restore'||k==='declip'||k==='isolate'||k==='smart-dynamics'){
   const markers=k==='breath'?[.28,.55,.80]:k==='declick'?[.29,.53,.74]:k==='deplosive'?[.13,.53]:k==='restore'?[.27,.64]:k==='declip'?[.25,.49,.75]:[];
   const q=x=>markers.reduce((y,m)=>Math.max(y,gauss(x,m,k==='declick'?.011+b*.016:k==='deplosive'?.028+a*.04:.05)),0);
   let dry=wave,wet;
   switch(k){
    case 'gate':wet=x=>wave(x)*lerp(clamp((env(x)-a*.70+b*.17)*(4-2*c)),1,b*.07);break;
    case 'transient':wet=x=>wave(x)*mix(id,y=>clamp(.72+(a-.26)*gauss(y,.18,.09)*2+(b-.35)*gauss(y,.59,.22),0,1.42),x,c);break;
    case 'rider':wet=x=>wave(x)*(1+(a*.85-env(x))*(.55+b)*(.85-.28*c));break;
    case 'breath':dry=x=>wave(x)+(.4*(rnd(x*400)-.5))*q(x);wet=x=>wave(x)+(dry(x)-wave(x))*(1-b*a)*(.75+c*.25);break;
    case 'declick':dry=x=>wave(x)+q(x)*.84;wet=x=>wave(x)+q(x)*.84*(1-a*c);break;
    case 'deplosive':dry=x=>wave(x)+Math.sin(x*42)*q(x)*.55;wet=x=>wave(x)+(dry(x)-wave(x))*(1-b*c);break;
    case 'maximizer':wet=x=>soft(wave(x)*(1+a*5),1)*(.46+b*.43)*(1-.16*c*Math.sin(x*4)**2);break;
    case 'restore':dry=x=>wave(x)*(1-.74*q(x))+(rnd(x*480)-.5)*.18;wet=x=>lerp(dry(x),wave(x),a*.68+b*.12+c*.16);break;
    case 'declip':dry=x=>clamp(wave(x)*1.8,-(.1+.6*a),.1+.6*a);wet=x=>lerp(dry(x),wave(x),b*c);break;
    case 'isolate':dry=x=>wave(x)+(rnd(x*663)-.5)*(.31+b*.29);wet=x=>wave(x)*(1+.12*c)+(dry(x)-wave(x))*(1-a);break;
    default:wet=x=>soft(wave(x)*(1+a*.9),1)*(.8+b*.3)*(1-c*.09*Math.cos(x*t*6));break;
   }
   return paths([layer(dry,'Bron',dim,-.50,{dash:true}),layer(compare?dry:wet,'Bewerking',col,.3),...(['rider','gate','maximizer','smart-dynamics'].includes(k)?[layer(k==='rider'?x=>.21+a*.27:k==='gate'?x=>a*.37:x=>.38+b*.24,'Doellijn',amber,.72,{dash:true})]:[])],{markers,mid:0});
 }
 if(k==='doubler'||k==='chorus'||k==='vibrato'||k==='tremolo'||k==='ringmod'||k==='lofi'||k==='scope'||k==='transform'||k==='autopan'||k==='crusher'){
   let f=wave,g=null,l='Weergave',m='Tweede laag';
   const mod=x=>Math.sin(t*rate+(2+Math.abs(a)*17)*x);
   switch(k){
    case 'doubler':f=x=>w(x-a*.11,.15+b);g=x=>w(x+a*.1,-.15-b)*c;m='Double rechts';l='Double links';break;
    case 'chorus':f=x=>w(x+mod(x)*b*.12,t*.27);g=x=>lerp(wave(x),w(x-mod(x+.08)*b*.1,c),c);m='Modulatie 2';break;
    case 'vibrato':f=x=>lerp(wave(x),w(x,(b*1.7)*mod(x)),c);g=x=>mod(x)*b*.28;m='Pitchmodulatie';break;
    case 'tremolo':g=x=>.22+(.36-.02*c)*lerp((1+mod(x))/2,mod(x)>.15?1:.1,c)*b;f=x=>wave(x)*(1-b+b*g(x));m='LFO envelop';break;
    case 'ringmod':f=x=>lerp(wave(x),w(x)*mod(x)*b,c);g=x=>mod(x)*.34;m='Carrier';break;
    case 'lofi':f=x=>soft(w(x+Math.sin(x*17+t)*a*.04)*1.2,1.2)*(.91-c*.22)+b*(rnd(x*500)-.5)*.18;break;
    case 'scope':f=x=>w(x*(.35+a*1.8),c)*(b+.28);g=x=>w(x*(.35+a*1.8)+.02,-c)*(b+.28);l='Links';m='Rechts';break;
    case 'transform':f=x=>lerp(wave(x),w(x*(.5+a*1.35),b*1.5),c);g=x=>.17+.55*lobes(x,(b-.5)*.20);m='Formantcontour';break;
    case 'autopan':f=x=>wave(x)*Math.cos((mod(x+c)*b*.5+.5)*Math.PI/2);g=x=>wave(x)*Math.sin((mod(x+c)*b*.5+.5)*Math.PI/2);l='Links';m='Rechts';return paths([layer(compare?wave:f,l,col,.1),layer(compare?wave:g,m,purple,.56),layer(x=>mod(x+c)*b*.45,'Panpad',cyan,-.6,{dash:true})],{orbit:true,orb:mod(t*.1+c)*b,mid:0});
    case 'crusher':f=x=>{const bits=Math.min(10,A),q=(1<<bits)/2,step=1/(125/(1+B*.24));return lerp(wave(x),Math.round(w(Math.floor(x/step)*step)*q)/q,c);};break;
   }
   return paths([layer(wave,'Bron',dim,-.54,{dash:true}),layer(rr(f),l,col,.37),...(g?[layer(compare?wave:g,m,purple,.75)]:[])],{mid:0});
 }
 if(k==='flanger'||k==='phaser'||k==='filter'||k==='formant'||k==='resonator'||k==='reference'||k==='master-ai'){
   let dry=x=>.48,f;
   if(k==='flanger')f=x=>.57-.54*(.25+b*.75)*Math.sin(x*x*(16+c*70)+Math.sin(t*(.4+a*6))*2.2)**2;
   if(k==='phaser')f=x=>{let v=.68;for(let i=0;i<Math.max(1,Math.round(B/2));i++)v-=notch(x,.21+i*.13+.11*Math.sin(t*(.2+a*3)),.19+c*.16,.024);return clamp(v);};
   if(k==='filter'){const cut=normFreq(A);f=x=>clamp(.70*(1-sigmoid((x-cut)*(9+32*c)))+gauss(x,cut,.033)*b*.62);}
   if(k==='formant'){dry=x=>lobes(x);f=x=>lerp(dry(x),.13+(.75+b*.20)*lobes(x,(a-.5)*.24),c);}
   if(k==='resonator'){const base=.17+normFreq(A)*.23;f=x=>clamp(.13+Array.from({length:6},(_,i)=>notch(x,base+i*(.07+c*.035),(.24+b*.53)/(1+i*.17),.039-b*.022)).reduce((acc,v)=>acc+v,0));}
   if(k==='reference'){dry=ref;f=x=>lerp(h(x,.34+c*.23),ref(x)+(a-.5)*.24,b);}
   if(k==='master-ai'){dry=ref;f=x=>clamp(lerp(ref(x),.69-.28*x+.13*Math.cos(x*6+b*2.6),c)+(a-.5)*.18);}
   return paths(p(dry,compare?dry:f),{min:0,max:1,bands:k==='filter'?[normFreq(A)]:[]});
 }
 if(k==='linear'){
  const fn=x=>{const d=(x-.5)*(45+95*b);return (Math.abs(d)<1e-6?1:Math.sin(d)/(d))*.78*Math.exp(-Math.abs(d)*(.016+.14*(1-a)))*(.64+.36*c);};
  return paths([layer(x=>Math.abs(x-.5)<.013?.70:0,'Neutrale impuls',dim,-.36,{dash:true,steps:155}),layer(compare?x=>Math.abs(x-.5)<.013?.70:0:fn,'FIR impuls',col,.24,{steps:165})],{bands:[.50],mid:0});
 }
 if(k==='stereo'||k==='vector'||k==='multi-stereo'){
   const points=[];let layerCount=k==='multi-stereo'?3:1;
   for(let j=0;j<layerCount;j++){const spread=compare?.52:(k==='multi-stereo'?n[j]:a);
   for(let i=0;i<150;i++){const u=i*.36+j*.57,env=.14+.74*rnd(i+j*14),sign=Math.sin(u+t*1.2);
    const x=(Math.cos(u*1.65+j)*.7+Math.sin(u*.75)*.26)*env*spread*.93+(k==='stereo'?(b-.5)*.45:0);
    const y=sign*env*(.68+.21*c),z=(i/149-.5)*.85+(j-1)*.44;
    points.push({x,y,z,alpha:.27+env*.64,color:layerCount===3?[amber,mint,purple][j]:col});}}
   return {type:'cloud',points,labels:k==='multi-stereo'?['Laag','Midden','Hoog']:['Mid / Side punten','Tijdsdiepte'],ring:true};
 }
 if(k==='channel'||k==='chain'||k==='mix-assistant'||k==='legacy'){
   const names=k==='legacy'?['Gate','Low cut','De-ess','Comp','Body','Presence','Color','Air','Space','Limit']:k==='mix-assistant'?['Bron','Analyse','EQ','Dynamics','Stereo','Review']:['Input','High pass','EQ','Comp','Output'];
   return {type:'chain',nodes:names.map((name,i)=>({name,level:compare?.25:clamp(.22+n[i%3]*.71-.04*(i%4)),color:[cyan,col,purple,amber][i%4]})),labels:['Signaalpad','Activiteit']};
 }
 if(k==='align'||k==='stems'){
   const count=k==='align'?2:4;
   return {type:'lanes',lanes:Array.from({length:count},(_,j)=>({label:(k==='align'?['Referentie','Take']:['Stem','Drums','Bas','Overig'])[j],color:[cyan,pink,amber,purple][j],fn:x=>Math.abs(w((x+(k==='align'&&j?.14*b*(compare?1:1-a):j*.045))*(1+j*.065),t*.18+j)*(.44+.15*j+(k==='stems'?a*.18:c*.035)))})),markers:k==='align'?[.17,.37,.61,.82]:[],labels:k==='align'?['Ankerpunten','Frasering']:['Stemlagen','Relatieve energie']};
 }
 if(k==='grains'||k==='spectrogram'){
   const chunks=[];
   const amount=k==='grains'?Math.round(15+b*38):144;
   for(let i=0;i<amount;i++){const gx=k==='grains'?(i+.45)/amount:(i%24+.3)/24,gy=k==='grains'?clamp(.5+(rnd(i+7)-.5)*c):Math.floor(i/24)/5;
     const strength=k==='grains'?.18+.72*rnd(i+5):clamp((.36+.56*a)*Math.abs(Math.sin(gx*(16+b*18)+gy*4+t*.6))*gauss(gy,.32+.24*Math.sin(gx*12),.29)*1.98*(.7+.3*c));
     chunks.push({x:gx,y:gy,z:k==='grains'?(rnd(i+18)-.5)*c:.15+strength*.67,w:k==='grains'?.02+a*.099:.035,h:k==='grains'?.05+strength*.067:.127,alpha:compare?strength*.28:strength,color:k==='grains'?[cyan,purple,col][i%3]:strength>.66?cyan:strength>.31?purple:blue});}
   return {type:'tiles',chunks,labels:k==='grains'?['Grains','Tijd / spreiding']:['Intensiteit','Frequentie door tijd']};
 }
 if(k==='shimmer'||k==='dereverb'){
   const fn=x=>Math.max(0, Math.sin(x*(66+a*20)+t)*.22+.58)*Math.exp(-x*(1+(1-b)*4.5));
   if(k==='dereverb')return paths(p(fn,compare?fn:x=>fn(x)*Math.exp(-x*(3+b*8))*(.6+.4*c)*(.72+.28*a)),{min:0,max:1});
   return tracks([[fn,'Direct',dim,-.55],...[1,2,3,4].map((j)=>[x=>compare?0:(x>j*.078?fn(x-j*.078)*Math.exp(-j*.33)*c*(.85+.15*Math.sin(x*tau*(a+j))):0),'Reflectie '+j,[col,purple,cyan,mint][j-1],j*.37-.5])]);
 }
 if(k==='spectrum'||k==='loudness'){
  if(k==='loudness')return paths([layer(x=>.54+.12*Math.sin(x*16+t*.45)*a+.12*Math.sin(x*41)*c,'Momentary',col,.55),layer(x=>.54+.14*Math.sin(x*13+t*.30)*b,'Short term',purple,.15),layer(x=>.52+.063*Math.sin(x*5+t*.1),'Integrated',cyan,-.3),layer(x=>a*.65,'Doel',dim,-.58,{dash:true})],{min:0,max:1});
  return paths(Array.from({length:9},(_,j)=>layer(x=>clamp(ref(x)+(1-a)*.22*(rnd(Math.floor(x*105)+j*31)-.5)+.09*Math.sin(x*(22-6*b)+t*.85-j*.7)-j*.023+c*.12),j===0?'Actueel':'Historie '+j,j===0?col:purple,.76-j*.22,{alpha:1-j*.09,steps:93})),{min:0,max:1,frontOnly:2});
 }
 if(k==='phase'||k==='tuner'){
   const read=k==='phase'?Math.cos(A/180*Math.PI)*(.85+.15*b)*(.8+.2*c):clamp(B/50+Math.sin(t*1.5)*(1-c)*.18+(A-440)/55,-1,1);
   return {type:'dial',amount:compare?0:read,readout:k==='phase'?read.toFixed(2):Math.round(read*50)+' ¢',labels:k==='phase'?['Correlatie','Fasehoek']:['Toonafwijking','Kalibratie']};
 }
 if(k==='matches'){
   return {type:'scores',rows:['Neon Keys','Dust Kit','Night Bass','Velvet Vox'].map((name,i)=>({name,score:clamp(.32+n[i%3]*.45+.16*rnd(i+2)-(compare?.13:0),0,.99),color:[cyan,col,amber,pink][i]})),labels:['Voorbeeldscore','Referentie']};
 }
 throw Error('Onbekende scène '+k);
}
const blue='#416eb5', sigmoid=z=>1/(1+Math.exp(-z));
