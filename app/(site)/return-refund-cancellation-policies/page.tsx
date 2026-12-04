import type { Metadata } from 'next';
import LegalPage from '../../components/legal/LegalPage';
import { REFUND } from '../../../lib/legal';
import { pageMetadata } from '../../../lib/seo';

// Same address and text as the old heseos.com page.
export const metadata: Metadata = pageMetadata({title:REFUND.title,description:'Placing an order, payment options, cash on delivery, pricing, shipping, and the HESEOS returns, refund and cancellation policy.',path:REFUND.path,keywords:['Heseos refund policy', 'Heseos return policy', 'Heseos cancellation policy', 'Heseos shipping policy']});
export default function Page(){return <LegalPage doc={REFUND}/>;}
