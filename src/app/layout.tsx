import type { Metadata } from "next";
import { Figtree, Inter, JetBrains_Mono } from "next/font/google";
import { LanguageProvider } from "@/components/Language";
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
        <p role="note" className="border-b border-border bg-accent px-4 py-2 text-center text-sm text-accent-foreground">
          Naka-off muna ang voice at AI chat. May tanong? Sumulat sa{" "}
          <a className="font-medium underline" href="https://github.com/ahleksu/palitaw/issues">
            GitHub
          </a>
          .
          <br />
          Voice and AI chat are off for now. Questions? Write on{" "}
          <a className="font-medium underline" href="https://github.com/ahleksu/palitaw/issues">
            GitHub
          </a>
          .
        </p>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
