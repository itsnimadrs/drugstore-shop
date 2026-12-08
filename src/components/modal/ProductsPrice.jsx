import React from "react";
import DataTable from "react-data-table-component";

function ProductsPrice() {
  const columns = [
    {
      name: "کالا",
      selector: (row) => row.product,
      sortable: true,
    },
    {
      name: "قیمت",
      selector: (row) => row.price,
      sortable: true,
    },
    {
      name: "موجودی",
      selector: (row) => row.inventory,
      sortable: true,
    },
  ];

  const data = [
    { id: 1, product: "محصول 1", price: "100,000 تومان", inventory: 10 },
    { id: 2, product: "محصول 2", price: "150,000 تومان", inventory: 15 },
    { id: 3, product: "محصول 3", price: "200,000 تومان", inventory: 20 },
  ];

  return (
    <div>
      <div className="w-full flex justify-end items-end py-4 pl-4 sm:pl-10">
        <button className="w-full sm:w-[150px] text-white min-h-[44px] sm:h-[50px] bg-green-500">
          ذخیره
        </button>
      </div>
      <div className="w-full overflow-x-auto">
      <DataTable
        title="جدول محصولات"
        columns={columns}
        data={data}
        pagination
      />
      </div>
    </div>
  );
}

export default ProductsPrice;
