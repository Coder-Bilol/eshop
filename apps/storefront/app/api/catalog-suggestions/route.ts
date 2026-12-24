import { fetchCatalog, formatCatalogMoney } from "../../../lib/catalog";
import { productDrawing } from "../../../lib/atelier-art";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim().slice(0, 100) || "";
  if (query.length < 2) return Response.json({ suggestions: [] });
  try {
    const catalog = await fetchCatalog({ q: query, limit: "5", page: "1" });
    const categories = catalog.categories.filter(category => `${category.name} ${category.handle}`.toLowerCase().includes(query.toLowerCase())).slice(0,2).map(category => ({ label: category.name, detail: "Category", href: `/?category=${encodeURIComponent(category.handle)}#catalog-browser`, kind: "category" }));
    const products = catalog.products.slice(0,5-categories.length).map(product => ({ label: product.title, detail: `${product.price.min === product.price.max ? "" : "From "}${formatCatalogMoney(product.price.min,product.price.currency_code)}`, href: `/products/${encodeURIComponent(product.handle)}`, kind: "product", thumbnail: productDrawing(product.handle) }));
    return Response.json({ suggestions: [...categories,...products] }, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ suggestions: [] }, { status: 503, headers: { "Cache-Control": "no-store" } }); }
}
