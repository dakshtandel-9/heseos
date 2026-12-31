import type { GameId } from './progress';
import type { Act } from './rig';

// Where the Heseos boy can be on the home page, one place or more per section. Each is found on the live page by selector, so he follows the real cards and buttons.
// swing: a small swing hung under the element. sit: on its top edge at x (0–1 across). walk: along the top edges of the matched elements. belt: walks on the spot on a row that moves by itself.
// In a walk section, pointing at a card makes him run over to it. `on` lists the controls he reacts to when they are clicked.
export type Reaction={sel:string;act:Act;say?:(el:HTMLElement)=>string};
export type Station={
 id:string;act:'swing'|'sit'|'walk'|'belt';sel:string;x?:number;
 /* Rotated elements (the fan of cards): how many degrees each one is turned. */
 angle?:(el:HTMLElement)=>number;
 /* Pointing at one of these calls him over; the elements he walks on when left out. */
 hover?:string;
 /* What he does now and then when left alone. */
 idle?:Act[];on?:Reaction[];
 /* Only while the page is at the top. */
 top?:boolean;
 /* The game he plays here (games.ts) until its window is lit. */
 game?:GameId;
 media?:string;say?:string;sayTouch?:string;
};
const WIDE='(min-width: 834px)',SLIM='(max-width: 833px)';
const HOUSE:Reaction[]=[
 {sel:'.hx-mode button',act:'cheer',say:el=>el.textContent?.includes('Day')?'Good morning!':'Good evening!'},
 {sel:'.hr-tile',act:'clap',say:el=>el.getAttribute('aria-label')??''},
 {sel:'.hr-scenes button',act:'wave',say:el=>el.textContent?.includes('home')?'Welcome home!':'Good night!'},
];
export const STATIONS:Station[]=[
 {id:'hero',act:'swing',sel:'.hdr-cta',top:true,media:WIDE,idle:['wave','cheer','clap'],on:HOUSE,say:'Scroll down and play with me!',sayTouch:'Scroll down and play with me!'},
 {id:'hero-slim',act:'sit',sel:'.hr',x:.8,top:true,media:SLIM,idle:['wave'],on:HOUSE,game:'hello'},
 {id:'why',game:'throw',act:'walk',sel:'.why>*',idle:['wave','point']},
 {id:'numbers',game:'hide',act:'walk',sel:'.nc-slot:not(.out)>.nc-card',angle:el=>parseFloat(getComputedStyle(el.parentElement!).getPropertyValue('--r'))||0,idle:['cheer','point']},
 {id:'solutions',game:'tag',act:'walk',sel:'.sol-card',idle:['wave','dance']},
 {id:'products-slim',act:'sit',sel:'.px-tile',x:.9,media:SLIM,idle:['point','wave'],on:[{sel:'.px-tabs button',act:'cheer'}]},
 {id:'products',act:'walk',sel:'.px-tile',media:WIDE,idle:['point','wave'],on:[{sel:'.px-tabs button',act:'cheer'}]},
 {id:'studio',game:'finish',act:'walk',sel:'.ps-stage',hover:'.ps-dock button',idle:['point','clap'],on:[
  {sel:'.ps-swatches button',act:'clap',say:el=>`${el.title}. Lovely!`},{sel:'.ps-chip.is-on,.ps-chip:not(.ghost)',act:'cheer'},{sel:'.ps-tabs button',act:'point'},
 ]},
 {id:'listens',game:'lights',act:'walk',sel:'.ls-media',hover:'.ls-media .spot',idle:['dance','wave']},
 {id:'app',act:'sit',sel:'.as-lifestyle',x:.7,idle:['wave','clap'],on:[{sel:'.as-controls button',act:'cheer'},{sel:'.as-notification-trigger',act:'point',say:()=>'Locked and safe!'}]},
 {id:'popular',game:'row',act:'walk',sel:'.rail-card',idle:['point','cheer'],on:[{sel:'.rail-nav button',act:'cheer'}]},
 {id:'packages-slim',act:'sit',sel:'.pricing-benefits',x:.86,media:SLIM,idle:['point','clap'],on:[{sel:'.pricing-sizes button',act:'cheer',say:el=>`${el.textContent?.trim()}? Nice home!`}]},
 {id:'packages',act:'walk',sel:'.pricing-card',media:WIDE,idle:['point','clap'],on:[{sel:'.pricing-sizes button',act:'cheer',say:el=>`${el.textContent?.trim()}? Nice home!`}]},
 {id:'stories-slim',game:'five',act:'sit',sel:'.tr-people',x:.85,media:SLIM,idle:['clap'],on:[{sel:'.tr-people button',act:'clap'},{sel:'.tr-ctl button',act:'dance'}]},
 {id:'stories',game:'five',act:'sit',sel:'.tr-people>:last-child',x:.5,media:WIDE,idle:['clap'],on:[{sel:'.tr-people button',act:'clap'},{sel:'.tr-ctl button',act:'dance'}]},
 {id:'clients',game:'jump',act:'belt',sel:'.marquee',x:.6},
 {id:'how-slim',act:'sit',sel:'.how-media figcaption',x:.5,media:SLIM,idle:['point','wave'],on:[{sel:'.how-nav button',act:'cheer'}]},
 {id:'how',act:'walk',sel:'.how-media',media:WIDE,idle:['point','wave'],on:[{sel:'.how-nav button',act:'cheer',say:el=>el.querySelector('.how-phrase')?.textContent??''}]},
 {id:'cta',act:'swing',sel:'.cta .btn.hb',idle:['wave','cheer'],say:'Your home demo is free.',sayTouch:'Your home demo is free.'},
];
/* Text he should not stand in front of. */
export const COPY='.hh .ey,.hh .ht,.hh p,.hh a,.hh button,.as-heading .ht,.as-lead,.pricing-toolbar p,.pricing-toolbar button,.px-tabs';
