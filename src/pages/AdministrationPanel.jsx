"use client";

import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "../components/AdminHeaders";

/**
 * Full admin chrome: RTL sidebar + topbar + content area.
 * Can be used in two ways:
 *   1. As a wrapper:  <AdministrationPanel title="..." actions={...}>{content}</AdministrationPanel>
 *   2. As a plain route element: <AdministrationPanel />  (renders <Outlet />)
 */
export default function AdministrationPanel({ children, title, subtitle, actions }) {
  // Off-canvas sidebar state (only matters below the md breakpoint).
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Close the drawer on route change and on Escape.
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setSidebarOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

  return (
    <div dir="rtl" className="min-h-screen bg-slate-100 flex text-slate-800">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 md:gap-4 md:px-6 md:py-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="باز کردن منو"
              aria-controls="admin-sidebar"
              aria-expanded={sidebarOpen}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 md:hidden"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="min-w-0">
              <h1 className="text-lg md:text-xl font-extrabold text-slate-900 truncate">
                {title || "پنل مدیریت فروشگاه"}
              </h1>
              <p className="text-xs md:text-sm text-slate-500 mt-1 truncate">
                {subtitle || "مدیریت محصولات، موجودی و سفارش‌های داروآنلاین"}
              </p>
            </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {actions}
              <Link
                to="/"
                className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-emerald-600 hover:border-emerald-300 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                بازگشت به سایت
              </Link>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 min-w-0 p-3 sm:p-4 md:p-6">{children ?? <Outlet />}</main>

        <footer className="px-4 md:px-6 py-4 text-xs text-slate-400 border-t border-slate-200">
          پنل مدیریت داروآنلاین · نسخه ۱.۱.۰
        </footer>
      </div>
    </div>
  );
}
