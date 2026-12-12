import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// The font is stored in the project, so builds do not depend on Google Fonts.
const sans = localFont({ src: "./fonts/geist.woff2", weight: "300 700", variable: "--font-body" });

const title = "Masresha Alemu | Full Stack & AI Engineer";
const description =
  "Full stack and AI engineer in Ethiopia, co-founder of Ethio Solution AI. I build SaaS platforms, AI agents and LLM automation for international teams.";

export const metadata: Metadata = {
  metadataBase: new URL("https://masresha-alemu.netlify.app"),
  title,
  description,
  openGraph: { title, description, type: "website", url: "/", images: [{ url: "/og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

// Runs before the first paint so the saved theme never flashes.
const themeScript = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      {/* The script sits in the body: Netlify adds a comment to <head>, which breaks hydration there. */}
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
