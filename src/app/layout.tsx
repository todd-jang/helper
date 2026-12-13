import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { I18nProvider } from "@/components/I18nProvider";
import type { Locale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "HelperMatch | 헬퍼매치 — Trusted Local Helpers",
  description: "Find trusted local helpers nearby. Cleaning, repair, moving, childcare, and senior care.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get("locale")?.value;
  const initialLocale: Locale = rawLocale === "en" ? "en" : "ko";

  return (
    <html lang={initialLocale} className="h-full">
      <body className="min-h-full flex flex-col bg-gray-50 font-sans">
        <I18nProvider initialLocale={initialLocale}>
          <Header />
          <main className="flex-1 pb-16">{children}</main>
          <BottomNav />
        </I18nProvider>
      </body>
    </html>
  );
}
