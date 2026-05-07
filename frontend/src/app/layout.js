import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { NotificationProvider } from '@/context/NotificationContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ToastProvider from '@/components/ToastProvider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata = {
  title: 'Vehicle Rental Nepal — Cars, Bikes & Jeeps for Every Adventure',
  description:
    'Explore Nepal with premium rental vehicles. Cars, bikes, and jeeps available for self-drive or chauffeur service. Book online, ride anywhere.',
  keywords: 'vehicle rental nepal, car rental kathmandu, bike rental nepal, jeep hire pokhara',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          <NotificationProvider>
            <ToastProvider />
            <Navbar />
            <main className="flex-1 pt-16 lg:pt-20">{children}</main>
            <Footer />
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
