import type { Metadata } from "next";
import { Syne, DM_Sans, DM_Mono } from "next/font/google";
import Providers from "./providers";
import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-sans", weight: ["300","400","500","600"] });
const dmMono = DM_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["300","400","500"] });
const syne   = Syne({ subsets: ["latin"], variable: "--font-display", weight: ["400","500","600","700","800"] });

export const metadata: Metadata = {
  title: "Foresight — Creator Intelligence",
  description: "Identify the next breakout creator before the market does.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${dmSans.variable} ${dmMono.variable} ${syne.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
