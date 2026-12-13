import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Archivo,
} from "next/font/google";
import "./globals.css";

const jakartaFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const archivoFont = Archivo({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-archivo",
  display: "swap",
});

const jetbrainsFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NusaLoka — Global Campus Voices on One Living Earth",
  description:
    "AI-powered spatial student communication platform connecting universities across languages and regions on an interactive 3D Earth. Created by Wardan Nugraha Ahmad.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakartaFont.variable} ${archivoFont.variable} ${jetbrainsFont.variable} dark`}
    >
      <body className="font-sans antialiased bg-[#030303] text-zinc-100 selection:bg-[#7E0048]/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}
