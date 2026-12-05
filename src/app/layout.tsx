import type { Metadata } from "next";
import { Figtree, Inter, JetBrains_Mono } from "next/font/google";
import { LanguageProvider, OffNotice } from "@/components/Language";
import "./globals.css";
import { cn } from "@/lib/utils";

const display = Figtree({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

const mono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Palitaw",
  description: "Pinalilitaw ang laman ng mga batas sa AI.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fil" className={cn(display.variable, body.variable, mono.variable)}>
      <body>
        <LanguageProvider>
          <OffNotice />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
