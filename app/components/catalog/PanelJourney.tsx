'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import dynamic from 'next/dynamic';
import { ArrowDown, ArrowRight } from 'lucide-react';
import SiteLink from '../site/SiteLink';
import { useReducedMotion, useWebGLSupport } from '../media/usePlatform';
import type { Target } from '../home/PanelScene';
import './panel-journey.css';

// Smart Switches & Panels as one continuous camera move around the 3D Touch Panel (the home page's PanelScene), pinned
// while the page scrolls: it arrives from the distance, the camera pushes into its keys, it turns right around, then it
// moves left while a band of light repaints its frame in each brochure finish, and it settles in the centre to close.
// The scroll position (p, 0–1) drives everything; the panel eases after it so the motion floats. Facts are from the 2026–27 brochure.
const PanelScene=dynamic(()=>import('../home/PanelScene'),{ssr:false});
const FACE='/media/products/touch-4m-face-icons.webp',PHOTO='/media/products/touch-4m-icons.webp';
// The photo stands in while the model loads and where WebGL is missing: its aspect and the share of its width the panel fills.
const PHOTO_RATIO=1600/1133,PHOTO_FILL=.91;
const PI=Math.PI,TAU=2*PI;

// A pose: centre (x, y) as a share of the stage, size as a share of min(width, 1.25 × height), and the turn in radians.
type Pose={x:number;y:number;s:number;yaw:number;pitch:number};
// Keyframes along the scroll: [p, wide screens, tall screens]. Each move eases in and out; a repeated pose is a hold.
// The zoom brings the four keys (just right of the panel's centre) to the right of the screen, clear of the caption;
// on tall screens they sit in the middle, above it.
const ZOOM_W={x:.58,y:.5,s:1.7,yaw:0,pitch:0},ZOOM_T={x:.44,y:.36,s:2.15,yaw:0,pitch:0};
const MEET_W={x:.5,y:.47,s:.62,yaw:0,pitch:0},MEET_T={x:.5,y:.4,s:.96,yaw:0,pitch:0};
const LEFT_W={x:.3,y:.54,s:.54,yaw:TAU+.7,pitch:.32},LEFT_T={x:.5,y:.34,s:.8,yaw:TAU+.6,pitch:.3};
const END_W={x:.5,y:.66,s:.38,yaw:TAU-.18,pitch:0},END_T={x:.5,y:.6,s:.74,yaw:TAU-.16,pitch:0};
const KEYFRAMES:[number,Pose,Pose][]=[
 [0,{x:.5,y:.8,s:.24,yaw:.9,pitch:-1.05},{x:.5,y:.8,s:.42,yaw:.9,pitch:-1.05}],
 [.1,{x:.5,y:.55,s:.5,yaw:-.3,pitch:.1},{x:.5,y:.5,s:.86,yaw:-.25,pitch:.1}],
 [.16,MEET_W,MEET_T],
 [.2,MEET_W,MEET_T],
 [.3,ZOOM_W,ZOOM_T],
 [.41,ZOOM_W,ZOOM_T],
 [.47,{x:.56,y:.5,s:.44,yaw:0,pitch:.06},{x:.5,y:.36,s:.84,yaw:0,pitch:.06}],
 [.555,{x:.56,y:.5,s:.44,yaw:PI,pitch:.22},{x:.5,y:.36,s:.84,yaw:PI,pitch:.22}],
 [.64,{x:.56,y:.5,s:.44,yaw:TAU,pitch:.06},{x:.5,y:.36,s:.84,yaw:TAU,pitch:.06}],
 [.69,LEFT_W,LEFT_T],
 [.865,LEFT_W,LEFT_T],
 [.93,END_W,END_T],
 [1,END_W,END_T],
];
// The keys light one by one while the camera is close; the frame is repainted between PAINT_FROM and PAINT_TO,
// through every finish and back to the first.
const KEYS=['Ceiling lights','Pendant','Fan','Curtains'],KEY_AT=[.3,.325,.35,.375];
const PAINT_FROM=.695,PAINT_TO=.86;
const ACTS=[{name:'Arrive',p:0},{name:'Touch',p:.35},{name:'Turn around',p:.555},{name:'Finishes',p:.7},{name:'One sheet of glass',p:.97}];
const PARTS=['Black glass face with four touch keys','A touch sensor and LED ring under every key','Secure Wi-Fi, a relay for each load and a surge protector','A back housing that seats in the wall box'];
const KEYS_OFF=[false,false,false,false];

const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
const ease=(f:number)=>f*f*(3-2*f);
const mix=(a:Pose,b:Pose,e:number):Pose=>({x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,s:a.s+(b.s-a.s)*e,yaw:a.yaw+(b.yaw-a.yaw)*e,pitch:a.pitch+(b.pitch-a.pitch)*e});
function poseAt(p:number,tall:boolean,reduced:boolean){
 let k=0;while(k<KEYFRAMES.length-2&&p>KEYFRAMES[k+1][0])k++;
 const [p0,aw,at]=KEYFRAMES[k],[p1,bw,bt]=KEYFRAMES[k+1],f=clamp((p-p0)/(p1-p0),0,1);
 return mix(tall?at:aw,tall?bt:bw,reduced?(f<.5?0:1):ease(f));
}

type Finish={id:string;label:string;swatch?:string};
type Props={name:string;statement:string;cta:string;finishes:Finish[]};

export default function PanelJourney({name,statement,cta,finishes}:Props){
 const root=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),poster=useRef<HTMLDivElement>(null);
 const follow=useRef<Target>({cx:0,cy:0,pw:1,yaw:0,pitch:0,paint:0});
 const reduced=useReducedMotion(),webgl=useWebGLSupport();
 const [lit,setLit]=useState(0),[shade,setShade]=useState(0),[act,setAct]=useState(0);
 const [mounted,setMounted]=useState(false),[ready,setReady]=useState(false),[failed,setFailed]=useState(false);
 const live3d=webgl&&!failed,n=Math.max(1,finishes.length);

 useEffect(()=>{
  const el=root.current,st=stage.current;if(!el||!st)return;
  setMounted(true);
  const caps=[...st.querySelectorAll<HTMLElement>('[data-a]')];
  const update=()=>{
   const W=st.clientWidth,H=st.clientHeight,tall=W/H<1,r=el.getBoundingClientRect();
   const p=clamp(-r.top/Math.max(1,r.height-innerHeight),0,1),pose=poseAt(p,tall,reduced);
   const paint=clamp((p-PAINT_FROM)/(PAINT_TO-PAINT_FROM),0,1)*n;
   const t={cx:pose.x*W,cy:pose.y*H,pw:pose.s*Math.min(W,H*1.25),yaw:pose.yaw,pitch:pose.pitch,paint};follow.current=t;
   st.style.setProperty('--p',p.toFixed(4));st.style.setProperty('--gx',`${(pose.x*100).toFixed(2)}%`);st.style.setProperty('--gy',`${(pose.y*100).toFixed(2)}%`);
   for(const c of caps)c.classList.toggle('is-on',p>=Number(c.dataset.a)&&p<Number(c.dataset.b));
   // The photo follows the same path, turned with CSS, until the model is ready.
   const ph=poster.current;
   if(ph){const w=t.pw/PHOTO_FILL,h=w/PHOTO_RATIO;ph.style.width=`${w}px`;ph.style.transform=`translate(${t.cx-w/2}px,${t.cy-h/2}px) perspective(1600px) rotateY(${-Math.sin(t.yaw)*.6}rad) rotateX(${t.pitch*.5}rad)`;ph.style.opacity=Math.cos(t.yaw)>0?'':'0';}
   setLit(KEY_AT.filter(a=>p>=a).length);
   setShade(Math.round(paint)%n);
   let a=0;ACTS.forEach((x,i)=>{if(p>=x.p-.04)a=i;});setAct(a);
  };
  update();
  addEventListener('scroll',update,{passive:true});
  const resize=new ResizeObserver(update);resize.observe(st);resize.observe(el);
  return()=>{removeEventListener('scroll',update);resize.disconnect();};
 },[reduced,n]);

 // Jump to a point on the timeline: an act, or the moment a finish is fully painted on.
 const goTo=(p:number)=>{const el=root.current;if(!el)return;scrollTo({top:el.getBoundingClientRect().top+scrollY+p*(el.offsetHeight-innerHeight),behavior:reduced?'auto':'smooth'});};
 const finish=finishes[shade];
 const lights=lit?KEYS.map((_,i)=>i<lit):KEYS_OFF;

 return <section ref={root} className="pj" aria-labelledby="rg-title">
  <div ref={stage} className="pj-stage" style={{'--tint':finish?.swatch??'#e4ae98'} as CSSProperties}>
   <div className="pj-glow" aria-hidden="true"/>

   {/* Behind the panel: the opening headline it flies in front of, and the name of the finish being painted on. */}
   <div className="pj-back">
    <div className="pj-hero" data-a="-1" data-b=".1">
     <nav className="pj-trail" aria-label="Breadcrumb"><ol><li><SiteLink href="/products">Products</SiteLink></li><li><span aria-current="page">{name}</span></li></ol></nav>
     <p className="sw-eyebrow">{name}</p>
     <h1 id="rg-title">Switches, reimagined in glass.</h1>
     <p className="pj-lede">The Heseos Edge Panel Series. Scroll to bring it closer.</p>
     <div className="pj-ctas"><a className="sw-btn" href="#sw-ranges">{cta} <ArrowDown size={15} aria-hidden="true"/></a><SiteLink className="sw-link" href="/demo">Book a free demo <ArrowRight size={15} aria-hidden="true"/></SiteLink></div>
    </div>
    <p className="pj-shade" data-a={PAINT_FROM-.015} data-b={PAINT_TO+.02} aria-hidden="true"><span key={finish?.id}>{finish?.label}</span></p>
   </div>

   {live3d&&mounted&&<div className={'pj-3d'+(ready?' is-ready':'')}>
    <PanelScene face={FACE} target={follow.current} follow={follow} back mode="rotate" lights={lights} finish={finishes[0]?.id??''} revealed reduced={reduced} hint={false} resetKey={0}
     label={`Heseos Touch Panel, 4 module, ${finish?.label??''} frame.`} onToggle={()=>{}} onReady={()=>setReady(true)} onFail={()=>setFailed(true)}/>
   </div>}
   <div ref={poster} className={'pj-poster'+(live3d&&ready?' is-hidden':'')} aria-hidden="true"><img src={PHOTO} alt=""/></div>

   <div className="pj-cap pj-cap--below" data-a=".11" data-b=".205">
    <p className="sw-eyebrow">Black glass</p>
    <h2>One clean sheet of glass.</h2>
    <p className="pj-lede">No rockers and no gaps. Just black glass with the Heseos mark and four touch keys.</p>
   </div>

   <div className="pj-cap pj-cap--corner" data-a=".28" data-b=".43">
    <p className="sw-eyebrow">Touch</p>
    <h2>It answers with light.</h2>
    <p className="pj-lede">A sensor under every key, ringed by LEDs that glow to confirm.</p>
    <ul className="pj-keys" aria-label="Keys switched on as you scroll">{KEYS.map((k,i)=><li key={k} className={i<lit?'is-on':''}><i aria-hidden="true"/>{k}<span>{i<lit?'On':'Off'}</span></li>)}</ul>
   </div>

   <div className="pj-cap pj-cap--left" data-a=".475" data-b=".655">
    <p className="sw-eyebrow">Turn it around</p>
    <h2>Built smart, inside and out.</h2>
    <ol className="pj-parts">{PARTS.map(x=><li key={x}>{x}</li>)}</ol>
   </div>

   <div className="pj-cap pj-cap--right" data-a=".685" data-b=".88">
    <p className="sw-eyebrow">Metal edge</p>
    <h2>Five finishes. Painted in light.</h2>
    <p className="pj-lede">Rose Gold, Grey, Gold, Chrome or Black, on the Edge and Bezel series.</p>
    <div className="pj-finish">
     <div className="pj-swatches" role="radiogroup" aria-label="Frame finish">{finishes.map((f,i)=><button key={f.id} type="button" role="radio" aria-checked={shade===i} aria-label={f.label} title={f.label} style={{background:f.swatch}} onClick={()=>goTo(PAINT_FROM+(PAINT_TO-PAINT_FROM)*(i||n)/n)}/>)}</div>
     <p aria-live="polite">{finish?.label}</p>
    </div>
   </div>

   <div className="pj-cap pj-cap--top" data-a=".915" data-b="1.01">
    <h2 className="pj-statement">{statement}</h2>
    <div className="pj-ctas"><a className="sw-btn" href="#sw-ranges">{cta} <ArrowDown size={15} aria-hidden="true"/></a></div>
   </div>

   <nav className="pj-rail" aria-label="Chapters"><ol>{ACTS.map((a,i)=><li key={a.name}><button type="button" aria-label={a.name} aria-current={i===act?'step':undefined} onClick={()=>goTo(a.p)}/></li>)}</ol></nav>
   <p className="pj-progress" aria-hidden="true"><i/></p>
  </div>
 </section>;
}
