"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  ShoppingCart,
  Search,
  History,
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Upload,
  Copy,
  Check,
  ShieldCheck,
  Zap,
  Mail,
  ArrowLeft,
  ChevronRight,
  Sparkles,
  Store,
  CreditCard,
  Package
} from "lucide-react";
import {
  CATEGORIES,
  PRODUCTS,
  PAYMENT_METHODS,
  formatRupiah
} from "@/lib/products";

export default function RemsdigiApp() {
  // Navigasi view utama: "store" | "history" | "checkout"
  const [activeView, setActiveView] = useState("store");

  // Filter & Pencarian katalog
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal Detail Produk & Pemilih Varian
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showVariantSheet, setShowVariantSheet] = useState(false);
  const [intentAction, setIntentAction] = useState("buy"); // "buy" | "cart"

  // State pilihan varian dinamis
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedServiceTypeId, setSelectedServiceTypeId] = useState("");
  const [selectedQuantityPack, setSelectedQuantityPack] = useState(100);
  const [targetInput, setTargetInput] = useState("");
  const [serverIdInput, setServerIdInput] = useState("");
  const [itemError, setItemError] = useState("");

  // Keranjang & Checkout
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState([]);
  const [selectedPaymentId, setSelectedPaymentId] = useState(
    PAYMENT_METHODS[0].id
  );
  const [customerEmail, setCustomerEmail] = useState("");
  const [proofFile, setProofFile] = useState(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState("");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [lastCreatedOrder, setLastCreatedOrder] = useState(null);
  const [copiedText, setCopiedText] = useState("");

  // Riwayat Transaksi Lintas Perangkat
  const [historySearchEmail, setHistorySearchEmail] = useState("");
  const [historySearchOrderCode, setHistorySearchOrderCode] = useState("");
  const [historyOrders, setHistoryOrders] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [hasSearchedHistory, setHasSearchedHistory] = useState(false);

  // Toast notification ringan
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(""), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    return () => {
      if (proofPreviewUrl) {
        URL.revokeObjectURL(proofPreviewUrl);
      }
    };
  }, [proofPreviewUrl]);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      const matchCategory =
        activeCategory === "all" || product.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.subtitle.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  const cartTotalCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const checkoutTotal = useMemo(
    () =>
      checkoutItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [checkoutItems]
  );

  const selectedPaymentMethod = useMemo(
    () =>
      PAYMENT_METHODS.find((m) => m.id === selectedPaymentId) ||
      PAYMENT_METHODS[0],
    [selectedPaymentId]
  );

  function copyToClipboard(text, label) {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setToastMessage(`${label} berhasil disalin!`);
    setTimeout(() => setCopiedText(""), 2000);
  }

  function openProductDetail(product) {
    setSelectedProduct(product);
    setShowVariantSheet(false);
    setItemError("");
    setTargetInput("");
    setServerIdInput("");

    if (product.category === "kebsos") {
      setSelectedServiceTypeId(product.serviceTypes[0].id);
      setSelectedQuantityPack(product.quantities[0]);
      setSelectedVariantId("");
    } else {
      setSelectedVariantId(product.variants[0].id);
      setSelectedServiceTypeId("");
    }
  }

  function closeProductDetail() {
    setSelectedProduct(null);
    setShowVariantSheet(false);
    setItemError("");
  }

  function triggerVariantPicker(actionType) {
    setIntentAction(actionType);
    setItemError("");
    setShowVariantSheet(true);
  }

  function getActiveSelectionDetails() {
    if (!selectedProduct) return null;

    if (selectedProduct.category === "kebsos") {
      const service = selectedProduct.serviceTypes.find(
        (s) => s.id === selectedServiceTypeId
      );
      if (!service) return null;
      const computedPrice =
        (service.basePricePer100 * Number(selectedQuantityPack)) / 100;
      return {
        variantId: `${selectedProduct.id}-${service.id}-${selectedQuantityPack}`,
        variantLabel: `${service.label} - ${selectedQuantityPack} Paket`,
        price: computedPrice
      };
    }

    const variant = selectedProduct.variants.find(
      (v) => v.id === selectedVariantId
    );
    if (!variant) return null;
    return {
      variantId: variant.id,
      variantLabel: variant.label,
      price: variant.price
    };
  }

  function handleConfirmVariantSelection() {
    if (!selectedProduct) return;
    setItemError("");

    const details = getActiveSelectionDetails();
    if (!details) {
      setItemError("Silakan pilih varian terlebih dahulu.");
      return;
    }

    if (selectedProduct.category === "kebsos" && !targetInput.trim()) {
      setItemError(`Mohon isi ${selectedProduct.targetLabel}.`);
      return;
    }

    if (selectedProduct.category === "topup") {
      if (!targetInput.trim()) {
        setItemError(`Mohon isi ${selectedProduct.targetLabel}.`);
        return;
      }
      if (selectedProduct.requiresServer && !serverIdInput.trim()) {
        setItemError(`Mohon isi ${selectedProduct.serverLabel}.`);
        return;
      }
    }

    const newItem = {
      uniqueKey: `${selectedProduct.id}-${details.variantId}-${targetInput.trim()}-${serverIdInput.trim()}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      categoryLabel: selectedProduct.categoryLabel,
      variantLabel: details.variantLabel,
      price: details.price,
      quantity: 1,
      target: targetInput.trim(),
      serverId: serverIdInput.trim()
    };

    if (intentAction === "buy") {
      setCheckoutItems([newItem]);
      setLastCreatedOrder(null);
      setCheckoutError("");
      closeProductDetail();
      setActiveView("checkout");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.uniqueKey === newItem.uniqueKey
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + 1
          };
          return updated;
        }
        return [...prev, newItem];
      });
      closeProductDetail();
      setToastMessage(`${selectedProduct.name} ditambahkan ke keranjang!`);
    }
  }

  function updateCartQuantity(uniqueKey, delta) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.uniqueKey === uniqueKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeCartItem(uniqueKey) {
    setCart((prev) => prev.filter((item) => item.uniqueKey !== uniqueKey));
  }

  function proceedCartToCheckout() {
    if (cart.length === 0) return;
    setCheckoutItems([...cart]);
    setIsCartOpen(false);
    setLastCreatedOrder(null);
    setCheckoutError("");
    setActiveView("checkout");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleProofFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) {
      setProofFile(null);
      setProofPreviewUrl("");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setCheckoutError("Ukuran foto bukti transfer maksimal 5 MB.");
      return;
    }
    setCheckoutError("");
    setProofFile(file);
    const preview = URL.createObjectURL(file);
    setProofPreviewUrl(preview);
  }

  const isCheckoutReady =
    customerEmail.trim().includes("@") &&
    customerEmail.trim().includes(".") &&
    proofFile !== null &&
    checkoutItems.length > 0 &&
    !isSubmittingOrder;

  async function handleSubmitOrder(event) {
    event.preventDefault();
    if (!isCheckoutReady) return;

    setIsSubmittingOrder(true);
    setCheckoutError("");

    try {
      const formData = new FormData();
      formData.append("customerEmail", customerEmail.trim().toLowerCase());
      formData.append("paymentMethod", selectedPaymentMethod.name);
      formData.append("items", JSON.stringify(checkoutItems));
      formData.append("proofImage", proofFile);

      const response = await fetch("/api/orders", {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      if (!response.ok) {
        setCheckoutError(data.error || "Gagal mengirim pesanan.");
        return;
      }

      setLastCreatedOrder(data.order);
      // Jika checkout berasal dari keranjang, bersihkan item yang sama
      if (checkoutItems.length === cart.length) {
        setCart([]);
      }
      setProofFile(null);
      setProofPreviewUrl("");
      setToastMessage(`Pesanan ${data.order.order_code} berhasil dibuat!`);
    } catch {
      setCheckoutError("Koneksi terputus. Silakan coba lagi.");
    } finally {
      setIsSubmittingOrder(false);
    }
  }

  async function fetchOrderHistory(event, overrideEmail = "", overrideCode = "") {
    if (event) event.preventDefault();
    const emailQuery = (overrideEmail || historySearchEmail).trim();
    const codeQuery = (overrideCode || historySearchOrderCode).trim();

    if (!emailQuery && !codeQuery) {
      setHistoryError(
        "Masukkan Gmail atau Nomor Order Anda untuk melihat riwayat."
      );
      return;
    }

    setIsLoadingHistory(true);
    setHistoryError("");
    setHasSearchedHistory(true);

    try {
      const params = new URLSearchParams();
      if (emailQuery) params.set("email", emailQuery);
      if (codeQuery) params.set("orderCode", codeQuery);

      const response = await fetch(`/api/orders?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        setHistoryError(data.error || "Gagal memuat riwayat pesanan.");
        setHistoryOrders([]);
        return;
      }

      setHistoryOrders(data.orders || []);
    } catch {
      setHistoryError("Gagal terhubung ke server.");
    } finally {
      setIsLoadingHistory(false);
    }
  }

  function openHistoryWithOrder(order) {
    setHistorySearchEmail(order.customer_email);
    setHistorySearchOrderCode(order.order_code);
    setActiveView("history");
    fetchOrderHistory(null, order.customer_email, order.order_code);
  }

  function renderStatusBadge(status) {
    if (status === "Selesai") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Selesai
        </span>
      );
    }
    if (status === "Diproses") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
          <Sparkles className="h-3.5 w-3.5" />
          Diproses
        </span>
      );
    }
    if (status === "Ditolak") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
          <AlertCircle className="h-3.5 w-3.5" />
          Ditolak
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
        <Clock className="h-3.5 w-3.5" />
        Menunggu Verifikasi
      </span>
    );
  }

  const activeVariantDetails = getActiveSelectionDetails();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-[100] flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <button
            onClick={() => setActiveView("store")}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 font-black text-white shadow-md shadow-blue-500/20">
              R
            </div>
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-slate-900">
                rems<span className="text-blue-600">digi</span>
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                Digital Store Terpercaya
              </span>
            </div>
          </button>

          <nav className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setActiveView("store")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                activeView === "store"
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Store className="h-4 w-4" />
              <span className="hidden sm:inline">Katalog</span>
            </button>

            <button
              onClick={() => setActiveView("history")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                activeView === "history"
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">Riwayat</span>
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Keranjang</span>
              {cartTotalCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-500 px-1 text-[11px] font-bold text-white">
                  {cartTotalCount}
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* ================================================================= */}
        {/* VIEW 1: BERANDA / KATALOG STORE                                   */}
        {/* ================================================================= */}
        {activeView === "store" && (
          <div className="space-y-8">
            {/* Hero Banner */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 p-6 text-white shadow-xl sm:p-10">
              <div className="relative z-10 max-w-2xl space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-blue-100 ring-1 ring-white/20 backdrop-blur-sm">
                  <Zap className="h-3.5 w-3.5 text-amber-300" />
                  Proses Cepat • Riwayat Lintas Perangkat
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                  Solusi Digital Lengkap dalam Satu Tempat
                </h1>
                <p className="text-sm leading-relaxed text-blue-100/90 sm:text-base">
                  Beli Aplikasi Premium, tingkatkan Kebutuhan Sosial Media, dan
                  Topup Game & E-Wallet favoritmu dengan mudah. Semua riwayat
                  pesanan tersimpan aman di cloud.
                </p>

                <div className="flex flex-wrap gap-4 pt-2 text-xs font-medium text-blue-100 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    Garansi Resmi
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-4 w-4 text-sky-400" />
                    Pengiriman via Gmail
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CreditCard className="h-4 w-4 text-amber-400" />
                    QRIS, Bank & E-Wallet
                  </span>
                </div>
              </div>
            </section>

            {/* Filter Kategori & Search */}
            <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                      activeCategory === cat.id
                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                        : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-80">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari produk (YouTube, TikTok, ML)..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </section>

            {/* Grid Produk */}
            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <Package className="mx-auto mb-3 h-10 w-10 text-slate-400" />
                <h3 className="text-base font-bold text-slate-900">
                  Produk tidak ditemukan
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Coba ubah kata kunci pencarian atau pilih kategori lain.
                </p>
              </div>
            ) : (
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => {
                  const startingPrice =
                    product.category === "kebsos"
                      ? (product.serviceTypes[0].basePricePer100 *
                          product.quantities[0]) /
                        100
                      : Math.min(...product.variants.map((v) => v.price));

                  return (
                    <button
                      key={product.id}
                      onClick={() => openProductDetail(product)}
                      className="group flex flex-col overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-blue-500/30"
                    >
                      <div
                        className={`relative flex h-28 items-center justify-between bg-gradient-to-br ${product.accentGradient} p-5 text-white`}
                      >
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-xl font-black tracking-tight backdrop-blur-sm">
                          {product.iconText}
                        </div>
                        <span className="rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                          {product.badge}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                          {product.categoryLabel}
                        </span>
                        <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-blue-600">
                          {product.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
                          {product.subtitle}
                        </p>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                          <div>
                            <span className="block text-[10px] font-medium text-slate-400">
                              Mulai dari
                            </span>
                            <span className="text-sm font-extrabold text-slate-900">
                              {formatRupiah(startingPrice)}
                            </span>
                          </div>
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 transition group-hover:bg-blue-600 group-hover:text-white">
                            <ChevronRight className="h-4 w-4" />
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </section>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* VIEW 2: HALAMAN CHECKOUT / PEMBAYARAN                             */}
        {/* ================================================================= */}
        {activeView === "checkout" && (
          <div className="mx-auto max-w-4xl space-y-6">
            <button
              onClick={() => setActiveView("store")}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Katalog
            </button>

            {lastCreatedOrder ? (
              <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 sm:p-10">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Pesanan Berhasil Dikirim!
                </h2>
                <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
                  Bukti pembayaran Anda sudah diterima dan notifikasi telah
                  diteruskan ke admin. Simpan nomor order Anda di bawah ini.
                </p>

                <div className="mx-auto mt-6 max-w-sm rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Nomor Order Unik
                  </span>
                  <div className="mt-1 flex items-center justify-center gap-2">
                    <span className="font-mono text-2xl font-black text-blue-700">
                      {lastCreatedOrder.order_code}
                    </span>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          lastCreatedOrder.order_code,
                          "Nomor Order"
                        )
                      }
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex justify-center">
                    {renderStatusBadge(lastCreatedOrder.status)}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => openHistoryWithOrder(lastCreatedOrder)}
                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-blue-700"
                  >
                    Cek Status di Riwayat
                  </button>
                  <button
                    onClick={() => setActiveView("store")}
                    className="rounded-xl bg-slate-100 px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200"
                  >
                    Belanja Lagi
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitOrder}
                className="grid grid-cols-1 gap-6 lg:grid-cols-12"
              >
                {/* Kolom Kiri: Form Pembayaran */}
                <div className="space-y-6 lg:col-span-7">
                  {/* Pilihan Metode Pembayaran */}
                  <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      1. Pilih Metode Pembayaran
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {PAYMENT_METHODS.map((method) => (
                        <button
                          type="button"
                          key={method.id}
                          onClick={() => setSelectedPaymentId(method.id)}
                          className={`rounded-xl border p-3.5 text-left transition ${
                            selectedPaymentId === method.id
                              ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600"
                              : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <div className="text-sm font-bold text-slate-900">
                            {method.shortName}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {method.type === "qris"
                              ? "Scan QRIS Instan"
                              : method.type === "bank"
                              ? "Transfer Bank"
                              : "Saldo E-Wallet"}
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Instruksi Pembayaran Aktif */}
                    <div className="mt-5 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
                      <h3 className="text-sm font-bold text-slate-900">
                        Instruksi: {selectedPaymentMethod.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {selectedPaymentMethod.description}
                      </p>

                      {selectedPaymentMethod.type === "qris" ? (
                        <div className="mt-4 flex flex-col items-center rounded-xl bg-white p-4 ring-1 ring-slate-200">
                          <img
                            src={selectedPaymentMethod.qrImageUrl}
                            alt="QRIS GoPay remsdigi"
                            className="h-52 w-52 rounded-lg object-contain"
                          />
                          <span className="mt-2 text-xs font-bold text-slate-800">
                            {selectedPaymentMethod.accountName}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            NMID: {selectedPaymentMethod.accountNumber}
                          </span>
                        </div>
                      ) : (
                        <div className="mt-3 flex items-center justify-between rounded-xl bg-white p-3.5 ring-1 ring-slate-200">
                          <div>
                            <span className="block text-[11px] font-medium text-slate-500">
                              A/N {selectedPaymentMethod.accountName}
                            </span>
                            <span className="font-mono text-base font-extrabold text-slate-900">
                              {selectedPaymentMethod.accountNumber}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard(
                                selectedPaymentMethod.accountNumber,
                                "Nomor Rekening/Tujuan"
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                          >
                            {copiedText === "Nomor Rekening/Tujuan" ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            Salin
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Gmail & Bukti Transfer */}
                  <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      2. Data Pengiriman & Bukti Transfer
                    </h2>

                    <div className="mt-4 space-y-4">
                      <div>
                        <label className="mb-1.5 block text-sm font-bold text-slate-800">
                          Alamat Gmail Pembeli{" "}
                          <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="contoh: namakamu@gmail.com"
                          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                        />
                        <p className="mt-1 text-xs text-slate-500">
                          Data akun/pesanan dikirim ke Gmail ini & digunakan
                          untuk membuka riwayat lintas perangkat.
                        </p>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-bold text-slate-800">
                          Upload Foto Bukti Transfer{" "}
                          <span className="text-rose-500">*</span>
                        </label>
                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center transition hover:border-blue-500 hover:bg-blue-50/40">
                          {proofPreviewUrl ? (
                            <div className="space-y-2">
                              <img
                                src={proofPreviewUrl}
                                alt="Preview bukti transfer"
                                className="mx-auto max-h-48 rounded-lg object-contain shadow-sm"
                              />
                              <span className="block text-xs font-semibold text-blue-600">
                                Klik untuk mengganti foto
                              </span>
                            </div>
                          ) : (
                            <>
                              <Upload className="mb-2 h-8 w-8 text-slate-400" />
                              <span className="text-sm font-semibold text-slate-700">
                                Pilih foto bukti transfer
                              </span>
                              <span className="mt-0.5 text-xs text-slate-500">
                                Format JPG, PNG, atau WEBP (maksimal 5 MB)
                              </span>
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleProofFileChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Kolom Kanan: Ringkasan Pesanan */}
                <div className="lg:col-span-5">
                  <div className="sticky top-24 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Ringkasan Pesanan
                    </h2>

                    <div className="mt-4 divide-y divide-slate-100">
                      {checkoutItems.map((item) => (
                        <div key={item.uniqueKey} className="py-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-bold text-slate-900">
                                {item.productName}
                              </div>
                              <div className="text-xs text-slate-600">
                                {item.variantLabel}
                              </div>
                              {item.target && (
                                <div className="mt-0.5 text-xs text-slate-500">
                                  Target: {item.target}
                                  {item.serverId ? ` (${item.serverId})` : ""}
                                </div>
                              )}
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-bold text-slate-900">
                                {formatRupiah(item.price * item.quantity)}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                x{item.quantity}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 border-t border-slate-200 pt-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-600">
                          Total Pembayaran
                        </span>
                        <span className="text-xl font-black text-blue-700">
                          {formatRupiah(checkoutTotal)}
                        </span>
                      </div>
                    </div>

                    {checkoutError && (
                      <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                        {checkoutError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={!isCheckoutReady}
                      className={`mt-5 w-full rounded-xl py-3.5 text-sm font-extrabold transition ${
                        isCheckoutReady
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700"
                          : "cursor-not-allowed bg-slate-200 text-slate-500"
                      }`}
                    >
                      {isSubmittingOrder
                        ? "Mengirim Pesanan..."
                        : "Sudah Bayar"}
                    </button>

                    {!isCheckoutReady && (
                      <p className="mt-2.5 text-center text-[11px] text-slate-500">
                        Tombol aktif otomatis setelah Gmail valid & foto bukti
                        transfer terisi.
                      </p>
                    )}
                  </div>
                </div>
              </form>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* VIEW 3: RIWAYAT TRANSAKSI LINTAS PERANGKAT                        */}
        {/* ================================================================= */}
        {activeView === "history" && (
          <div className="mx-auto max-w-4xl space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <History className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                    Riwayat Transaksi Lintas Perangkat
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Masukkan Gmail yang sama saat checkout atau Nomor Order Anda
                    untuk melacak pesanan dari HP, tablet, atau komputer mana
                    pun.
                  </p>
                </div>
              </div>

              <form
                onSubmit={fetchOrderHistory}
                className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-12"
              >
                <input
                  type="email"
                  value={historySearchEmail}
                  onChange={(e) => setHistorySearchEmail(e.target.value)}
                  placeholder="Gmail pembelian (contoh: kamu@gmail.com)"
                  className="rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 sm:col-span-5"
                />
                <input
                  type="text"
                  value={historySearchOrderCode}
                  onChange={(e) => setHistorySearchOrderCode(e.target.value)}
                  placeholder="No. Order (opsional: orderan9825)"
                  className="rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 sm:col-span-4"
                />
                <button
                  type="submit"
                  disabled={isLoadingHistory}
                  className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 sm:col-span-3"
                >
                  {isLoadingHistory ? "Mencari..." : "Cari Pesanan"}
                </button>
              </form>

              {historyError && (
                <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                  {historyError}
                </div>
              )}
            </div>

            {hasSearchedHistory && !isLoadingHistory && (
              <div className="space-y-4">
                {historyOrders.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <Search className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                    <p className="text-sm font-bold text-slate-900">
                      Tidak ada pesanan ditemukan
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Pastikan alamat Gmail atau Nomor Order sudah benar.
                    </p>
                  </div>
                ) : (
                  historyOrders.map((order) => (
                    <div
                      key={order.order_code}
                      className="overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-base font-black text-slate-900">
                              {order.order_code}
                            </span>
                            {renderStatusBadge(order.status)}
                          </div>
                          <div className="mt-1 text-xs text-slate-500">
                            {new Date(order.created_at).toLocaleString("id-ID", {
                              dateStyle: "medium",
                              timeStyle: "short"
                            })}{" "}
                            • {order.payment_method}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="block text-[11px] text-slate-500">
                            Total Harga
                          </span>
                          <span className="text-base font-extrabold text-blue-700">
                            {formatRupiah(order.total_amount)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2">
                        {Array.isArray(order.items) &&
                          order.items.map((item, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm"
                            >
                              <div>
                                <span className="font-bold text-slate-900">
                                  {item.productName}
                                </span>
                                <span className="ml-2 text-xs text-slate-600">
                                  ({item.variantLabel})
                                </span>
                                {item.target && (
                                  <div className="text-xs text-slate-500">
                                    Tujuan: {item.target}
                                    {item.serverId ? ` (${item.serverId})` : ""}
                                  </div>
                                )}
                              </div>
                              <span className="font-semibold text-slate-700">
                                x{item.quantity}
                              </span>
                            </div>
                          ))}
                      </div>

                      {order.status === "Selesai" && (
                        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-800 ring-1 ring-emerald-200">
                          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <div>
                            <strong>Pesanan Selesai!</strong>{" "}
                            {order.admin_note ||
                              `Silakan cek kotak masuk atau folder spam Gmail Anda (${order.customer_email}) untuk melihat detail akun/pesanan.`}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* =================================================================== */}
      {/* MODAL DETAIL PRODUK TERPISAH (BUKAN SCROLL KE BAWAH)                */}
      {/* =================================================================== */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
            {/* Header Modal */}
            <div
              className={`relative flex items-center justify-between bg-gradient-to-br ${selectedProduct.accentGradient} p-6 text-white`}
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-xl font-black backdrop-blur-sm">
                  {selectedProduct.iconText}
                </div>
                <div>
                  <span className="rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] font-semibold">
                    {selectedProduct.categoryLabel}
                  </span>
                  <h2 className="mt-1 text-xl font-extrabold">
                    {selectedProduct.name}
                  </h2>
                </div>
              </div>
              <button
                onClick={closeProductDetail}
                className="rounded-full bg-black/20 p-2 text-white transition hover:bg-black/35"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Isi Modal */}
            <div className="flex-1 overflow-y-auto p-6">
              {!showVariantSheet ? (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                      Deskripsi Produk
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {selectedProduct.description}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                      Syarat & Ketentuan
                    </h3>
                    <ul className="mt-2 space-y-2">
                      {selectedProduct.terms.map((term, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-slate-700"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                          <span>{term}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <button
                    onClick={() => setShowVariantSheet(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Kembali ke Deskripsi
                  </button>

                  {/* Pemilih Varian Aplikasi Premium & Topup */}
                  {selectedProduct.category !== "kebsos" && (
                    <div>
                      <h3 className="mb-3 text-sm font-extrabold text-slate-900">
                        {selectedProduct.category === "aplikasi-premium"
                          ? "Pilih Durasi / Varian"
                          : "Pilih Nominal / Item"}
                      </h3>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {selectedProduct.variants.map((variant) => (
                          <button
                            key={variant.id}
                            onClick={() => setSelectedVariantId(variant.id)}
                            className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition ${
                              selectedVariantId === variant.id
                                ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                                : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <span className="text-sm font-semibold text-slate-800">
                              {variant.label}
                            </span>
                            <span className="ml-2 text-sm font-extrabold text-blue-700">
                              {formatRupiah(variant.price)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Pemilih Varian 2 Atribut Kebsos */}
                  {selectedProduct.category === "kebsos" && (
                    <div className="space-y-5">
                      <div>
                        <h3 className="mb-2.5 text-sm font-extrabold text-slate-900">
                          1. Pilih Jenis Layanan
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedProduct.serviceTypes.map((service) => (
                            <button
                              key={service.id}
                              onClick={() =>
                                setSelectedServiceTypeId(service.id)
                              }
                              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                                selectedServiceTypeId === service.id
                                  ? "border-blue-600 bg-blue-600 text-white"
                                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                              }`}
                            >
                              {service.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="mb-2.5 text-sm font-extrabold text-slate-900">
                          2. Pilih Jumlah / Paket
                        </h3>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                          {selectedProduct.quantities.map((qty) => (
                            <button
                              key={qty}
                              onClick={() => setSelectedQuantityPack(qty)}
                              className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                                selectedQuantityPack === qty
                                  ? "border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-600"
                                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                              }`}
                            >
                              {qty}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Input Target / ID / Server */}
                  {(selectedProduct.category === "kebsos" ||
                    selectedProduct.category === "topup") && (
                    <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                      <div
                        className={
                          selectedProduct.requiresServer
                            ? "sm:col-span-1"
                            : "sm:col-span-2"
                        }
                      >
                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                          {selectedProduct.targetLabel}{" "}
                          <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={targetInput}
                          onChange={(e) => setTargetInput(e.target.value)}
                          placeholder={selectedProduct.targetPlaceholder}
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                        />
                      </div>

                      {selectedProduct.requiresServer && (
                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-slate-700">
                            {selectedProduct.serverLabel}{" "}
                            <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={serverIdInput}
                            onChange={(e) => setServerIdInput(e.target.value)}
                            placeholder={selectedProduct.serverPlaceholder}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {itemError && (
                    <div className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                      {itemError}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Action Bar */}
            <div className="border-t border-slate-200 bg-slate-50 p-4 sm:px-6">
              {!showVariantSheet ? (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => triggerVariantPicker("cart")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-blue-600 bg-white py-3 text-sm font-bold text-blue-600 transition hover:bg-blue-50"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Masukkan Keranjang
                  </button>
                  <button
                    onClick={() => triggerVariantPicker("buy")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
                  >
                    Beli Sekarang
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="block text-[11px] font-medium text-slate-500">
                      Harga Varian
                    </span>
                    <span className="text-lg font-black text-blue-700">
                      {activeVariantDetails
                        ? formatRupiah(activeVariantDetails.price)
                        : "-"}
                    </span>
                  </div>
                  <button
                    onClick={handleConfirmVariantSelection}
                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-700"
                  >
                    {intentAction === "buy"
                      ? "Lanjut Checkout"
                      : "Tambah ke Keranjang"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* DRAWER KERANJANG BELANJA                                            */}
      {/* =================================================================== */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-blue-600" />
                <h2 className="text-base font-extrabold text-slate-900">
                  Keranjang Belanja ({cartTotalCount})
                </h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingCart className="mb-3 h-10 w-10 text-slate-300" />
                  <p className="text-sm font-bold text-slate-700">
                    Keranjang masih kosong
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Pilih produk dari katalog untuk mulai berbelanja.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div
                      key={item.uniqueKey}
                      className="rounded-2xl border border-slate-200 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {item.productName}
                          </div>
                          <div className="text-xs text-slate-600">
                            {item.variantLabel}
                          </div>
                          {item.target && (
                            <div className="mt-0.5 text-xs text-slate-500">
                              Target: {item.target}
                              {item.serverId ? ` (${item.serverId})` : ""}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => removeCartItem(item.uniqueKey)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-sm font-extrabold text-blue-700">
                          {formatRupiah(item.price * item.quantity)}
                        </span>
                        <div className="flex items-center gap-2 rounded-lg bg-slate-100 p-1">
                          <button
                            onClick={() =>
                              updateCartQuantity(item.uniqueKey, -1)
                            }
                            className="rounded p-1 hover:bg-white"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[20px] text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateCartQuantity(item.uniqueKey, 1)
                            }
                            className="rounded p-1 hover:bg-white"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-slate-200 bg-slate-50 p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-600">
                    Subtotal
                  </span>
                  <span className="text-lg font-black text-slate-900">
                    {formatRupiah(cartSubtotal)}
                  </span>
                </div>
                <button
                  onClick={proceedCartToCheckout}
                  className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-blue-700"
                >
                  Checkout Sekarang
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4">
          © {new Date().getFullYear()} <strong>remsdigi</strong> — Digital Store
          Modern. Seluruh transaksi terenkripsi dan tersimpan aman di cloud.
        </div>
      </footer>
    </div>
  );
}
