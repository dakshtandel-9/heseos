// The game on the home page: every time the visitor helps him, one window of the little house (House.tsx) lights up.
// Kept while the site is open, so it survives a visit to another page and starts fresh after a reload.
export type GameId='hello'|'demo'|'phone'|'throw'|'hide'|'tag'|'finish'|'lights'|'row'|'five'|'jump';
type Game={id:GameId;at:string;media?:string};
const WIDE='(min-width: 834px)',SLIM='(max-width: 833px)';
/* In page order. `at` is the element the house scrolls to; empty means the top of the page. */
export const GAMES:Game[]=[
 {id:'hello',at:'',media:SLIM},
 {id:'demo',at:'',media:WIDE},
 {id:'phone',at:'',media:WIDE},
 {id:'throw',at:'.why'},
 {id:'hide',at:'.nc-hand'},
 {id:'tag',at:'.sol-card'},
 {id:'finish',at:'.ps-stage'},
 {id:'lights',at:'.ls-media'},
 {id:'row',at:'.rail'},
 {id:'five',at:'.tr-people'},
 {id:'jump',at:'.marquee'},
];
/* on: the house is on the screen. from: where he stood when the last window was won. want: the game the visitor asked for. */
type State={lit:readonly GameId[];on:boolean;from:{x:number;y:number}|null;want:GameId|null};
let state:State={lit:[],on:false,from:null,want:null};
const subs=new Set<()=>void>();
const set=(s:Partial<State>)=>{state={...state,...s};subs.forEach(f=>f());};
export const now=()=>state;
export const subscribe=(f:()=>void)=>{subs.add(f);return()=>{subs.delete(f);};};
export const here=()=>GAMES.filter(g=>!g.media||matchMedia(g.media).matches);
export const isLit=(id:GameId)=>state.lit.includes(id);
export const allLit=()=>here().every(g=>isLit(g.id));
export const reveal=()=>{if(!state.on)set({on:true});};
export const light=(id:GameId,from:{x:number;y:number})=>{if(!isLit(id))set({lit:[...state.lit,id],from,on:true});};
export const seek=(want:GameId|null)=>{if(want!==state.want)set({want});};
