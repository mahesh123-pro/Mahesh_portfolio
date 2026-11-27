import { siteUrl } from "@/lib/http";
import type { Metadata } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import "./globals.css";
import "./appearance.css";
import "./premium.css";
import "./portfolio.scss";
import "./case-studies.scss";
import "./discovery.scss";
import "./preloader.scss";
import "./enhancement.scss";
import "./toolkit.scss";
import "./education.scss";
import "./homepage-pages.scss";
import "./section-refinement.scss";
import "./effects.css";
import "@/styles/tokens.scss";
import "@/styles/transitions.scss";
import "./site-refresh.css";
import "@/styles/editorial-refresh.scss";
import "./professional.scss";
const geist = localFont({
  src: "../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  variable: "--font-geist",
  display: "swap",
  weight: "100 700",
});
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  twitter: { card: "summary_large_image" },
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/feed.xml", title: "Bakki Mahesh — Engineering notes" },
      ],
    },
  },
  title: {
    default: "Bakki Mahesh — Web Developer & Aspiring Cloud Engineer",
    template: "%s · Bakki Mahesh",
  },
  description:
    "Thoughtful web experiences, practical software projects, and cloud learning by Bakki Mahesh in Hyderabad, India.",
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get("x-nonce") || undefined;
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={geist.variable}
      suppressHydrationWarning
    >
      <body>
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `(()=>{let p='system';try{p=localStorage.getItem('mahesh:color-scheme')||'system'}catch{}document.documentElement.dataset.colorScheme=p==='light'||p==='dark'?p:matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';let play=false;try{play=!sessionStorage.getItem('mahesh:welcome:v1')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!location.pathname.startsWith('/admin')}catch{}document.documentElement.dataset.portfolioIntro=play?'play':'done'})()`,
          }}
        />
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <div id="main-content" tabIndex={-1}>
          {children}
        </div>
      </body>
    </html>
  );
}
