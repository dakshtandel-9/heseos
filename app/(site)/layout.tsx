import '@fontsource-variable/inter';
import './site.css';
import GlobalNav from '../components/site/GlobalNav';
import Footer from '../components/site/Footer';
import { NAV, type NavCategory } from '../../lib/site';
import { PRODUCT_DIRECTORY, directoryCategoryHref, directoryProductHref, directoryProductImage, directoryProducts, directoryRangeImage, directorySubcategoryHref } from '../../lib/product-directory';
import { CATEGORY_HEROES, CATEGORY_INTROS } from '../../lib/directory-media';
import './catalog.css';
import './chrome.css';
import './home.css';
import './directory.css';
import './collection.css';
import './forms.css';
import './page-polish.css';
import './app-page.css';
import ContactDock from '../components/popups/ContactDock';
import LeadPopups from '../components/popups/LeadPopups';
import Analytics from '../components/seo/Analytics';
import JsonLd from '../components/seo/JsonLd';
import { organizationLd, websiteLd } from '../../lib/seo';
export default function SiteLayout({children}:Readonly<{children:React.ReactNode}>){
 // A category with several ranges shows the ranges; one with a single range shows its products.
 const categories:NavCategory[]=PRODUCT_DIRECTORY.map(c=>{const products=directoryProducts(c);return {title:c.name,href:directoryCategoryHref(c),icon:c.icon,intro:CATEGORY_INTROS[c.slug],image:CATEGORY_HEROES[c.slug].image,count:products.length,
  cards:c.subcategories.length>1?c.subcategories.map(s=>({label:s.name,href:directorySubcategoryHref(c,s),image:directoryRangeImage(s),note:`${s.products.length} ${s.products.length===1?'product':'products'}`})):products.slice(0,products.length>6?5:6).map(p=>({label:p.name,href:directoryProductHref(p),image:directoryProductImage(p)}))};});
 const nav=NAV.map(item=>item.label==='Products'?{...item,categories}:item);
 return <><a className="skip-link" href="#main">Skip to content</a><GlobalNav nav={nav}/><main id="main">{children}</main><Footer/><ContactDock/><LeadPopups/><JsonLd data={[organizationLd(),websiteLd()]}/><Analytics/></>;
}
