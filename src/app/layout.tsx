import type { Metadata } from "next";
import { DM_Mono, Inter, Space_Grotesk } from "next/font/google";
import { getSettings } from "@/lib/settings";
import "./globals.css";

const serif = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"]
});
const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"]
});
const mono = DM_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mono"
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const s = await getSettings();
    return {
      title: {
        default: s.siteName,
        template: `%s · ${s.siteName}`
      },
      description: s.seo.description
    };
  } catch {
    return {
      title: {
        default: "Ankesh",
        template: "%s · Ankesh"
      }
    };
  }
}
const themeScript = `try{if(location.pathname.startsWith("/admin")){var t=localStorage.getItem("admin-theme")||"dark";if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}else{document.documentElement.removeAttribute("data-theme")}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
