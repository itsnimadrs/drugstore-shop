"use client";

import { useCallback, useMemo, useState } from "react";
import AdministrationPanel from "./AdministrationPanel";
import AdminProductsTable from "../components/AdminProductsTable/AdminProductsTable";
import ProductFormModal from "../components/modal/ProductFormModal";
import { useQuery } from "@tanstack/react-query";
import { fetchProductsRequest } from "../api/Products";

/** Segmented tab control that toggles Edit Mode on this section. */
function EditModeTabs({ editMode, onChange, outOfStock }) {
  const tabs = [
    { key: "view", label: "حالت نمایش", icon: "eye" },
    { key: "edit", label: "حالت ویرایش", icon: "pencil" },
  ];

  const icons = {
    eye: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </svg>
    ),
    pencil: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
  };

  return (
    <div className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-50 p-1 gap-1">
      {tabs.map((tab) => {
        const active = (editMode ? "edit" : "view") === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key === "edit")}
            className={[
              "inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 sm:px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all",
              active
                ? tab.key === "edit"
                  ? "bg-amber-400 text-amber-950 shadow"
                  : "bg-white text-emerald-700 shadow"
                : "text-slate-500 hover:text-slate-700",
            ].join(" ")}
          >
            {icons[tab.icon]}
            {tab.label}
          </button>
        );
      })}
      {editMode && outOfStock > 0 && (
        <span className="ml-1 hidden lg:inline-flex items-center rounded-lg bg-amber-100 text-amber-800 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap">
          {outOfStock.toLocaleString("fa-IR")} کالا ناموجود
        </span>
      )}
    </div>
  );
}

function StatCard({ label, value, tone, icon }) {
  const tones = {
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-200",
    sky: "bg-sky-50 text-sky-600 border-sky-200",
    amber: "bg-amber-50 text-amber-600 border-amber-200",
    violet: "bg-violet-50 text-violet-600 border-violet-200",
  };
  return (
    <div className="flex min-w-0 items-center gap-3 sm:gap-4 rounded-2xl bg-white border border-slate-200 px-3 py-3 sm:px-5 sm:py-4 shadow-sm">
      <div className={`w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl border flex items-center justify-center ${tones[tone]}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="break-all text-base sm:text-xl 2xl:text-2xl font-extrabold text-slate-900 leading-6">
          {value.toLocaleString("fa-IR")}
        </p>
        <p className="text-xs text-slate-500 mt-1">{label}</p>
      </div>
    </div>
  );
}

export default function AdminProducts() {
  const [editMode, setEditMode] = useState(false);
  const [modal, setModal] = useState({ open: false, product: null });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-products"],
    queryFn: fetchProductsRequest,
    retry: false,
  });

  const products = useMemo(() => data?.products ?? [], [data]);
  const demoMode = data?.demo ?? false;

  const stats = useMemo(() => {
    const total = products.length;
    const outOfStock = products.filter((p) => !p.quantity).length;
    const categories = new Set(products.map((p) => p.categoryName)).size;
    const inventoryValue = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
    return { total, outOfStock, categories, inventoryValue };
  }, [products]);

  const openAdd = useCallback(() => setModal({ open: true, product: null }), []);
  const openEdit = useCallback(
    (product) => setModal({ open: true, product }),
    []
  );
  const closeModal = useCallback(() => setModal({ open: false, product: null }), []);

  return (
    <AdministrationPanel
      title="مدیریت کالاها"
      subtitle="محصولات را از سرور بگیرید، اضافه کنید، ویرایش کنید یا حذف کنید"
      actions={
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openAdd}
            className={[
              "inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3 sm:px-4 py-2 text-sm font-bold whitespace-nowrap transition-all shadow-sm",
              editMode
                ? "bg-emerald-600 text-white hover:bg-emerald-700 ring-2 ring-emerald-200"
                : "bg-emerald-600/90 text-white hover:bg-emerald-700 opacity-70",
            ].join(" ")}
            title={editMode ? "افزودن کالای جدید" : "برای افزودن، حالت ویرایش را فعال کنید"}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            افزودن کالا
          </button>
        </div>
      }
    >
      {/* Demo-mode banner */}
      {demoMode && !isLoading && (
        <div className="mb-4 flex items-start sm:items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M5.07 19H19a2 2 0 001.72-3L13.74 4.99a2 2 0 00-3.48 0l-6.98 12A2 2 0 005.07 19z" />
          </svg>
          <span>
            بک‌اند در <code className="font-mono bg-amber-100 px-1 rounded">localhost:8000</code> در دسترس نیست — جدول در <b>حالت نمایشی</b> با داده نمونه کار می‌کند؛ افزودن، ویرایش و حذف تست‌پذیر است و با راه‌اندازی سرور به‌صورت خودکار واقعی می‌شود.
          </span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatCard
          label="مجموع کالاها"
          value={stats.total}
          tone="emerald"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
        />
        <StatCard
          label="ناموجود"
          value={stats.outOfStock}
          tone="amber"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M12 3a9 9 0 100 18 9 9 0 000-18z" />
            </svg>
          }
        />
        <StatCard
          label="دسته‌بندی‌ها"
          value={stats.categories}
          tone="sky"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5a1.99 1.99 0 011.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.99 1.99 0 013 12V7a4 4 0 014-4z" />
            </svg>
          }
        />
        <StatCard
          label="ارزش انبار (تومان)"
          value={stats.inventoryValue}
          tone="violet"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* Edit-mode tab control */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white border border-slate-200 px-4 py-3 mb-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <EditModeTabs editMode={editMode} onChange={setEditMode} outOfStock={stats.outOfStock} />
          {editMode && (
            <span className="inline-flex items-center gap-2 rounded-lg bg-amber-400/15 text-amber-700 px-3 py-1.5 text-xs font-bold border border-amber-300">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              حالت ویرایش روی جدول فعال است — دکمه‌های ویرایش و حذف نمایش داده می‌شوند
            </span>
          )}
        </div>
      </div>

      {/* Table */}
      <AdminProductsTable
        editMode={editMode}
        onEdit={openEdit}
        products={products}
        isLoading={isLoading}
        isError={isError}
      />

      {/* Unified add / edit modal */}
      <ProductFormModal
        open={modal.open}
        product={modal.product}
        onClose={closeModal}
      />
    </AdministrationPanel>
  );
}
