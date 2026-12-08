"use client";

import { Link, NavLink } from "react-router-dom";

const NAV_ITEMS = [
  {
    to: "/admin/administrationPanel/adminHeader/AdminProducts",
    label: "کالاها",
    hint: "مدیریت محصولات",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    ),
  },
  {
    to: "/admin/administrationPanel/adminHeader/priceAndAvailability",
    label: "موجودی و قیمت",
    hint: "ویرایش سریع قیمت‌ها",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    to: "/admin/administrationPanel/adminHeader/ordersTab",
    label: "سفارش‌ها",
    hint: "در انتظار و تحویل‌شده",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
];

/**
 * Admin sidebar.
 * - md and up: static column (always visible).
 * - below md: off-canvas drawer sliding in from the right (RTL), toggled by
 *   the hamburger button in AdministrationPanel's topbar.
 */
export default function AdminSidebar({ open = false, onClose = () => {} }) {
  return (
    <>
      {/* Mobile backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={[
          "fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm transition-opacity md:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        ].join(" ")}
      />
    <aside
      id="admin-sidebar"
      className={[
        "fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col overflow-y-auto bg-slate-900 text-slate-300 shadow-2xl transition-transform duration-200",
        "md:sticky md:top-0 md:z-auto md:h-screen md:w-64 md:max-w-none md:shrink-0 md:translate-x-0 md:shadow-none",
        open ? "translate-x-0" : "translate-x-full",
      ].join(" ")}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-slate-800">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
          <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-1.547l-2.905-1.66a1 1 0 01-.135-.66l.213-3.12a1 1 0 00-.53-.874l-2.4-1.2a1 1 0 00-.898 0l-2.4 1.2a1 1 0 00-.53.874l.213 3.12a1 1 0 01-.135.66l-2.905 1.66a2 2 0 00-1.022 1.547V19a1 1 0 001 1h2.284a1 1 0 00.707-.293l1.096-1.096a1 1 0 01.6-.293l3.39-.424a1 1 0 01.712.146l2.344 1.562a1 1 0 001.542-.915l-.16-2.826z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 8h6M12 5v6" />
          </svg>
        </div>
        <div>
          <p className="text-white font-bold leading-5">داروآنلاین</p>
          <p className="text-[11px] text-slate-400">پنل مدیریت</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن منو"
          className="mr-auto inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-1.5">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          بخش‌ها
        </p>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) =>
              [
                "group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all",
                isActive
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.1)]"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent",
              ].join(" ")
            }
          >
            <span className="shrink-0">{item.icon}</span>
            <span className="flex flex-col text-right">
              <span>{item.label}</span>
              <span className="text-[10px] font-normal text-slate-500 group-hover:text-slate-400">
                {item.hint}
              </span>
            </span>
          </NavLink>
        ))}

        {/* "Back to site" lives in the topbar on desktop; on mobile it moves here */}
        <Link
          to="/"
          onClick={onClose}
          className="sm:hidden flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent"
        >
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          بازگشت به سایت
        </Link>
      </nav>

      {/* Footer user chip */}
      <div className="px-4 py-4 border-t border-slate-800">
        <div className="flex items-center gap-3 rounded-xl bg-slate-800/60 px-3 py-3">
          <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold">
            ن
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">مدیر فروشگاه</p>
            <p className="text-[11px] text-slate-400 truncate">admin@daroo.shop</p>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
}
