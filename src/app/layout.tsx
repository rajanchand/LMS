import type { Metadata } from "next";
import { Source_Sans_3, Outfit } from "next/font/google";
import { BrandStyle } from "@/components/layout/brand-style";
import "./globals.css";

const sourceSans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const outfit = Outfit({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Rajanodes Technologies",
  description: "Learning and compliance training for Rajanodes Technologies",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sourceSans.variable} ${outfit.variable} h-full antialiased`}
    >
      <head>
        <BrandStyle />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
