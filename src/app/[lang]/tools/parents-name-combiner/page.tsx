import { Metadata } from 'next';
import CombineParentsNamesPage, { generateMetadata as baseGenerateMetadata } from '../../combine-parents-names/page';

interface PageProps {
  params: Promise<{
    lang: string;
  }>;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const base = await baseGenerateMetadata(props);
  const { lang } = await props.params;
  return {
    ...base,
    robots: 'noindex,follow',
    alternates: {
      canonical: `https://naamakaran.com/${lang}/tools/parents-name-combiner`,
    },
  };
}

export default async function ParentsNameCombinerHubPage(props: PageProps) {
  return <CombineParentsNamesPage {...props} />;
}
