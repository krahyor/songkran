// Only a delivery status is shared. The mock server never receives a cart, an address, or payment details.
type Preview = { step: number; cancelled: boolean; delayed: boolean };
type RecordEntry = { edit: string; expires: number; preview: Preview };
const mock = globalThis as typeof globalThis & { deliveryPreviews?: Map<string, RecordEntry> };
const shares = (mock.deliveryPreviews ??= new Map<string, RecordEntry>());
function find(token: string) {
  const share = shares.get(token);
  if (share && share.expires <= Date.now()) {
    shares.delete(token);
    return;
  }
  return share;
}
function preview(data: Preview): Preview {
  return {
    step: Math.max(0, Math.min(3, Number.isInteger(data.step) ? data.step : 0)),
    cancelled: data.cancelled === true,
    delayed: data.delayed === true,
  };
}
export async function POST(req: Request) {
  const data = await req.json().catch(() => null);
  if (!data || typeof data !== 'object' || Array.isArray(data)) return new Response(null, { status: 400 });
  const token = crypto.randomUUID(),
    edit = crypto.randomUUID();
  for (const key of shares.keys()) find(key);
  shares.set(token, { edit, expires: Date.now() + 86400000, preview: preview(data) });
  return Response.json({ token, edit }, { status: 201 });
}
export function GET(req: Request) {
  const share = find(new URL(req.url).searchParams.get('id') ?? '');
  return share
    ? Response.json(share.preview, { headers: { 'Cache-Control': 'no-store' } })
    : new Response(null, { status: 404 });
}
async function modify(req: Request, remove: boolean) {
  const data = await req.json().catch(() => null);
  if (!data || typeof data !== 'object' || Array.isArray(data)) return new Response(null, { status: 400 });
  const entry = find(data.token);
  if (!entry || entry.edit !== data.edit) return new Response(null, { status: 404 });
  if (remove) shares.delete(data.token);
  else entry.preview = preview(data);
  return new Response(null, { status: 204 });
}
export const PATCH = (req: Request) => modify(req, false);
export const DELETE = (req: Request) => modify(req, true);
