import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import ThemeRegistry from "@/components/ThemeRegistry";
import AuthHydrate from "@/components/AuthHydrate";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Roast & POS — Coffee Shop",
  description: "Point of sale and admin for your coffee shop",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <body className={sans.className} suppressHydrationWarning>
        <ThemeRegistry>
          <AuthHydrate />
          {children}
        </ThemeRegistry>
      </body>
    </html>
  );
}
