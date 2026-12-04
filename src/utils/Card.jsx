"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { addToCart } from "../hooks/redux/cartSlice.js";
import {
  fetchStoreProducts,
  filterAndSortProducts,
  productImageSrc,
  faNumber,
} from "../api/Storefront.js";
import { formatToman } from "../api/Products.js";

const PAGE_SIZE = 8;

/* Single product image with graceful fallback to a letter avatar. */
function ProductImage({ product }) {
  const [failed, setFailed] = useState(false);
  const src = productImageSrc(product);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100">
        <span className="text-4xl font-black text-emerald-600/70">
          {(product.name || "؟").trim().charAt(0)}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
    />
  );
}

function ProductCard({ product, onAddToCart }) {
  const outOfStock = (product.quantity ?? 0) <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link
        to={`/Productdetails/${product._id}`}
        className="relative block h-56 overflow-hidden bg-slate-50"
      >
        <ProductImage product={product} />
        <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-bold text-white">
          {product.categoryName}
        </span>
        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-bold text-white">
            ناموجود
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <Link to={`/Productdetails/${product._id}`} className="block py-1.5">
          <h3 className="truncate text-base font-bold text-slate-800 transition group-hover:text-emerald-600">
            {product.name}
          </h3>
        </Link>
        <span className="text-xs text-slate-500">برند: {product.brand}</span>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <span
            className={`text-base font-black ${
              outOfStock ? "text-slate-500 line-through" : "text-emerald-600"
            }`}
          >
            {formatToman(product.price)}
          </span>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onAddToCart(product)}
            className="min-h-[44px] shrink-0 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-900 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600"
          >
            {outOfStock ? "ناموجود" : "افزودن به سبد"}
          </button>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  Product grid — data comes from the backend via react-query;        */
/*  search / category / price / availability / sort all come from the  */
/*  URL search params (header search box + sidebar filters).           */
/* ------------------------------------------------------------------ */
export default function Pcard() {
  const dispatch = useDispatch();
  const [params] = useSearchParams();
  const filterKey = params.toString();
  const [page, setPage] = useState(1);

  const { isPending, error, data } = useQuery({
    queryKey: ["store-products"],
    queryFn: fetchStoreProducts,
  });

  const filters = useMemo(
    () => ({
      q: params.get("q") || "",
      category: params.get("category") || "",
      min: params.get("min") || "",
      max: params.get("max") || "",
      inStock: params.get("inStock") || "",
      sort: params.get("sort") || "",
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filterKey]
  );

  const results = useMemo(
    () => filterAndSortProducts(data?.products ?? [], filters),
    [data, filters]
  );

  useEffect(() => {
    setPage(1);
  }, [filterKey]);

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = results.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleAddToCart = (product) => {
    dispatch(addToCart(product));
    toast.success(`${product.name} به سبد خرید اضافه شد`);
  };

  const hasActiveFilters =
    filters.q ||
    filters.category ||
    filters.min ||
    filters.max ||
    filters.inStock ||
    filters.sort;

  if (isPending) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <div className="h-56 animate-pulse bg-slate-100" />
            <div className="space-y-2 p-4">
              <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
              <div className="h-8 w-full animate-pulse rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-bold text-rose-600">
        خطا در دریافت محصولات: {error.message}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {data?.demo && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-700">
          بک‌اند در دسترس نیست — محصولات نمونه نمایش داده می‌شوند. با اجرای سرور،
          داده‌های واقعی به‌صورت خودکار جایگزین می‌شود.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {filters.q ? (
            <>
              {faNumber(results.length)} نتیجه برای «{""}
              <span className="font-bold text-slate-700">{filters.q}</span>»
            </>
          ) : (
            <>{faNumber(results.length)} محصول یافت شد</>
          )}
        </p>
        {hasActiveFilters && (
          <Link
            to="/"
            className="text-xs font-bold text-emerald-600 transition hover:text-emerald-700"
          >
            حذف فیلترها
          </Link>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-700">
            محصولی مطابق جستجو و فیلترها پیدا نشد
          </p>
          <p className="mt-1 text-sm text-slate-500">
            عبارت جستجو یا فیلترها را تغییر دهید
          </p>
          {hasActiveFilters && (
            <Link
              to="/"
              className="mt-4 inline-block rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-900 transition hover:bg-emerald-400"
            >
              حذف همه فیلترها
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav
          className="mt-2 flex items-center justify-center gap-3"
          aria-label="صفحه‌بندی محصولات"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage(safePage - 1)}
            className="min-h-[44px] min-w-[44px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:border-emerald-400 disabled:opacity-40"
          >
            قبلی
          </button>
          <span className="text-sm text-slate-500">
            صفحه {faNumber(safePage)} از {faNumber(totalPages)}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage(safePage + 1)}
            className="min-h-[44px] min-w-[44px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:border-emerald-400 disabled:opacity-40"
          >
            بعدی
          </button>
        </nav>
      )}
    </div>
  );
}
