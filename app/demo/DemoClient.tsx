"use client";

import Link from "next/link";
import DemoSandbox from "@/components/DemoSandbox";
import { useI18n } from "@/lib/i18n/context";

export default function DemoClient() {
  const { locale } = useI18n();
  const isEn = locale === "en";

  return (
    <main
      id="main-content"
      className="pt-[72px] pb-20 bg-[var(--background)] transition-colors duration-200 min-h-screen"
    >
      {/* Header Hero Demo */}
      <section className="border-b swiss-line bg-[var(--background)]">
        <div className="max-w-[1320px] mx-auto px-5 md:px-7 py-10 md:py-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="pop-sticker">
                  <span className="w-2 h-2 rounded-full bg-[var(--pop-ink)] animate-pulse" aria-hidden="true" />
                  {isEn ? "Live Product Sandbox" : "Sandbox Produk Interaktif"}
                </span>
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-gray-600 dark:text-gray-400">
                  {isEn ? "Client-Side Simulation" : "Simulasi Langsung di Browser"}
                </span>
              </div>

              <h1 className="text-[36px] sm:text-[48px] md:text-[56px] font-extrabold tracking-[-0.04em] leading-[1.02] text-gray-950 dark:text-white">
                {isEn
                  ? "Experience the Engine Before You Order"
                  : "Uji Coba Sistem Sebelum Mulai Proyek"}
              </h1>

              <p className="mt-4 text-[15px] md:text-[17px] text-gray-700 dark:text-gray-300 leading-relaxed max-w-2xl">
                {isEn
                  ? "Test our production workflows—POS Enterprise checkout with 58mm thermal receipts and JasaFlow slot booking—directly in your browser with zero login required."
                  : "Simulasikan langsung alur kasir POS Enterprise beserta cetak struk thermal 58mm dan sistem antrean booking JasaFlow tanpa perlu daftar atau install aplikasi."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 lg:justify-end">
              {[
                isEn ? "No Account Needed" : "Tanpa Login",
                isEn ? "Live Stock Sync" : "Sinkronisasi Stok",
                isEn ? "58mm Thermal Preview" : "Preview Struk Thermal",
              ].map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--subtle)] border border-[var(--border)] font-mono text-[11px] font-bold text-gray-800 dark:text-gray-200 whitespace-nowrap"
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-[var(--accent-text)] shrink-0"
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>{badge}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Sandbox Container */}
      <section className="max-w-[1320px] mx-auto px-5 md:px-7 pt-8 md:pt-10">
        <DemoSandbox />

        {/* Bottom Call to Action */}
        <div className="mt-12 md:mt-16 pop-card p-7 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="pop-sticker pop-sticker-yellow mb-3">
              {isEn ? "Ready for Production" : "Siap Pakai untuk Bisnis"}
            </div>
            <h2 className="text-[22px] md:text-[28px] font-extrabold tracking-[-0.03em] text-gray-950 dark:text-white">
              {isEn
                ? "Want this system tailored to your outlet?"
                : "Ingin sistem ini dipasang sesuai alur bisnis Anda?"}
            </h2>
            <p className="font-mono text-[13px] text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">
              {isEn
                ? "Deployed on your own domain and infrastructure with clean architecture and zero monthly SaaS lock-in."
                : "Dipasang di domain dan infrastruktur Anda sendiri dengan kepemilikan kode penuh tanpa biaya langganan bulanan."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/harga" className="pop-btn pop-btn-primary">
              <span>{isEn ? "Scope & Price Calculator" : "Kalkulator Harga & Scope"}</span>
              <span aria-hidden="true">↗</span>
            </Link>
            <a
              href="https://t.me/ciloktech"
              target="_blank"
              rel="noopener noreferrer"
              className="pop-btn"
            >
              <span>Telegram @ciloktech</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
