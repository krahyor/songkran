import { Market } from '@/features/delivery';
import { readSearchQuery } from '@/lib/query/search';
export default async function Page({ searchParams }: PageProps<'/search'>) {
  return <Market mode="search" query={readSearchQuery(await searchParams)} />;
}
