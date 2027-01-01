"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, LogOut, Home, Plus, Shield, ShoppingBag, Store, NotebookText, Upload, Gift, Share2, Check, ClipboardList, Image as ImageIcon, Megaphone } from "lucide-react";
import CafeForm from "@/components/admin/CafeForm";
import CafeTable from "@/components/admin/CafeTable";
import ProductForm from "@/components/admin/ProductForm";
import ProductTable from "@/components/admin/ProductTable";
import MenuForm from "@/components/admin/MenuForm";
import MenuTable from "@/components/admin/MenuTable";
import SurpriseForm from "@/components/admin/SurpriseForm";
import SurpriseTable from "@/components/admin/SurpriseTable";
import OrdersTable from "@/components/admin/OrdersTable";
import CsvImport from "@/components/admin/CsvImport";
import HeroSliderManagement from "@/components/admin/HeroSliderManagement";
import PageOrdersTable from "@/components/admin/PageOrdersTable";
import OutreachPanel from "@/components/admin/outreach/OutreachPanel";
import MenuImageJobsHost from "@/components/admin/MenuImageJobsHost";
import type { Cafe } from "@/lib/cafe-schema";
import type { Product } from "@/lib/product-schema";
import type { MenuDocument } from "@/lib/menu-schema";
import type { Surprise } from "@/lib/surprise-schema";

export default function AdminDashboardPage() {
  const t = useTranslations("admin");
  const locale = useLocale();
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<"cafes" | "products" | "menus" | "import-csv" | "surprises" | "orders" | "hero" | "page-orders" | "outreach">("cafes");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { authenticated: false }))
      .then((data) => {
        if (active) setAuthenticated(!!data?.authenticated);
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (locale !== "ar") {
      window.location.replace("/ar/admin/dashboard");
    }
  }, [locale]);

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [menus, setMenus] = useState<MenuDocument[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCafe, setEditingCafe] = useState<Cafe | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingMenu, setEditingMenu] = useState<MenuDocument | null>(null);
  const [editingSurprise, setEditingSurprise] = useState<Surprise | null>(null);
  const [surprises, setSurprises] = useState<Surprise[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [copiedCreateLink, setCopiedCreateLink] = useState(false);
  const [copiedBirthdayLink, setCopiedBirthdayLink] = useState(false);

  useEffect(() => {
    if (authenticated && activeTab === "cafes") {
      fetch("/api/cafes").then((r) => r.ok ? r.json() : []).then(setCafes).catch(console.error);
    }
  }, [authenticated, activeTab, refreshKey]);

  useEffect(() => {
    if (authenticated && activeTab === "products") {
      fetch("/api/products").then((r) => r.ok ? r.json() : []).then(setProducts).catch(console.error);
    }
  }, [authenticated, activeTab, refreshKey]);

  useEffect(() => {
    if (authenticated && activeTab === "menus") {
      fetch("/api/menus").then((r) => r.ok ? r.json() : []).then(setMenus).catch(console.error);
    }
  }, [authenticated, activeTab, refreshKey]);

  useEffect(() => {
    if (authenticated && activeTab === "surprises") {
      fetch("/api/surprises").then((r) => r.ok ? r.json() : []).then(setSurprises).catch(console.error);
    }
  }, [authenticated, activeTab, refreshKey]);

  const handleLogin = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setAuthenticated(true);
        setPassword("");
        setError("");
      } else {
        setError(t("loginError"));
      }
    } catch {
      setError(t("loginError"));
    }
  }, [password, t]);

  const goToSite = useCallback(() => {
    router.push(`/${locale}`);
  }, [locale, router]);

  const handleLogout = useCallback(async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // ignore network errors while logging out
    }
    setAuthenticated(false);
    router.replace(`/${locale}`);
  }, [locale, router]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") void handleLogin();
    },
    [handleLogin]
  );

  const handleEditCafe = useCallback((cafe: Cafe) => {
    setEditingCafe(cafe);
    setEditingProduct(null);
    setShowForm(true);
  }, []);

  const handleEditProduct = useCallback((product: Product) => {
    setEditingProduct(product);
    setEditingCafe(null);
    setShowForm(true);
  }, []);

  const handleEditMenu = useCallback((menu: MenuDocument) => {
    setEditingMenu(menu);
    setEditingCafe(null);
    setEditingProduct(null);
    setShowForm(true);
  }, []);

  const handleEditSurprise = useCallback((surprise: Surprise) => {
    setEditingSurprise(surprise);
    setShowForm(true);
  }, []);

  const handleFormClose = useCallback(() => {
    setShowForm(false);
    setEditingCafe(null);
    setEditingProduct(null);
    setEditingMenu(null);
    setEditingSurprise(null);
  }, []);

  const handleFormSuccess = useCallback(() => {
    setShowForm(false);
    setEditingCafe(null);
    setEditingProduct(null);
    setEditingMenu(null);
    setEditingSurprise(null);
    setRefreshKey((k) => k + 1);
  }, []);

  if (locale !== "ar") return null;

  if (!authChecked) {
    return <div className="admin-shell min-h-screen bg-[#F5F5F7]" />;
  }

  if (!authenticated) {
    return (
      <div className="admin-shell flex min-h-screen items-center justify-center bg-[#F5F5F7] p-4 text-[#1D1D1F]">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm"
        >
          <div className="rounded-3xl border border-[#E5E5EA] bg-white p-8 text-center shadow-[0_18px_50px_rgba(0,0,0,0.06)]">
            <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-[#F5F5F7] text-[#1D1D1F]">
              <Lock className="h-7 w-7" />
            </div>
            <h1 className="text-xl font-bold text-[#1D1D1F]">
              {t("loginTitle")}
            </h1>
            <div className="mt-6 space-y-4">
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                onKeyDown={handleKeyDown}
                placeholder={t("loginPlaceholder")}
                className="w-full rounded-full border border-[#D2D2D7] bg-white px-4 py-3 text-center text-lg tracking-widest text-[#1D1D1F] outline-none transition placeholder:text-[#86868B] focus:border-[#1D1D1F] focus:ring-2 focus:ring-[#1D1D1F]/10"
                autoFocus
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button
                onClick={handleLogin}
                className="w-full rounded-full bg-[#1D1D1F] py-3 font-semibold text-white transition-colors duration-200 hover:bg-black"
              >
                {t("loginButton")}
              </button>
            </div>
            <button
              type="button"
              onClick={goToSite}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#6E6E73] transition-colors hover:text-[#1D1D1F]"
            >
              <Home className="h-4 w-4" />
              {t("backToSite")}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="admin-shell min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-[#1D1D1F]" />
            <h1 className="font-brand text-2xl font-semibold tracking-tight text-[#1D1D1F]">
              {t("dashboardTitle")}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {activeTab === "surprises" && (
              <>
                <button
                  onClick={() => {
                    const url = `${window.location.origin}/ar/surprise/create`;
                    navigator.clipboard.writeText(url).then(() => {
                      setCopiedCreateLink(true);
                      setTimeout(() => setCopiedCreateLink(false), 3000);
                    }).catch(() => prompt("انسخ لينك الإنشاء:", url));
                  }}
                  className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                    copiedCreateLink
                      ? "border-green-200 bg-green-50 text-green-700"
                      : "border-[#D2D2D7] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]"
                  }`}
                >
                  {copiedCreateLink ? <><Check className="w-4 h-4" /> تم النسخ!</> : <><Share2 className="w-4 h-4" /> نسخ لينك الإنشاء</>}
                </button>
                <button
                  onClick={() => {
                    const url = `${window.location.origin}/ar/surprise/create?theme=birthday`;
                    navigator.clipboard.writeText(url).then(() => {
                      setCopiedBirthdayLink(true);
                      setTimeout(() => setCopiedBirthdayLink(false), 3000);
                    }).catch(() => prompt("انسخ لينك إنشاء مفاجأة عيد الميلاد:", url));
                  }}
                  className={`hidden md:flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                    copiedBirthdayLink
                      ? "border-green-200 bg-green-50 text-green-700"
                      : "border-[#D2D2D7] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]"
                  }`}
                >
                  {copiedBirthdayLink ? <><Check className="w-4 h-4" /> تم النسخ!</> : <><Share2 className="w-4 h-4" /> لينك عيد الميلاد 🎂</>}
                </button>
              </>
            )}
            {activeTab !== "orders" && activeTab !== "hero" && activeTab !== "page-orders" && activeTab !== "outreach" && (
              <button
                onClick={() => {
                  setEditingCafe(null);
                  setEditingProduct(null);
                  setShowForm(true);
                }}
                className="flex items-center gap-2 rounded-full bg-[#1D1D1F] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-black"
              >
                <Plus className="w-4 h-4" />
                {activeTab === "cafes" ? t("addCafe") : activeTab === "menus" ? "إضافة منيو" : activeTab === "surprises" ? "إضافة مفاجأة" : t("addProduct")}
              </button>
            )}
            <button
              type="button"
              onClick={goToSite}
              className="flex items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-4 py-2.5 text-sm font-semibold text-[#1D1D1F] transition-all duration-200 hover:border-[#A1A1A6] hover:bg-[#F5F5F7]"
            >
              <Home className="w-4 h-4" />
              {t("backToSite")}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title={t("logout")}
              aria-label={t("logout")}
              className="grid h-10 w-10 place-items-center rounded-full border border-[#D2D2D7] bg-white text-[#6E6E73] transition-all duration-200 hover:border-red-200 hover:text-red-600"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Side Navigation */}
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab("cafes")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === "cafes"
                ? "bg-[#1D1D1F] text-white border border-[#1D1D1F] shadow-[0_6px_18px_rgba(0,0,0,0.12)]"
                : "bg-white text-[#6E6E73] border border-[#E5E5EA] hover:border-[#D2D2D7] hover:text-[#1D1D1F]"
            }`}
          >
            <Store className="w-4 h-4" />
            {t("cafesTab")}
          </button>
          <button
            onClick={() => setActiveTab("products")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === "products"
                ? "bg-[#1D1D1F] text-white border border-[#1D1D1F] shadow-[0_6px_18px_rgba(0,0,0,0.12)]"
                : "bg-white text-[#6E6E73] border border-[#E5E5EA] hover:border-[#D2D2D7] hover:text-[#1D1D1F]"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            {t("productsTab")}
          </button>
          <button
            onClick={() => setActiveTab("menus")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === "menus"
                ? "bg-[#1D1D1F] text-white border border-[#1D1D1F] shadow-[0_6px_18px_rgba(0,0,0,0.12)]"
                : "bg-white text-[#6E6E73] border border-[#E5E5EA] hover:border-[#D2D2D7] hover:text-[#1D1D1F]"
            }`}
          >
            <NotebookText className="w-4 h-4" />
            المنيو الرقمي
          </button>
          <button
            onClick={() => setActiveTab("import-csv")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === "import-csv"
                ? "bg-[#1D1D1F] text-white border border-[#1D1D1F] shadow-[0_6px_18px_rgba(0,0,0,0.12)]"
                : "bg-white text-[#6E6E73] border border-[#E5E5EA] hover:border-[#D2D2D7] hover:text-[#1D1D1F]"
            }`}
          >
            <Upload className="w-4 h-4" />
            استيراد CSV
          </button>
          <button
            onClick={() => setActiveTab("surprises")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === "surprises"
                ? "bg-[#1D1D1F] text-white border border-[#1D1D1F] shadow-[0_6px_18px_rgba(0,0,0,0.12)]"
                : "bg-white text-[#6E6E73] border border-[#E5E5EA] hover:border-[#D2D2D7] hover:text-[#1D1D1F]"
            }`}
          >
            <Gift className="w-4 h-4" />
            المفاجآت
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === "orders"
                ? "bg-[#1D1D1F] text-white border border-[#1D1D1F] shadow-[0_6px_18px_rgba(0,0,0,0.12)]"
                : "bg-white text-[#6E6E73] border border-[#E5E5EA] hover:border-[#D2D2D7] hover:text-[#1D1D1F]"
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            {t("ordersTab")}
          </button>
          <button
            onClick={() => setActiveTab("hero")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === "hero"
                ? "bg-[#1D1D1F] text-white border border-[#1D1D1F] shadow-[0_6px_18px_rgba(0,0,0,0.12)]"
                : "bg-white text-[#6E6E73] border border-[#E5E5EA] hover:border-[#D2D2D7] hover:text-[#1D1D1F]"
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            {t("heroTab")}
          </button>
          <button
            onClick={() => setActiveTab("page-orders")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === "page-orders"
                ? "bg-[#1D1D1F] text-white border border-[#1D1D1F] shadow-[0_6px_18px_rgba(0,0,0,0.12)]"
                : "bg-white text-[#6E6E73] border border-[#E5E5EA] hover:border-[#D2D2D7] hover:text-[#1D1D1F]"
            }`}
          >
            <Share2 className="w-4 h-4" />
            {t("pageOrdersTab")}
          </button>
          <button
            onClick={() => setActiveTab("outreach")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === "outreach"
                ? "bg-[#1D1D1F] text-white border border-[#1D1D1F] shadow-[0_6px_18px_rgba(0,0,0,0.12)]"
                : "bg-white text-[#6E6E73] border border-[#E5E5EA] hover:border-[#D2D2D7] hover:text-[#1D1D1F]"
            }`}
          >
            <Megaphone className="w-4 h-4" />
            Outreach
          </button>
        </div>

        {/* Form Modal */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
              onClick={(e) => {
                if (e.target === e.currentTarget) handleFormClose();
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="w-full max-w-2xl mt-8 mb-8"
              >
                {editingSurprise ? (
                  <SurpriseForm
                    surprise={editingSurprise}
                    onSuccess={handleFormSuccess}
                    onCancel={handleFormClose}
                  />
                ) : activeTab === "surprises" ? (
                  <SurpriseForm
                    surprise={null}
                    onSuccess={handleFormSuccess}
                    onCancel={handleFormClose}
                  />
                ) : editingCafe || (activeTab === "cafes" && !editingProduct && !editingMenu) ? (
                  <CafeForm
                    cafe={editingCafe}
                    onSuccess={handleFormSuccess}
                    onCancel={handleFormClose}
                  />
                ) : editingMenu || (activeTab === "menus" && !editingCafe && !editingProduct) ? (
                  <MenuForm
                    menu={editingMenu}
                    onSuccess={handleFormSuccess}
                    onCancel={handleFormClose}
                  />
                ) : (
                  <ProductForm
                    product={editingProduct}
                    onSuccess={handleFormSuccess}
                    onCancel={handleFormClose}
                  />
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content */}
        {activeTab === "cafes" ? (
          <CafeTable
            cafes={cafes}
            onEdit={handleEditCafe}
            onRefresh={() => setRefreshKey((k) => k + 1)}
          />
        ) : activeTab === "menus" ? (
          <MenuTable
            menus={menus}
            onEdit={handleEditMenu}
            onRefresh={() => setRefreshKey((k) => k + 1)}
          />
        ) : activeTab === "surprises" ? (
          <SurpriseTable
            surprises={surprises}
            onEdit={handleEditSurprise}
            onRefresh={() => setRefreshKey((k) => k + 1)}
          />
        ) : activeTab === "import-csv" ? (
          <CsvImport onSuccess={() => setRefreshKey((k) => k + 1)} />
        ) : activeTab === "orders" ? (
          <OrdersTable />
        ) : activeTab === "hero" ? (
          <HeroSliderManagement />
        ) : activeTab === "page-orders" ? (
          <PageOrdersTable />
        ) : activeTab === "outreach" ? (
          <OutreachPanel />
        ) : (
          <div className="grid lg:grid-cols-2 gap-6">
            <div>
              <ProductForm
                product={null}
                onSuccess={handleFormSuccess}
                onCancel={() => {}}
              />
            </div>
            <div>
              <ProductTable
                products={products}
                onEdit={handleEditProduct}
                onRefresh={() => setRefreshKey((k) => k + 1)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Automatic AI menu image generation queue (persists across tabs) */}
      <MenuImageJobsHost onMenusChanged={() => setRefreshKey((k) => k + 1)} />
    </div>
  );
}
