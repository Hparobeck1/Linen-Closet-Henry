// Pinch zoom: off for the app itself, on for photos and pieces you'd want a closer look at.
// Two fingers zoom and move, one finger moves once zoomed, double tap zooms in or back out.
(()=>{
const LOOK='#view .big>.pic,#view .big>.turn,.mk .mkbig>*,.mk .real,.so-r>div',MARK='#fix-c,#lg-c',ALL=LOOK+','+MARK;
const st=new WeakMap,zone=t=>t?.closest?.(ALL)||null,of=z=>st.get(z)||{s:1,x:0,y:0};
let g=null,pinched=false,tap=null;
function put(z,v,ease){
  if(v.s<1.02)v={s:1,x:0,y:0};const w=z.offsetWidth,h=z.offsetHeight,c=z.style;
  v.x=Math.min(0,Math.max(w-w*v.s,v.x));v.y=Math.min(0,Math.max(h-h*v.s,v.y));st.set(z,v);
  c.transition=ease?'transform .2s,clip-path .2s':'none';c.transformOrigin='0 0';
  if(v.s==1){c.transform=c.clipPath='';return}
  c.transform=`translate(${v.x}px,${v.y}px) scale(${v.s})`;
  // clip to where it sat on the page, so it never covers the buttons around it
  c.clipPath=`inset(${-v.y/v.s}px ${w-(w-v.x)/v.s}px ${h-(h-v.y)/v.s}px ${-v.x/v.s}px round ${8/v.s}px)`}
const home=z=>{const r=z.getBoundingClientRect(),v=of(z);return[r.left-v.x,r.top-v.y]};
const mid=T=>[(T[0].clientX+T[1].clientX)/2,(T[0].clientY+T[1].clientY)/2],gap=T=>Math.hypot(T[0].clientX-T[1].clientX,T[0].clientY-T[1].clientY)||1;
function begin(T){const z=g?.z||zone(T[0].target);g=null;if(!z||!z.isConnected)return;const v=of(z),o=home(z),two=T.length>1;if(!two&&(v.s==1||z.matches(MARK)))return;
  const p=two?mid(T):[T[0].clientX,T[0].clientY];g={z,two,o,s:v.s,d:two?gap(T):1,u:(p[0]-o[0]-v.x)/v.s,w:(p[1]-o[1]-v.y)/v.s,p};
  // the first finger may have started a spin or a logo box; let go of it
  if(two&&!pinched){pinched=true;tap=null;for(const t of new Set([T[0].target,z]))t.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true}))}}
addEventListener('touchstart',e=>{const T=e.touches;if(T.length==1){pinched=false;g=null}begin(T);const z=T.length==1&&zone(T[0].target);tap=z&&z.matches(LOOK)?{z,x:T[0].clientX,y:T[0].clientY,t:e.timeStamp,last:tap?.done&&tap.z==z&&e.timeStamp-tap.t<320&&Math.hypot(T[0].clientX-tap.x,T[0].clientY-tap.y)<30}:null},{passive:true,capture:true});
addEventListener('touchmove',e=>{const T=e.touches;if(T.length>1&&e.cancelable)e.preventDefault();
  if(tap&&Math.hypot(T[0].clientX-tap.x,T[0].clientY-tap.y)>10)tap=null;
  if(!g||g.two!=T.length>1)return;if(e.cancelable)e.preventDefault();
  const p=g.two?mid(T):[T[0].clientX,T[0].clientY],s=g.two?Math.max(1,Math.min(4,g.s*gap(T)/g.d)):g.s;put(g.z,{s,x:p[0]-g.o[0]-g.u*s,y:p[1]-g.o[1]-g.w*s})},{passive:false,capture:true});
const end=e=>{const T=e.touches;if(T.length)begin(T);else{g=null;pinched=false}
  if(e.type=='touchend'&&tap&&!T.length){if(e.timeStamp-tap.t>300)tap=null;else if(tap.last){const{z,x,y}=tap,v=of(z),o=home(z);tap=null;if(e.cancelable)e.preventDefault();put(z,v.s>1?{s:1,x:0,y:0}:{s:2.5,x:(x-o[0])*-1.5,y:(y-o[1])*-1.5},true)}else tap.done=true}};
addEventListener('touchend',end,{passive:false,capture:true});addEventListener('touchcancel',end,{capture:true});
// while zooming or moving a zoomed picture, nothing underneath should spin, draw or tap
const hush=e=>{if(!e.isTrusted||e.pointerType=='mouse')return;const z=zone(e.target);if(pinched||z&&z.matches(LOOK)&&of(z).s>1)e.stopPropagation()};
for(const k of['pointerdown','pointermove','pointerup'])addEventListener(k,hush,true);
// iPhone ignores the page's own no-zoom setting, so stop its pinch here too
for(const k of['gesturestart','gesturechange'])document.addEventListener(k,e=>e.preventDefault(),{passive:false});
// the cutout and logo tools start at normal size each time they open
new MutationObserver(L=>{for(const m of L)if((m.target.id=='fix'||m.target.id=='lg')&&m.target.hidden){const c=m.target.querySelector(MARK);if(c&&of(c).s>1)put(c,{s:1,x:0,y:0})}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']});
})();
