import axios from "axios";

export const BASE_URL = "http://localhost:8000/api";
export const PRODUCTS_URL = `${BASE_URL}/products`;
export const CATEGORIES_URL = `${BASE_URL}/categories`;
export const SUBCATEGORIES_URL = `${BASE_URL}/subcategories`;
export const PRODUCT_IMAGES_URL = "http://localhost:8000/images/products/images/";

/* ------------------------------------------------------------------ */
/*  Token helpers                                                      */
/* ------------------------------------------------------------------ */

export function getAccessToken() {
  try {
    return (
      localStorage.getItem("accessToken") ||
      localStorage.getItem("token") ||
      ""
    );
  } catch {
    return "";
  }
}

function authHeaders(json = true) {
  const token = getAccessToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers["Content-Type"] = "application/json";
  return headers;
}

/* ------------------------------------------------------------------ */
/*  Demo mode — activates automatically when the backend is offline.   */
/*  Lets you preview and test the whole admin table UI (add / edit /   */
/*  delete) without running the API server.                            */
/* ------------------------------------------------------------------ */

const DEMO_STORAGE_KEY = "drugstore-admin-demo-products";

export const DEMO_CATEGORIES = [
  { _id: "cat-pain", name: "مسکن‌ها" },
  { _id: "cat-vitamin", name: "ویتامین‌ها" },
  { _id: "cat-supplement", name: "مکمل‌ها" },
  { _id: "cat-skin", name: "مراقبت پوست" },
  { _id: "cat-hair", name: "مراقبت مو" },
  { _id: "cat-hygiene", name: "بهداشتی" },
];

const DEMO_SEED = [
  { _id: "demo-1", name: "استامینوفن کدئین ۳۲۵", brand: "جالینوس", category: "cat-pain", price: 45000, quantity: 120, description: "قرص مسکن و ضدتب مناسب بزرگسالان، بسته ۲۰ عددی." },
  { _id: "demo-2", name: "بروفن ۴۰۰ میلی‌گرم", brand: "ابوریحان", category: "cat-pain", price: 62000, quantity: 85, description: "ضدالتهاب غیراستروئیدی برای دردهای عضلانی و مفصلی." },
  { _id: "demo-3", name: "ویتامین C ۱۰۰۰ جوشان", brand: "یوروویتال", category: "cat-vitamin", price: 98000, quantity: 40, description: "قرص جوشان ویتامین C با طعم پرتقال، ۲۰ قرص." },
  { _id: "demo-4", name: "ویتامین D3 ۵۰۰۰۰ واحد", brand: "زهراوی", category: "cat-vitamin", price: 120000, quantity: 0, description: "قرص نرم ماهانه ویتامین D3 برای جلوگیری از کمبود ویتامین D." },
  { _id: "demo-5", name: "کپسول امگا ۳ مدیترانه", brand: "سلامت‌نو", category: "cat-supplement", price: 210000, quantity: 55, description: "روغن ماهی خالص با ۱۰۰۰ میلی‌گرم EPA و DHA." },
  { _id: "demo-6", name: "قرص آهن + فولیک اسید", brand: "داروگزاری", category: "cat-supplement", price: 38000, quantity: 210, description: "مکمل غذایی مناسب دوران بارداری و کم‌خونی." },
  { _id: "demo-7", name: "کرم آبرسان هیالورونیک", brand: "درماتیک", category: "cat-skin", price: 345000, quantity: 18, description: "آبرسان قوی با هیالورونیک اسید سه‌مولکولی." },
  { _id: "demo-8", name: "ضدآفتاب SPF50 بی‌رنگ", brand: "سینره", category: "cat-skin", price: 290000, quantity: 0, description: "محافظت وسیع UVA/UVB مناسب پوست‌های چرب." },
  { _id: "demo-9", name: "شامپو ضدشوره تار", brand: "کلیر", category: "cat-hair", price: 156000, quantity: 64, description: "کاهش شوره سر و خارش با عصاره تار و پنتنول." },
  { _id: "demo-10", name: "ژل ضدعفونی کننده دست", brand: "پادتن", category: "cat-hygiene", price: 29000, quantity: 300, description: "ژل ضدعفونی با الکل ۷۰٪ بدون نیاز به آبکشی." },
];

function readDemoProducts() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length >= 0) return parsed;
    }
  } catch {
    /* corrupted storage → fall through to seed */
  }
  return DEMO_SEED.map((item) => ({ ...item }));
}

function writeDemoProducts(list) {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable (private mode) — keep in-memory only */
  }
}

function demoCategoryName(category) {
  const cat = DEMO_CATEGORIES.find((c) => c._id === category || c.name === category);
  return cat ? cat.name : "دسته‌بندی نشده";
}

function normalizeDemoProduct(raw) {
  return {
    ...raw,
    categoryName: demoCategoryName(raw.category),
    images: Array.isArray(raw.images) ? raw.images : [],
  };
}

function isNetworkError(error) {
  // No HTTP response at all → server is unreachable (demo mode).
  return !error || !error.response;
}

/* ------------------------------------------------------------------ */
/*  Normalizer — maps the raw API document to a stable UI shape        */
/* ------------------------------------------------------------------ */

function pickName(entity) {
  if (!entity) return "";
  if (typeof entity === "string") return entity;
  return entity.name || entity.title || "";
}

function normalizeProduct(raw, index) {
  const category = raw?.category;
  return {
    _id: raw?._id || raw?.id || `row-${index}`,
    name: raw?.name || raw?.title || "بدون نام",
    brand: raw?.brand || "—",
    description: raw?.description || "",
    price: Number(raw?.price) || 0,
    quantity: Number(raw?.quantity ?? raw?.count ?? raw?.stock ?? 0),
    images: Array.isArray(raw?.images) ? raw.images : [],
    categoryName: pickName(category) || pickName(raw?.subcategory) || "دسته‌بندی نشده",
    categoryId: typeof category === "object" ? category?._id : category || "",
  };
}

/* ------------------------------------------------------------------ */
/*  CRUD requests — real backend first, demo fallback on network error */
/* ------------------------------------------------------------------ */

export async function fetchProductsRequest() {
  try {
    const { data } = await axios.get(PRODUCTS_URL, { timeout: 6000 });
    const list = data?.data?.products ?? data?.products ?? [];
    const products = Array.isArray(list) ? list : [];
    return {
      products: products.map(normalizeProduct),
      count: data?.data?.count ?? products.length,
      demo: false,
      message: "محصولات از سرور بارگذاری شد",
    };
  } catch (error) {
    if (!isNetworkError(error)) {
      throw error;
    }
    // Backend not running → demo mode
    const products = readDemoProducts().map(normalizeDemoProduct);
    return {
      products,
      count: products.length,
      demo: true,
      message: "بک‌اند در دسترس نیست — حالت نمایشی فعال شد",
    };
  }
}

export async function createProductRequest(payload) {
  try {
    const formData = toFormData(payload);
    const { data } = await axios.post(PRODUCTS_URL, formData, {
      timeout: 8000,
      headers: { ...authHeaders(false), "Content-Type": "multipart/form-data" },
    });
    const created = data?.data?.product ?? data?.product ?? null;
    return {
      product: created ? normalizeProduct(created) : null,
      demo: false,
      message: "محصول با موفقیت اضافه شد",
    };
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    // Demo mode create
    const list = readDemoProducts();
    const product = {
      ...payload,
      _id: `demo-${Date.now()}`,
      images: [],
    };
    list.unshift(product);
    writeDemoProducts(list);
    return {
      product: normalizeDemoProduct(product),
      demo: true,
      message: "در حالت نمایشی اضافه شد (بک‌اند قطع است)",
    };
  }
}

export async function updateProductRequest(id, payload) {
  try {
    const hasFiles = Array.isArray(payload.images) && payload.images.length > 0;
    const body = hasFiles ? toFormData(payload) : JSON.stringify(payload);
    const { data } = await axios({
      method: "patch",
      url: `${PRODUCTS_URL}/${id}`,
      data: body,
      timeout: 8000,
      headers: hasFiles
        ? { ...authHeaders(false), "Content-Type": "multipart/form-data" }
        : authHeaders(true),
    });
    const updated = data?.data?.product ?? data?.product ?? null;
    return {
      product: updated ? normalizeProduct(updated) : null,
      demo: false,
      message: "تغییرات محصول ذخیره شد",
    };
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    // Demo mode update
    const list = readDemoProducts();
    const index = list.findIndex((item) => item._id === id);
    if (index >= 0) {
      list[index] = { ...list[index], ...payload, _id: id };
      writeDemoProducts(list);
    }
    return {
      product: index >= 0 ? normalizeDemoProduct(list[index]) : null,
      demo: true,
      message: "در حالت نمایشی ویرایش شد (بک‌اند قطع است)",
    };
  }
}

export async function deleteProductRequest(id) {
  try {
    await axios.delete(`${PRODUCTS_URL}/${id}`, {
      timeout: 8000,
      headers: authHeaders(true),
    });
    return { id, demo: false, message: "محصول حذف شد" };
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    // Demo mode delete
    const list = readDemoProducts().filter((item) => item._id !== id);
    writeDemoProducts(list);
    return { id, demo: true, message: "در حالت نمایشی حذف شد (بک‌اند قطع است)" };
  }
}

export async function fetchCategoriesRequest() {
  try {
    const { data } = await axios.get(CATEGORIES_URL, { timeout: 6000 });
    const list = data?.data?.categories ?? data?.categories ?? [];
    return { categories: Array.isArray(list) ? list : [], demo: false };
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    return { categories: DEMO_CATEGORIES, demo: true };
  }
}

/* ------------------------------------------------------------------ */

function toFormData(payload) {
  const formData = new FormData();
  Object.entries(payload || {}).forEach(([key, value]) => {
    if (key === "images") {
      (value || []).forEach((file) => {
        if (file instanceof File) formData.append("images", file);
      });
    } else if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });
  return formData;
}

export function formatToman(value) {
  try {
    return `${new Intl.NumberFormat("fa-IR").format(Number(value) || 0)} تومان`;
  } catch {
    return `${value} تومان`;
  }
}

/* Paged list used by features/product/Product-Slice (Price & Availability table) */
export const PagedProductsRequest = async (params) => {
  try {
    const response = await axios.get(`${PRODUCTS_URL}?${params ?? ""}`);
    const allData = response.data;
    return {
      products: allData.data.products,
      count: allData.length,
    };
  } catch (error) {
    return {
      error: true,
      message: error.message,
    };
  }
};
