"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import {
  fetchStoreCategories,
  fetchStoreProducts,
  productMatchesCategory,
  faNumber,
} from "../../api/Storefront.js";

const PRICE_RANGES = [
  { key: "all", label: "همه قیمت‌ها", min: "", max: "" },
  { key: "lt50", label: "تا ۵۰ هزار تومان", min: "", max: "50000" },
  { key: "50to150", label: "۵۰ تا ۱۵۰ هزار تومان", min: "50000", max: "150000" },
  { key: "gt150", label: "بالای ۱۵۰ هزار تومان", min: "150000", max: "" },
];

const SORT_OPTIONS = [
  { value: "", label: "پیش‌فرض" },
  { value: "cheap", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "stock", label: "بیشترین موجودی" },
];

const itemClass = (active) =>
  `flex min-h-[44px] w-full items-center justify-between rounded-lg border px-3 py-2 text-sm transition ${
    active
      ? "border-emerald-500 bg-emerald-50 font-bold text-emerald-700"
      : "border-slate-200 text-slate-600 hover:border-slate-300"
  }`;

export default function Sidebar() {
  const [params, setParams] = useSearchParams();

  const categoriesQuery = useQuery({
    queryKey: ["store-categories"],
    queryFn: fetchStoreCategories,
  });
  const productsQuery = useQuery({
    queryKey: ["store-products"],
    queryFn: fetchStoreProducts,
  });

  const categories = categoriesQuery.data?.categories ?? [];
  const products = productsQuery.data?.products ?? [];

  const current = {
    category: params.get("category") || "",
    min: params.get("min") || "",
    max: params.get("max") || "",
    inStock: params.get("inStock") || "",
    sort: params.get("sort") || "",
  };

  const updateParams = (entries) => {
    const next = new URLSearchParams(params);
    Object.entries(entries).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    next.delete("page");
    setParams(next, { replace: true });
  };

  const clearFilters = () => {
    const next = new URLSearchParams(params);
    ["category", "min", "max", "inStock", "sort", "page"].forEach((key) =>
      next.delete(key)
    );
    setParams(next, { replace: true });
  };

  const activePrice = PRICE_RANGES.find(
    (range) => range.min === current.min && range.max === current.max
  );
  const hasFilters =
    current.category ||
    current.min ||
    current.max ||
    current.inStock ||
    current.sort;

  const countFor = (categoryId) =>
    products.filter((product) => productMatchesCategory(product, categoryId)).length;

  return (
    <div
      dir="rtl"
      className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      {/* Categories — fetched from the backend (demo fallback when offline) */}
      <section>
        <h3 className="mb-3 text-sm font-bold text-slate-800">دسته‌بندی‌ها</h3>
        {categoriesQuery.isPending ? (
          <div className="space-y-2">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="h-8 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : (
          <ul className="space-y-1">
            <li>
              <button
                type="button"
                onClick={() => updateParams({ category: "" })}
                className={itemClass(!current.category)}
              >
                <span>همه محصولات</span>
                <span className="text-xs text-slate-500">
                  {faNumber(products.length)}
                </span>
              </button>
            </li>
            {categories.map((category) => {
              const isActive = current.category === category._id;
              return (
                <li key={category._id}>
                  <button
                    type="button"
                    onClick={() =>
                      updateParams({ category: isActive ? "" : category._id })
                    }
                    className={itemClass(isActive)}
                  >
                    <span>{category.name}</span>
                    <span className="text-xs text-slate-500">
                      {faNumber(countFor(category._id))}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {categoriesQuery.data?.demo && (
          <p className="mt-2 text-xs leading-5 text-amber-800">
            حالت نمایشی — بک‌اند در دسترس نیست
          </p>
        )}
      </section>

      {/* Price ranges */}
      <section className="border-t border-slate-100 pt-4">
        <h3 className="mb-3 text-sm font-bold text-slate-800">محدوده قیمت</h3>
        <div className="flex flex-wrap gap-2">
          {PRICE_RANGES.map((range) => {
            const isActive = activePrice?.key === range.key;
            return (
              <button
                key={range.key}
                type="button"
                onClick={() => updateParams({ min: range.min, max: range.max })}
                className={`min-h-[44px] rounded-full border px-3 py-2 text-xs transition ${
                  isActive
                    ? "border-emerald-500 bg-emerald-50 font-bold text-emerald-700"
                    : "border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Availability */}
      <section className="border-t border-slate-100 pt-4">
        <h3 className="mb-3 text-sm font-bold text-slate-800">موجودی</h3>
        <button
          type="button"
          onClick={() =>
            updateParams({ inStock: current.inStock ? "" : "1" })
          }
          className={itemClass(Boolean(current.inStock))}
        >
          <span>فقط کالاهای موجود</span>
          <span
            className={`flex h-5 w-9 items-center rounded-full px-0.5 transition ${
              current.inStock
                ? "justify-start bg-emerald-500"
                : "justify-end bg-slate-300"
            }`}
          >
            <span className="h-4 w-4 rounded-full bg-white shadow" />
          </span>
        </button>
      </section>

      {/* Sorting */}
      <section className="border-t border-slate-100 pt-4">
        <h3 className="mb-3 text-sm font-bold text-slate-800">ترتیب نمایش</h3>
        <select
          value={current.sort}
          onChange={(event) => updateParams({ sort: event.target.value })}
          className="min-h-[44px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </section>

      {hasFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="min-h-[44px] rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-100"
        >
          حذف همه فیلترها
        </button>
      )}
    </div>
  );
}
