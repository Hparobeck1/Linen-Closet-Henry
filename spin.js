// Real 3D for the item view, in plain WebGL. Clothes: the drawing's front and back are inflated into a hollow shape.
// Shoes: an upper, sole, insole, tongue and laces are lofted from the side drawing.
(()=>{
const load=o=>new Promise((ok,no)=>{const m=new Image;m.onload=()=>ok(m);m.onerror=no;m.src=TOON.uri(o)});
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const rgb=h=>[1,3,5].map(i=>parseInt((h||'#444444').slice(i,i+2),16)/255);
const HOLE={crew:'M160 41Q200 28 240 41Q232 74 200 76Q168 74 160 41Z',lap:'M160 44Q200 30 240 44L200 74Z',stand:'M167 12H233Q221 56 200 78Q179 56 167 12Z',hood:'M160 56C152 26 172 14 200 14S248 26 240 56Q226 80 200 84Q174 80 160 56Z',blazer:'M159 52Q200 34 241 52L200 236Z'};
function normals(p,ix){const n=new Float32Array(p.length);for(let i=0;i<ix.length;i+=3){const[a,b,c]=[ix[i]*3,ix[i+1]*3,ix[i+2]*3],u=[0,1,2].map(k=>p[b+k]-p[a+k]),v=[0,1,2].map(k=>p[c+k]-p[a+k]),m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const q of[a,b,c])for(let k=0;k<3;k++)n[q+k]+=m[k]}
 for(let i=0;i<n.length;i+=3){const l=Math.hypot(n[i],n[i+1],n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}return n}
const pull=u=>new Promise((ok,no)=>{const m=new Image;m.onload=()=>ok(m);m.onerror=no;m.src=u});
async function cloth(o,pants,it){const W=pants?300:400,H=pants?490:430,S=2;const[fi,bi]=await Promise.all(it.tex?[pull(it.tex[0]),pull(it.tex[1])]:[load({...o,flat:1}),load({...o,flat:1,back:1})]);
 // colours bleed past the outline so an edge never samples empty pixels
 const paint=im=>{const[c,x]=cv(W*S,H*S);x.fillStyle=o.c;x.fillRect(0,0,W*S,H*S);for(const r of[10,6,3])for(let k=0;k<16;k++)x.drawImage(im,Math.cos(k*.3927)*r,Math.sin(k*.3927)*r,W*S,H*S);x.drawImage(im,0,0,W*S,H*S);return c};
 const fc=paint(fi),bc=paint(bi),[,ax]=cv(W,H);ax.drawImage(fi,0,0,W,H);const px=ax.getImageData(0,0,W,H).data;let A=new Float32Array(W*H);for(let k=0;k<A.length;k++)A[k]=px[k*4+3]>200?1:0;
 for(let q=0;q<3;q++)for(const d of[1,W]){const B=A.slice();for(let k=3*d;k<A.length-3*d;k++)B[k]=(A[k-3*d]+A[k-2*d]+A[k-d]+A[k]+A[k+d]+A[k+2*d]+A[k+3*d])/7;A=B}
 const al=(x,y)=>x<0||y<0||x>=W||y>=H?0:A[y*W+x];
 const E=[];for(let y=-1;y<H;y++)for(let x=-1;x<W;x++){const a=al(x,y),b=al(x+1,y),c=al(x,y+1);if((a>.5)!=(b>.5))E.push([x+(.5-a)/(b-a)+.5,y+.5]);if((a>.5)!=(c>.5))E.push([x+.5,y+(.5-a)/(c-a)+.5])}
 const g=4,X=Math.ceil(W/g)+3,Y=Math.ceil(H/g)+3,gx=i=>(i-1)*g,gy=j=>(j-1)*g,M=new Uint8Array(X*Y);
 for(let j=0;j<Y;j++)for(let i=0;i<X;i++){let ok=1;for(const a of[-2,1])for(const b of[-2,1])if(al(gx(i)+a,gy(j)+b)<=.5)ok=0;M[j*X+i]=ok}
 let bl=Float32Array.from(M);for(let q=0;q<6;q++){const c=bl.slice();for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const k=j*X+i;bl[k]=(c[k]*2+c[k-1]+c[k+1]+c[k-X]+c[k+X])/6}}
 // rim points sit exactly on the outline; cuffs, hems and the neck keep their depth
 const px2=new Float32Array(X*Y),py2=new Float32Array(X*Y),rim=new Uint8Array(X*Y),nf={},sh=o.sl=='short';
 for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const k=j*X+i;px2[k]=gx(i);py2[k]=gy(j);if(M[k]||i<1||j<1||i>X-2||j>Y-2)continue;let near=0;for(const d of[-1,1,-X,X,-X-1,-X+1,X-1,X+1])near|=M[k+d];if(!near)continue;
  let b=1e9,e;for(const q of E){const d=(q[0]-gx(i))**2+(q[1]-gy(j))**2;if(d<b){b=d;e=q}}if(!e)continue;px2[k]=e[0];py2[k]=e[1];
  let nx=bl[k-1]-bl[k+1],ny=bl[k-X]-bl[k+X];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const y=e[1];
  const open=pants?(ny>.7&&y>440)||(ny<-.7&&y<50):(ny>.7&&(y>360||sh&&y>185&&Math.abs(e[0]-200)>100))||(ny<-.6&&y<75&&Math.abs(e[0]-200)<50);rim[k]=open?2:1;nf[k]=[nx,-ny]}
 const snap=(x,y)=>{let b=1e9,e;for(const q of E){const d=(q[0]-x)**2+(q[1]-y)**2;if(d<b){b=d;e=q}}return e};
 const adj={};for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const a=j*X+i,b=a+1,c=a+X,d=c+1,T=M[a]+M[d]>=M[b]+M[c]?[[a,c,d],[a,d,b]]:[[a,c,b],[b,c,d]];for(const t of T){if(!(M[t[0]]||M[t[1]]||M[t[2]]))continue;for(let q=0;q<3;q++){const v=t[q],w=t[(q+1)%3];if(rim[v]&&rim[w]){(adj[v]??=[]).push(w);(adj[w]??=[]).push(v)}}}}
 for(let q=0;q<8;q++){const N={};for(const k in adj){const a=adj[k];if(a.length!=2)continue;const e=snap((px2[a[0]]+px2[a[1]])/2*.6+px2[k]*.4,(py2[a[0]]+py2[a[1]])/2*.6+py2[k]*.4);N[k]=e}for(const k in N){px2[k]=N[k][0];py2[k]=N[k][1]}}
 for(const k in nf){const a=adj[k];if(!a||a.length!=2)continue;let tx=px2[a[1]]-px2[a[0]],ty=py2[a[1]]-py2[a[0]];const l=Math.hypot(tx,ty)||1;let nx=ty/l,ny=-tx/l;if(nx*nf[k][0]-ny*nf[k][1]<0){nx=-nx;ny=-ny}nf[k]=[nx,-ny]}
 const z=new Float32Array(X*Y),u=new Float32Array(X*Y),D=pants?44:54;
 for(let it2=0;it2<700;it2++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const k=j*X+i;if(!M[k])continue;let a=g*g;for(const d of[-1,1,-X,X])a+=rim[k+d]==2?u[k]:u[k+d];u[k]+=1.6*(a/4-u[k])}
 for(let k=0;k<z.length;k++)if(M[k])z[k]=D*(1-Math.exp(-Math.sqrt(Math.max(0,2*u[k]))*1.15/D));
 for(let k=X+1;k<z.length-X-1;k++)if(rim[k]==2){let a=0,n=0;for(const d of[-1,1,-X,X,-X-1,-X+1,X-1,X+1])if(M[k+d]){a+=z[k+d];n++}z[k]=n?a/n:0}
 // the neck opening is pushed in toward the back instead of cut out
 const zf=z.slice(),neck={};if(!pants){const kd=o.k=='crew'||o.k=='vest'?'crew':o.k=='hood'?'hood':o.k=='blazer'?'blazer':o.k=='qz'||o.k=='zip'?'stand':'lap',[,hx]=cv(W,H);hx.translate(0,10);hx.fill(new Path2D(HOLE[kd]));{const f=fc.getContext('2d');f.save();f.scale(S,S);f.translate(0,10);f.fillStyle=TOON.dk(o.in||o.c,o.in?.12:.5);f.fill(new Path2D(HOLE[kd]));f.restore()}const hd=hx.getImageData(0,0,W,H).data;const low=new Int16Array(W).fill(-1);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(hd[(y*W+x)*4+3]>127)low[x]=y;
  const into=k=>{const x=px2[k],y=py2[k];for(const a of[-3,0,3]){const c=low[Math.max(0,Math.min(W-1,Math.round(x+a)))];if(c<0||y>c-3)return 0}return 1};for(let k=0;k<z.length;k++){const x=Math.round(px2[k]),y=Math.round(py2[k]);if(M[k]&&hd[(y*W+x)*4+3]>127)neck[k]=[0,.15,.99]}for(let k=0;k<z.length;k++)if((M[k]||rim[k])&&into(k)){neck[k]=[0,.15,.99];zf[k]=-z[k]*.62}}
 const zb=z.map(v=>-v*.85),out=[],edges=new Map();
 for(const f of[1,0]){const p=[],t=[],ix=[],zz=f?zf:zb;for(let k=0;k<X*Y;k++){p.push(px2[k]-W/2,H/2-py2[k],zz[k]);t.push(px2[k]/W,py2[k]/H)}
  const tri=(a,b,c)=>{if(!((M[a]||rim[a])&&(M[b]||rim[b])&&(M[c]||rim[c]))||!(M[a]||M[b]||M[c]))return;f?ix.push(a,b,c):ix.push(a,c,b);if(f)for(const[q,r]of[[a,b],[b,c],[c,a]]){const id=Math.min(q,r)*1e5+Math.max(q,r);edges.has(id)?edges.set(id,0):edges.set(id,[q,r])}};
  for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const a=j*X+i,b=a+1,c=a+X,d=c+1;if(M[a]+M[d]>=M[b]+M[c]){tri(a,c,d);tri(a,d,b)}else{tri(a,c,b);tri(b,c,d)}}
  const fix={};for(const k in nf)fix[k]=rim[k]==2?[nf[k][0]*.6,nf[k][1]*.6,f?.8:-.8]:[nf[k][0],nf[k][1],0];if(f)for(const k in neck)if(rim[k]!=2)fix[k]=neck[k];out.push({p,t,ix,fix,tex:f?fc:bc,inn:[.09,.08,.1],solid:1})}
 // seal every opening with a dark inside panel
 const p=[],ix=[],cf={};for(const e of edges.values()){if(!e)continue;const[a,b]=e;if(rim[a]!=2&&rim[b]!=2)continue;const n=p.length/3;[[a,zf,.8],[b,zf,.8],[a,zb,-.8],[b,zb,-.8]].forEach(([k,q,v],m)=>{p.push(px2[k]-W/2,H/2-py2[k],q[k]);cf[n+m]=rim[k]==2?[nf[k][0]*.6,nf[k][1]*.6,v]:[nf[k][0],nf[k][1],0]});ix.push(n+1,n,n+2,n+1,n+2,n+3)}
 const dc=rgb(TOON.dk(o.c,.72));if(ix.length)out.push({p,t:new Array(p.length/3*2).fill(0),ix,fix:cf,col:dc,inn:dc.map(v=>v/.7)});
 return{m:out,size:pants?570:530,tilt:.12}}
async function photoShoe(it){const d=it.d3,[A,B,So]=await Promise.all([pull(d.src+'-a.webp'),pull(d.src+'-b.webp'),d.st?pull(d.src+'-s.webp'):null]);
 const W=d.w,H=d.h,n=d.top.length-1,N=110,K=22,k=430/W,tex=(im,w,h)=>{const[c,x]=cv(w,h);x.drawImage(im,0,0,w,h);return c},L=(a,q)=>{const f=q*n,i=Math.min(n-1,Math.floor(f));return a[i]+(a[i+1]-a[i])*(f-i)};
 const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},sta=i=>(1-Math.cos(Math.PI*i/N))/2;
 const plan=q=>{const e=q<.17?Math.sqrt(Math.max(0,1-((.17-q)/.17)**2)):q>.8?Math.sqrt(Math.max(0,1-((q-.8)/.2)**2)):1;return e*d.hw*430*(.80+.24*Math.exp(-(((q-.72)/.2)**2))-.07*Math.exp(-(((q-.42)/.13)**2)))},[o0,o1]=d.open,op=q=>ss(o0-.012,o0+.03,q)*op1(q);
 const op1=q=>d.slide?Math.max(1-ss(o1-.07,o1+.02,q),ss(.9,.97,q)):1-ss(o1-.05,o1+.05,q);
 const P=(q,v)=>{const o=op(q),t=Math.max(0,(v-.22)/.78),shut=Math.pow(Math.max(0,1-Math.pow(t,2.3)),.55),wide=d.slide?1-.04*t:1-.36*Math.pow(t,1.15);return plan(q)*(v<.16?1:v<.22?1-.05*(v-.16)/.06:.95)*(shut+(wide-shut)*o)};
 const y=(q,v)=>{const b=L(d.bot,q),t=L(d.top,q);return b+(t-b)*v},m=[];
 for(const f of[1,-1]){const p=[],t=[],ix=[],fix={};for(let i=0;i<=N;i++)for(let j=0;j<=K;j++){const q=sta(i),v=1-Math.pow(1-j/K,1.5),Y=y(q,v);p.push((q-.5)*430,(H/2-Y)*k,f*P(q,v));t.push(q,Y/H);if(i==0||i==N)fix[i*(K+1)+j]=[i?1:-1,0,0]}
  for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*(K+1)+j,b=a+1,c=a+K+1,e=c+1;f>0?ix.push(a,c,b,b,c,e):ix.push(a,b,c,b,e,c)}m.push({p,t,ix,fix,tex:tex(f>0?A:B,W,H),inn:[.09,.08,.1]})}
 {const p=[],t=[],ix=[],fix={},R=6;for(let i=0;i<=N;i++)for(let j=0;j<=R;j++){const q=sta(i),z=P(q,0)*(1-2*j/R);p.push((q-.5)*430,(H/2-y(q,0))*k,z);t.push(q,j/R);fix[i*(R+1)+j]=[0,-1,0]}for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*(R+1)+j,b=a+1,c=a+R+1,e=c+1;ix.push(a,b,c,b,e,c)}
  m.push(So?{p,t,ix,fix,tex:tex(So,800,300),inn:[0,0,0]}:{p,t,ix,fix,col:rgb(d.sole),inn:rgb(d.sole)})}
 {const p=[],t=[],ix=[],fix={},R=14,[c,x]=cv(8,128),gr=x.createLinearGradient(0,0,0,128);gr.addColorStop(0,d.lin);gr.addColorStop(.35,TOON.dk(d.lin,d.slide?.04:.3));gr.addColorStop(1,TOON.dk(d.lin,d.slide?.1:.72));x.fillStyle=gr;x.fillRect(0,0,8,128);
  for(let i=0;i<=N;i++){const q=sta(i),o=op(q),w=P(q,1),h=(L(d.bot,q)-L(d.top,q))*k,D=d.slide?h*.1:Math.min(h*.6,w*2.2);for(let j=0;j<=R;j++){const u=1-2*j/R,s=Math.sin(Math.PI*Math.min(1,Math.max(0,(1-Math.abs(u))*1.6))/2)*o;p.push((q-.5)*430,(H/2-y(q,1))*k-D*s,w*u);t.push(.5,Math.min(.98,s));fix[i*(R+1)+j]=[0,1,0]}}
  for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*(R+1)+j,b=a+1,c=a+R+1,e=c+1;ix.push(a,c,b,b,c,e)}m.push({p,t,ix,fix,tex:c,inn:rgb(d.lin),hull:0})}
 return{m,size:500,tilt:.22,yaw:0}}
function flipOut(m){let v=0;const p=m.p;for(let i=0;i<m.ix.length;i+=3){const[a,b,c]=[m.ix[i]*3,m.ix[i+1]*3,m.ix[i+2]*3];v+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])-p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c])}if(v<0)for(let i=0;i<m.ix.length;i+=3)[m.ix[i],m.ix[i+1]]=[m.ix[i+1],m.ix[i]];return m}
async function shoe(o,it){const W=430,H=250,S=2,parts={};for(const k of['upmask','solemask','up','sole']){const[c,x]=cv(W*S,H*S);x.drawImage(await load({...o,part:k}),0,0,W*S,H*S);parts[k]=[c,x]}
 const prof=(k,dx,dy)=>{const d=parts[k][1].getImageData(0,0,W*S,H*S).data,A=[];for(let x=0;x<W;x++){let a=-1,b=-1;for(let y=0;y<H*S;y++)if(d[(y*W*S+x*S)*4+3]>127){if(a<0)a=y;b=y}A.push(a<0?null:[a/S-dy,b/S-dy])}const xs=A.map((v,i)=>v?i:-1).filter(i=>i>=0);return{x0:xs[0]-dx,x1:xs[xs.length-1]-dx,at:x=>A[Math.max(xs[0],Math.min(xs[xs.length-1],Math.round(x+dx)))]}};
 const U=prof('upmask',4,8),B=prof('solemask',4,8),sl=o.k=='slide',cx=212,cy=130;
 const half=q=>{const e=q<.2?Math.sqrt(Math.max(0,1-((.2-q)/.2)**2)):q>.85?Math.sqrt(Math.max(0,1-((q-.85)/.15)**2)):1;return e*(58+(sl?14:11)*Math.exp(-(((q-.3)/.2)**2))-6*Math.exp(-(((q-.62)/.16)**2)))};
 const N=72,sta=k=>(1-Math.cos(Math.PI*k/N))/2;const yb=x=>B.at(x)[0]+4;
 const smooth=x=>{let a=0;for(let d=-6;d<=6;d+=2)a+=U.at(x+d)[0];return a/7};
 const sec=(x,th,add=0)=>{const q=(x-U.x0)/(U.x1-U.x0),w=half(q)+add,h=Math.max(2,yb(x)-smooth(x))+add,c=Math.cos(th),s=Math.sin(th);const pin=1-.2*Math.max(0,s)*(q>.5&&!sl?1:.4);return[x-cx,cy-(yb(x)-h*Math.pow(Math.abs(s),.72)),w*Math.sign(c)*Math.pow(Math.abs(c),.62)*pin]};
 const m=[],K0=30,K=31,D=it.decal?await Promise.all(it.decal.map(d=>pull(d.src))):[];
 const grain=(x,w,h,n)=>{const g=x.getImageData(0,0,w,h),d=g.data;let r=7;for(let i=0;i<d.length;i+=4){r=(r*16807)%2147483647;const v=(r/2147483647-.5)*n;d[i]+=v;d[i+1]+=v;d[i+2]+=v}x.putImageData(g,0,0)};
 const twin=(base,layer)=>{const[c,x]=cv(W*S*2,H*S);x.drawImage(base,0,0);x.drawImage(base,W*S,0);(it.decal||[]).forEach((d,n)=>{if(d.on!=layer)return;for(const far of[0,1]){x.save();x.translate((far?W:0)*S+d.x*S,d.y*S);if(d.a)x.rotate(d.a);if(!!far!=!!d.flip)x.scale(-1,1);x.drawImage(D[n],-d.w*S/2,-d.h*S/2,d.w*S,d.h*S);x.restore()}});grain(x,W*S*2,H*S,o.k=='runner'||o.k=='trail'?26:12);return c};
 const upT=twin(parts.up[0],'up'),soT=twin(parts.sole[0],'sole');
 {const p=[],t=[],ix=[],ks=[];for(let k=0;k<=K0;k++){ks.push(k);if(k==K0/2)ks.push(k)}for(let i=0;i<=N;i++){const x=U.x0+(U.x1-U.x0)*sta(i);for(let q=0;q<=K;q++){const v=sec(x,Math.PI*ks[q]/K0);p.push(...v);t.push((x/W+(q>K0/2?1:0))/2,Math.max(0,Math.min(1,(cy-v[1])/H)))}}
  for(let i=0;i<N;i++)for(let k=0;k<K;k++){if(k==K0/2)continue;const a=i*(K+1)+k,b=a+1,c=a+K+1,d=c+1;ix.push(a,b,c,b,d,c)}
  const fix={};for(let k=0;k<=K;k++){fix[k]=[-1,0,0];fix[N*(K+1)+k]=[1,0,0]}const hx=o.k=='loafer'?[296,86]:sl?[330,92]:[322,64];m.push(flipOut({p,t,ix,fix,tex:upT,inn:rgb(o.in||'#333333'),hole:[hx[0]-cx,hx[1],sl?62:o.k=='loafer'?37:35,cy-yb(300)+(sl?-30:14)]}))}
 const wide=o.k=='runner'?1.16:o.k=='trail'?1.12:o.k=='loafer'?1.04:1.08;
 {const p=[],t=[],ix=[],R=12;for(let i=0;i<=N;i++){const q=sta(i),x=B.x0+(B.x1-B.x0)*q,[a,b]=B.at(x),w=half(q)*wide+2*Math.min(1,half(q)/8);
   const ring=[[0,a],[w*.9,a],[w,a+3],[w,a+3],[w,b-3],[w*.95,b],[w*.95,b],[-w*.95,b],[-w*.95,b],[-w,b-3],[-w,a+3],[-w,a+3],[-w*.9,a]];for(const[zz,y]of ring){p.push(x-cx,cy-y,zz);t.push((x/W+(zz<0?1:0))/2,y/H)}}
  const n=13;for(let i=0;i<N;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n,c=a+n,d=b+n;ix.push(a,b,c,b,d,c)}const fix={};for(let k=0;k<n;k++){fix[k]=[-1,0,0];fix[N*n+k]=[1,0,0]}m.push(flipOut({p,t,ix,fix,tex:soT,inn:[0,0,0]}))}
 const solid=(p,ix,col,hull=1)=>m.push(Object.assign(flipOut({p,t:p.map(()=>0).slice(0,p.length/3*2),ix}),{col:rgb(col),inn:rgb(col),hull}));
 {const p=[0,cy-yb(250)+8,0],ix=[],Q=60;for(let i=0;i<Q;i++){const a=i/Q*2*Math.PI,q=(1-Math.cos(a))/2,x=U.x0+8+(U.x1-U.x0-16)*q;p.push(x-cx,cy-yb(x)+8,half(q)*.94*Math.sign(Math.sin(a)))}for(let i=0;i<Q;i++)ix.push(0,1+i,1+(i+1)%Q);solid(p,ix,sl?o.c:TOON.lt(o.in||'#444444',.16),0);const di=(it.decal||[]).findIndex(d=>d.on=='insole');if(di>=0){const d=it.decal[di],[c,x]=cv(256,128);x.drawImage(D[di],0,0,256,128);const X=d.x-cx,Yy=cy-yb(d.x)+10,a=d.w/2,b=d.h/2;m.push({p:[X-a,Yy,-b,X+a,Yy,-b,X-a,Yy,b,X+a,Yy,b],t:[0,0,1,0,0,1,1,1],ix:[0,2,1,1,2,3],tex:c,inn:[0,0,0],hull:0,raw:1})}}
 const ball=(c,r,rot,col)=>{const p=[],ix=[],a=16,b=24;for(let i=0;i<=a;i++)for(let k=0;k<b;k++){const f=Math.PI*i/a,h=2*Math.PI*k/b;let v=[r[0]*Math.sin(f)*Math.cos(h),r[1]*Math.cos(f),r[2]*Math.sin(f)*Math.sin(h)];const C=Math.cos(rot),Z=Math.sin(rot);p.push(c[0]+v[0]*C-v[1]*Z,c[1]+v[0]*Z+v[1]*C,c[2]+v[2])}for(let i=0;i<a;i++)for(let k=0;k<b;k++){const A=i*b+k,B2=i*b+(k+1)%b;ix.push(A,B2,A+b,B2,B2+b,A+b)}solid(p,ix,col)};
 const tube=(pts,r,col)=>{const p=[],ix=[],b=8;pts.forEach((c,i)=>{const n=pts[Math.min(i+1,pts.length-1)],l=pts[Math.max(i-1,0)];let d=[0,1,2].map(k=>n[k]-l[k]),L=Math.hypot(...d)||1;d=d.map(v=>v/L);const up=Math.abs(d[0])>.9?[0,1,0]:[1,0,0];let e=[d[1]*up[2]-d[2]*up[1],d[2]*up[0]-d[0]*up[2],d[0]*up[1]-d[1]*up[0]];L=Math.hypot(...e);e=e.map(v=>v/L);const f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]];for(let k=0;k<b;k++){const h=2*Math.PI*k/b;for(let q=0;q<3;q++)p.push(c[q]+r*(Math.cos(h)*e[q]+Math.sin(h)*f[q]))}});for(let i=0;i<pts.length-1;i++)for(let k=0;k<b;k++){const A=i*b+k,B2=i*b+(k+1)%b;ix.push(A,B2,A+b,B2,B2+b,A+b)}solid(p,ix,col)};
 if(o.k!='loafer'&&!sl){const lc=o.lace||'#f4f2ec';ball([252-cx,cy-smooth(252)+6,0],[8,26,27],-.5,o.tongue||TOON.lt(o.c,.12));
  for(let k=0;k<5;k++){const x=146+k*22,a=[];for(let j=0;j<=14;j++){const h=Math.PI*(.27+.46*j/14);a.push(sec(x+(j-7)*(k%2?1:-1)*.7,h,3.5))}tube(a,4,lc)}
  for(const s of[1,-1]){const a=[],c=sec(236,Math.PI/2,6);for(let j=0;j<=16;j++){const h=2*Math.PI*j/16;a.push([c[0]-10*Math.sin(h)*.6-4*(1-Math.cos(h)),c[1]+9*Math.sin(h)-3*(1-Math.cos(h)),s*(16*(1-Math.cos(h)))])}tube(a,3.4,lc)}}
 return{m,size:470,tilt:.3}}
const VS=`attribute vec3 p,n;attribute vec2 t;uniform mat3 R;uniform vec4 V;uniform float G;varying vec3 N,Q;varying vec2 T;void main(){Q=p;T=t;N=R*n;vec3 q=R*(p+n*G)*V.x;float w=1.-q.z/V.z;gl_Position=vec4(q.xy*vec2(V.y,1.),-q.z*.3*w,w);}`;
const FS=`precision highp float;varying vec3 N,Q;varying vec2 T;uniform sampler2D M;uniform vec4 C,H;uniform vec3 I,O;uniform float K,G;void main(){vec4 c=C.a>.5?vec4(C.rgb,1.):texture2D(M,T);if(C.a<.5){float a=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)a+=texture2D(M,T+vec2(float(i),float(j))*.004).a;if(a<4.5)discard;if(c.a<.98)c=texture2D(M,T+(vec2(.5,.45)-T)*.012);if(c.a<.05)discard;}float rim=9.;if(H.y>0.&&Q.y>H.w){vec2 e=vec2((Q.x-H.x)/H.y,Q.z/H.z);rim=dot(e,e);if(rim<1.)discard;}
if(G>0.){gl_FragColor=vec4(O,1.);return;}
vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;vec3 L=normalize(vec3(-.35,.62,.75));float d=dot(n,L);float l=.70+.07*n.y+.31*smoothstep(-.35,1.,d);vec3 k=c.rgb/max(c.a,.01);if(!gl_FrontFacing)k=I*.7;else if(rim<1.13)k*=.55;
float sp=max(dot(n,normalize(L+vec3(0.,0.,1.))),0.);float s=(pow(sp,34.)*.75+pow(sp,7.)*.16)*K;gl_FragColor=vec4(k*l+s,1.);}`;
let run=0;
async function mount(box,i,calm){const me=++run,o=i.art,isS=i.cat=='shoes';const c=document.createElement('canvas');const gl=c.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)return false;
 const sc=i.d3&&!i.asset?await photoShoe(i):isS?await shoe(o,i):await cloth(o,i.cat=='pants',i);if(me!=run||!box.isConnected)return true;
 const mk=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));return h};
 const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,VS));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link');gl.useProgram(pr);
 const u=n=>gl.getUniformLocation(pr,n),at=n=>gl.getAttribLocation(pr,n),L={R:u('R'),V:u('V'),G:u('G'),C:u('C'),H:u('H'),I:u('I'),O:u('O'),K:u('K')};
 for(const m of sc.m){const nn=normals(m.p,m.ix);for(const k in m.fix||{})nn.set(m.fix[k],k*3);m.b=[m.p,nn,m.t].map(a=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return b});m.e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.ix),gl.STATIC_DRAW);
  if(m.tex){m.x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,m.x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m.tex);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)}}
 const al=[at('p'),at('n'),at('t')];al.forEach(a=>gl.enableVertexAttribArray(a));
 c.style.cssText='width:100%;height:100%;display:block;touch-action:none;cursor:grab';c.setAttribute('role','img');c.setAttribute('aria-label',i.name+' in 3D. Drag or use arrow keys to turn it.');c.tabIndex=0;
 let yaw=0,pit=sc.tilt,vy=0,vp=0,hold=false,free=false,lx=0,ly=0,last=0,still=0;
 c.onpointerdown=e=>{hold=true;free=false;vy=vp=0;lx=e.clientX;ly=e.clientY;c.setPointerCapture(e.pointerId);c.style.cursor='grabbing'};
 c.onpointermove=e=>{if(!hold)return;const dx=(e.clientX-lx)*.011,dy=(e.clientY-ly)*.009;yaw+=dx;pit=Math.max(-1.45,Math.min(1.45,pit+dy));vy=dx*45;still=performance.now();lx=e.clientX;ly=e.clientY};
 c.onpointerup=c.onpointercancel=()=>{hold=false;if(performance.now()-still>90)vy=0;c.style.cursor='grab'};
 c.onkeydown=e=>{const k={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key];if(k){e.preventDefault();free=false;vy=0;yaw+=k[0];pit=Math.max(-1.45,Math.min(1.45,pit+k[1]))}};
 const draw=()=>{const r=c.getBoundingClientRect(),q=Math.min(Math.max(2,Math.min(2.5,devicePixelRatio||1)),2000/(r.width||1)),w=Math.round(r.width*q),h=Math.round(r.height*q);if(!w)return;if(c.width!=w||c.height!=h){c.width=w;c.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  const a=Math.cos(yaw),b=Math.sin(yaw),d=Math.cos(pit),e=Math.sin(pit);gl.uniformMatrix3fv(L.R,false,[a,e*b,-d*b,0,d,e,b,-e*a,d*a]);gl.uniform4f(L.V,2/sc.size*.98,h/w,4.2,0);
  const ol=rgb(TOON.dk(o.c,.55));gl.uniform3f(L.O,...ol);for(const g of[1.4,0]){g?gl.enable(gl.CULL_FACE):gl.disable(gl.CULL_FACE);gl.cullFace(gl.FRONT);for(const m of sc.m){if(g&&m.hull===0)continue;gl.uniform1f(L.G,g);gl.uniform1f(L.K,m.raw?0:i.d3?0:isS?(o.k=='loafer'?.34:i.d3?.0:.2):.05);gl.uniform4f(L.C,...(m.col||[0,0,0]),m.col?1:0);gl.uniform4f(L.H,...(m.hole||[0,0,1,0]));gl.uniform3f(L.I,...m.inn);if(m.x)gl.bindTexture(gl.TEXTURE_2D,m.x);[3,3,2].forEach((n,k)=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.b[k]);gl.vertexAttribPointer(al[k],n,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.e);gl.drawElements(gl.TRIANGLES,m.ix.length,gl.UNSIGNED_SHORT,0)}}};
 box.replaceChildren(c);const step=t=>{if(me!=run||!c.isConnected||!c.closest('dialog,body').matches('[open],body')){gl.getExtension('WEBGL_lose_context')?.loseContext();return}const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(!hold){yaw+=vy*dt;if(!free)vy*=Math.exp(-5*dt)}draw();requestAnimationFrame(step)};
 c.view=(a,b)=>{free=false;vy=0;yaw=a;pit=b;draw();return c.toDataURL()};requestAnimationFrame(step);return true}
window.SPIN={mount,stop:()=>run++};
})();
