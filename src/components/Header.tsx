"use client";

import { Bell, Globe, MapPin } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";

export function Header() {
  const { locale, setLocale, t } = useI18n();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <MapPin size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg text-gray-900">{t("brand")}</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="lang-toggle"
            onClick={() => setLocale(locale === "ko" ? "en" : "ko")}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700 transition-colors"
            aria-label="Switch language"
          >
            <Globe size={14} />
            <span>{locale === "ko" ? "EN" : "KO"}</span>
          </button>
          <Link
            href="/notifications"
            className="relative p-2 text-gray-600 hover:text-gray-900"
            aria-label="Notifications"
          >
            <Bell size={22} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </Link>
        </div>
      </div>
    </header>
  );
}
