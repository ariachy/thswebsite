import { getContactPageData } from '@/lib/data';
import ContactPageClient from '@/components/contact/ContactPageClient';

export default async function ContactPage() {
  const { settings, hoursData, faqs } = await getContactPageData();

  return (
    <ContactPageClient
      initialSettings={settings}
      initialHours={hoursData}
      initialFaqs={faqs}
    />
  );
}
