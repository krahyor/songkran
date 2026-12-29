import './globals.css';
import './market.css';
import { Header, Footer, DeliveryProvider } from '@/features/delivery';
export const metadata = { title: 'Songkran · อาหารและของฝาก' };
export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="th">
      <body>
        <DeliveryProvider>
          <Header />
          {children}
          <Footer />
        </DeliveryProvider>
      </body>
    </html>
  );
}
