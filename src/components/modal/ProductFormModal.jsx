"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "flowbite-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  createProductRequest,
  fetchCategoriesRequest,
  updateProductRequest,
} from "../../api/Products";

const EMPTY_FORM = {
  name: "",
  brand: "",
  categoryId: "",
  price: "",
  quantity: "",
  description: "",
};

function toForm(product) {
  if (!product) return EMPTY_FORM;
  return {
    name: product.name || "",
    brand: product.brand || "",
    categoryId: product.categoryId || "",
    price: product.price ?? "",
    quantity: product.quantity ?? "",
    description: product.description || "",
  };
}

export default function ProductFormModal({ open, product, onClose }) {
  const isEdit = Boolean(product);
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [files, setFiles] = useState([]);

  const { data: categoriesData } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: fetchCategoriesRequest,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
  const categories = categoriesData?.categories ?? [];

  useEffect(() => {
    if (open) {
      setForm(toForm(product));
      setFiles([]);
      setErrors({});
    }
  }, [open, product]);

  const mutation = useMutation({
    mutationFn: (payload) =>
      isEdit ? updateProductRequest(product._id, payload) : createProductRequest(payload),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      toast.success(result?.message || "ذخیره شد", { duration: 2500 });
      onClose();
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message || "ذخیره‌سازی انجام نشد — دوباره تلاش کنید";
      toast.error(message, { duration: 3000 });
    },
  });

  const previewNames = useMemo(() => Array.from(files || []).map((f) => f.name), [files]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "نام محصول الزامی است";
    if (!form.brand.trim()) next.brand = "برند محصول الزامی است";
    if (!form.categoryId) next.categoryId = "انتخاب دسته‌بندی الزامی است";
    if (form.price === "" || Number(form.price) < 0) next.price = "قیمت معتبر وارد کنید";
    if (form.quantity === "" || Number(form.quantity) < 0) next.quantity = "موجودی معتبر وارد کنید";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    mutation.mutate({
      name: form.name.trim(),
      brand: form.brand.trim(),
      category: form.categoryId,
      price: Number(form.price),
      quantity: Number(form.quantity),
      description: form.description.trim(),
      images: Array.from(files || []),
    });
  };

  const inputClass = (key) =>
    [
      "mt-1 block w-full rounded-xl border px-3 py-2.5 text-sm text-slate-800 transition",
      errors[key]
        ? "border-red-300 bg-red-50 focus:ring-2 focus:ring-red-200 focus:border-red-400"
        : "border-slate-300 bg-white focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400",
    ].join(" ");

  const labelClass = "block text-xs font-bold text-slate-600";

  return (
    <Modal
      show={open}
      size="2xl"
      dir="rtl"
      onClose={() => {
        if (!mutation.isPending) onClose();
      }}
      className="font-[inherit]"
    >
      <Modal.Header className="border-b border-slate-200 p-4 pb-3 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={[
              "w-10 h-10 shrink-0 rounded-xl flex items-center justify-center border",
              isEdit
                ? "bg-sky-50 border-sky-200 text-sky-600"
                : "bg-emerald-50 border-emerald-200 text-emerald-600",
            ].join(" ")}
          >
            {isEdit ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-base sm:text-lg font-extrabold text-slate-900">
              {isEdit ? `ویرایش «${product?.name}»` : "افزودن کالای جدید"}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {isEdit ? "اطلاعات محصول را به‌روزرسانی کنید" : "مشخصات محصول جدید را تکمیل کنید"}
            </p>
          </div>
        </div>
      </Modal.Header>

      <Modal.Body className="p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>نام محصول *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder="مثلاً استامینوفن ۳۲۵"
                className={inputClass("name")}
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>
            <div>
              <label className={labelClass}>برند *</label>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => setField("brand", e.target.value)}
                placeholder="مثلاً جالینوس"
                className={inputClass("brand")}
              />
              {errors.brand && <p className="mt-1 text-xs text-red-600">{errors.brand}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>دسته‌بندی *</label>
              <select
                value={form.categoryId}
                onChange={(e) => setField("categoryId", e.target.value)}
                className={inputClass("categoryId")}
              >
                <option value="">انتخاب کنید…</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && <p className="mt-1 text-xs text-red-600">{errors.categoryId}</p>}
            </div>
            <div>
              <label className={labelClass}>قیمت (تومان) *</label>
              <input
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setField("price", e.target.value)}
                placeholder="45000"
                className={inputClass("price")}
              />
              {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price}</p>}
            </div>
            <div>
              <label className={labelClass}>موجودی (عدد) *</label>
              <input
                type="number"
                min="0"
                value={form.quantity}
                onChange={(e) => setField("quantity", e.target.value)}
                placeholder="120"
                className={inputClass("quantity")}
              />
              {errors.quantity && <p className="mt-1 text-xs text-red-600">{errors.quantity}</p>}
            </div>
          </div>

          <div>
            <label className={labelClass}>مشخصات محصول</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              placeholder="توضیح کوتاه درباره محصول، مقدار مصرف و بسته‌بندی…"
              className={inputClass("description")}
            />
          </div>

          <div>
            <label className={labelClass}>تصاویر محصول (JPG / PNG — چندتایی مجاز است)</label>
            <input
              type="file"
              multiple
              accept=".png,.jpg,.jpeg"
              onChange={(e) => setFiles(e.target.files)}
              className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-600 file:ml-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-4 file:py-2 file:text-xs file:font-bold file:text-white hover:file:bg-emerald-700"
            />
            {previewNames.length > 0 && (
              <p className="mt-2 text-xs text-emerald-700">
                {previewNames.length.toLocaleString("fa-IR")} تصویر انتخاب شد: {previewNames.join("، ")}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={mutation.isPending}
              className="min-h-[44px] w-full sm:w-auto rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className={[
                "inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold text-white shadow transition-colors disabled:opacity-60",
                isEdit ? "bg-sky-600 hover:bg-sky-700" : "bg-emerald-600 hover:bg-emerald-700",
              ].join(" ")}
            >
              {mutation.isPending && (
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              )}
              {mutation.isPending ? "در حال ذخیره…" : isEdit ? "ذخیره تغییرات" : "افزودن محصول"}
            </button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
}
