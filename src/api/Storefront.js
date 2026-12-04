import {
  fetchProductsRequest,
  fetchCategoriesRequest,
  formatToman,
} from "./Products.js";

export { fetchProductsRequest as fetchStoreProducts };
export { fetchCategoriesRequest as fetchStoreCategories };
export { formatToman };

export const PRODUCT_IMAGE_HOST =
  "http://localhost:8000/images/products/images/";

/* ------------------------------------------------------------------ */
/*  Helpers shared by the storefront (home page)                       */
/* ------------------------------------------------------------------ */

/** Normalize Arabic/Persian look-alikes so search works for both keyboards. */
export function normalizePersian(text) {
  return String(text ?? "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .trim()
    .toLowerCase();
}

/** Build the absolute URL for a product image (backend host or fallback). */
export function productImageSrc(product) {
  const images = Array.isArray(product?.images) ? product.images : [];
  const first = images.find(Boolean);
  if (!first) return null;
  const asString = String(first);
  if (/^https?:\/\//i.test(asString)) return asString;
  return `${PRODUCT_IMAGE_HOST}${asString}`;
}

/** Match a product against a category id — supports real API shape and demo seed. */
export function productMatchesCategory(product, categoryId) {
  if (!categoryId) return true;
  return (
    product?.categoryId === categoryId ||
    product?.category === categoryId ||
    product?.categoryName === categoryId
  );
}

/**
 * Search + filter + sort engine for the storefront.
 * Runs over products already fetched from the backend (or the demo seed),
 * so it works no matter which query params the API itself supports.
 */
export function filterAndSortProducts(products, filters = {}) {
  const list = Array.isArray(products) ? [...products] : [];
  const q = normalizePersian(filters.q);
  const min = Number(filters.min) || 0;
  const max = Number(filters.max) || 0;

  const filtered = list.filter((product) => {
    if (q) {
      const haystack = normalizePersian(
        `${product.name} ${product.brand} ${product.categoryName}`
      );
      if (!haystack.includes(q)) return false;
    }
    if (filters.category && !productMatchesCategory(product, filters.category)) {
      return false;
    }
    if (min > 0 && product.price < min) return false;
    if (max > 0 && product.price > max) return false;
    if (filters.inStock === "1" && (product.quantity ?? 0) <= 0) return false;
    return true;
  });

  if (filters.sort === "cheap") filtered.sort((a, b) => a.price - b.price);
  else if (filters.sort === "expensive") filtered.sort((a, b) => b.price - a.price);
  else if (filters.sort === "stock")
    filtered.sort((a, b) => (b.quantity ?? 0) - (a.quantity ?? 0));

  return filtered;
}

/** Persian-digit number formatting (fa-IR). */
export function faNumber(value) {
  try {
    return new Intl.NumberFormat("fa-IR").format(value ?? 0);
  } catch {
    return String(value ?? 0);
  }
}
