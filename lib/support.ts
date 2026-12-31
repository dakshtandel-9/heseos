// Help centre content for /support. Product answers come from the catalogue FAQs (data/products.json); the rest keeps to
// what the site already states: the free demo, installation, the app pages, the contact details and the published policies.
// Visit charges, payment terms, delivery checks and packaging rules summarise lib/service-policy.ts; change both together.
import { CATALOG_META, SUBCATEGORIES } from './products';
import { CONTACT, LEGAL } from './site';
import type { Link } from './products';
import { BASICS_FAQS, COMMERCIAL_FAQS, COST_FAQS, CURTAIN_FAQS, ENERGY_FAQS, HESEOS_FAQS, LIGHTING_FAQS, SECURITY_FAQS, SWITCH_FAQS, TECHNICAL_FAQS, VOICE_FAQS } from './faqs';

export type SupportIcon='start'|'app'|'switches'|'security'|'lighting'|'automation'|'warranty'|'visit'|'basics'|'heseos'|'commercial'|'technical';
export type SupportAnswer={q:string;a:string;about?:string;link?:Link;list?:string[];ordered?:boolean;table?:string[][];note?:string};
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
const servicePolicy:Link={label:'Read the Service Policy',href:LEGAL.find(l=>l.label==='Service Policy')!.href};

export const WHATSAPP_DISPLAY=CATALOG_META.contact.whatsapp.replace(/^\+91(\d{5})(\d{5})$/,'+91 $1 $2');

export const SUPPORT_TOPICS:SupportTopic[]=[
 {id:'getting-started',icon:'start',title:'Cost & installation',blurb:'Pricing, payment, delivery, installation and wiring.',answers:[
  {q:'Will I need to rewire my home?',a:'Often not. Retrofit modules fit inside your existing switchboard, modular switches keep your existing plates, and the Smart Plug needs no wiring at all. Touch panels replace the switchboard plate and switches. We recommend the right option at your demo.'},
  picturesFaq,
  {q:'How long does it take to install Heseos home automation?',a:'A single switchboard takes approximately 15–20 minutes to install. A standard home installation can typically be completed within 2–4 hours.'},
  {q:'What is the delivery timeline?',a:'Orders are delivered within 7–8 working days after we receive the advance payment and order confirmation.'},
  {q:'What provisions are required for installing Heseos products?',a:'Plan for these before installation:',list:[
   'Touch panels: metal gang boxes with a minimum internal depth of 1.75 inches.',
   'Curtain automation: a four-core cable provision and a minimum 6 × 6-inch pelmet.',
   'Smart door locks: door thickness between 35 mm and 65 mm.',
  ]},
  {q:'Can a regular electrician install Heseos products?',a:'Only with written authorisation from Heseos. Opening, installing and setting up Heseos products is done by Heseos personnel or people Heseos has authorised in writing. Damage caused by unauthorised opening or installation may not be covered by the warranty.',link:servicePolicy},
  {q:'What are the payment terms for an order?',a:'Payment follows three milestones:',table:[
   ['Milestone','Share of order value'],
   ['At order booking','50%'],
   ['Against delivery','40%'],
   ['Against installation and commissioning','10%'],
  ],note:'We start processing your order once the advance is received and the order is accepted. Any change to these terms needs written approval from Heseos.',link:servicePolicy},
  {q:'What if my site isn’t ready for installation when the products arrive?',a:'The 40% delivery payment is still due when the products are delivered, even if civil, electrical or interior work is pending. The last 10% stays linked to installation. Until then, please store the sealed boxes somewhere safe and dry.'},
  {q:'What should I check when my order is delivered?',a:'Check the outside of the cartons without opening the product boxes:',list:[
   'The number of packages.',
   'Visible damage to the cartons.',
   'Signs of tampering or opening.',
   'Anything that appears to be missing.',
  ],note:'Report any problem at delivery or within 48 hours of receiving the products. Online store orders follow the Refund Policy, which asks for claims within 24 hours.'},
  {q:'Can I open the product boxes myself?',a:'Please keep every box sealed until an authorised Heseos electrician, technician or engineer visits. This also applies to replacement products and spare parts.'},
  ...COST_FAQS,
 ]},
 {id:'basics',icon:'basics',title:'Home automation basics',blurb:'What it is, how it works and where to start.',answers:BASICS_FAQS},
 {id:'heseos',icon:'heseos',title:'About Heseos',blurb:'What we offer, demos and quotes.',answers:HESEOS_FAQS},
 {id:'app',icon:'app',title:'App & voice',blurb:'The Heseos app, scenes, alerts and voice assistants.',answers:[
  voiceFaq,
  {q:'Can I control my home when I’m away?',a:'Yes. Check your connected home and manage supported devices from the app wherever you are.'},
  {q:'Can several devices run together?',a:'Yes. Bring connected devices together in a scene and activate them with one tap.'},
  ...VOICE_FAQS,
 ]},
 {id:'switches',icon:'switches',title:'Switches & panels',blurb:'Touch panels, retrofit modules, modular and glass switches.',answers:[
  ...visible(catalogAnswers('smart-switches')),
  {q:'What is the expected touch life of Heseos touch panels?',a:'Heseos touch panels are designed for a touch life of up to 23 years and have undergone 2.2 million toggle tests.'},
  {q:'Are Heseos touch panels feather-touch?',a:'Yes. Heseos touch panels feature feather-touch technology for smooth, effortless operation.'},
  {q:'What is the difference between retrofit switches and touch panels?',a:'Both make your switchboard smart, in different ways:',list:[
   'Retrofit switches: modules installed behind your existing switchboard, making your existing switches smart without replacing the switchboard.',
   'Touch panels: completely replace your existing switchboard with a modern smart touch panel.',
  ],note:'Both let you control your appliances through the Heseos app and voice assistants like Alexa.'},
  ...SWITCH_FAQS,
 ]},
 {id:'security',icon:'security',title:'Locks & security',blurb:'Door locks, video door phones and sensors.',answers:[...catalogAnswers('smart-security'),...SECURITY_FAQS]},
 {id:'lighting-fans',icon:'lighting',title:'Lighting & fans',blurb:'COB downlights, tubelights and BLDC fans.',answers:[...catalogAnswers('smart-lighting','smart-fans'),...LIGHTING_FAQS]},
 {id:'automation',icon:'automation',title:'Curtains & energy',blurb:'Curtain motors, energy meters, smart plugs and IR blasters.',answers:[...catalogAnswers('home-automation'),...CURTAIN_FAQS,...ENERGY_FAQS]},
 {id:'commercial',icon:'commercial',title:'Hotels & offices',blurb:'Automation for hotels, offices and buildings.',answers:COMMERCIAL_FAQS},
 {id:'technical',icon:'technical',title:'Technical questions',blurb:'Wi-Fi, Zigbee, power cuts, security and compatibility.',answers:TECHNICAL_FAQS},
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
  {q:'Can opening or tampering with a product affect my warranty?',a:'Yes. If unauthorised opening, tampering or installation damages the product, or means we can’t reliably verify its original condition, Heseos may decline the warranty claim to the extent the law permits. A genuine manufacturing defect unrelated to the opening, and your statutory rights, are not affected.',link:servicePolicy},
  {q:'My dealer promised extra warranty or free service. Does Heseos honour it?',a:'Only if Heseos has approved it in writing. Otherwise the published warranty and standard service charges apply, and the promise stays the responsibility of the person who made it, to the extent the law permits.'},
  {q:'How do returns, refunds and cancellations work?',a:'They follow the Heseos return, refund and cancellation policy.',link:{label:'Read the Refund Policy',href:refund.href}},
 ]},
 {id:'visit',icon:'visit',title:'Visit',blurb:'Service visit charges, timing and booking.',answers:[
  {q:'How much does a service visit cost?',a:'These charges apply to visits you request after your installation has been handed over:',table:[
   ['Who visits','Within city limits','Outside city limits'],
   ['Electrician / Technician','₹1,199 per visit','₹2,500 per visit'],
   ['Heseos Service Engineer','₹2,499 per visit','₹8,000 per engineer-day'],
  ],note:'GST is extra where applicable. Outside city limits, travel, stay and food are also extra.',link:servicePolicy},
  {q:'How do I book a service visit?',a:'Raise a support ticket in the Heseos app or message us on WhatsApp with your address and the issue. Your visit is confirmed once the advance payment is received.',link:{label:'Chat on WhatsApp',href:CONTACT.whatsapp}},
  {q:'How soon will someone visit?',a:'Within city limits, we aim to send an electrician or technician within 48–72 hours of confirming your request and receiving the advance payment. Engineer visits are scheduled separately. This is the time to reach you, not a guaranteed time to fix the issue, and holidays, weather or site access can extend it.'},
  {q:'When do I pay for a visit?',a:'The full visit charge is paid in advance. For visits outside city limits, the estimated travel, stay and food costs are also paid before our team sets out.'},
  {q:'What does the visit charge include?',a:'It covers the visit and the work on the issue you registered for that flat or premises. Replacement hardware, consumables, extra materials and third-party services are charged separately. Problems caused by outside wiring, other brands’ equipment or physical damage may need a separate assessment.'},
  {q:'What is extra for a visit outside city limits?',a:'On top of the visit charge, you pay the actual cost of:',list:[
   'Travel: two-wheeler, road, rail or air, chosen by Heseos based on distance and urgency.',
   'Accommodation, if an overnight stay is needed.',
   'Food and local transport.',
  ],note:'We share the travel mode and estimated cost before the visit wherever possible. An engineer-day is up to eight working hours on site, not counting reasonable travel time; extra days are charged at the same daily rate.'},
  {q:'How do I know if my home is within city limits?',a:'We go by the officially notified municipal limits for your address, not a fixed distance. We tell you which charge applies before the visit wherever possible.'},
  {q:'I have several issues, or several flats. Is that one visit?',a:'Several issues in the same flat count as one visit. Each flat is registered and charged separately, even in the same building on the same day. For example, five flats are five visit charges.'},
  {q:'Are service visits free under warranty?',a:'Not automatically. The product warranty covers eligible manufacturing defects; it is not a promise of unlimited free on-site visits. Visit charges follow the service policy and the warranty terms for your product. Your statutory rights are not affected.'},
  {q:'Can I cancel or reschedule a visit?',a:'Yes. Please tell us in advance. If our team has already set out, or travel and stay are booked, documented non-refundable costs may be deducted. Any refund depends on the work already done and the actual costs.'},
  {q:'Will I pay again if the first visit didn’t finish the job?',a:'If a revisit is needed only because our work was incomplete or incorrect, we review it under our service and warranty commitments instead of automatically charging you again.'},
 ]},
];

// Downloads without a hosted file yet are requested from support by email.
export const SUPPORT_DOWNLOADS=CATALOG_META.downloads.map(d=>({...d,href:d.href||`mailto:${CONTACT.email}?subject=${encodeURIComponent(`Request: ${d.label}`)}`,onRequest:!d.href}));

// The whole answer as plain text, for the FAQPage structured data.
const plain=(a:SupportAnswer)=>[a.a,a.list?.join(' '),a.table?.slice(1).map(row=>`${row[0]}: ${row.slice(1).map((c,i)=>a.table![0].length>2?`${a.table![0][i+1]} – ${c}`:c).join('; ')}.`).join(' '),a.note].filter(Boolean).join(' ');
export const SUPPORT_FAQS=SUPPORT_TOPICS.flatMap(t=>t.answers.map(a=>({q:a.q,a:plain(a)})));
