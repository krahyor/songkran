import './globals.css';

export const metadata = { title: '__PROJECT_NAME__' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="__LANGUAGE__">
      <body>{children}</body>
    </html>
  );
}
