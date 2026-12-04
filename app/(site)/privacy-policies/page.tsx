import type { Metadata } from 'next';
import LegalPage from '../../components/legal/LegalPage';
import { PRIVACY } from '../../../lib/legal';
import { pageMetadata } from '../../../lib/seo';

// Same address and text as the old heseos.com page.
export const metadata: Metadata = pageMetadata({title:PRIVACY.title,description:'How HESEOS collects, uses, shares and protects your personal information across its websites, the HESEOS app and its smart home products and services.',path:PRIVACY.path,keywords:['Heseos privacy policy', 'HESEOS privacy statement']});
export default function Page(){return <LegalPage doc={PRIVACY}/>;}
