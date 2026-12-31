// One source for the global navigation, its flyouts, the footer and the company's contact details.
export type NavLink={label:string;href:string};
export type NavGroup={title:string;href?:string;big?:boolean;links:NavLink[]};
export type NavCard={label:string;href:string;note?:string;image?:string;icon?:'answers'|'ticket'|'whatsapp'|'policy'};
export type NavCategory={title:string;href:string;icon:'panels'|'lock'|'video'|'lighting'|'fan'|'security'|'plug'|'home';intro:string;image:string;count:number;cards:(NavCard&{image:string})[]};
export type NavItem={label:string;href:string;categories?:NavCategory[];cards?:NavCard[]};

// Contact details, social profiles and app listings as published on heseos.com (fetched 2026-11-02).
export const CONTACT={email:'support@heseos.com',whatsapp:'https://api.whatsapp.com/send?phone=918265077639&text=Hello%20Heseos',website:'https://www.heseos.com'};
// Virtual demo booking (/virtual-demo). Leave empty to show the preview calendar, which books nothing.
// Once the client approves Calendly, paste the event link here (https://calendly.com/<account>/<event>) and the page shows the real one.
export const CALENDLY_URL:string='';
export const SOCIAL=[
 {id:'linkedin',label:'LinkedIn',href:'https://www.linkedin.com/company/heseos-india/'},
 {id:'instagram',label:'Instagram',href:'https://www.instagram.com/heyheseos/'},
 {id:'youtube',label:'YouTube',href:'https://www.youtube.com/@Heseos'},
 {id:'facebook',label:'Facebook',href:'https://www.facebook.com/heseos'},
] as const;
// Heseos (homeowner) store pages. Partner and Installer fall back to a store search until their exact listing links are set here.
// Store links per app. Partner and Installer are not on the App Store yet: add their apps.apple.com URL here when they go live and the badge appears.
export type StoreLinks = { appStore?: string; googlePlay: string };
const play = (id: string) => `https://play.google.com/store/apps/details?id=${id}`;
export const APPS: StoreLinks & { appStore: string; partner: StoreLinks; installer: StoreLinks } = {
  appStore: 'https://apps.apple.com/app/heseos/id6443842270',
  googlePlay: play('com.heseos.smart'),
  partner: { googlePlay: play('com.heseos.partner') },
  installer: { googlePlay: play('com.heseos.installer') },
};
export const LEGAL:NavLink[]=[
 {label:'Privacy Policy',href:'/privacy-policies'},
 {label:'Terms & Conditions',href:'/terms-condition'},
 {label:'Refund Policy',href:'/return-refund-cancellation-policies'},
 {label:'Service Policy',href:'/service-policy'},
];

export const NAV:NavItem[]=[
 // The site layout fills in the mega menu from the eight-category product directory.
 {label:'Products',href:'/products'},
 {label:'Shop',href:'/shop'},
 {label:'Simulation',href:'/experience',cards:[{label:'Step inside a Heseos home',href:'/experience',note:'Walk through the rooms and control the lights and curtains yourself.',image:'/media/experience/living-lit.webp'}]},
 {label:'App',href:'/app',cards:[
  {label:'Heseos App',href:'/app#customer',note:'For homeowners. Your whole home on your phone.',image:'/media/app/smart-living.webp'},
  {label:'Partner App',href:'/app#partner',note:'For dealers and designers.',image:'/media/app/partner-studio-premium-v2.webp'},
  {label:'Installer App',href:'/app#installer',note:'For the people who set it all up.',image:'/media/app/installer-hands-premium-v2.webp'},
 ]},
 {label:'Advantage',href:'/advantage'},
 {label:'About',href:'/about'},
 {label:'Stories',href:'/testimonials'},
 {label:'Partners',href:'/partners'},
 {label:'Support',href:'/support',cards:[
  {label:'Find an answer',href:'/support#answers',note:'Search common questions.',icon:'answers'},
  {label:'Raise a request',href:'/support#contact',note:'Tell us what needs fixing.',icon:'ticket'},
  {label:'Chat on WhatsApp',href:CONTACT.whatsapp,note:'Talk to our team.',icon:'whatsapp'},
  {label:'Service policy',href:'/service-policy',note:'What our service covers.',icon:'policy'},
 ]},
];
export const FOOTER:NavGroup[]=[
 {title:'Products',links:[{label:'Touch Panels',href:'/products/browse/smart-switches-panels/touch-panels'},{label:'Door Locks',href:'/products/browse/smart-door-locks/digital-door-locks'},{label:'Smart Lighting',href:'/products/browse/smart-lighting/led-cob-lighting'},{label:'Smart Fans',href:'/products/browse/bldc-fans/elegance-series'},{label:'Shop All',href:'/shop'},{label:'View All Products',href:'/products'}]},
 {title:'Support',links:[{label:'Help & Support',href:'/support'},{label:'Book a Free Demo',href:'/demo'},{label:'Heseos App',href:'/app#customer'},{label:'Partner App',href:'/app#partner'},{label:'Installer App',href:'/app#installer'}]},
 {title:'Company',links:[{label:'About Us',href:'/about'},{label:'The Heseos Advantage',href:'/advantage'},{label:'Partner with Us',href:'/partners'},{label:'Customer Stories',href:'/testimonials'},{label:'Our solutions',href:'/about#spaces'},{label:'The Simulation',href:'/experience'},{label:'Contact Us',href:`mailto:${CONTACT.email}`}]},
];
// External, mail and phone links are full page loads.
export const isDocumentLink=(href:string)=>/^(https?|mailto|tel):/.test(href);
