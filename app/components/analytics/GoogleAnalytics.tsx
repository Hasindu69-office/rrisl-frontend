import Script from "next/script";

const measurementId = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "").trim();

/**
 * Loads GA4 gtag.js when NEXT_PUBLIC_GA_MEASUREMENT_ID is set.
 * Omit the env var locally if you do not want localhost hits in Analytics.
 */
export default function GoogleAnalytics() {
  if (!measurementId) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}');
        `}
      </Script>
    </>
  );
}
