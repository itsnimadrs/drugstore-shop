"use client";

import AdministrationPanel from "./AdministrationPanel";
import PriceAvailabilityTable from "./Price&AvailabilityTable";

export default function PriceAndAvailabilitys() {
  return (
    <AdministrationPanel
      title="موجودی و قیمت"
      subtitle="ویرایش سریع قیمت و موجودی کالاها"
    >
      <PriceAvailabilityTable />
    </AdministrationPanel>
  );
}
