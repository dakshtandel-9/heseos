// Help centre content for /support. Product answers come from the catalogue FAQs (data/products.json); the rest keeps to
// what the site already states: the free demo, installation, the app pages, the contact details and the published policies.
import { CATALOG_META, SUBCATEGORIES } from './products';
import { CONTACT, LEGAL } from './site';
import type { Link } from './products';

export type SupportIcon='start'|'app'|'switches'|'security'|'lighting'|'automation'|'warranty';
export type SupportAnswer={q:string;a:string;about?:string;link?:Link;list?:string[];ordered?:boolean;note?:string};
export type SupportTopic={id:string;icon:SupportIcon;title:string;blurb:string;answers:SupportAnswer[]};

// Catalogue FAQs for the given categories, each labelled with the subcategory it answers for.
const catalogAnswers=(...categories:string[]):SupportAnswer[]=>SUBCATEGORIES
 .filter(s=>categories.includes(s.category))
 .flatMap(s=>s.faqs.map(f=>({q:f.q.trim(),a:f.a.trim(),about:s.name})));

// Catalogue questions the help centre leaves out.
const HIDDEN_CATALOG_QUESTIONS=new Set(['Which collections are available?']);
const visible=(answers:SupportAnswer[])=>answers.filter(a=>!HIDDEN_CATALOG_QUESTIONS.has(a.q));

const [,picturesFaq,voiceFaq]=CATALOG_META.faqs;
const refund=LEGAL.find(l=>l.label==='Refund Policy')!;

export const WHATSAPP_DISPLAY=CATALOG_META.contact.whatsapp.replace(/^\+91(\d{5})(\d{5})$/,'+91 $1 $2');

export const SUPPORT_TOPICS:SupportTopic[]=[
 {id:'getting-started',icon:'start',title:'Orders & installation',blurb:'Installation time, delivery, provisions and wiring.',answers:[
  {q:'Will I need to rewire my home?',a:'Often not. Retrofit modules fit inside your existing switchboard, modular switches keep your existing plates, and the Smart Plug needs no wiring at all. Touch panels replace the switchboard plate and switches. We recommend the right option at your demo.'},
  picturesFaq,
  {q:'How long does it take to install Heseos home automation?',a:'A single switchboard takes approximately 15–20 minutes to install. A standard home installation can typically be completed within 2–4 hours.'},
  {q:'What is the delivery timeline?',a:'Orders are delivered within 7–8 working days after we receive the advance payment and order confirmation.'},
  {q:'What provisions are required for installing Heseos products?',a:'Plan for these before installation:',list:[
   'Touch panels: metal gang boxes with a minimum internal depth of 1.75 inches.',
   'Curtain automation: a four-core cable provision and a minimum 6 × 6-inch pelmet.',
   'Smart door locks: door thickness between 35 mm and 65 mm.',
  ]},
  {q:'Can a regular electrician install Heseos products?',a:'Yes. Heseos products can be installed by a regular electrician; no specialised automation engineer is required. We provide easy-to-follow installation videos, each about 2 minutes long, to guide your electrician through the installation.'},
 ]},
 {id:'app',icon:'app',title:'App & voice',blurb:'The Heseos app, scenes, alerts and voice assistants.',answers:[
  voiceFaq,
  {q:'Can I control my home when I’m away?',a:'Yes. Check your connected home and manage supported devices from the app wherever you are.'},
  {q:'Can several devices run together?',a:'Yes. Bring connected devices together in a scene and activate them with one tap.'},
 ]},
 {id:'switches',icon:'switches',title:'Switches & panels',blurb:'Touch panels, retrofit modules, modular and glass switches.',answers:[
  ...visible(catalogAnswers('smart-switches')),
  {q:'What is the expected touch life of Heseos touch panels?',a:'Heseos touch panels are designed for a touch life of up to 23 years and have undergone 2.2 million toggle tests.'},
  {q:'Are Heseos touch panels feather-touch?',a:'Yes. Heseos touch panels feature feather-touch technology for smooth, effortless operation.'},
  {q:'What is the difference between retrofit switches and touch panels?',a:'Both make your switchboard smart, in different ways:',list:[
   'Retrofit switches: modules installed behind your existing switchboard, making your existing switches smart without replacing the switchboard.',
   'Touch panels: completely replace your existing switchboard with a modern smart touch panel.',
  ],note:'Both let you control your appliances through the Heseos app and voice assistants like Alexa.'},
 ]},
 {id:'security',icon:'security',title:'Locks & security',blurb:'Door locks, video door phones and sensors.',answers:catalogAnswers('smart-security')},
 {id:'lighting-fans',icon:'lighting',title:'Lighting & fans',blurb:'COB downlights, tubelights and BLDC fans.',answers:catalogAnswers('smart-lighting','smart-fans')},
 {id:'automation',icon:'automation',title:'Plugs & automation',blurb:'Smart plugs, IR blasters, energy meters and curtains.',answers:catalogAnswers('home-automation')},
 {id:'warranty',icon:'warranty',title:'Warranty & returns',blurb:'Cover, returns, refunds and our policies.',answers:[
  {q:'What is the warranty period for Heseos products?',a:'Heseos offers the following warranty:',list:[
   'Touch panels: 2 years replacement warranty.',
   'Smart door locks: 2 years replacement warranty.',
   'Curtain motors: 5 years warranty.',
   'Other products: 1 year standard warranty.',
  ]},
  {q:'How do I raise a support ticket in the Heseos app?',a:'Follow these steps:',ordered:true,list:[
   'Open the Heseos app.',
   'Go to Settings.',
   'Select Support.',
   'Tap the + (plus) icon.',
   'Describe your issue and submit the ticket.',
  ]},
  {q:'How soon will I hear back after raising a support ticket?',a:'Our support and service team will contact you within 12–24 hours of your ticket being submitted.'},
  {q:'How do I check the warranty on another product?',a:`Write to ${CONTACT.email} with the product and your invoice, and our team will confirm the cover that applies.`,link:{label:'Email support',href:`mailto:${CONTACT.email}?subject=Warranty%20question`}},
  {q:'How do returns, refunds and cancellations work?',a:'They follow the Heseos return, refund and cancellation policy.',link:{label:'Read the Refund Policy',href:refund.href}},
 ]},
];

// Downloads without a hosted file yet are requested from support by email.
export const SUPPORT_DOWNLOADS=CATALOG_META.downloads.map(d=>({...d,href:d.href||`mailto:${CONTACT.email}?subject=${encodeURIComponent(`Request: ${d.label}`)}`,onRequest:!d.href}));
