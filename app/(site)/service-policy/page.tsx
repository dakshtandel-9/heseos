import type { Metadata } from 'next';
import LegalPage from '../../components/legal/LegalPage';
import { SERVICE_POLICY } from '../../../lib/service-policy';
import { pageMetadata } from '../../../lib/seo';

export const metadata: Metadata = pageMetadata({title:SERVICE_POLICY.title,description:'HESEOS service visit charges, payment terms, delivery, sealed packaging, warranty and the commercial terms that apply to every order.',path:SERVICE_POLICY.path,keywords:['Heseos service charges', 'Heseos service visit', 'Heseos payment terms', 'Heseos warranty policy']});
export default function Page(){return <LegalPage doc={SERVICE_POLICY}/>;}
