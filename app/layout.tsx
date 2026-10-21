import type { Metadata } from "next";
import { Cormorant_Garamond, Noto_Sans_JP, Geist_Mono } from "next/font/google";
import "./globals.css";
import { headers } from "next/headers";
import { Providers } from "./providers";
import { isLocale, translate, type Locale } from "@/lib/i18n/config";

// 言語はproxy.tsが /en /fr /de のURLから判定して x-lw-locale ヘッダーで渡す（無ければ日本語）
async function getLocale(): Promise<Locale> {
  const v = (await headers()).get("x-lw-locale");
  return isLocale(v) ? v : "ja";
}

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: {
      default: "LUXE WAVE",
      template: "%s | LUXE WAVE",
    },
    description: translate(locale, "招待制プレミアムパートナーネットワーク"),
    robots: { index: false, follow: false },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      className={`${cormorant.variable} ${notoSansJP.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers locale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
