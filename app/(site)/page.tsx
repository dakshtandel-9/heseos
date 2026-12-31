import type { ReactNode } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CATALOG_META, CATEGORIES, family, familiesInCategory, familiesOf, familyHref, subcategoriesOf, trail, type Product } from '../../lib/products';
import { directoryHrefFor } from '../../lib/product-directory';
import { CONTACT } from '../../lib/site';
import { CLIENTS, CTA, FEATURED, HERO, HOW, LISTENS, NUMBERS, PARTNERS, POPULAR, SOLUTIONS_SECTION, TESTIMONIALS, WHY } from '../../lib/home';
import SiteLink from '../components/site/SiteLink';
import HomeIcon from '../components/home/HomeIcon';
import ProductRail from '../components/home/ProductRail';
import HeroScene from '../components/home/HeroScene';
import NumberStack from '../components/home/NumberStack';
import Reveal from '../components/home/Reveal';
import ProductExplorer from '../components/home/ProductExplorer';
import PanelStudio from '../components/home/PanelStudio';
import AppShowcase from '../components/home/AppShowcase';
import PackageShowcase from '../components/home/PackageShowcase';
import HowItWorks from '../components/home/HowItWorks';
import SpotTap from '../components/home/SpotTap';
import Mascot from '../components/mascot/Mascot';
import TestimonialReel from '../components/testimonials/TestimonialReel';
import { REEL } from '../../lib/testimonials';
import { cdn } from '../../lib/media';
import type { Metadata } from 'next';
import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata } from '../../lib/seo';
export const metadata: Metadata = pageMetadata({title:HOME_TITLE,absoluteTitle:true,description:HOME_DESCRIPTION,path:'/',ogDescription:'We are a team of best seasoned players in the IOT industry with Direct and Indirect experience ranging from 7 years to 45 years in the specific Smart Electrical Field.'});

const popular=POPULAR.map(family).filter((p):p is Product=>!!p).map(p=>({slug:p.slug,href:familyHref(p),name:p.name,tagline:p.tagline,image:p.image,range:trail(p).subcategory.name}));
// Product-explorer tiles: images framed for each tile's shape (product high and inside the frame, caption area calm), see public/media/home/tiles.
const TILE_IMAGES=new Set(['touch-panels','retrofit-modules','modular-switches','premium-glass-switches','screen-control-panels','smart-plugs','led-tubelights','security-sensors','bldc-fans']);
const TILE_VERSION:Record<string,string>={'touch-panels':'-v2','premium-glass-switches':'-v3','modular-switches':'-v3'};
const tileImage=(s:{slug:string;image:string})=>TILE_IMAGES.has(s.slug)?`/media/home/tiles/${s.slug}${TILE_VERSION[s.slug]??''}.webp`:s.image;
const explorer=CATEGORIES.map(c=>({slug:c.slug,name:c.shortName,href:directoryHrefFor(familiesInCategory(c.slug).map(p=>p.slug),'category'),ranges:subcategoriesOf(c.slug).map(s=>({slug:s.slug,name:s.name,tagline:s.tagline,image:tileImage(s),href:directoryHrefFor(familiesOf(s.slug).map(p=>p.slug),'subcategory'),families:familiesOf(s.slug).length}))}));
// Frame finishes as the catalogue lists them for the Edge and Bezel series.
const finishes=family('edge-panel-series')?.options.find(o=>o.key==='finish')?.values??[];
const half=Math.ceil(CLIENTS.length/2),clientRows=[CLIENTS.slice(0,half),CLIENTS.slice(half)];

function Head({eyebrow,title,body,children,id}:{eyebrow:string;title:ReactNode;body?:string;children?:ReactNode;id:string}){
 return <div className="hh" data-reveal><div><span className="ey">{eyebrow}</span><h2 id={id} className="ht">{title}</h2></div>{(body||children)&&<div className="hh-side">{body&&<p>{body}</p>}{children}</div>}</div>;
}

export default function Home(){
 return <div className="hp">
  <Reveal/>
  <Mascot/>
  <HeroScene dayImage={HERO.dayImage} nightImage={HERO.nightImage}>
   <h1 id="hero-title">{HERO.title}{' '}<em>{HERO.accent}</em></h1>
   <p>{HERO.body}</p>
   <div className="ha"><SiteLink className="btn hb" href="/experience">Experience the future <ArrowRight size={16}/></SiteLink></div>
  </HeroScene>

  <section className="hsx lt" aria-labelledby="why-title">
   <div className="hw">
    <Head id="why-title" eyebrow={WHY.eyebrow} title={<>{WHY.title[0]}<br/><span className="mute">{WHY.title[1]}</span></>} body={WHY.body}/>
    <div className="why" data-reveal>
     <figure className="why-photo"><img src={FEATURED.detail} alt="A fingertip on a horizontal Heseos touch panel in black glass with a rose-gold edge, two icons above and two below, and the Heseos logo at the bottom right" loading="lazy"/><figcaption><b>Designed to be touched.</b>Glass, metal and light, made to last.</figcaption></figure>
     {WHY.cards.map((c,i)=><article key={c.title} className="why-tile"><span className="why-n">0{i+1}</span><span className="why-ico"><HomeIcon name={c.icon} size={24}/></span><h3>{c.title}</h3><p>{c.body}</p></article>)}
    </div>
   </div>
  </section>

  <NumberStack {...NUMBERS} stats={CATALOG_META.stats} cta={{href:'/products',label:'Explore all products'}}/>

  <section className="hsx" aria-labelledby="solutions-title">
   <div className="hw">
    <Head id="solutions-title" eyebrow={SOLUTIONS_SECTION.eyebrow} title={SOLUTIONS_SECTION.title} body={SOLUTIONS_SECTION.body}/>
    <div className="sol" data-reveal>{SOLUTIONS_SECTION.cards.map((c,i)=><SiteLink key={c.title} className="sol-card" href={`/demo?space=${encodeURIComponent(c.title)}`} aria-label={`Explore ${c.title}`}>
     <img src={c.image} alt="" loading="lazy"/>
     {'video' in c&&<video src={cdn(c.video)} poster={c.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden="true"/>}
     <span className="sol-n">0{i+1}</span>
     <span className="sol-copy"><span className="sol-name"><span className="sol-ico"><HomeIcon name={c.icon} size={18}/></span>{c.title}</span><span className="sol-body">{c.body}</span></span>
    </SiteLink>)}</div>
   </div>
  </section>

  <section className="hsx lt" aria-labelledby="products-title">
   <div className="hw">
    <Head id="products-title" eyebrow="Our products" title="Intelligent products for a connected world." body="A complete range of smart products designed for beautiful, effortless living.">
     <SiteLink className="btn secondary small" href="/products">View All Products <ArrowRight size={14}/></SiteLink>
    </Head>
    <div data-reveal><ProductExplorer categories={explorer}/></div>
   </div>
  </section>

  <PanelStudio data={FEATURED} finishes={finishes}/>

  <section className="hsx lt" aria-labelledby="listens-title">
   <div className="hw">
    <Head id="listens-title" eyebrow="Connected living" title={LISTENS.title} body={LISTENS.body}/>
    <SpotTap>
     <img src={LISTENS.image} alt="An open-plan living room with a ceiling fan, downlights, curtains, a touch panel, a smart door lock and a smart plug" loading="lazy"/>
     {LISTENS.hotspots.map(h=><SiteLink key={h.label} href={h.href} aria-label={`${h.label}: ${h.detail}`} className={'spot'+(h.x>60?' left':'')+(h.y<20?' below':'')} style={{left:`${h.x}%`,top:`${h.y}%`}}>
      <span className="spot-dot" aria-hidden="true"/><span className="spot-card"><b>{h.label}</b><span>{h.detail}</span></span>
     </SiteLink>)}
    </SpotTap>
    <ul className="ls-points" data-reveal>{LISTENS.points.map(p=><li key={p.title}><span className="pi"><HomeIcon name={p.icon} size={20}/></span><span><b>{p.title}</b><span>{p.body}</span></span></li>)}</ul>
   </div>
  </section>

  <AppShowcase/>

  <section className="hsx lt" aria-label="Popular products">
   <div className="hw" data-reveal><ProductRail eyebrow="Featured products" title="Popular products for smarter living." items={popular}/></div>
  </section>

  <PackageShowcase/>

  <section className="hsx tm" id="testimonials" aria-labelledby="testimonials-title">
   <div className="hw">
    <Head id="testimonials-title" eyebrow="Testimonials" title={<>Heard at home.<br/><span className="mute">Real customers, unscripted.</span></>} body="Seven Heseos customers on what changed once their spaces got smarter. Tap a face to jump to them, or turn the sound on.">
     <SiteLink className="btn secondary small" href="/testimonials">All customer stories <ArrowRight size={14}/></SiteLink>
    </Head>
    <div data-reveal><TestimonialReel src={REEL.src} poster={REEL.poster} chapters={REEL.chapters}/></div>
   </div>
  </section>

  <section className="hsx lt trust" aria-label="Clients and partners">
   <div className="hw trust-head" data-reveal>
    <div><span className="ey">Our clients</span><h2 className="ht">Trusted by leading brands.</h2></div>
    <div className="trust-partners"><span>Exclusive partners</span><ul>{PARTNERS.map(p=><li key={p.name}><img src={p.logo} alt={p.name} loading="lazy"/></li>)}</ul></div>
   </div>
   <div className="marquees">{clientRows.map((row,r)=><div key={r} className={'marquee'+(r?' rev':'')}><ul>{[...row,...row].map((c,i)=><li key={i} aria-hidden={i>=row.length}><img src={c.logo} alt={i<row.length?c.name:''} loading="lazy"/></li>)}</ul></div>)}</div>
   {TESTIMONIALS.length>0&&<div className="hw quotes">{TESTIMONIALS.map(t=><figure key={t.name}><blockquote>“{t.quote}”</blockquote><figcaption><b>{t.name}</b>{t.role}</figcaption></figure>)}</div>}
  </section>

  <section className="hsx how" aria-labelledby="how-title">
   <div className="hw">
    <Head id="how-title" eyebrow={HOW.eyebrow} title={<>{HOW.title[0]}<br/><span className="mute">{HOW.title[1]}</span></>}><p>{HOW.body[0]}<br/>{HOW.body[1]}</p></Head>
    <div data-reveal><HowItWorks steps={HOW.steps}/></div>
   </div>
  </section>

  <section className="cta" aria-labelledby="cta-title">
   <img src={CTA.image} alt="A sunlit modern home overlooking the coast" width={1916} height={821} loading="lazy" decoding="async"/>
   <div className="hw" data-reveal>
    <span className="ey">Free home demo</span>
    <h2 id="cta-title">{CTA.title}</h2><p>{CTA.body}</p>
    <div className="ha"><SiteLink className="btn hb" href="/demo">Book a Demo <ArrowRight size={16}/></SiteLink><a className="btn secondary" href={CONTACT.whatsapp} target="_blank" rel="noreferrer">Talk to an Expert <ArrowUpRight size={16}/></a></div>
   </div>
  </section>
 </div>;
}
