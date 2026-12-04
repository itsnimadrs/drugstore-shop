import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import logo from "../../assets/logo.jpg";

function CartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.76L20.5 8H6.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="19.5" r="1.5" fill="currentColor" />
      <circle cx="17" cy="19.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Header() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");

  const cart = useSelector((state) => state.cart);
  const cartCount = Array.isArray(cart)
    ? cart.reduce((sum, item) => sum + (item?.count ?? 0), 0)
    : 0;

  const onSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : "/");
  };

  return (
    <header
      dir="rtl"
      className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-900/95 backdrop-blur"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 md:flex-nowrap md:gap-6">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-3">
          <img
            src={logo}
            alt="دراگ استور"
            className="h-11 w-11 rounded-xl object-cover ring-1 ring-emerald-500/40"
          />
          <div className="leading-tight">
            <span className="block text-lg font-bold text-white">دراگ استور</span>
            <span className="block text-xs text-slate-400">داروخانه آنلاین</span>
          </div>
        </Link>

        {/* Actions (left side in RTL) */}
        <nav className="order-2 mr-auto flex items-center gap-2 md:order-3">
          <Link
            to="/admin"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:border-emerald-500/60 hover:text-white"
          >
            <UserIcon />
            <span className="hidden sm:inline">ادمین</span>
          </Link>
          <Link
            to="/cart"
            className="relative flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 py-2 text-sm font-medium text-slate-900 transition hover:bg-emerald-400"
          >
            <CartIcon />
            <span className="hidden sm:inline">سبد خرید</span>
            {cartCount > 0 && (
              <span className="absolute -top-2 -left-2 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white ring-2 ring-slate-900">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>
        </nav>

        {/* Search */}
        <form
          onSubmit={onSearch}
          className="order-3 w-full md:order-2 md:max-w-xl md:flex-1"
          role="search"
        >
          <label htmlFor="header-search" className="sr-only">
            جستجو
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">
              <SearchIcon />
            </span>
            <input
              id="header-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی دارو، برند یا دسته‌بندی…"
              className="w-full rounded-xl border border-slate-700 min-h-[48px] bg-slate-800 py-3 pr-10 pl-20 text-sm text-white placeholder-slate-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30"
            />
            <button
              type="submit"
              className="absolute inset-y-1 left-1 min-w-[64px] rounded-lg bg-slate-700 px-4 text-sm text-white transition hover:bg-emerald-500 hover:text-slate-900"
            >
              جستجو
            </button>
          </div>
        </form>
      </div>
    </header>
  );
}
