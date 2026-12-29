import './globals.css';

export const metadata = { title: 'songkran' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
