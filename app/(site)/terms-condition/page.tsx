import type { Metadata } from 'next';
import LegalPage from '../../components/legal/LegalPage';
import { TERMS } from '../../../lib/legal';
import { pageMetadata } from '../../../lib/seo';

// Same address and text as the old heseos.com page.
export const metadata: Metadata = pageMetadata({title:TERMS.title,description:'The terms and conditions for using HESEOS smart home devices, the www.heseos.com website and the HESEOS app for Android and iOS.',path:TERMS.path,keywords:['Heseos terms and conditions', 'HESEOS user agreement']});
export default function Page(){return <LegalPage doc={TERMS}/>;}
