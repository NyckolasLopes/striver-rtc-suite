import type { Metadata } from "next";
import { Inter_Tight, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-editorial",
  weight: "400",
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-terminal",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Striver RTC Suite | Calculadora Reforma Tributária (LC 214/2025)",
  description:
    "Painel unificado Striver Dev para os projetos da Receita Federal (Calculadora RTC Regime Regular, Simples Nacional e Gerador de DANFSe).",
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${interTight.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-void text-pearl antialiased selection:bg-striver-green selection:text-void">
        {children}
      </body>
    </html>
  );
}
