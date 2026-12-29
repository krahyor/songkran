import type { ReactNode } from 'react';

type HomeProps = Readonly<{ name: string; greeting: string; children?: ReactNode }>;

export function Home({ name, greeting, children }: HomeProps) {
  return (
    <main className="grid min-h-dvh place-content-center gap-4 px-6 text-center">
      <p className="text-lg text-slate-600">{greeting}</p>
      <h1 className="text-5xl font-semibold tracking-tight text-slate-950">{name}</h1>
      {children}
    </main>
  );
}
