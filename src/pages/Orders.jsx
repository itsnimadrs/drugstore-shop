"use client";

import AdministrationPanel from "./AdministrationPanel";
import { Tabs } from "flowbite-react";
import DeliveredOrder from "./DeliveredOrder.tsx";
import WaitingOrder from "./WaitingOrder.tsx";

export default function OrdersTab() {
  return (
    <AdministrationPanel
      title="مدیریت سفارش‌ها"
      subtitle="پیگیری سفارش‌های در انتظار ارسال و تحویل‌شده"
    >
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden p-2 [&_[role=tablist]]:flex-nowrap [&_[role=tablist]]:overflow-x-auto [&_[role=tab]]:whitespace-nowrap">
        <Tabs aria-label="Default tabs" style="default">
          <Tabs.Item active title="سفارش‌های تحویل داده شده">
            <DeliveredOrder />
          </Tabs.Item>
          <Tabs.Item title="سفارش‌های در انتظار ارسال">
            <WaitingOrder />
          </Tabs.Item>
        </Tabs>
      </div>
    </AdministrationPanel>
  );
}
