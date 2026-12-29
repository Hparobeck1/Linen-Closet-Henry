// Draws a cartoon garment from a few settings. art = {k:kind, c:main color, ...details}
(()=>{
const hex=h=>{h=/^#[0-9a-f]{6}$/i.test(h)?h:'#888888';return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))};
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const dk=(c,t=.25)=>mix(c,'#0c0a14',t),lt=(c,t=.2)=>mix(c,'#ffffff',t),lum=c=>{const[r,g,b]=hex(c);return(r*.3+g*.59+b*.11)/255};
const INK='#17151a';let n=0;
const P=(d,f='none',s='',w=0,x='')=>`<path d="${d}" fill="${f}"${s?` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''} ${x}/>`;
const flip=(s,w=400)=>`<g transform="translate(${w} 0) scale(-1 1)">${s}</g>`,both=(s,w)=>s+flip(s,w);
const svg=(w,h,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w*2}" height="${h*2}">${b}</svg>`;
const PAT={
 plaid:(c,a)=>{let s='';for(let x=-6;x<400;x+=58)s+=P(`M${x} 0V440`,'none',a[0],20,'opacity=".55"')+P(`M${x+29} 0V440`,'none',a[1],4,'opacity=".9"');for(let y=10;y<440;y+=58)s+=P(`M0 ${y}H400`,'none',a[0],20,'opacity=".55"')+P(`M0 ${y+29}H400`,'none',a[1],4,'opacity=".9"');return s},
 wide:(c,a)=>{let s='';for(let y=66;y<440;y+=74)s+=P(`M0 ${y}Q200 ${y+12} 400 ${y}`,'none',a[0],37);return s},
 dots:(c,a)=>{let s='';for(let y=20,k=0;y<440;y+=26,k++)for(let x=k%2?20:34;x<400;x+=28)s+=`<circle cx="${x}" cy="${y}" r="5" fill="${a[0]}"/>`;return s},
 floral:(c,a)=>{let s='';for(let y=30,k=0;y<440;y+=54,k++)for(let x=k%2?26:56;x<400;x+=62)s+=[0,72,144,216,288].map(q=>`<ellipse cx="${x}" cy="${y-9}" rx="6" ry="9" fill="${a[0]}" transform="rotate(${q} ${x} ${y})"/>`).join('')+`<circle cx="${x}" cy="${y}" r="4.5" fill="${a[1]}"/>`+P(`M${x+18} ${y+16}q12-10 16 4q-12 6-16-4Z`,a[1]);return s},
 camo:(c,a)=>{const b='q30-26 58-6t44 22q-10 30-44 22t-40 8q-34-14-18-46Z';let s='';for(let y=0,k=0;y<440;y+=62,k++)for(let x=k%2?-30:20;x<400;x+=128)s+=P(`M${x} ${y}${b}`,a[k%2])+P(`M${x+62} ${y+38}${b}`,dk(c,.42));return s},
 swirl:(c,a)=>{const w=['M-20 90C70 20 130 150 230 80S360 40 430 110','M-20 200C60 130 110 260 200 200S330 130 430 220','M-20 320C80 250 120 380 230 310S350 260 430 340','M130 -10C80 80 190 140 150 230S90 340 170 430','M290 -10C340 70 230 160 290 250S340 340 280 430'];return w.map(d=>P(d,'none',a[0],44)+P(d,'none',a[1],27)+P(d,'none',a[0],13)).join('')},
 tile:(c,a)=>{const[n,g]=a,t='#cbb898',L=(d,s,w)=>P(d,'none',s,w),R4=f=>[0,90,180,270].map(r=>`<g transform="rotate(${r})">${f}</g>`).join('');
  // medallion: four-lobed diamond frame, corner diamonds, dotted centre
  const A=R4(P('M-17-17-6-19Q0-12 6-19L17-17','none',g,2.2)+L('M-14-14-7-15.5Q0-8.5 7-15.5L14-14',n,1.5)+P('M-12-15.4-8.6-12-12-8.6-15.4-12Z',n)+L('M-6-9Q-8.6-6-9-6',n,1.6))+P('M-5.5-8H5.5L8-5.5V5.5L5.5 8H-5.5L-8 5.5V-5.5Z','#efe9da',n,1.8)+P('M-2-2H2V2H-2Z',n)+R4(P('M-1.2-5.6H1.2V-3.4H-1.2Z',n)+P('M-5-5H-3.2V-3.2H-5Z',g));
  // framed square: navy scrolls round a slate panel with a pale star
  const B=P('M-9-9H9V9H-9Z',g)+P('M0-6 1.8-1.8 6 0 1.8 1.8 0 6-1.8 1.8-6 0-1.8-1.8Z','#e2e0d2')+R4(L('M-10-10H10',n,2.6)+[-9,-3,3,9].map(x=>`<circle cx="${x}" cy="-13" r="2.3" fill="none" stroke="${n}" stroke-width="1.9"/>`).join('')+`<circle cx="-13.4" cy="-13.4" r="2" fill="none" stroke="${n}" stroke-width="1.8"/>`);
  const at=(x,y,f)=>`<g transform="translate(${x} ${y})">${f}</g>`;
  // tan lattice, scrolls and little slate flowers between them
  const F=P('M0-4.4 1.6-1.6 4.4 0 1.6 1.6 0 4.4-1.6 1.6-4.4 0-1.6-1.6Z',g)+`<circle r="1.4" fill="${n}"/>`;
  const band=L('M-22 0H22',t,1.5)+L('M-14-1q-4-5 0-6M14-1q4-5 0-6M-14 1q-4 5 0 6M14 1q4 5 0 6',t,1.4);
  const lat=[0,48].map(y=>[24,72].map(x=>at(x,y,band)).join('')).join('')+[0,48].map(x=>[24,72].map(y=>at(x,y,`<g transform="rotate(90)">${band}</g>`)).join('')).join('')+[24,72].map(x=>at(x,96,band)).join('')+[24,72].map(y=>at(96,y,`<g transform="rotate(90)">${band}</g>`)).join('');
  return`<defs><pattern id="tilep" width="96" height="96" patternUnits="userSpaceOnUse" patternTransform="translate(8 14)"><rect width="96" height="96" fill="${c}"/>${lat}${at(24,24,A)}${at(72,72,A)}${at(72,24,B)}${at(24,72,B)}${[[0,0],[96,0],[0,96],[96,96],[48,48],[48,0],[48,96],[0,48],[96,48]].map(q=>at(q[0],q[1],F)).join('')}</pattern></defs><rect x="0" y="0" width="400" height="430" fill="url(#tilep)"/>`},
 stripe:(c,a)=>{let s='';for(let x=4;x<400;x+=11)s+=P(`M${x} 0V440`,'none',a[0],3.6);return s},
 cord:c=>{let s='';for(let x=4;x<400;x+=9)s+=P(`M${x} 0V440`,'none',dk(c,.22),2);return s},
 quilt:c=>{let s='';for(let y=110;y<400;y+=52)s+=P(`M0 ${y}Q200 ${y+10} 400 ${y}`,'none',dk(c,.45),3)+P(`M0 ${y+4}Q200 ${y+14} 400 ${y+4}`,'none',lt(c,.13),2);for(const x of[60,130,270,340])s+=P(`M${x} 60V420`,'none',dk(c,.45),3);return s},
 puff:c=>{let s='';for(const x of[132,166,234,268])s+=P(`M${x} 50Q${x+(x<200?-9:9)} 220 ${x} 420`,'none',dk(c,.3),3)+P(`M${x+5} 60Q${x+(x<200?-4:14)} 220 ${x+5} 410`,'none',lt(c,.25),3);for(let y=130;y<330;y+=38)s+=both(P(`M20 ${y+16}Q58 ${y+2} 96 ${y+14}`,'none',dk(c,.3),3));return s}};
// shearling: a bumpy outline and soft curls inside
function fluff(pts,col,step=13,ink=5,curls=1,line=INK){let q=7;const rnd=()=>(q=(q*16807)%2147483647)/2147483647,B=[],N=pts.length;let carry=0;B.push(pts[0]);for(let i=0;i<N;i++){const[a,b]=pts[i],[x,y]=pts[(i+1)%N],l=Math.hypot(x-a,y-b);let t=step*(.8+rnd()*.4)-carry;while(t<l){B.push([a+(x-a)*t/l,b+(y-b)*t/l]);t+=step*(.8+rnd()*.4)}carry=l-(t-step)}
 if(Math.hypot(B.at(-1)[0]-B[0][0],B.at(-1)[1]-B[0][1])<step*.6)B.pop();let area=0;pts.forEach((p,i)=>{const n=pts[(i+1)%N];area+=p[0]*n[1]-n[0]*p[1]});const sw=area>0?1:0;let d=`M${B[0].map(v=>v.toFixed(1))}`;B.forEach((p,i)=>{const n=B[(i+1)%B.length],c=Math.hypot(n[0]-p[0],n[1]-p[1]);d+=`A${(c*.6).toFixed(1)} ${(c*.6).toFixed(1)} 0 0 ${sw} ${n.map(v=>v.toFixed(1))}`});d+='Z';
 let g=P(d,col,ink?line:'',ink,'stroke-linejoin="round"');if(!curls)return g;const inn=(x,y)=>{let k=false;for(let i=0,j=N-1;i<N;j=i++){const[a,b]=pts[i],[e,f]=pts[j];if(b>y!=f>y&&x<(e-a)*(y-b)/(f-b)+a)k=!k}return k},X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),C=[];
 for(let k=0;k<900&&C.length<90;k++){const x=x0+rnd()*(x1-x0),y=y0+rnd()*(y1-y0);if(inn(x-4,y)&&inn(x+4,y)&&inn(x,y-4)&&inn(x,y+4)&&C.every(c=>Math.hypot(c[0]-x,c[1]-y)>10.5))C.push([x,y,rnd()*360,rnd()])}
 for(const[x,y,a,z]of C)g+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})">`+(z>.62?P('M-4 1a4 4 0 0 1 7-2','none',lt(col,.5),2.8):P('M-4 1.500a4.200 4.200 0 0 1 8 0q-1 3-3.500 1.500','none',dk(col,.17+z*.12),2))+'</g>';return g}
const WOOL=[[172,14],[150,20],[128,36],[110,62],[104,86],[116,116],[136,146],[164,128],[196,110],[182,88],[170,64],[163,42]];
function top(o){const X=o.len||0,H=430+Math.max(0,X),lay=(x,t)=>`<g transform="translate(0 ${t})">${x}</g>`;const id='t'+n++,c=o.c||'#777777',dark=lum(c)<.2,L=o.line||(dark?mix(c,'#ffffff',.2):dk(c,.42)),sl=o.sl||'long';
 const arm={long:['C48 98 28 230 16 366Q40 384 67 381C75 316 88 240 107 190','C366 205 348 98 322 74'],short:['C54 92 36 142 24 192Q52 214 88 216Q98 202 107 184',''],none:['C88 92 104 140 101 196','']}[sl];
 const half=`M200 ${o.k=='crew'?66:52}Q168 ${o.k=='crew'?64:50} 150 38C122 50 96 58 ${sl=='none'?'88 66':'78 74'}${arm[0]}${X>0?`C109 262 98 ${332+X} 92 ${396+X}Q146 ${407+X} 201 ${405+X}V52Z`:`C109 ${262+X*.5} 104 ${332+X} 102 ${396+X}Q150 ${406+X} 201 ${405+X}V52Z`}`;
 const outline=o.flat?'':both(P(half,INK,INK,o.thin?4:12)),fill=both(P(half,c));let s=`<defs><clipPath id="${id}">${P(half)}<path d="${half}" transform="translate(400 0) scale(-1 1)"/></clipPath></defs>`+outline+fill;
 let g='';if(o.split)g+=P('M0 0H400V205L322 190 200 236 78 190 0 205Z',o.split);
 if(o.pat&&PAT[o.pat]){const q=PAT[o.pat](c,o.pc||['#333333','#999999']);g+=q+(X>0?lay(o.pat=='tile'?'<rect width="400" height="430" fill="url(#tilep)"/>':q,430):'')}
 if(o.slc&&sl=='long')g+=both(P('M124 54C104 104 102 150 107 190C90 240 76 316 67 400H0V54Z',o.slc));
 if(o.arm)g+=both(P('M96 70C66 104 48 230 38 372M106 70C78 104 60 230 50 372','none',o.arm,5));
 if(o.trim&&sl!='long')g+=both(sl=='short'?P('M14 188Q52 214 100 208','none',o.trim,16):P('M88 60C88 92 104 140 101 200','none',o.trim,15));
 if(X>0)g+=P(`M107 330C112 ${340+X*.5} 104 ${350+X} 98 ${400+X}L124 ${402+X}C120 ${360+X*.5} 124 330 107 330Z`,'#0a0818','',0,'opacity=".2"')+P(`M322 330C300 400 300 500 262 ${410+X}H420V330Z`,'#0a0818','',0,'opacity=".17"')+P(`M136 420Q128 ${400+X*.6} 122 ${380+X}M264 420Q272 ${400+X*.6} 280 ${380+X}`,'none',L,3.2,'opacity=".6"');
 // light from the left: shade planes, folds
 if(!o.flat)g+=P('M322 74C300 190 312 300 262 410H420V60Z','#0a0818','',0,'opacity=".17"');g+=P('M107 190C112 270 106 340 102 400L128 402C122 330 130 260 107 190Z','#0a0818','',0,'opacity=".2"');
 if(sl=='long')g+=P('M107 190C90 240 76 316 67 386L45 384C54 300 74 220 107 190Z','#0a0818','',0,'opacity=".2"')+(o.flat?'':P('M62 118C46 190 38 260 33 330','none','#ffffff',9,'opacity=".16"'));
 if(!o.flat)g+=P('M132 92C126 180 136 260 128 330','none','#ffffff',11,`opacity="${dark?.1:.2}"`);
 g+=P('M120 214Q150 236 166 270M286 210Q262 250 250 262M140 372Q160 340 158 318M262 384Q250 350 256 330','none',L,3.2,'opacity=".75"');
 if(sl=='long')g+=both(P('M34 250Q52 254 64 246M44 206Q60 214 76 208','none',L,3,'opacity=".7"'));
 s+=`<g clip-path="url(#${id})">${g}`;
 const rib=o.rib||dk(c,.12);
 if(o.hem!='plain'){s+=`<g transform="translate(0 ${X})">`;s+=P('M90 376Q200 390 310 376V420H90Z',rib);for(let x=106;x<300;x+=9)s+=P(`M${x} 383V408`,'none',L,1.8,'opacity=".7"');s+=P('M90 376Q200 390 310 376','none',L,3)+'</g>'}else s+=lay(P('M88 384Q200 396 312 384','none',L,2.4,'stroke-dasharray="7 6"'),X);
 if(sl=='long')s+=both('<g transform="translate(-4 45)">'+(o.hem!='plain'?P('M14 300Q46 314 80 310V350H10Z',rib)+P('M20 300Q48 313 76 310','none',L,3)+P('M30 310 28 332M42 313 40 336M54 314 53 338M66 314 66 338','none',L,1.8):P('M20 306Q48 318 76 314','none',L,3))+'</g>');
 if(sl=='short')s+=both(P('M28 178Q60 200 96 200','none',L,2.6,'stroke-dasharray="7 6"'));
 s+='</g>';
 if(sl!='none')s+=both(P('M107 190C102 150 104 104 122 60','none',L,3.6));
 if(o.yoke)s+=both(P('M104 128Q150 138 197 134','none',L,3)+P('M104 133Q150 143 197 139','none',o.st||L,1.6,'stroke-dasharray="6 5"'));
 if(o.back){const cc=o.col||(o.k=='crew'?rib:c),lap=o.k=='shirt'||o.k=='jacket'||o.k=='sherpa'||o.k=='blazer';
  if(!o.yoke&&o.k!='crew')s+=P('M112 104Q200 122 288 104','none',L,3);if(o.k=='blazer')s+=P(`M200 60V${404+X}`,'none',L,3.4);
  if(o.neck=='turtle')s+=P('M150 80Q144 30 152 8Q200-4 248 8Q256 30 250 80Q200 96 150 80Z',rib,INK,5)+P('M148 48Q200 62 252 48','none',L,3);else s+=o.k=='hood'||o.hd?P('M134 62C120 14 160-4 200-4S280 14 266 62Q258 142 200 150Q142 142 134 62Z',cc,INK,6)+P('M200 0V146','none',L,3):o.k=='sherpa'?fluff([[136,34],[166,18],[200,13],[234,18],[264,34],[280,62],[284,92],[244,104],[200,108],[156,104],[116,92],[120,62]],cc,13,3,1,cc):lap?P('M136 40Q200 8 264 40L272 78Q200 96 128 78Z',cc,INK,5):P('M142 32Q200 6 258 32L256 60Q200 76 144 60Z',o.pat=='tile'?'url(#tilep)':cc,INK,5);
  return wear(o,s,H)}
 const fl=(x,y,w=56)=>P(`M${x} ${y}h${w}v64q-${w/2} 12-${w} 0Z`,c,L,3)+P(`M${x-3} ${y}h${w+6}v17l-${w/2+3} 9-${w/2+3}-9Z`,lt(c,.07),dark?L:INK,3.2)+`<circle cx="${x+w/2}" cy="${y+16}" r="4" fill="${o.btn||INK}"/>`;
 if(o.pk==2)s+=fl(122,150)+fl(222,150);if(o.pk==1)s+=fl(224,150);
 if(o.pk=='patch')s+=P('M226 150h50v52l-25 12-25-12Z','none',L,3);
 if(o.side)s+=both(P('M126 300 118 352','none',INK,4.5)+P('M133 301 125 352','none',L,2));
 if(o.badge)for(const[x,y,w,h,f]of o.badge)s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${f}" stroke="${INK}" stroke-width="2.5"/>`+P(`M${x+8} ${y+h/2}h${w-16}`,'none',lum(f)>.6?'#33456f':'#ffffff',4);
 if(o.text)s+=`<defs><path id="a${id}" d="M112 206Q200 160 288 206"/></defs><text font-family="Rockwell,Roboto Slab,Georgia,serif" font-weight="900" font-size="37" letter-spacing="1" fill="#f3efe4" stroke="${INK}" stroke-width="1" text-anchor="middle"><textPath href="#a${id}" startOffset="50%">${String(o.text).replace(/[^\w ]/g,'').slice(0,9)}</textPath></text>`;
 if(o.print)s+=o.print.map((f,i)=>`<rect x="${138+i*25}" y="172" width="20" height="20" rx="3" fill="${f}"/>`).join('')+P('M138 208h120','none','#f2f2f2',7);
 // collars and closures
 const zip=(y0,y1)=>P(`M200 ${y0}V${y1}`,'none',INK,9)+P(`M200 ${y0}V${y1}`,'none',o.zip||'#c9c9cc',3.5,'stroke-dasharray="4 3"')+P(`M196 ${y0+4}h8v20h-8Z`,o.zip||'#d8d8da',INK,2.5);
 const back=P('M148 40Q200 20 252 40Q244 78 200 82Q156 78 148 40Z',o.in||dk(c,.42),INK,5);
 const stand=(cc)=>back+P('M142 30Q200 4 258 30L252 44Q200 22 148 44Z',dk(cc,.2),INK,5)+both(P('M144 30Q138 62 156 78Q176 92 200 94V72Q168 66 160 40Z',cc,INK,5)+(o.pat=='tile'?P('M144 30Q138 62 156 78Q176 92 200 94V72Q168 66 160 40Z','url(#tilep)',INK,5):''));
 const hood=cc=>P('M134 62C120 14 160-4 200-4S280 14 266 62Q240 100 200 104Q160 100 134 62Z',cc,INK,6)+(o.fur?P('M152 60C140 22 166 4 200 4S260 22 248 60Q228 92 200 96Q172 92 152 60Z','none',INK,24)+P('M152 60C140 22 166 4 200 4S260 22 248 60Q228 92 200 96Q172 92 152 60Z','none',o.fur,17)+P('M152 60C140 22 166 4 200 4S260 22 248 60Q228 92 200 96Q172 92 152 60Z','none',dk(o.fur,.25),15,'stroke-dasharray="1 9"'):'')+P('M160 56C152 26 172 14 200 14S248 26 240 56Q226 80 200 84Q174 80 160 56Z',dk(cc,.5),INK,4.5)+(o.fur?'':both(P('M176 94Q172 122 176 142','none','#dcdce0',4)));
 const flaps=(cc,w=0)=>back+P('M150 40Q200 14 250 40L244 50Q200 30 156 50Z',dk(cc,.15),INK,5)+both(P(`M152 34Q132 44 ${124-w} ${62+w}L${148-w/2} ${112+w}Q180 98 200 76Q168 66 152 34Z`,cc,INK,5));
 const btns=(y0,y1,d)=>{let q='';for(let y=y0;y<=y1;y+=d)q+=`<circle cx="200" cy="${y}" r="5" fill="${o.btn||'#efe9dd'}" stroke="${INK}" stroke-width="2.4"/>`;return q};
 if(o.num)s+=`<text x="200" y="262" font-family="Rockwell,Roboto Slab,Georgia,serif" font-weight="900" font-size="92" text-anchor="middle" fill="${o.trim||'#ffffff'}" stroke="${INK}" stroke-width="3">${+o.num||1}</text>`;
 if(o.k!='crew');
 else if(o.hd)s+=hood(o.col||c)+P('M140 356 158 284H242L260 356Z',lt(c,.04),L,3.4)+P('M152 290 137 352M248 290 263 352','none',L,2.2,'stroke-dasharray="6 5"');
 else if(o.neck=='turtle')s+=P('M150 80Q144 30 152 8Q200-4 248 8Q256 30 250 80Q200 100 150 80Z',rib,INK,5.5)+P('M154 10Q200 0 246 10Q240 22 200 24Q160 22 154 10Z',dk(c,.45),INK,4)+P('M148 54Q200 74 252 54','none',L,3.4)+P('M166 30V62M183 32V66M200 33V67M217 32V66M234 30V62','none',L,2.2,'opacity=".7"');
 else if(o.neck=='v')s+=P('M146 38Q200 18 254 38Q240 84 200 134Q160 84 146 38Z',o.trim||rib,INK,5.5)+P(HOLE.v,o.in||dk(c,.45),INK,4)+P('M184 40h32v11h-32Z','#e9e6de');
 else if(o.neck=='cardi'){s+=P('M192 232V404M208 232V404','none',L,3)+P('M146 38Q200 18 254 38Q240 140 210 236H190Q160 140 146 38Z',rib,INK,5.5)+P(HOLE.cardi,o.in||dk(c,.45),INK,4);for(let y=256;y<390;y+=42)s+=`<circle cx="200" cy="${y}" r="6" fill="${o.btn||'#e9dfc9'}" stroke="${INK}" stroke-width="2.4"/>`}
 else s+=P('M146 38Q200 18 254 38Q246 92 200 94Q154 92 146 38Z',rib,INK,5.5)+P('M160 41Q200 28 240 41Q232 74 200 76Q168 74 160 41Z',o.in||dk(c,.45),INK,4)+P('M184 46h32v12h-32Z','#e9e6de')+P('M157 66 151 72M170 79 166 88M186 86 185 95M214 86 215 95M230 79 234 88M243 66 249 72','none',L,2.2);
 if(o.k=='crew'&&o.neck=='henley'){s+=P('M188 90h24v76h-24Z',lt(c,.05),L,3);for(const y of[104,126,148])s+=`<circle cx="200" cy="${y}" r="4.6" fill="#efe9dd" stroke="${INK}" stroke-width="2.2"/>`}
 if(o.k=='qz')s+=zip(86,190)+stand(o.col||c);
 if(o.polo)s+=P('M186 80V178H214V80','none',L,3.4)+btns(122,164,34)+flaps(o.col||c);else if(o.k=='shirt'||o.k=='jacket'){s+=P('M187 80V404M213 80V404','none',L,3)+btns(126,390,o.k=='jacket'?52:42)+flaps(o.col||c);if(o.st)s+=P('M191 90V400M209 90V400','none',o.st,1.6,'stroke-dasharray="6 5"')}
 if(o.k=='sherpa'){const w=o.col||'#e8dac1';s+=P('M213 100V404','none',L,3)+(o.worn?'':P('M188 108V404','none',L,11)+P('M188 108V404','none',w,7)+P('M188 112V402','none',dk(w,.16),2,'stroke-dasharray="5 7"'))+btns(152,390,50)
  +fluff([[150,34],[172,12],[200,4],[228,12],[250,34],[238,50],[200,42],[162,50]],dk(w,.1),13,o.flat?3:5,1,o.flat?dk(w,.1):INK)+P('M158 46Q200 32 242 46L200 112Z',dk(w,.26),INK,4)+P('M178 54h44v13h-44Z','#7a5238',INK,2.4)+(o.worn?'':both(o.flat?fluff(WOOL,w,13,3,1,w)+P('M112 92C122 128 134 148 146 142Q178 132 198 110','none',dk(w,.42),3.5):fluff(WOOL,w)))}
 if(o.k=='zip')s+=zip(86,398)+(o.bike?flaps(o.col||lt(c,.06),16)+both(P('M108 66 142 58','none',L,8))+P('M222 210 262 196M226 330 266 312','none',o.zip||'#c9c9cc',5)+P('M96 372H304','none',L,4):stand(o.col||c));if(o.belt&&o.k!='blazer')s+=P('M104 250Q200 260 296 250V276Q200 286 104 276Z',dk(c,.1),INK,4);
 if(o.k=='vest')s+=(o.zipv?zip(96,398):P('M188 84V404M212 84V404','none',L,3)+btns(116,380,56))+P('M146 38Q200 18 254 38Q246 92 200 94Q154 92 146 38Z',o.col||c,INK,5.5)+P('M160 41Q200 28 240 41Q232 76 200 78Q168 76 160 41Z',o.in||dk(c,.4),INK,4);
 if(o.k=='hood')s+=zip(96,398+X)+hood(o.col||c);
 if(o.k=='blazer'){s+=P('M150 38Q200 18 250 38L200 262Z',o.in||'#d9d4c8',INK,5);if(o.pin)s+=P('M170 44 190 200M184 40 196 220M200 36V240M216 40 204 220M230 44 210 200','none','#8b8fa0',2);
  s+=P('M150 38Q200 14 250 38L242 52Q200 32 158 52Z',dk(c,.18),INK,5)+both(P('M150 38 128 66 118 128 146 132 134 152 200 266 196 236Q160 150 158 50Z',lt(c,.05),INK,5))+P(`M200 264 198 ${404+X}`,'none',INK,5)+(o.db?[282,330].map(y=>both(`<circle cx="168" cy="${y}" r="7.5" fill="${o.btn||'#2a2320'}" stroke="${INK}" stroke-width="2.4"/>`)).join(''):`<circle cx="206" cy="282" r="6" fill="${o.btn||'#2a2320'}" stroke="${INK}" stroke-width="2"/><circle cx="206" cy="324" r="6" fill="${o.btn||'#2a2320'}" stroke="${INK}" stroke-width="2"/>`)+(o.coat?'':P('M244 178 286 168','none',L,6))+lay(both(P('M118 312h54v16h-54Z',c,L,3.4)),X>0?58:o.coat?28:0)+(o.belt?P('M104 296Q200 306 296 296V322Q200 332 104 322Z',lt(c,.05),INK,4.5)+P('M178 292h44v38h-44Z','none','#8a6a44',6)+both(P('M104 74 146 66','none',L,8)):'')}
 return wear(o,s,H)}
// cut a garment so it can be worn: 'front' loses the neck opening (and opens jackets), 'back' is only the inside of the collar
function wear(o,s,h=430){if(!o.worn)return svg(400,h,`<g transform="translate(0 10)">${s}</g>`);const H=HOLE[hole(o)],wool=o.k=='sherpa',up=wool?(o.worn=='back'?'M150 -20H250V46H150Z':'M140 -20H260V46H140Z'):o.neck=='turtle'?'M0 0Z':'M160 -20H240V46H160Z';
 if(o.worn=='back')return svg(400,h,`<defs><clipPath id="wb"><path d="${H}"/><path d="${up}"/></clipPath></defs><g transform="translate(0 10)"><g clip-path="url(#wb)">${s}</g></g>`);
 const open=['jacket','sherpa','zip','vest','hood'].includes(o.k),V=`M193 70H207L230 ${h}H170Z`;
 return svg(400,h,`<defs><mask id="wm" maskUnits="userSpaceOnUse" x="-10" y="-20" width="420" height="${h+40}"><rect x="-10" y="-20" width="420" height="${h+40}" fill="#fff"/><path d="${H}" fill="#000"/><path d="${up}" fill="#000"/>${open?`<path d="${V}" fill="#000"/>`:''}</mask></defs><g transform="translate(0 10)"><g mask="url(#wm)">${s}</g>${wool?both(P(`M188 112 ${167} ${h-30}`,'none',o.col||'#e8dac1',9)+P(`M183 112 ${162} ${h-30}`,'none',dk(o.c||'#777777',.4),2.4)+P(`M188 112 ${167} ${h-30}`,'none',dk(o.col||'#e8dac1',.16),2,'stroke-dasharray="5 7"')):''}${open?P(`M193 84 ${172-(h-430)*.02} ${h-28}M207 84 ${228+(h-430)*.02} ${h-28}`,'none',INK,5):''}${wool?both(fluff(WOOL,o.col||'#e8dac1')):''}</g>`)}
function dress(o){const X=o.len||0;const c=o.c||'#777777',id='d'+n++,dark=lum(c)<.2,L=dark?mix(c,'#ffffff',.22):dk(c,.4),sl=o.sl||'short';
 const arm=sl=='long'?'C50 98 28 230 16 366Q40 384 67 381C75 316 88 240 112 176':sl=='none'?'C92 96 106 124 108 160':'C56 90 40 128 30 172Q56 194 90 194Q100 180 110 160';
 const half=`M200 66Q168 64 150 38C122 50 96 58 ${sl=='none'?'90 64':'78 74'}${arm}C116 186 122 204 122 220C104 ${330+X*.5} ${76-X*.12} ${470+X} ${58-X*.16} ${600+X}Q130 ${624+X} 201 ${624+X}V52Z`;
 let g=o.pat&&PAT[o.pat]?`<g>${PAT[o.pat](c,o.pc||['#333333','#999999'])}<g transform="translate(0 430)">${o.pat=='tile'?'<rect width="400" height="430" fill="url(#tilep)"/>':PAT[o.pat](c,o.pc||['#333333','#999999'])}</g></g>`:'';
 g+=P('M322 74C290 190 300 300 340 640H420V60Z','#0a0818','',0,'opacity=".15"')+P('M140 250Q118 420 96 610M176 250Q168 430 158 620M224 250Q234 430 246 620M262 250Q284 420 306 610','none',L,3,'opacity=".6"')+P('M150 100Q144 160 146 206','none','#ffffff',10,`opacity="${dark?.1:.22}"`)+P(`M40 ${588+X}Q200 ${622+X} 360 ${588+X}`,'none',L,2.6,'stroke-dasharray="7 6"');
 const s=`<defs><clipPath id="${id}">${P(half)}<path d="${half}" transform="translate(400 0) scale(-1 1)"/></clipPath></defs>`+both(P(half,INK,INK,12))+both(P(half,c))+`<g clip-path="url(#${id})">${g}</g>`+(o.wrap?P('M150 60Q190 150 280 214M280 214Q240 420 268 612','none',L,4.5)+P('M120 212Q200 230 280 212','none',L,9):o.loose?'':P('M120 214Q200 230 280 214','none',L,5))+(o.btns?P(`M188 90V${610+X}M212 90V${610+X}`,'none',L,3)+[126,172,218,264,310,356,402,448].map(y=>`<circle cx="200" cy="${y}" r="5" fill="#efe9dd" stroke="${INK}" stroke-width="2.4"/>`).join(''):'')+(sl=='none'?'':both(P('M110 160C104 130 108 96 122 60','none',L,3.4)))+(o.neck=='turtle'?P('M150 80Q144 30 152 8Q200-4 248 8Q256 30 250 80Q200 100 150 80Z',dk(c,.12),INK,5.5)+P(HOLE.turtle,dk(c,.45),INK,4)+P('M148 54Q200 74 252 54','none',L,3.4):o.neck=='v'?P('M146 38Q200 18 254 38Q240 84 200 134Q160 84 146 38Z',dk(c,.1),INK,5.5)+P(HOLE.v,dk(c,.45),INK,4):o.btns?P('M148 40Q200 20 252 40Q244 78 200 82Q156 78 148 40Z',dk(c,.42),INK,5)+both(P('M152 34Q132 44 124 62L148 112Q180 98 200 76Q168 66 152 34Z',c,INK,5)):P('M146 38Q200 18 254 38Q246 92 200 94Q154 92 146 38Z',dk(c,.12),INK,5)+P('M160 41Q200 28 240 41Q232 74 200 76Q168 74 160 41Z',o.in||dk(c,.45),INK,4));
 return wear(o,s,650+X)}
function low(o){const c=o.c||'#777777',id='l'+n++,L=lum(c)<.2?mix(c,'#ffffff',.22):dk(c,.4),sk=o.k=='skirt',st=o.st||L;
 const X=o.len||0,d=sk?`M76 26Q150 36 224 26C236 90 ${262+X*.05} ${200+X} ${276+X*.04} ${292+X}Q150 ${322+X} ${24-X*.04} ${292+X}C${38-X*.05} ${200+X} 64 90 76 26Z`:'M74 26Q150 36 226 26C240 90 250 170 256 246Q212 260 166 252L150 188 134 252Q88 260 44 246C50 170 60 90 74 26Z',h=sk?330+X:280;
 let s=`<defs><clipPath id="${id}">${P(d)}</clipPath></defs>`+P(d,INK,INK,12)+P(d,c)+`<g clip-path="url(#${id})">`+(o.pat&&PAT[o.pat]?PAT[o.pat](c,o.pc||['#333333','#999999']):'')+P('M226 20C226 120 240 220 250 330H300V20Z','#0a0818','',0,'opacity=".16"');
 s+=sk?(o.den?P(`M150 60V${300+X}`,'none',st,3,'stroke-dasharray="7 5"'):P(`M104 70Q88 ${190+X*.5} 70 ${300+X}M136 70Q130 ${190+X*.5} 122 ${306+X}M166 70Q172 ${190+X*.5} 180 ${306+X}M198 70Q214 ${190+X*.5} 232 ${300+X}`,'none',L,3,'opacity=".6"'))+P(`M0 ${280+X}Q150 ${308+X} 300 ${280+X}`,'none',st,2.6,'stroke-dasharray="7 6"'):P('M46 234Q90 246 136 238M164 238Q210 246 254 234','none',st,2.6,'stroke-dasharray="7 5"')+P('M150 62V188','none',L,3.4);
 s+=P('M60 56Q150 68 240 56V16H60Z',lt(c,.05))+P('M60 56Q150 68 240 56','none',L,3.6)+'</g>';
 if(o.cargo)s+=both(P('M48 150h44v56h-46Z',lt(c,.04),L,3.4)+P('M45 150h50v17h-51Z',lt(c,.09),INK,3),300);if(o.sides)s+=both(P('M70 58C56 110 50 180 48 244','none',o.sides,7),300);
 if(o.tie)s+=both(P('M88 62 58 124','none',L,4),300)+P('M74 34H226M70 46H230','none',L,2.2,'stroke-dasharray="5 5"')+P('M144 50Q136 74 140 92M156 50Q164 74 160 92','none','#f2efe6',4.5);else if(!sk||o.den)s+=both(P('M88 62 58 124','none',L,4),300)+[92,118,182,208].map(x=>P(`M${x-4} 26v32h8V27Z`,c,INK,2.6)).join('')+`<circle cx="150" cy="46" r="6.5" fill="#e6dcc6" stroke="${INK}" stroke-width="2.6"/>`;
 return svg(300,h,s)}
function pants(o){const c=o.c||'#777777',id='p'+n++,L=lum(c)<.2?mix(c,'#ffffff',.22):dk(c,.4),st=o.st||L,den=o.k=='jeans';
 const d=o.leg=='slim'?'M76 26Q150 36 224 26C236 70 244 110 244 160C246 260 238 370 230 464Q200 472 168 466C168 370 162 270 150 196C138 270 132 370 132 466Q100 472 70 464C62 370 54 260 56 160C56 110 64 70 76 26Z':o.leg=='wide'?'M74 26Q150 36 226 26C238 70 250 110 256 160C270 260 276 370 280 466Q222 478 160 468C162 370 158 270 150 196C142 270 138 370 140 468Q78 478 20 466C24 370 30 260 44 160C50 110 62 70 74 26Z':'M74 26Q150 36 226 26C236 70 246 110 248 160C254 260 250 370 246 464Q206 474 164 466C166 370 162 270 150 196C138 270 134 370 136 466Q94 474 54 464C50 370 46 260 52 160C54 110 64 70 74 26Z';
 let s=`<defs><clipPath id="${id}">${P(d)}</clipPath></defs>`+(o.flat?'':P(d,INK,INK,o.thin?4:12))+P(d,c)+`<g clip-path="url(#${id})">`;
 if(o.pat&&PAT[o.pat]){const q=PAT[o.pat](c,o.pc||['#333333','#999999']);s+=q+`<g transform="translate(0 430)">${o.pat=='tile'?'<rect width="400" height="100" fill="url(#tilep)"/>':q}</g>`}
 if(o.sides)s+=both(P('M70 50C56 120 50 260 58 480M80 50C66 120 60 260 68 480','none',o.sides,5),300);
 if(den)s+=`<ellipse cx="98" cy="200" rx="24" ry="84" fill="#fff" opacity="${o.fade||.16}"/><ellipse cx="204" cy="200" rx="24" ry="84" fill="#fff" opacity="${o.fade||.16}"/><ellipse cx="94" cy="330" rx="20" ry="42" fill="#fff" opacity=".13"/><ellipse cx="206" cy="330" rx="20" ry="42" fill="#fff" opacity=".13"/>`;
 else if(!o.tie||o.crease)s+=P('M98 90C94 210 94 340 96 470M202 90C206 210 206 340 204 470','none',L,o.crease?4:2.6,`opacity="${o.crease?.95:.6}"`);
 s+=(o.flat?'':P('M226 26C216 180 232 330 222 480H270V20Z','#0a0818','',0,'opacity=".18"'))+P('M150 196C138 270 134 370 136 470H116C120 360 122 260 150 196Z','#0a0818','',0,'opacity=".2"');
 s+=P('M150 200Q122 206 106 226M150 206Q176 214 192 232M70 316Q92 326 112 318M190 320Q212 330 232 322M74 336Q94 342 110 336M74 432Q94 442 118 434M186 436Q206 444 230 434','none',L,3,'opacity=".7"');
 for(const[x,y,r]of o.paint||[])s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#efe7d3"/><ellipse cx="${x+r*.5}" cy="${y+r*1.3}" rx="${r*.45}" ry="${r*1.2}" fill="#efe7d3"/>`;
 if(o.rip)s+=[[74,304,46],[188,300,44],[84,222,30]].map(([x,y,w])=>P(`M${x} ${y}q${w/2}-7 ${w} 0l-3 15q-${w/2-3} 6-${w-6} 0Z`,'#e9dcc4',dk(c,.35),2.6)+P(`M${x+4} ${y+5}h${w-8}M${x+4} ${y+10}h${w-9}`,'none','#ffffff',2)).join('');
 if(o.cuff)s+=both(P('M40 442Q94 452 144 444V480H40Z',dk(c,.12),L,3)+P('M66 450V470M80 451V472M94 452V472M108 451V472M122 450V470','none',L,2),300);
 else s+=o.raw?P('M50 462l8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8M164 462l8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8','none',lt(c,.5),4):P('M48 450Q94 460 138 452M162 452Q206 460 250 450','none',st,2.6,'stroke-dasharray="7 5"');
 s+=P('M66 56Q150 68 234 56V20H66Z',lt(c,.05))+P('M66 56Q150 68 234 56','none',L,3.6)+'</g>';
 if(o.cargo)s+=both(P('M50 218h50l-1 66H49Z',lt(c,.04),L,3.4)+P('M47 216h56v20H47Z',lt(c,.09),INK,3.2),300);
 if(o.tie||o.bare){s+=both(P('M88 62 60 124','none',L,4),300)+P('M78 34H222M74 46H226','none',L,2.2,'stroke-dasharray="5 5"')+(o.back?P('M150 62V196','none',L,3.4):o.bare?'':P('M144 50Q134 84 140 112M156 50Q166 84 160 112','none','#f2efe6',4.5));return svg(300,490,s)}
 if(o.back){s+=P('M150 62V196','none',L,3.4)+both(P('M78 88H132V142L105 156 78 142Z',lt(c,.04),L,3.4)+P('M84 94H126V138L105 149 84 138Z','none',st,2.2,'stroke-dasharray="6 5"'),300);for(const x of[88,150,212])s+=P(`M${x-4} 26v32h8V27Z`,c,INK,2.6);return svg(300,490,s)}
 s+=P('M150 62V150Q150 178 138 184','none',L,3.4)+P('M166 62V140Q164 172 150 182','none',st,2.6,den?'stroke-dasharray="7 5"':'');
 s+=both(den?P('M84 60Q90 106 58 112','none',L,3.6)+P('M91 62Q98 112 58 119','none',st,2.4,'stroke-dasharray="6 5"')+`<circle cx="88" cy="66" r="3" fill="#b9783f"/>`:P('M88 62 60 124','none',L,4),300);
 for(const x of[92,118,182,208])s+=P(`M${x-4} 26v32h8V27Z`,c,INK,2.6);
 s+=`<circle cx="150" cy="46" r="6.5" fill="${den?'#c08a4e':'#e6dcc6'}" stroke="${INK}" stroke-width="2.6"/>`;
 return svg(300,490,s)}
const SH={
 pump:['M24 188C40 160 90 150 150 126C220 98 300 56 384 38C400 60 398 94 382 114C340 120 300 132 250 162C200 188 120 198 24 188Z','M172 116C240 86 320 58 384 38C378 66 330 94 270 112C232 124 194 128 172 116Z'],
 loafer:['M24 176C22 146 60 134 110 120C150 108 172 78 200 66C214 84 244 92 290 90C330 88 356 76 380 60C396 92 400 140 398 178Z','M200 66C250 54 330 48 380 60C356 78 330 90 290 91C244 93 214 86 200 66Z'],
 low:['M24 180C18 146 60 138 104 122C148 104 180 74 212 54C224 40 246 40 254 54C274 82 306 94 340 82C360 74 366 62 384 58C402 96 404 140 400 180Z','M254 54C290 44 350 44 384 58C366 64 360 76 340 83C306 95 272 84 254 54Z'],
 slide:['M24 150C40 84 110 40 180 48C226 56 244 92 236 124C300 138 360 122 404 116C412 140 408 160 400 170H40Z','M180 50C226 56 246 92 236 124C300 140 360 124 404 117C360 100 320 70 180 50Z']};
function shoe(o){if(o.shape&&!o.part)return other(o);const c=o.c||'#777777',id='s'+n++,L=lum(c)<.2?mix(c,'#ffffff',.24):dk(c,.4),so=o.sole||'#eeeae0',[u,op]=SH[o.pump?'pump':o.k=='loafer'?'loafer':o.k=='slide'?'slide':'low'];
 const one=i=>{const I=id+i;let s='';
  const thick=o.k=='runner'?44:o.k=='trail'?34:o.k=='lug'?26:o.k=='loafer'?13:o.k=='slide'?34:20,y=o.k=='slide'?158:174;
  const hi=o.hi||0,sp=o.pump?'M24 186C120 196 200 186 250 160C300 130 340 118 382 112L374 214H354L348 140C312 144 282 162 252 178C192 204 90 206 26 198Z':o.k=='loafer'?`M20 ${y}H402V${y+27}H312L306 ${y+thick}H44Q20 ${y+thick} 20 ${y}Z`:o.k=='runner'||o.k=='trail'?`M14 ${y-14}Q60 ${y+2} 200 ${y}T416 ${y-24}Q424 ${y+thick-12} 396 ${y+thick}H70Q22 ${y+thick-4} 14 ${y-14}Z`:`M18 ${y-6}H406Q412 ${y+thick} 398 ${y+thick}H40Q16 ${y+thick} 18 ${y-6}Z`;
  const F=o.part;if(F=='upmask')return P(u,'#fff');if(F=='solemask')return P(sp,'#fff');
  if(F=='sole')return P('M-40-40H470V290H-40Z',so)+(o.sole2?P(`M-40 ${y+thick*.42}Q200 ${y+thick*.7} 470 ${y+thick*.2}V290H-40Z`,o.sole2):'')+(o.k=='lug'?Array.from({length:20},(_,x)=>P(`M${20+x*20} ${y+13}v30`,'none',INK,6)).join(''):o.k=='trail'?Array.from({length:19},(_,x)=>P(`M${12+x*22} ${y+22}v30`,'none','#2b2d31',10)).join(''):'')+P(`M-40 ${y+2}H470`,'none',dk(so,.25),4);
  if(F=='up')return P('M-40-40H470V290H-40Z',c)+(o.g?P('M-40 120H470V290H-40Z',o.g,'',0,'opacity=".85"'):'')+(o.toe?P('M-40 200V-40H100C126 60 134 150 130 200Z',o.toe,L,3):'')+(o.heel?P('M344 -40H470V200H362C372 150 366 60 344 -40Z',o.heel,L,3):'')+(o.bars?o.bars.map((f,x)=>P(`M${206+x*30} 190L${240+x*27} 100`,'none',f,14)).join(''):'')+(o.lines?Array.from({length:7},(_,x)=>P(`M${40+x*17} 190Q${60+x*20} 140 ${120+x*16} 60`,'none',o.lines,5,'opacity=".8"')).join(''):'')+(o.panel?P('M170 190C200 130 260 110 330 110L352 190Z',o.panel,L,3):'')
   +(o.k=='loafer'?P('M20 160C80 132 140 140 176 120L190 100','none',L,4)+P('M150 -40V106C164 126 164 150 152 176L186 174C202 146 214 122 222 96V-40Z',lt(c,.09),INK,4)+P('M206 104C260 112 330 108 400 88','none',L,3):o.k=='slide'?P('M60 150Q150 132 236 136','none',L,3):P('M118 60C130 118 214 122 262 84','none',L,3.6)+(o.k=='lug'?P('M262 90C290 112 330 110 352 98L356 172','none',L,3.4):''));
  s+=P(u,INK,INK,o.thin?4:12)+P(sp,INK,INK,o.thin?4:12)+`<defs><clipPath id="${I}">${P(u)}</clipPath><clipPath id="${I}b">${P(sp)}</clipPath></defs>`+P(u,c)+`<g clip-path="url(#${I})">`;
  if(o.g)s+=P('M0 120H440V200H0Z',o.g,'',0,'opacity=".85"');
  if(o.toe)s+=P('M10 200V130C60 116 96 122 118 130C132 150 134 176 130 200Z',o.toe,L,3);
  if(o.heel)s+=P('M352 40H420V200H362C372 150 366 90 352 40Z',o.heel,L,3);
  if(o.bars)s+=o.bars.map((f,x)=>P(`M${196+x*30} 182 ${236+x*30} 92`,'none',f,13)).join('');
  if(o.lines)for(let x=0;x<7;x++)s+=P(`M${40+x*17} 190Q${60+x*20} 140 ${120+x*16} 96`,'none',o.lines,5,'opacity=".8"');
  if(o.panel)s+=P('M170 186C200 130 260 110 330 110L352 186Z',o.panel,L,3);
  s+=P('M0 150C120 150 260 168 420 130V210H0Z','#0a0818','',0,'opacity=".16"')+P(o.k=='slide'?'M70 110C96 76 130 62 164 62':'M66 146C104 128 150 112 184 86','none','#ffffff',11,`opacity="${o.shine||.28}"`)+'</g>';
  s+=P(op,o.in||dk(c,.5),INK,5);
  const top=-hi,x0=o.wide?196:210;
  if(hi)s+=P(`M206 66C204 40 ${x0} 20 ${x0+2} ${top}H384C382 20 384 40 388 64C360 96 250 108 206 66Z`,c)+P(`M206 66C204 40 ${x0} 20 ${x0+2} ${top}M384 ${top}C382 20 384 40 388 64`,'none',INK,6)+P(`M352 ${top+8}C350 20 352 50 358 84L386 64C382 40 382 20 383 ${top}Z`,'#0a0818','',0,'opacity=".14"')+P(`M${x0+2} ${top}Q298 ${top-20} 384 ${top}Q298 ${top+20} ${x0+2} ${top}Z`,o.lining||dk(c,.5),INK,5)+P(`M${x0+22} ${top+30}V44`,'none','#ffffff',9,'opacity=".2"');
  if(o.gore)s+=P(`M270 ${top+22}H322L310 92H284Z`,dk(c,.45),INK,4)+P(`M280 ${top+34}V80M290 ${top+34}V84M300 ${top+34}V84M310 ${top+34}V80`,'none',L,2);
  if(o.stitch)s+=P(`M240 ${top+30}Q298 ${top+96} 352 ${top+30}M250 ${top+56}Q298 ${top+120} 344 ${top+56}`,'none',o.stitch,4);
  if(o.lining&&hi)s+=P(`M${x0-2} ${top+2}Q298 ${top+26} 388 ${top+2}`,'none',INK,20)+P(`M${x0-2} ${top+2}Q298 ${top+26} 388 ${top+2}`,'none',o.lining,13,'stroke-dasharray="1 7"');
  if(o.nolace||o.pump){if(o.k=='loafer'&&!o.pump)s+=P('M40 158C80 146 130 140 170 122','none',L,3)}
  else if(o.k=='loafer')s+=P('M46 160C80 132 140 140 176 116C188 106 196 92 202 78','none',L,4.5)+P('M46 160C80 132 140 140 176 116','none',INK,2,'stroke-dasharray="3 6"')+P('M150 106C160 92 176 82 190 74L222 92C214 120 200 146 184 172L152 172C164 150 164 126 150 106Z',lt(c,.07),INK,4)+P('M172 108Q184 116 196 112','none',INK,6)+P('M204 98C260 108 330 104 392 84','none',L,3);
  else if(o.k!='slide'){if(!hi)s+=P('M206 58C220 30 256 26 270 50L256 78Z',o.tongue||lt(c,.1),INK,5);else for(let y=top+26,k=0;y<52;y+=22,k++)s+=P(`M${x0} ${y}Q${x0+18} ${y+2} ${x0+30} ${y+14}`,'none',INK,10)+P(`M${x0} ${y}Q${x0+18} ${y+2} ${x0+30} ${y+14}`,'none',o.lace||'#f4f2ec',5.5);if(o.spots)for(const[x,z]of[[222,50],[238,40],[252,48],[236,56],[250,62]])s+=P(`M${x-4} ${z}q4-7 8 0q-2 6-7 4`,'none','#2a1c12',3.4);
   s+=P('M128 122C160 128 214 116 254 76','none',L,3.6);
   for(let k=0;k<5;k++){const x=138+k*21,z=112-k*14;s+=P(`M${x} ${z}Q${x+16} ${z+3} ${x+22} ${z+22}`,'none',INK,10)+P(`M${x} ${z}Q${x+16} ${z+3} ${x+22} ${z+22}`,'none',o.lace||'#f4f2ec',5.5)}
   if(!hi)s+=P('M224 52C204 34 194 50 214 58C230 34 254 30 240 52','none',INK,9)+P('M224 52C204 34 194 50 214 58C230 34 254 30 240 52','none',o.lace||'#f4f2ec',5);if(o.capt)s+=P('M100 122C116 138 122 156 120 176','none',L,4);
   if(o.k=='lug')s+=P('M262 90C290 112 330 110 352 98L356 172','none',L,3.4)+P('M268 100C294 120 326 118 346 108','none',L,2.2,'stroke-dasharray="6 5"')}
  s+=P(sp,so)+`<g clip-path="url(#${I}b)">`+(o.sole2?P(`M0 ${y+thick*.42}Q200 ${y+thick*.7} 440 ${y+thick*.2}V260H0Z`,o.sole2):'')+P(`M0 ${y+thick-7}H440V260H0Z`,'#0a0818','',0,'opacity=".22"');
  if(o.k=='lug')for(let x=30;x<400;x+=20)s+=P(`M${x} ${y+13}v18`,'none',INK,6);
  if(o.k=='trail')for(let x=34;x<410;x+=22)s+=P(`M${x} ${y+22}v16`,'none','#2b2d31',10);
  s+='</g>'+P(sp,'none',INK,4);return s};
 return svg(430,250,(o.part=='up'||o.part=='sole')?one(1):o.hi?`<g transform="translate(${215-212*250/(238+o.hi)} ${(o.hi+16)*250/(238+o.hi)}) scale(${250/(238+o.hi)})">${one(1)}</g>`:`<g transform="translate(4 8)">${one(1)}</g>`)}
// open shoes that don't share the sneaker outline
function other(o){const c=o.c||'#777777',so=o.sole||dk(c,.3),L=dk(c,.35);const base=(y,t)=>P(`M22 ${y+4}Q120 ${y-8} 220 ${y-4}T408 ${y-14}Q420 ${y+t-6} 398 ${y+t}H50Q18 ${y+t} 22 ${y+4}Z`,so,INK,6)+P(`M30 ${y+6}Q120 ${y-4} 220 ${y}T402 ${y-10}`,'none',lt(so,.25),5);let s='';
 if(o.shape=='sandal')s=base(176,28)+P('M352 166C356 120 344 96 318 84L336 72C366 88 378 124 374 164Z',c,INK,5.5)+P('M196 172C206 128 240 92 318 84L330 104C270 112 246 138 242 172Z',c,INK,5.5)+P('M66 172C80 128 128 112 174 120L188 172Z',c,INK,5.5)+P('M206 172C216 142 250 108 320 95M82 168C96 138 130 126 168 130','none',L,2.4,'stroke-dasharray="6 5"')+P('M262 98h26v22h-26Z','none','#c9a961',5);
 else if(o.shape=='flip')s=base(182,24)+P('M112 176C130 128 190 116 262 170H236C190 138 146 142 124 176Z',c,INK,5.5)+P('M118 176C116 150 128 132 142 126','none',INK,12)+P('M118 176C116 150 128 132 142 126','none',c,6);
 else s=P('M24 184C20 132 74 98 150 92C214 88 250 96 268 118C290 140 340 140 402 130C412 150 410 176 400 190H40Z',c,INK,6)+P('M268 118C300 96 360 96 402 130C340 142 292 140 268 118Z',dk(c,.45),INK,5)+(o.holes?[[90,136],[122,120],[158,112],[196,112],[112,150],[148,142],[186,138]].map(q=>`<ellipse cx="${q[0]}" cy="${q[1]}" rx="7" ry="6" fill="${dk(c,.5)}"/>`).join('')+P('M262 116C300 74 372 74 398 128','none',INK,20)+P('M262 116C300 74 372 74 398 128','none',lt(c,.06),12):P('M264 116Q330 78 402 128','none',INK,24)+P('M264 116Q330 78 402 128','none',o.lining||'#efe6d4',16,'stroke-dasharray="1 8"'))+P('M56 148C76 122 116 108 156 106','none','#ffffff',9,'opacity=".3"')+P('M22 182H404Q412 212 396 214H40Q20 214 22 182Z',so,INK,6);
 return svg(430,250,`<g transform="translate(2 6)">${s}</g>`)}
const HOLE={turtle:'M154 10Q200 0 246 10Q240 22 200 24Q160 22 154 10Z',v:'M160 41Q200 28 240 41Q228 76 200 110Q172 76 160 41Z',cardi:'M160 41Q200 28 240 41Q228 130 202 214H198Q172 130 160 41Z',crew:'M160 41Q200 28 240 41Q232 74 200 76Q168 74 160 41Z',wool:'M163 46Q200 32 237 46L200 106Z',lap:'M160 44Q200 30 240 44L200 74Z',stand:'M160 42Q200 28 240 42Q234 64 200 72Q166 64 160 42Z',hood:'M160 56C152 26 172 14 200 14S248 26 240 56Q226 80 200 84Q174 80 160 56Z',blazer:'M159 52Q200 34 241 52L200 252Z'},hole=o=>o.hd?'hood':o.neck=='turtle'?'turtle':o.neck=='v'?'v':o.neck=='cardi'?'cardi':o.k=='crew'||o.k=='vest'?'crew':o.k=='hood'?'hood':o.k=='blazer'?'blazer':o.k=='qz'||o.k=='zip'?'stand':o.k=='sherpa'?'wool':'lap';
// a shoe on a foot, seen from the front and slightly above, for the mannequin (the viewer's right one; the other is mirrored)
function front(a){const o={...a,...(a.f||{})},c=o.c||'#777777',id='f'+n++,k=o.k,dark=lum(c)<.2,L=dark?mix(c,'#ffffff',.3):dk(c,.38),so=o.sole||'#eeeae0',lc=o.lace||'#f4f2ec',fat=k=='runner'||k=='trail'||k=='lug';
 const W=(d,f,w=3.6)=>P(d,f,INK,w),two=s=>s+`<g transform="translate(120 0) scale(-1 1)">${s}</g>`,ln=(d,s,w=2,x='')=>P(d,'none',s,w,x);
 const end=s=>svg(136,152,`<g transform="rotate(-7 60 20)">${s}</g>`);
 if(k=='slide'){const f=o.in||dk(c,.15);
  return end(W('M27 66C11 82 7 104 11 122C17 142 40 148 60 148S103 142 109 122C113 104 109 82 93 66Z',so)+[-36,-24,-12,0,12,24,36].map(x=>ln(`M${60+x} ${146-Math.abs(x)*.16}v-7`,dk(so,.35),2.6)).join('')+W('M28 64C14 80 10 100 14 116C20 134 42 139 60 139S100 134 106 116C110 100 106 80 92 64Z',lt(c,.12))
   +W('M36 92C32 110 34 118 40 122L84 124C92 118 92 104 86 92Z','#deae72',3)+[[43,121,7,8.5],[56,125,6.4,8.5],[67,125,6,8],[77.500,122,5.6,7.4],[86,116,5,6.6]].map(t=>`<ellipse cx="${t[0]}" cy="${t[1]}" rx="${t[2]}" ry="${t[3]}" fill="#ecc48c" stroke="${INK}" stroke-width="2.6"/>`).join('')
   +W('M42 14H78L84 44H36Z','#deae72')+W('M37 34C24 44 12 66 11 90C11 101 18 104 24 101C44 94 76 94 96 101C102 104 109 101 109 90C108 66 96 44 83 34C70 28 50 28 37 34Z',c)+P('M88 38C100 54 104 78 98 100Q104 102 108 92C107 66 96 44 88 38Z','#0a0818','',0,'opacity=".14"')+ln('M24 82C27 64 36 50 48 43','#ffffff',6,'opacity=".45"')+ln('M22 94Q60 82 98 94',L,2,'opacity=".6"'))}
 const U=k=='loafer'?'M35 24C31 46 20 64 18 92C16 118 36 135 60 135S104 118 102 92C100 64 89 46 85 24Z':'M37 14C33 40 17 60 15 90C13 118 33 134 60 134S107 118 105 90C103 60 87 40 83 14Z';
 const S=k=='loafer'?'M19 84C12 98 12 108 16 118C24 138 42 143 60 143S96 138 104 118C108 108 108 98 101 84Z':fat?'M18 70C4 86 3 106 8 120C16 142 40 149 60 149S104 142 112 120C117 106 116 86 102 70Z':'M18 78C9 92 9 106 13 118C21 139 41 145 60 145S99 139 107 118C111 106 111 92 102 78Z';
 let s=W(S,so,4.4);
 if(o.sole2)s+=`<clipPath id="${id}s">${P(S)}</clipPath><g clip-path="url(#${id}s)">`+ln('M8 78C2 100 6 116 16 128M112 78C118 100 114 116 104 128',o.sole2,11)+'</g>';
 if(k=='trail'||k=='lug')s+=[14,25,37,49,60,71,83,95,106].map((x,i)=>{const y=[127,137,143,146,147,146,143,137,127][i];return ln(`M${x} ${y+1}v-6`,INK,k=='lug'?3:4.4)}).join('');
 else if(k!='loafer')s+=ln('M14 116C22 134 42 140 60 140S98 134 106 116',dk(so,.28),2);
 if(o.welt)s+=`<clipPath id="${id}w"><path d="M0 80H120V152H0Z"/></clipPath><g clip-path="url(#${id}w)">`+P(U,INK,INK,15)+P(U,o.welt,o.welt,9.5)+'</g>';
 s+=W(U,c,4.4)+`<clipPath id="${id}">${P(U)}</clipPath><g clip-path="url(#${id})">`;
 if(o.lines)s+=[0,1,2,3,4,5,6].map(i=>two(ln(`M${10+i*1.500} ${98-i*11}Q28 ${94-i*11} ${44-i*.4} ${78-i*9}`,o.lines,2.6,'opacity=".75"'))).join('')+[0,1,2].map(i=>ln(`M${26+i*4} ${108-i*9}Q60 ${94-i*8} ${94-i*4} ${108-i*9}`,o.lines,2,'opacity=".6"')).join('');
 if(o.wave)s+=two(P('M8 58C24 60 30 76 24 90C34 82 46 84 61 84V140H0Z',o.wave)+ln('M10 58C24 60 30 76 24 90C34 82 46 84 61 84',L,2.6)+P('M10 40Q24 40 32 20H10Z',o.heel||o.wave));
 else if(o.heel&&k!='loafer')s+=two(P('M12 58Q30 48 40 12H10Z',o.heel)+ln('M14 58Q30 48 39 14',L,2));
 if(o.bars)s+=two(o.bars.map((f,i)=>ln(`M${43-i*3.500} ${70-i*15}L${19-i*1.500} ${94-i*15}`,f,7)).join(''));
 if(o.panel)s+=two(ln('M46 70 20 98M45 56 14 80M43 42 18 62',o.panel,4.6)+ln('M20 98 14 80 45 56',o.panel,3));
 if(o.toe&&!o.wave)s+=k=='trail'?P('M6 98C22 96 34 108 60 108S98 96 114 98V142H6Z',o.toe)+ln('M12 98C24 97 36 108 60 108S96 97 108 98',INK,2.4):P('M10 108C28 108 46 102 50 78H70C74 102 92 108 110 108V140H10Z',o.toe)+ln('M12 108C28 108 46 102 50 78M108 108C92 108 74 102 70 78',dk(o.toe,.45),2.2)+ln('M13 112C32 112 50 104 54 84M107 112C88 112 70 104 66 84',dk(o.toe,.35),1.4,'stroke-dasharray="2.500 3"');
 else if(k=='low'&&!o.toe)s+=ln('M22 112C24 88 42 82 60 82S96 88 98 112',L,2.2);
 if(k=='lug')s+=ln('M16 96C28 92 36 84 44 74M104 96C92 92 84 84 76 74',L,2.4)+ln('M17 100C29 96 38 88 46 78M103 100C91 96 82 88 74 78',L,1.4,'stroke-dasharray="2.500 3"')+two(P('M36 34Q24 40 20 60L10 40 30 10Z',o.in||dk(c,.4)));
 s+=P('M92 26C100 56 92 104 74 136H116V26Z','#0a0818','',0,`opacity="${dark?.3:.13}"`);
 s+=ln('M30 112C29 101 34 94 42 90','#ffffff',5,`opacity="${k=='loafer'?.32:.38}"`)+(k=='loafer'?ln('M34 122Q38 126 44 128','#ffffff',3,'opacity=".2"'):'')+'</g>';
 if(o.nolace||o.pump){s+=W('M40 14H80L84 40Q60 54 36 40Z',o.pump?'#deae72':dk(c,.4))+(o.gore?two(ln('M24 44C20 58 20 70 24 80',dk(c,.5),7)):'')}
 else if(k=='loafer'){const a2=lt(c,dark?.1:.05);
  s+=W('M40 14H80L83 40Q60 52 37 40Z','#deae72')+ln('M52 20Q50 32 47 40',"#a8733a",2,'opacity=".6"')
   +W('M37 38Q60 50 83 38C88 58 91 74 87 94C82 110 72 114 60 114S38 110 33 94C29 74 32 58 37 38Z',a2,3)
   +ln('M36.500 93C32 76 35 60 39 44M83.500 93C88 76 85 60 81 44M36.500 93C41 107 50 110.500 60 110.500S79 107 83.500 93',L,2,'stroke-dasharray="3 3.500"')
   +W('M37 38Q60 50 83 38L82 48Q60 58 38 48Z',dk(o.in||c,.35),3)
   +W('M29 64Q60 54 91 64L93 80Q60 69 27 80Z',lt(c,dark?.16:.1),3)+P('M49 66.500Q60 63 71 66.500L67 71.500Q60 69.500 53 71.500Z',INK)+ln('M46 90C46 84 50 81 56 80','#ffffff',4,'opacity=".4"')}
 else{const T=o.tongue||lt(c,.1);
  s+=W('M45 6Q60 0 75 6L74 68Q60 78 46 68Z',T,3);
  if(o.spots)for(const[x,y]of[[52,10],[62,8],[69,14],[55,20],[65,22],[51,30],[70,32]])s+=ln(`M${x-3} ${y}q3-5 6 0q-2 4-5 3`,'#2a1c12',2.6);
  s+=two(W('M38 14L47 16Q48 46 52 72Q46 78 41 70Q32 46 38 14Z',o.stay||(o.wave?c:o.heel&&k=='low'?c:dk(c,.1)),2.8));
  const N=k=='lug'?[20,34,48,62]:[18,30,42,54,66];
  for(const y of N){const x=43+(y-18)*.09;s+=ln(`M${x} ${y}Q60 ${y+7} ${120-x} ${y}`,INK,7.4)+ln(`M${x} ${y}Q60 ${y+7} ${120-x} ${y}`,lc,4)}
  if(k!='trail')s+=['M60 24C44 8 32 24 56 27C40 30 38 42 41 46M60 24C76 8 88 24 64 27C80 30 82 42 79 46'].map(d=>ln(d,INK,6.6)+ln(d,lc,3.4)).join('')}
 return end(s)}
const TOP=['crew','qz','shirt','jacket','sherpa','zip','vest','hood','blazer'],SHOE=['loafer','low','slide','runner','trail','lug'];
window.TOON={front,frontURI(o){const k='F'+JSON.stringify(o);return this.m[k]??=('data:image/svg+xml,'+encodeURIComponent(front(o)))},HOLE,hole,dk,lt,svg:o=>TOP.includes(o.k)?top(o):o.k=='dress'?dress(o):o.k=='shorts'||o.k=='skirt'?low(o):SHOE.includes(o.k)?shoe(o):pants(o),kinds:{outer:['jacket','sherpa','zip','vest','hood','blazer'],top:['crew','qz','shirt'],pants:['jeans','chino','shorts','skirt'],dress:['dress'],shoes:SHOE},PATS:Object.keys(PAT),
 uri(o){const k=JSON.stringify(o);return this.m[k]??=('data:image/svg+xml,'+encodeURIComponent(this.svg(o)))},m:{}};
})();
