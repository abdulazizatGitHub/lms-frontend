import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import ClientLayout from './ClientLayout';
import ForcePasswordResetOverlay from '@/components/auth/ForcePasswordResetOverlay';

export const metadata = {
  title: 'LabSystem Core — Enterprise Laboratory Management',
  description: 'Professional laboratory management system for diagnostic centres.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css"
        />
      </head>
      <body suppressHydrationWarning>
        <AuthProvider>
          <ForcePasswordResetOverlay />
          <ClientLayout>{children}</ClientLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
