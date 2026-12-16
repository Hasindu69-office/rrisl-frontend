import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import LocaleUpdater from "./components/ui/LocaleUpdater";
import Footer from "./components/footer/Footer";
import RecaptchaProvider from "./components/recaptcha/RecaptchaProvider";
import GoogleAnalytics from "./components/analytics/GoogleAnalytics";
import NewsPopupBlock from "./components/news/NewsPopupBlock";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Rubber Research Institute of Sri Lanka",
  description: "Empowering Sri Lanka's rubber industry with world-class research, eco-friendly innovations, and data-driven solutions",
  icons: {
    icon: "/api/favicon",
    shortcut: "/api/favicon",
    apple: "/api/favicon",
  },
};

/** ISR-style Data Cache window for shared layout fetches and page data. */
export const revalidate = 60;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${plusJakartaSans.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <RecaptchaProvider>
          <Suspense fallback={null}>
            <LocaleUpdater />
          </Suspense>
          <div className="flex min-h-screen flex-col">
            <main className="flex-1">{children}</main>
            <div className="rrisl-site-footer">
              <Suspense fallback={null}>
                <Footer />
              </Suspense>
            </div>
          </div>
          <Suspense fallback={null}>
            <NewsPopupBlock />
          </Suspense>
        </RecaptchaProvider>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
