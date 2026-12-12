import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "OOU Digital Library | Explore Beyond The Pages",
  description:
    "A modern 3D digital library platform connecting students and librarians through seamless book discovery and circulation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[#FAF9F6] text-[#242323] antialiased selection:bg-[#54212B] selection:text-[#FAF9F6]">
        {children}
      </body>
    </html>
  );
}
