import type { Metadata } from 'next';
import './globals.css';
import { AdminAuthProvider } from '@/context/AdminAuthContext';
import { ToastProvider } from '@/context/ToastContext';

export const metadata: Metadata = {
  title: 'Stwapy Admin Portal | Enterprise Control Center',
  description:
    'Administrative dashboard for Stwapy - Multi-Service Marketplace Platform. Governed by Stwapy Technologies Pvt LTD.',
  authors: [{ name: 'Stwapy Technologies Pvt LTD' }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-[#F5F5F7] text-[#222222] font-sans">
        <AdminAuthProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </AdminAuthProvider>
      </body>
    </html>
  );
}
