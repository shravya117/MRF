import { Inter } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';
const inter = Inter({
    subsets: ["latin"],
    variable: "--font-sans"
});
export const metadata = {
    title: 'WMS - Waste Management System',
    description: 'Comprehensive waste management system for Grama Panchayat, MRF Operators, and Zilla Panchayat',
    generator: 'v0.app',
};
export const viewport = {
    themeColor: [
        { media: '(prefers-color-scheme: light)', color: '#16a34a' },
        { media: '(prefers-color-scheme: dark)', color: '#22c55e' },
    ],
    width: 'device-width',
    initialScale: 1,
};
export default function RootLayout({ children, }) {
    return (<html lang="en" className="dark bg-background">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
        <Toaster position="top-right" richColors/>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>);
}
