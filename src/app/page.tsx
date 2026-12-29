import { Home } from '@/features/home';
import { readSearchQuery } from '@/lib/query/search';
export default async function Page({ searchParams }: PageProps<'/'>) {
  return <Home query={readSearchQuery(await searchParams)} />;
}
