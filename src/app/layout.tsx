import "./globals.css";
import type { Metadata } from "next";
import { getSetting } from "@/lib/settings"; import { requestBaseUrl } from "@/lib/env";
import Script from "next/script";
export async function generateMetadata(): Promise<Metadata> {
  return { metadataBase: new URL(await requestBaseUrl()), title:{default:"Meridian Consulting Group — Clarity for complex decisions.",template:"%s | Meridian Consulting Group"}, description:"Meridian Consulting Group helps leadership teams set direction, improve operations and deliver lasting change. Fictional demo project.", icons:{icon:"/favicon.svg", apple:"/apple-touch-icon.svg"}, manifest:"/manifest.webmanifest" };
}
export default async function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><head><meta name="theme-color" content="#12263F" /></head><body><Script id="js-hint" strategy="beforeInteractive">{"document.documentElement.classList.add('js')"}</Script><a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3 focus:text-tealdark">Skip to main content</a>{children}</body></html>;
}
