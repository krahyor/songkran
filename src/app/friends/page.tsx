import { FriendsPage } from '@/features/delivery';
import { readSearchQuery } from '@/lib/query/search';
export default async function Page({ searchParams }: PageProps<'/friends'>) {
  const params = await searchParams;
  const tab =
    typeof params.tab === 'string' && ['เพื่อน', 'คำขอ', 'เพิ่มเพื่อน'].includes(params.tab) ? params.tab : 'เพื่อน';
  return <FriendsPage key={tab} initialTab={tab} query={readSearchQuery(params)} />;
}
