import NameBlenderPage, { generateMetadata as baseGenerateMetadata } from '../../name-blender/page';
import type { Metadata } from 'next';

export async function generateMetadata(props: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const base = await baseGenerateMetadata(props);
  const { lang } = await props.params;
  return {
    ...base,
    robots: 'noindex,follow',
    alternates: {
      canonical: `https://naamakaran.com/${lang}/tools/baby-name-combiner`,
    },
  };
}

export default async function BabyNameCombinerAliasPage(props: {
  params: Promise<{ lang: string }>;
}) {
  return <NameBlenderPage {...props} />;
}
