"use client";

import React from "react";
import { Breadcrumb } from "flowbite-react";
import Sidebar from "../components/Widget/Sidebar";
import Pcard from "../utils/Card.jsx";

/* Home page shell: breadcrumb + sticky filter sidebar + product grid. */
export default function Main() {
  return (
    <main dir="rtl" className="mx-auto w-full max-w-7xl px-4 py-6">
      <Breadcrumb aria-label="مسیر صفحه">
        <Breadcrumb.Item href="/">خانه</Breadcrumb.Item>
        <Breadcrumb.Item>فروشگاه</Breadcrumb.Item>
      </Breadcrumb>

      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[280px,1fr]">
        <aside className="order-2 lg:order-1 lg:sticky lg:top-24">
          <Sidebar />
        </aside>
        <section className="order-1 min-w-0 lg:order-2">
          <Pcard />
        </section>
      </div>
    </main>
  );
}
