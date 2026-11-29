"use client";

import { useState } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import { BARBER_SERVICES, POS_SAMPLE_MENU, type PosItem } from "@/lib/demo-fixtures";

type DemoTab = "pos" | "jasaflow";

const POS_NAME_EN: Record<string, string> = {
  m1: "Overshirt Linen Stone",
  m2: "Relaxed Tee Charcoal",
  m3: "Canvas Tote Natural",
  m4: "Daily Cap Ochre",
  m5: "Straight Pants Oxblood",
  m6: "Essential Socks Set",
};

const POS_CATEGORY_EN: Record<string, string> = {
  Fashion: "Fashion",
  Aksesori: "Accessories",
};

const SERVICE_NAME_ID: Record<string, string> = {
  s1: "Potong Rambut Pria + Styling",
  s2: "Signature Fade + Handuk Hangat",
  s3: "Rapikan Jenggot & Kumis",
  s4: "Perawatan Rambut & Pijat Kepala",
};

const TIME_SLOTS = [
  { time: "11:00", end: "11:30", booked: true },
  { time: "13:00", end: "13:30", booked: false },
  { time: "14:30", end: "15:15", booked: false },
  { time: "16:00", end: "16:45", booked: false },
  { time: "19:30", end: "20:00", booked: false },
];

export default function DemoSandbox() {
  const { locale } = useI18n();
  const isEn = locale === "en";

  const [activeTab, setActiveTab] = useState<DemoTab>("pos");

  // POS State
  const [posCategory, setPosCategory] = useState<string>("all");
  const [posCart, setPosCart] = useState<{ item: PosItem; qty: number }[]>([]);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "qris">("qris");
  const [cashGiven, setCashGiven] = useState<number>(300000);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [lastOrderTrxId, setLastOrderTrxId] = useState<string>("");
  const [lastPaymentRef, setLastPaymentRef] = useState<string>("");

  // JasaFlow State
  const [selectedServiceId, setSelectedServiceId] = useState<string>("s1");
  const [selectedBarber, setSelectedBarber] = useState<string>("Bima (Master)");
  const [selectedSlot, setSelectedSlot] = useState<string>("14:30");
  const [customerName, setCustomerName] = useState<string>("Raka (@rakasantai)");
  const [bookingError, setBookingError] = useState<string>("");
  const [bookingConfirmed, setBookingConfirmed] = useState<boolean>(false);
  const [bookingToken, setBookingToken] = useState<string>("");

  const categories = ["all", ...Array.from(new Set(POS_SAMPLE_MENU.map((i) => i.category)))];
  const visibleMenu =
    posCategory === "all"
      ? POS_SAMPLE_MENU
      : POS_SAMPLE_MENU.filter((i) => i.category === posCategory);

  const qtyInCartFor = (id: string) =>
    posCart.find((entry) => entry.item.id === id)?.qty ?? 0;

  // POS Handlers
  const addToCart = (item: PosItem) => {
    setPosCart((prev) => {
      const exist = prev.find((c) => c.item.id === item.id);
      if (exist) {
        if (exist.qty >= item.stock) return prev;
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [...prev, { item, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setPosCart((prev) =>
      prev
        .map((c) => {
          if (c.item.id === id) {
            const newQty = Math.min(c.item.stock, c.qty + delta);
            return newQty > 0 ? { ...c, qty: newQty } : null;
          }
          return c;
        })
        .filter(Boolean) as { item: PosItem; qty: number }[]
    );
  };

  const clearCart = () => {
    setPosCart([]);
    setDiscountPercent(0);
  };

  const subtotal = posCart.reduce((acc, c) => acc + c.item.price * c.qty, 0);
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const grandTotal = Math.max(0, subtotal - discountAmount);
  const cashInsufficient = paymentMethod === "cash" && cashGiven < grandTotal;
  const cashShortfall = Math.max(0, grandTotal - cashGiven);
  const changeAmount = Math.max(0, cashGiven - grandTotal);

  const handleCheckout = () => {
    if (posCart.length === 0 || cashInsufficient) return;
    const suffix = Date.now().toString().slice(-6);
    setLastOrderTrxId(`TRX-${suffix}`);
    setLastPaymentRef(paymentMethod === "qris" ? `QR-${suffix}` : `CSH-${suffix}`);
    setIsReceiptModalOpen(true);
  };

  // JasaFlow Handlers
  const selectedService =
    BARBER_SERVICES.find((s) => s.id === selectedServiceId) ?? BARBER_SERVICES[0];
  const serviceDisplayName = (s: (typeof BARBER_SERVICES)[number]) =>
    isEn ? s.name : SERVICE_NAME_ID[s.id] ?? s.name;

  const handleCreateBooking = () => {
    if (!customerName.trim()) {
      setBookingError(
        isEn
          ? "Please enter customer name or Telegram handle first."
          : "Nama pemesan atau username Telegram wajib diisi."
      );
      return;
    }
    setBookingError("");
    const token = `JF-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    setBookingToken(token);
    setBookingConfirmed(true);
  };

  return (
    <div className="w-full">
      {/* Tab Switcher */}
      <div
        role="tablist"
        aria-label={isEn ? "Demo Sandbox Modes" : "Mode Sandbox Demo"}
        className="flex flex-wrap items-center justify-center gap-3 mb-7"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "pos"}
          onClick={() => setActiveTab("pos")}
          className={`pop-btn pop-btn-sm ${
            activeTab === "pos" ? "pop-btn-primary" : ""
          }`}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="M6 8h.01M10 8h.01M14 8h4M6 12h12M6 16h8" />
          </svg>
          <span>{isEn ? "POS Enterprise Cashier" : "POS Enterprise (Kasir & Stok)"}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "jasaflow"}
          onClick={() => setActiveTab("jasaflow")}
          className={`pop-btn pop-btn-sm ${
            activeTab === "jasaflow" ? "pop-btn-primary" : ""
          }`}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
            <path d="m9 16 2 2 4-4" />
          </svg>
          <span>{isEn ? "JasaFlow (Booking & Queue)" : "JasaFlow (Booking & Antrean)"}</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: POS ENTERPRISE SANDBOX */}
      {/* ========================================================================= */}
      {activeTab === "pos" && (
        <div className="pop-card p-5 sm:p-7 md:p-8">
          {/* Top Bar Sandbox Status */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b-2 border-[var(--border)]">
            <div>
              <div className="text-[14px] font-extrabold text-gray-950 dark:text-white flex flex-wrap items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] border border-[var(--pop-ink)] animate-pulse shrink-0" aria-hidden="true" />
                <span>CilokTech POS v11.2 (Interactive Simulation)</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent)] text-[var(--pop-ink)] border border-[var(--pop-ink)] font-mono text-[10px] font-extrabold uppercase tracking-wider">
                  Sandbox
                </span>
              </div>
              <p className="text-[12px] text-gray-600 dark:text-gray-400 mt-1">
                {isEn
                  ? "Interactive cashier workflow with real-time stock calculation and 58mm thermal output."
                  : "Simulasi alur kasir dengan pengurangan stok langsung dan preview struk thermal 58mm."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[11.5px] text-gray-700 dark:text-gray-300 font-mono bg-[var(--subtle)] px-3 py-1.5 rounded-full border border-[var(--border)]">
                Outlet: Chill Look Concept Store
              </span>
              {posCart.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-[11.5px] font-mono font-bold text-rose-700 dark:text-rose-400 hover:underline px-2.5 py-1.5 cursor-pointer"
                >
                  {isEn ? "Reset Order" : "Reset Keranjang"}
                </button>
              )}
            </div>
          </div>

          {/* POS Grid: Menu vs Cart */}
          <div className="mt-6 grid lg:grid-cols-12 gap-6 items-start">
            {/* Menu Catalog */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono text-[11.5px] font-bold uppercase tracking-[0.1em] text-gray-600 dark:text-gray-400">
                  {isEn ? "Products & Live Stock" : "Katalog Produk & Stok Aktif"}
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {categories.map((cat) => {
                    const active = posCategory === cat;
                    const label =
                      cat === "all"
                        ? isEn
                          ? "All"
                          : "Semua"
                        : isEn
                          ? POS_CATEGORY_EN[cat] ?? cat
                          : cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setPosCategory(cat)}
                        className={`px-3 py-1 rounded-full font-mono text-[11px] font-bold border transition cursor-pointer ${
                          active
                            ? "bg-[var(--accent)] text-[var(--pop-ink)] border-[var(--pop-ink)] shadow-[2px_2px_0_var(--pop-ink)]"
                            : "bg-[var(--subtle)] text-gray-700 dark:text-gray-300 border-[var(--border)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                {visibleMenu.map((item) => {
                  const inCart = qtyInCartFor(item.id);
                  const remainingStock = Math.max(0, item.stock - inCart);
                  const outOfStock = remainingStock === 0;

                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-2xl border-2 transition flex flex-col justify-between ${
                        inCart > 0
                          ? "bg-[var(--subtle)] border-[var(--border-strong)] shadow-[3px_3px_0_var(--accent)]"
                          : "bg-[var(--subtle)] border-[var(--border)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400">
                            {isEn ? POS_CATEGORY_EN[item.category] ?? item.category : item.category}
                          </span>
                          <span
                            className={`text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                              outOfStock
                                ? "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30"
                                : remainingStock <= 3
                                  ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30"
                                  : "bg-[var(--card)] text-gray-700 dark:text-gray-300 border-[var(--border)]"
                            }`}
                          >
                            {isEn ? "Stock" : "Stok"}: {remainingStock}
                          </span>
                        </div>
                        <div className="font-extrabold text-[15px] text-gray-950 dark:text-white mt-1.5">
                          {isEn ? POS_NAME_EN[item.id] ?? item.name : item.name}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between pt-3 border-t border-[var(--border)]">
                        <span className="font-mono font-extrabold text-[13.5px] text-[var(--accent-text)]">
                          Rp {item.price.toLocaleString("id-ID")}
                        </span>
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => addToCart(item)}
                          className={`px-3.5 py-1.5 rounded-full font-mono text-[11px] font-extrabold uppercase tracking-wider border-2 transition ${
                            outOfStock
                              ? "bg-gray-200 dark:bg-white/5 text-gray-500 border-transparent cursor-not-allowed"
                              : "bg-[var(--foreground)] text-[var(--background)] border-[var(--border-strong)] hover:bg-[var(--accent)] hover:text-[var(--pop-ink)] hover:border-[var(--pop-ink)] cursor-pointer"
                          }`}
                        >
                          {outOfStock
                            ? isEn
                              ? "Out of Stock"
                              : "Stok Habis"
                            : `+ ${isEn ? "Add" : "Tambah"}${inCart > 0 ? ` (${inCart})` : ""}`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cart & Billing Checkout */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[var(--subtle)] border-2 border-[var(--border-strong)] rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                  <span className="text-[13.5px] font-extrabold text-gray-950 dark:text-white">
                    {isEn ? "Order Cart" : "Keranjang Pesanan"} ({posCart.reduce((a, b) => a + b.qty, 0)})
                  </span>
                  <span className="text-[11px] font-mono font-bold text-gray-600 dark:text-gray-400">
                    #LIVE-REGISTER
                  </span>
                </div>

                {/* Items List */}
                <div className="mt-3.5 space-y-2.5 max-h-[240px] overflow-y-auto pr-1">
                  {posCart.length === 0 ? (
                    <div className="py-10 px-4 text-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)]">
                      <p className="font-mono text-[12px] text-gray-600 dark:text-gray-400">
                        {isEn
                          ? "Cart is empty. Select products from the catalog to start checkout."
                          : "Keranjang kosong. Pilih produk dari katalog untuk mulai transaksi."}
                      </p>
                    </div>
                  ) : (
                    posCart.map(({ item, qty }) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 text-[12.5px] bg-[var(--card)] p-3 rounded-xl border border-[var(--border)]"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-gray-950 dark:text-white truncate">
                            {isEn ? POS_NAME_EN[item.id] ?? item.name : item.name}
                          </div>
                          <div className="font-mono text-[11px] text-gray-600 dark:text-gray-400">
                            Rp {item.price.toLocaleString("id-ID")} × {qty} ={" "}
                            <span className="font-bold text-gray-900 dark:text-white">
                              Rp {(item.price * qty).toLocaleString("id-ID")}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label={isEn ? `Decrease ${item.name}` : `Kurangi ${item.name}`}
                            onClick={() => updateQty(item.id, -1)}
                            className="w-7 h-7 rounded-full bg-[var(--subtle)] border border-[var(--border)] text-gray-900 dark:text-white font-bold flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-bold font-mono text-[12px] min-w-[20px] text-center text-gray-950 dark:text-white">
                            {qty}
                          </span>
                          <button
                            type="button"
                            disabled={qty >= item.stock}
                            aria-label={isEn ? `Increase ${item.name}` : `Tambah ${item.name}`}
                            onClick={() => updateQty(item.id, 1)}
                            className="w-7 h-7 rounded-full bg-[var(--subtle)] border border-[var(--border)] text-gray-900 dark:text-white font-bold flex items-center justify-center hover:border-[var(--border-strong)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Discounts & Payment Method */}
                {posCart.length > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-[var(--border)] space-y-3.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-gray-700 dark:text-gray-300">
                        {isEn ? "Member Discount:" : "Diskon Member:"}
                      </span>
                      <div className="flex gap-1.5">
                        {[0, 10, 20].map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setDiscountPercent(d)}
                            className={`px-2.5 py-1 rounded-full font-mono text-[11px] font-bold border transition cursor-pointer ${
                              discountPercent === d
                                ? "bg-[var(--accent)] text-[var(--pop-ink)] border-[var(--pop-ink)]"
                                : "bg-[var(--card)] text-gray-700 dark:text-gray-300 border-[var(--border)]"
                            }`}
                          >
                            {d}%
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-gray-700 dark:text-gray-300">
                        {isEn ? "Payment Method:" : "Metode Bayar:"}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("qris")}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] font-bold border transition cursor-pointer ${
                            paymentMethod === "qris"
                              ? "bg-[var(--foreground)] text-[var(--background)] border-[var(--border-strong)]"
                              : "bg-[var(--card)] text-gray-700 dark:text-gray-300 border-[var(--border)]"
                          }`}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                            <rect x="3" y="3" width="7" height="7" />
                            <rect x="14" y="3" width="7" height="7" />
                            <rect x="3" y="14" width="7" height="7" />
                            <path d="M14 14h3v3h-3zM20 14v7h-7" />
                          </svg>
                          <span>QRIS</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentMethod("cash");
                            if (cashGiven < grandTotal) {
                              setCashGiven(grandTotal);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] font-bold border transition cursor-pointer ${
                            paymentMethod === "cash"
                              ? "bg-[var(--foreground)] text-[var(--background)] border-[var(--border-strong)]"
                              : "bg-[var(--card)] text-gray-700 dark:text-gray-300 border-[var(--border)]"
                          }`}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                            <rect x="2" y="6" width="20" height="12" rx="2" />
                            <circle cx="12" cy="12" r="2.5" />
                          </svg>
                          <span>{isEn ? "Cash" : "Tunai"}</span>
                        </button>
                      </div>
                    </div>

                    {paymentMethod === "cash" && (
                      <div className="space-y-2 rounded-xl bg-[var(--card)] border border-[var(--border)] p-3">
                        <div className="flex items-center justify-between gap-2 text-[12px]">
                          <label htmlFor="pos-cash-input" className="font-semibold text-gray-700 dark:text-gray-300">
                            {isEn ? "Cash Received:" : "Nominal Diterima:"}
                          </label>
                          <input
                            id="pos-cash-input"
                            type="number"
                            min={0}
                            step={1000}
                            value={cashGiven}
                            onChange={(e) => setCashGiven(Math.max(0, Number(e.target.value) || 0))}
                            className="w-32 px-2.5 py-1 text-right font-mono text-[12.5px] font-bold rounded-lg border border-[var(--border-strong)] bg-[var(--background)] text-gray-950 dark:text-white"
                          />
                        </div>
                        <div className="flex flex-wrap gap-1.5 justify-end">
                          <button
                            type="button"
                            onClick={() => setCashGiven(grandTotal)}
                            className="px-2 py-0.5 rounded-full font-mono text-[10px] font-bold bg-[var(--subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] cursor-pointer"
                          >
                            {isEn ? "Exact" : "Uang Pas"}
                          </button>
                          {[100000, 200000, 500000].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setCashGiven(preset)}
                              className="px-2 py-0.5 rounded-full font-mono text-[10px] font-bold bg-[var(--subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] cursor-pointer"
                            >
                              {preset / 1000}rb
                            </button>
                          ))}
                        </div>
                        {cashInsufficient && (
                          <div className="text-[11px] font-mono font-bold text-rose-700 dark:text-rose-400 text-right">
                            {isEn ? "Shortfall:" : "Kurang:"} Rp {cashShortfall.toLocaleString("id-ID")}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Total Summary */}
              <div className="mt-5 pt-4 border-t border-[var(--border)]">
                <div className="space-y-1.5 text-[12px]">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400 font-mono">
                    <span>Subtotal</span>
                    <span>Rp {subtotal.toLocaleString("id-ID")}</span>
                  </div>
                  {discountPercent > 0 && (
                    <div className="flex justify-between text-[var(--accent-text)] font-mono font-bold">
                      <span>{isEn ? "Discount" : "Diskon"} ({discountPercent}%)</span>
                      <span>- Rp {discountAmount.toLocaleString("id-ID")}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[16px] font-extrabold text-gray-950 dark:text-white pt-1.5 border-t border-[var(--border)]">
                    <span>{isEn ? "Total Due" : "Total Tagihan"}</span>
                    <span className="font-mono">Rp {grandTotal.toLocaleString("id-ID")}</span>
                  </div>
                  {paymentMethod === "cash" && posCart.length > 0 && !cashInsufficient && (
                    <div className="flex justify-between text-[11.5px] text-gray-600 dark:text-gray-400 font-mono">
                      <span>{isEn ? "Change" : "Kembalian"}</span>
                      <span className="font-bold text-gray-900 dark:text-white">
                        Rp {changeAmount.toLocaleString("id-ID")}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={posCart.length === 0 || cashInsufficient}
                  onClick={handleCheckout}
                  className={`w-full mt-4 pop-btn ${
                    posCart.length === 0 || cashInsufficient
                      ? "!bg-gray-200 !text-gray-600 !border-gray-300 dark:!bg-[#1b1e25] dark:!text-gray-400 dark:!border-white/15 !shadow-none cursor-not-allowed transform-none"
                      : "pop-btn-primary"
                  }`}
                >
                  <span>
                    {isEn ? "Pay & Print Thermal Receipt" : "Bayar & Cetak Struk Thermal"}
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>

          {/* Receipt Modal Simulation */}
          {isReceiptModalOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={isEn ? "Thermal Receipt Preview" : "Preview Struk Thermal"}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            >
              <div className="bg-white text-gray-950 p-6 rounded-2xl max-w-sm w-full font-mono text-[11.5px] border-2 border-[var(--pop-ink)] shadow-[8px_8px_0_var(--accent)]">
                <div className="text-center pb-3 border-b border-dashed border-gray-400">
                  <div className="inline-block px-2.5 py-0.5 rounded-full bg-[var(--accent)] text-[var(--pop-ink)] border border-[var(--pop-ink)] text-[9.5px] font-extrabold uppercase tracking-wider mb-2">
                    {isEn ? `PAID • ${paymentMethod.toUpperCase()}` : `LUNAS • ${paymentMethod.toUpperCase()}`}
                  </div>
                  <div className="font-extrabold text-[14px] uppercase tracking-wider">
                    CHILL LOOK CONCEPT STORE
                  </div>
                  <div className="text-gray-600 text-[10px]">Demo Store · Indonesia</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    {isEn ? "POS Demo by CilokTech" : "Demo POS oleh CilokTech"}
                  </div>
                </div>

                <div className="py-2.5 border-b border-dashed border-gray-400 space-y-0.5 text-[10px] text-gray-700">
                  <div className="flex justify-between">
                    <span>No: {lastOrderTrxId}</span>
                    <span>{isEn ? "Cashier" : "Kasir"}: Rani</span>
                  </div>
                  <div className="flex justify-between">
                    <span>
                      {isEn ? "Date" : "Tgl"}: {new Date().toLocaleDateString(isEn ? "en-US" : "id-ID")}
                    </span>
                    <span>Ref: {lastPaymentRef}</span>
                  </div>
                </div>

                <div className="py-3 border-b border-dashed border-gray-400 space-y-2">
                  {posCart.map(({ item, qty }) => (
                    <div key={item.id}>
                      <div className="font-bold">
                        {isEn ? POS_NAME_EN[item.id] ?? item.name : item.name}
                      </div>
                      <div className="flex justify-between text-gray-700 text-[10.5px]">
                        <span>
                          {qty} x Rp {item.price.toLocaleString("id-ID")}
                        </span>
                        <span>Rp {(qty * item.price).toLocaleString("id-ID")}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="py-2.5 border-b border-dashed border-gray-400 space-y-1 font-semibold">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>Rp {subtotal.toLocaleString("id-ID")}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>
                        {isEn ? "Discount" : "Diskon"} ({discountPercent}%)
                      </span>
                      <span>- Rp {discountAmount.toLocaleString("id-ID")}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[13.5px] font-black pt-1">
                    <span>TOTAL</span>
                    <span>Rp {grandTotal.toLocaleString("id-ID")}</span>
                  </div>
                  {paymentMethod === "cash" && (
                    <>
                      <div className="flex justify-between text-[10px] text-gray-700 font-normal">
                        <span>{isEn ? "Cash Paid" : "Bayar Tunai"}</span>
                        <span>Rp {cashGiven.toLocaleString("id-ID")}</span>
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-700 font-normal">
                        <span>{isEn ? "Change" : "Kembali"}</span>
                        <span>Rp {changeAmount.toLocaleString("id-ID")}</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="text-center pt-3 text-[9.5px] text-gray-600">
                  <div>{isEn ? "Thank you for visiting!" : "Terima kasih atas kunjungan Anda!"}</div>
                  <div className="font-bold text-[9px] mt-1 tracking-wider">
                    {isEn ? "POS ENTERPRISE ENGINE SIMULATION" : "SIMULASI ENGINE POS ENTERPRISE"}
                  </div>
                </div>

                <div className="mt-4 flex gap-2 font-sans">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-2.5 rounded-full border-2 border-[var(--pop-ink)] bg-white hover:bg-gray-100 text-gray-950 font-bold text-[12px] transition cursor-pointer"
                  >
                    {isEn ? "Print" : "Cetak"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsReceiptModalOpen(false);
                      clearCart();
                    }}
                    className="flex-1 py-2.5 px-4 rounded-full border-2 border-[var(--pop-ink)] bg-[var(--accent)] hover:brightness-95 text-[var(--pop-ink)] font-extrabold text-[12px] transition cursor-pointer"
                  >
                    {isEn ? "Done & New Transaction" : "Selesai & Transaksi Baru"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: JASAFLOW ENGINE SANDBOX */}
      {/* ========================================================================= */}
      {activeTab === "jasaflow" && (
        <div className="pop-card p-5 sm:p-7 md:p-8">
          {/* Top Bar Sandbox Status */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b-2 border-[var(--border)]">
            <div>
              <div className="text-[14px] font-extrabold text-gray-950 dark:text-white flex flex-wrap items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] border border-[var(--pop-ink)] animate-pulse shrink-0" aria-hidden="true" />
                <span>JasaFlow Engine (Barbershop & Clinic Booking)</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent)] text-[var(--pop-ink)] border border-[var(--pop-ink)] font-mono text-[10px] font-extrabold uppercase tracking-wider">
                  Sandbox
                </span>
              </div>
              <p className="text-[12px] text-gray-600 dark:text-gray-400 mt-1">
                {isEn
                  ? "Simulate anti-overlap slot locking, specialist selection, and queue pass issuance."
                  : "Simulasi alur booking slot anti-bentrok, pemilihan kapster, dan penerbitan token antrean."}
              </p>
            </div>

            <span className="text-[11.5px] text-gray-700 dark:text-gray-300 font-mono bg-[var(--subtle)] px-3 py-1.5 rounded-full border border-[var(--border)]">
              Outlet: Northside Grooming Studio
            </span>
          </div>

          <div className="mt-6 grid lg:grid-cols-12 gap-7 items-start">
            {/* Booking Form */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <div className="font-mono text-[11.5px] font-bold uppercase tracking-[0.1em] text-gray-600 dark:text-gray-400 mb-2.5">
                  {isEn ? "1. Choose a Service" : "1. Pilih Layanan"}
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {BARBER_SERVICES.map((s) => {
                    const selected = selectedServiceId === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setSelectedServiceId(s.id);
                          setBookingConfirmed(false);
                        }}
                        className={`text-left p-4 rounded-2xl border-2 transition cursor-pointer ${
                          selected
                            ? "bg-[var(--subtle)] border-[var(--border-strong)] shadow-[3px_3px_0_var(--accent)]"
                            : "bg-[var(--subtle)] border-[var(--border)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <div className="font-extrabold text-[14px] text-gray-950 dark:text-white">
                          {serviceDisplayName(s)}
                        </div>
                        <div className="flex justify-between items-center mt-2.5 text-[12px] font-mono">
                          <span className="text-gray-600 dark:text-gray-400">
                            {s.durationMin} {isEn ? "min" : "menit"}
                          </span>
                          <span className="font-extrabold text-[var(--accent-text)]">
                            Rp {s.price.toLocaleString("id-ID")}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="jasaflow-barber"
                    className="block font-mono text-[11.5px] font-bold uppercase tracking-[0.1em] text-gray-600 dark:text-gray-400 mb-2"
                  >
                    {isEn ? "2. Choose Specialist" : "2. Pilih Kapster / Spesialis"}
                  </label>
                  <select
                    id="jasaflow-barber"
                    value={selectedBarber}
                    onChange={(e) => {
                      setSelectedBarber(e.target.value);
                      setBookingConfirmed(false);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[var(--border)] focus:border-[var(--border-strong)] bg-[var(--subtle)] text-gray-950 dark:text-white text-[13px] font-semibold"
                  >
                    <option value="Bima (Master)">Bima (Master Barber)</option>
                    <option value="Rian (Senior)">Rian (Senior Barber)</option>
                    <option value="Agus (Fade Specialist)">Agus (Fade Specialist)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="jasaflow-customer"
                    className="block font-mono text-[11.5px] font-bold uppercase tracking-[0.1em] text-gray-600 dark:text-gray-400 mb-2"
                  >
                    {isEn ? "3. Name & Telegram" : "3. Nama & Username Telegram"}
                  </label>
                  <input
                    id="jasaflow-customer"
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (bookingError) setBookingError("");
                      setBookingConfirmed(false);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[var(--border)] focus:border-[var(--border-strong)] bg-[var(--subtle)] text-gray-950 dark:text-white text-[13px]"
                    placeholder={isEn ? "e.g. Alex (@username)" : "Contoh: Raka (@rakasantai)"}
                  />
                  {bookingError && (
                    <p className="mt-1.5 text-[11.5px] font-mono font-bold text-rose-700 dark:text-rose-400">
                      {bookingError}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[11.5px] font-bold uppercase tracking-[0.1em] text-gray-600 dark:text-gray-400">
                    {isEn ? "4. Today's Anti-Overlap Slots" : "4. Slot Waktu Anti-Bentrok"}
                  </span>
                  <span className="font-mono text-[10.5px] text-gray-500 dark:text-gray-400">
                    {isEn ? "11:00 is locked" : "11:00 sudah terisi"}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const active = selectedSlot === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={slot.booked}
                        onClick={() => {
                          setSelectedSlot(slot.time);
                          setBookingConfirmed(false);
                        }}
                        className={`px-3 py-2 rounded-xl font-mono text-[11.5px] font-bold border-2 transition ${
                          slot.booked
                            ? "bg-gray-200/70 dark:bg-white/5 text-gray-400 dark:text-gray-500 border-transparent line-through cursor-not-allowed"
                            : active
                              ? "bg-[var(--accent)] text-[var(--pop-ink)] border-[var(--pop-ink)] shadow-[2px_2px_0_var(--pop-ink)] cursor-pointer"
                              : "bg-[var(--subtle)] text-gray-800 dark:text-gray-200 border-[var(--border)] hover:border-[var(--border-strong)] cursor-pointer"
                        }`}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Booking State & Queue Tracker */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[var(--subtle)] border-2 border-[var(--border-strong)] rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="font-mono text-[11.5px] font-bold uppercase tracking-[0.1em] text-gray-600 dark:text-gray-400 mb-3">
                  {isEn ? "Booking Summary" : "Ringkasan Booking"}
                </div>

                {bookingConfirmed ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-[var(--accent)] text-[var(--pop-ink)] border-2 border-[var(--pop-ink)] shadow-[3px_3px_0_var(--pop-ink)]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10.5px] font-extrabold uppercase tracking-wider">
                          {isEn ? "Status: Confirmed" : "Status: Terkonfirmasi"}
                        </span>
                        <span className="font-mono font-black text-[13.5px] px-2 py-0.5 rounded bg-[var(--pop-ink)] text-[var(--accent)]">
                          {bookingToken}
                        </span>
                      </div>
                      <div className="text-[17px] font-extrabold mt-2">
                        {isEn ? "Slot Secured!" : "Slot Berhasil Diamankan!"}
                      </div>
                      <div className="text-[11.5px] font-medium mt-0.5">
                        {isEn
                          ? "Show this queue token when you arrive at the outlet."
                          : "Tunjukkan token antrean ini saat tiba di outlet."}
                      </div>
                    </div>

                    <div className="space-y-2 text-[12.5px] bg-[var(--card)] p-4 rounded-xl border border-[var(--border)]">
                      <div className="flex justify-between gap-3">
                        <span className="text-gray-600 dark:text-gray-400">{isEn ? "Name" : "Nama"}</span>
                        <span className="font-bold text-gray-950 dark:text-white text-right">{customerName}</span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-gray-600 dark:text-gray-400">{isEn ? "Service" : "Layanan"}</span>
                        <span className="font-bold text-gray-950 dark:text-white text-right">
                          {serviceDisplayName(selectedService)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-gray-600 dark:text-gray-400">{isEn ? "Specialist" : "Kapster"}</span>
                        <span className="font-bold text-gray-950 dark:text-white text-right">{selectedBarber}</span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-gray-600 dark:text-gray-400">{isEn ? "Time" : "Waktu"}</span>
                        <span className="font-bold font-mono text-gray-950 dark:text-white">
                          {isEn ? "Today, " : "Hari ini, "}
                          {selectedSlot}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setBookingConfirmed(false)}
                      className="w-full pop-btn pop-btn-sm"
                    >
                      {isEn ? "Modify / Create New Booking" : "Ubah / Buat Booking Baru"}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2.5 text-[12.5px] bg-[var(--card)] p-4 rounded-xl border border-[var(--border)]">
                      <div className="flex justify-between gap-3">
                        <span className="text-gray-600 dark:text-gray-400">{isEn ? "Service" : "Layanan"}</span>
                        <span className="font-bold text-gray-950 dark:text-white text-right">
                          {serviceDisplayName(selectedService)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-gray-600 dark:text-gray-400">{isEn ? "Specialist" : "Kapster"}</span>
                        <span className="font-bold text-gray-950 dark:text-white text-right">{selectedBarber}</span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-gray-600 dark:text-gray-400">{isEn ? "Time Slot" : "Slot Waktu"}</span>
                        <span className="font-bold font-mono text-gray-950 dark:text-white">
                          {isEn ? "" : "Jam "}
                          {selectedSlot}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2.5 border-t border-[var(--border)] font-extrabold text-[14.5px]">
                        <span className="text-gray-950 dark:text-white">
                          {isEn ? "Deposit (50% DP)" : "Deposit (DP 50%)"}
                        </span>
                        <span className="font-mono text-[var(--accent-text)]">
                          Rp {(selectedService.price / 2).toLocaleString("id-ID")}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCreateBooking}
                      className="w-full pop-btn pop-btn-primary"
                    >
                      <span>{isEn ? "Lock In This Slot" : "Simulasi Kunci Slot Booking"}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--border)] text-center">
                <Link
                  href="/harga"
                  className="font-mono text-[11.5px] text-gray-600 dark:text-gray-400 hover:text-[var(--accent-text)] font-bold underline underline-offset-4"
                >
                  {isEn
                    ? "Want this system for your business? See Scope & Plans"
                    : "Tertarik pasang sistem ini? Lihat Estimasi & Paket"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
