"use client";

import { useMemo, useState } from "react";
import { Table } from "flowbite-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { deleteProductRequest, formatToman, PRODUCT_IMAGES_URL } from "../../api/Products";

const PAGE_SIZE = 5;

function ProductImage({ product }) {
  const [broken, setBroken] = useState(false);
  const src = product.images?.length
    ? `${PRODUCT_IMAGES_URL}${product.images[0]}`
    : null;

  if (!src || broken) {
    return (
      <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
        <span className="text-emerald-600 font-extrabold text-lg">
          {product.name?.trim()?.charAt(0) || "؟"}
        </span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={product.name}
      onError={() => setBroken(true)}
      className="w-12 h-12 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
    />
  );
}

function StockBadge({ quantity }) {
  if (!quantity) {
    return (
      <span className="inline-flex items-center rounded-lg bg-red-50 border border-red-200 text-red-700 px-2.5 py-1 text-xs font-bold">
        ناموجود
      </span>
    );
  }
  if (quantity <= 20) {
    return (
      <span className="inline-flex items-center rounded-lg bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-1 text-xs font-bold">
        {quantity.toLocaleString("fa-IR")} عدد — رو به اتمام
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 px-2.5 py-1 text-xs font-bold">
      {quantity.toLocaleString("fa-IR")} عدد — موجود
    </span>
  );
}

function SkeletonRows() {
  return Array.from({ length: 5 }).map((_, i) => (
    <Table.Row key={i} className="bg-white">
      <Table.Cell colSpan={5}>
        <div className="flex items-center gap-4 py-2 animate-pulse">
          <div className="w-12 h-12 rounded-xl bg-slate-200" />
          <div className="space-y-2">
            <div className="h-3 w-48 bg-slate-200 rounded" />
            <div className="h-2.5 w-24 bg-slate-100 rounded" />
          </div>
        </div>
      </Table.Cell>
    </Table.Row>
  ));
}

export default function AdminProductsTable({ editMode = false, onEdit, products, isLoading, isError }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [onlyOutOfStock, setOnlyOutOfStock] = useState(false);
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteProductRequest(id),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      toast.success(result?.message || "محصول حذف شد", { duration: 2500 });
      setPendingDelete(null);
    },
    onError: (error) => {
      const message = error?.response?.data?.message || "حذف محصول انجام نشد";
      toast.error(message, { duration: 3000 });
      setPendingDelete(null);
    },
  });

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.categoryName).filter(Boolean))],
    [products]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !query ||
        p.name?.toLowerCase().includes(query) ||
        p.brand?.toLowerCase().includes(query);
      const matchesCategory = categoryFilter === "all" || p.categoryName === categoryFilter;
      const matchesStock = !onlyOutOfStock || !p.quantity;
      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, search, categoryFilter, onlyOutOfStock]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const showActions = editMode;

  return (
    <section className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 px-3 py-3 sm:px-5 sm:py-4 border-b border-slate-200 bg-slate-50/60">
        <div className="relative w-full sm:w-auto sm:flex-1 sm:min-w-[220px] sm:max-w-md">
          <svg className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="جستجو بر اساس نام یا برند…"
            className="w-full rounded-xl border border-slate-300 bg-white pr-9 pl-3 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="w-full sm:w-auto rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400"
        >
          <option value="all">همه دسته‌بندی‌ها</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <label className="inline-flex min-h-[40px] items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={onlyOutOfStock}
            onChange={(e) => {
              setOnlyOutOfStock(e.target.checked);
              setPage(1);
            }}
            className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-300"
          />
          فقط ناموجودها
        </label>

        <span className="mr-auto text-xs text-slate-500 whitespace-nowrap">
          {filtered.length.toLocaleString("fa-IR")} نتیجه از {products.length.toLocaleString("fa-IR")} کالا
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <Table hoverable={editMode} className="min-w-[640px]">
          <Table.Head>
            <Table.HeadCell className="bg-slate-100 text-slate-600 font-bold">کالا</Table.HeadCell>
            <Table.HeadCell className="bg-slate-100 text-slate-600 font-bold">دسته‌بندی</Table.HeadCell>
            <Table.HeadCell className="bg-slate-100 text-slate-600 font-bold">قیمت</Table.HeadCell>
            <Table.HeadCell className="bg-slate-100 text-slate-600 font-bold">موجودی</Table.HeadCell>
            {showActions && (
              <Table.HeadCell className="bg-amber-50 text-amber-700 font-bold text-center">عملیات</Table.HeadCell>
            )}
          </Table.Head>
          <Table.Body className="divide-y">
            {isLoading && SkeletonRows()}

            {!isLoading && isError && (
              <Table.Row>
                <Table.Cell colSpan={showActions ? 5 : 4}>
                  <div className="py-10 text-center text-sm text-red-600">
                    خطا در دریافت محصولات — سرور پاسخگو نبود. دوباره تلاش کنید.
                  </div>
                </Table.Cell>
              </Table.Row>
            )}

            {!isLoading && !isError && pageRows.length === 0 && (
              <Table.Row>
                <Table.Cell colSpan={showActions ? 5 : 4}>
                  <div className="py-12 text-center">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
                      <svg className="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.136c-.607 0-1.183.29-1.544.78l-1.06 1.44a1.5 1.5 0 01-1.208.62H9.948a1.5 1.5 0 01-1.208-.62l-1.06-1.44A1.94 1.94 0 006.136 13H4" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-slate-600">کالایی پیدا نشد</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {editMode ? "از دکمه «افزودن کالا» محصول جدید ثبت کنید." : "فیلترها را تغییر دهید یا جستجو را پاک کنید."}
                    </p>
                  </div>
                </Table.Cell>
              </Table.Row>
            )}

            {!isLoading &&
              !isError &&
              pageRows.map((product) => (
                <Table.Row
                  key={product._id}
                  className={[
                    "transition-colors",
                    editMode ? "bg-white hover:bg-amber-50/60" : "bg-white",
                  ].join(" ")}
                >
                  {/* Product cell */}
                  <Table.Cell>
                    <div className="flex items-center gap-3">
                      <ProductImage product={product} />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-sm truncate max-w-[160px] sm:max-w-[220px]">{product.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">برند: {product.brand}</p>
                      </div>
                    </div>
                  </Table.Cell>

                  <Table.Cell>
                    <span className="inline-flex items-center whitespace-nowrap rounded-lg bg-sky-50 border border-sky-200 text-sky-700 px-2.5 py-1 text-xs font-semibold">
                      {product.categoryName}
                    </span>
                  </Table.Cell>

                  <Table.Cell className="whitespace-nowrap text-sm font-semibold text-slate-700">
                    {formatToman(product.price)}
                  </Table.Cell>

                  <Table.Cell>
                    <StockBadge quantity={product.quantity} />
                  </Table.Cell>

                  {showActions && (
                    <Table.Cell>
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit?.(product)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-100 transition-colors"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          ویرایش
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(product)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 transition-colors"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          حذف
                        </button>
                      </div>
                    </Table.Cell>
                  )}
                </Table.Row>
              ))}
          </Table.Body>
        </Table>
      </div>

      {/* Pagination */}
      {!isLoading && !isError && filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-3 sm:px-5 sm:py-4 border-t border-slate-200 bg-slate-50/60">
          <p className="text-xs text-slate-500">
            صفحه {safePage.toLocaleString("fa-IR")} از {totalPages.toLocaleString("fa-IR")}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setPage(safePage - 1)}
              className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
            >
              قبلی
            </button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPage(i + 1)}
                className={[
                  "w-9 h-9 sm:w-8 sm:h-8 rounded-lg text-xs font-bold transition-colors",
                  safePage === i + 1
                    ? "bg-emerald-600 text-white shadow"
                    : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-50",
                ].join(" ")}
              >
                {(i + 1).toLocaleString("fa-IR")}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => setPage(safePage + 1)}
              className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
            >
              بعدی
            </button>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setPendingDelete(null)}
          />
          <div
            dir="rtl"
            className="relative z-10 w-full max-w-sm max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-2xl border border-slate-200"
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-red-50 border border-red-200 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M5.07 19H19a2 2 0 001.72-3L13.74 4.99a2 2 0 00-3.48 0l-6.98 12A2 2 0 005.07 19z" />
              </svg>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 text-center">حذف محصول</h3>
            <p className="mt-2 text-sm text-slate-500 text-center leading-6">
              آیا از حذف «{pendingDelete.name}» مطمئن هستید؟ این عملیات قابل بازگشت نیست.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(pendingDelete._id)}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleteMutation.isPending ? "در حال حذف…" : "حذف قطعی"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
