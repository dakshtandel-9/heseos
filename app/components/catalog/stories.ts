import { Hand, Mic, Palette, Ruler, Smartphone, Wrench, type LucideIcon } from 'lucide-react';
// Content for the Apple-style category stories (CategoryStory). A category with an entry here opens with its story;
// the rest keep the standard category page. Facts are from the 2026–27 brochure (data/products.json).
// Scene images are generated and illustrative, made from each category's studio shots (see public/media/browse/category/<slug>/).
export type StoryFact={icon:LucideIcon;text:string};
export type CategoryStoryContent={
 hero:{headline:string;sub:string;alt:string};
 statement:string;
 scene?:{day:string;night:string;dayAlt:string;nightAlt:string;caps:[{time:string;title:string;body:string},{time:string;title:string;body:string}]};
 // A pinned film scrubbed by scroll, in place of the day/night scene. Each caption shows while the film's run (0–1) is between from and to.
 film?:{title:string;film:string;filmSmall:string;poster:string;still:string;alt:string;caps:{time?:string;title:string;body:string;from:number;to:number}[]};
 // `range` items are subcategory slugs, pictured by `image` (a studio shot slug); `product` items are directory products, pictured by their own studio shot.
 lineup:{title:string;kind:'range'|'product';items:{slug:string;image?:string;kicker:string;facts:StoryFact[]}[]};
 control:{eyebrow:string;title:string;image:string;alt:string;tiles:{icon:LucideIcon;title:string;body:string}[]};
 sizes?:{title:[string,string];image:string;alt:string};
 // One product taken apart on a loop, in place of the hero still (ExplodeHero). `product` is a directory product slug;
 // each part's x/y is its pin, in percent of the film's 16:9 frame on the exploded (last) frame.
 explode?:{product:string;film:string;filmSmall:string;poster:string;still:string;parts:{title:string;body:string;x:number;y:number}[]};
 // The 3D Touch Panel carried through the page by scroll (PanelJourney), in place of the hero, statement, scene and control
 // sections. `finishesFrom` is the brochure family whose frame finishes it walks through.
 journey?:{finishesFrom:string};
};

export const STORIES:Record<string,CategoryStoryContent>={
 'smart-switches-panels':{
  hero:{headline:'Switches, reimagined in glass.',sub:'The Heseos Edge Panel Series: black glass, a metal edge and a soft glow under every touch.',alt:'The Heseos Touch Panel, 4 module, in black glass with a metal edge'},
  journey:{finishesFrom:'edge-panel-series'},
  statement:'Every light, fan, curtain and scene. One beautiful sheet of glass.',
  lineup:{title:'Which switch is right for you?',kind:'range',items:[
   {slug:'touch-panels',image:'edge-panel-series-icons',kicker:'Replace the switchboard',facts:[{icon:Ruler,text:'2 to 12 modules'},{icon:Palette,text:'Black glass, five metal-edge finishes'},{icon:Wrench,text:'Replaces the switchboard plate and switches'},{icon:Smartphone,text:'Touch, HESEOS app and voice assistants'}]},
   {slug:'retrofit-modules',image:'smart-retrofit-module',kicker:'Keep your switches',facts:[{icon:Ruler,text:'1 to 6 modules'},{icon:Palette,text:'Hidden behind your switchboard'},{icon:Wrench,text:'Fits inside the existing switchboard'},{icon:Smartphone,text:'HESEOS app and voice assistants'}]},
   {slug:'modular-switches',image:'smart-modular-switch',kicker:'Keep your plates',facts:[{icon:Ruler,text:'5 switch types, fan and dimmer included'},{icon:Palette,text:'Glass switch modules'},{icon:Wrench,text:'Replaces switch modules; plates stay'},{icon:Smartphone,text:'Touch, HESEOS app and voice assistants'}]},
   {slug:'premium-glass-touch-switches',image:'premium-leather-touch-switches',kicker:'Designer collection',facts:[{icon:Ruler,text:'1 to 4 switches'},{icon:Palette,text:'Brushed, textured, leather or glass'},{icon:Wrench,text:'Confirmed with your quote'},{icon:Smartphone,text:'Touch, HESEOS app and voice assistants'}]},
   {slug:'screen-control-panels',image:'smart-screen-control-panel',kicker:'One screen for the home',facts:[{icon:Ruler,text:'4, 6 or 8 inch'},{icon:Palette,text:'Touchscreen with a control knob'},{icon:Wrench,text:'Mounts on the wall, connects over Wi-Fi'},{icon:Smartphone,text:'Touch, knob and voice'}]},
  ]},
  control:{eyebrow:'Touch, tap or talk',title:'However you reach for it.',image:'/media/browse/category/smart-switches-panels/touch-premium.webp',alt:'A fingertip on a square black glass Heseos touch switch with a glowing white line',tiles:[
   {icon:Hand,title:'Touch.',body:'Glass that answers the lightest fingertip, with a soft glow to confirm.'},
   {icon:Smartphone,title:'Tap.',body:'The same switches, scenes and schedules in the Heseos app, at home or away.'},
   {icon:Mic,title:'Talk.',body:'Works with Google Home, Amazon Alexa and Apple Siri.'},
  ]},
 },
};
