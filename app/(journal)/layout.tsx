import type { ReactNode } from "react";
import Script from "next/script";
import JournalHeader from "@/components/journal/JournalHeader";
import JournalFooter from "@/components/journal/JournalFooter";
import "./../globals.css";

export const metadata = {
  metadataBase: new URL("https://nexa.com.ng"),
  title: {
    default: "Nexa Events Journal | Culture, Events & Industry Insights",
    template: "%s | Nexa Events Journal",
  },
  description:
    "Explore Nigerian culture, festivals, event guides, industry insights, upcoming events and memorable experiences with Nexa Events Journal.",
  keywords: [
    "Nexa Events Journal",
    "Nigeria events",
    "Nigerian festivals",
    "event guides",
    "Nigerian culture",
    "entertainment",
    "event industry",
    "upcoming events in Nigeria",
  ],
  alternates: {
    canonical: "https://nexa.com.ng/journal",
  },
  openGraph: {
    type: "website",
    siteName: "Nexa Events Journal",
    title: "Nexa Events Journal | Culture, Events & Industry Insights",
    description:
      "Stories, guides and insights exploring Nigerian culture, events and the experiences that bring people together.",
    url: "https://nexa.com.ng/journal",
    locale: "en_NG",
  },
  twitter: {
    card: "summary",
    title: "Nexa Events Journal",
    description:
      "Discover Nigerian culture, event guides, industry insights and memorable experiences.",
  },
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function JournalLayout({
  children,
}: {
  children: ReactNode;
}) {
  const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-XXXXXXX";

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>

      <body className="bg-white text-gray-900 antialiased">
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="afterInteractive"
        />

        <Script id="journal-gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_ID}');
          `}
        </Script>

        <Script id="journal-fb-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s){
              if(f.fbq) return;
              n=f.fbq=function(){
                n.callMethod ? n.callMethod.apply(n,arguments) : n.queue.push(arguments)
              };
              if(!f._fbq) f._fbq=n;
              n.push=n;
              n.loaded=!0;
              n.version='2.0';
              n.queue=[];
              t=b.createElement(e);
              t.async=!0;
              t.src=v;
              s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)
            }(window, document,'script','https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '690154170852914');
            fbq('track', 'PageView');
          `}
        </Script>

        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=690154170852914&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>

        <div className="min-h-screen flex flex-col">
          <JournalHeader />

          <main className="flex-1 w-full">{children}</main>

          <JournalFooter />
        </div>
      </body>
    </html>
  );
}
