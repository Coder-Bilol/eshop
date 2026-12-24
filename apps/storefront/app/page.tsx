import {
  CATALOG_FILTERS,
  type CatalogFilterKey,
  type CatalogResponse,
  type CatalogSearchParams,
  buildCatalogHref,
  catalogProductVariantSummary,
  fetchCatalog,
  formatCatalogMoney,
  formatCatalogValue,
  readSearchParam,
  selectedCatalogFilters,
} from "../lib/catalog";
import { WishlistToggle } from "../components/wishlist-toggle";
import { RoomPlate } from "../components/room-plate";
import { productDrawing } from "../lib/atelier-art";

export const dynamic = "force-dynamic";

type HomePageProps = {
  searchParams?: Promise<CatalogSearchParams>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedSearchParams = (await searchParams) || {};
  let catalog: CatalogResponse | null = null;
  let errorMessage: string | null = null;

  try {
    catalog = await fetchCatalog(resolvedSearchParams);
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Catalog data is unavailable.";
  }

  const exploring=Object.entries(resolvedSearchParams).some(([key,value])=>key!=="limit" && Boolean(value) && !(key==="page" && value==="1"));
  const chosen=catalog?selectedCatalogFilters(catalog):[];
  return <main className="catalogShell atelierHome">
    {!exploring && <section className="roomOpening" aria-labelledby="room-title"><div className="roomIntro"><div className="roomKicker"><i aria-hidden="true"/>The window edit</div><h1 id="room-title">Frame <br/>the light.</h1><p>Rods, rails and fittings for the place you call home.</p><a className="roomAction" href="#catalog-browser">Shop the collection <span aria-hidden="true">↓</span></a></div><RoomPlate/></section>}
    <section id="catalog-browser" className="collectionBlock" aria-labelledby="collection-title">
      <header className="collectionHeading"><div><p>{exploring?"Browse the catalog":"The collection"}</p>{exploring?<h1 id="collection-title">{catalog?.filters.selected.q?"Search results":"Home goods"}</h1>:<h2 id="collection-title">Everyday fittings.</h2>}</div>{catalog&&<span className="collectionCount">{catalog.pagination.total} {catalog.pagination.total===1?"item":"items"}</span>}</header>
      {errorMessage&&<section className="catalogState" role="status"><h2>Catalog is not available</h2><p>We couldn’t load the collection. <a href="/">Try again</a>.</p><details><summary>More information</summary><p>{errorMessage}</p></details></section>}
      {catalog&&<div className="collectionBrowser" aria-label="Catalog browser"><div className="collectionTools"><nav className="collectionNav" aria-label="Categories"><a aria-current={!catalog.filters.selected.category?"page":undefined} href={buildCatalogHref(resolvedSearchParams,{category:null,page:"1"})+"#catalog-browser"}>All items</a>{catalog.categories.map(category=><a key={category.handle} aria-current={catalog.filters.selected.category===category.handle?"page":undefined} href={buildCatalogHref(resolvedSearchParams,{category:category.handle,page:"1"})+"#catalog-browser"}>{category.name}</a>)}</nav><details className="filterDrawer"><summary>☷ Filters {chosen.length>0&&<span>({chosen.length})</span>}</summary><CatalogFiltersForm catalog={catalog} searchParams={resolvedSearchParams}/></details></div>{chosen.length>0&&<SelectedState catalog={catalog} searchParams={resolvedSearchParams}/>}<ProductResults catalog={catalog} searchParams={resolvedSearchParams}/></div>}
    </section>
    {!exploring&&catalog&&catalog.filters.available.material.length>0&&<section className="materialIndex" aria-labelledby="materials-title"><h2 id="materials-title">Shop by material.</h2><nav aria-label="Available materials">{catalog.filters.available.material.map(material=><a key={material} href={buildCatalogHref({}, {material,page:"1"})+"#catalog-browser"}><i aria-hidden="true" data-material={material}/><span>{formatCatalogValue(material)}</span><b aria-hidden="true">↗</b></a>)}</nav></section>}
    {!exploring&&<section className="fittingNotes" id="fitting-notes" aria-labelledby="notes-title"><div><p className="notesLabel">Before you order</p><h2 id="notes-title">Find your fit.</h2><p>A few measurements help narrow the collection to the right piece.</p></div><div className="fittingQuestions"><details><summary>How do I choose a length?<span aria-hidden="true">+</span></summary><p>Measure the full span you want to cover, not just the glass. Compare it with the fixed length or adjustment range shown on the product page.</p></details><details><summary>Wall or ceiling mounting?<span aria-hidden="true">+</span></summary><p>Choose the surface where the fittings will sit. Use the Mounting filter to see wall rods or ceiling tracks, then check the selected variant.</p></details><details><summary>Do I need an account to browse?<span aria-hidden="true">+</span></summary><p>No. Explore the collection, choose a finish and build your cart as a guest. You'll be asked to sign in before checkout.</p></details></div></section>}
    <footer className="atelierFoot"><a href="/" aria-label="Eshop home">Eshop<span>.</span></a><p>Objects for the home</p><nav aria-label="Footer"><a href="/#catalog-browser">Collection</a><a href="/wishlist">Wishlist</a><a href="/cart">Cart</a></nav></footer>
  </main>;
}

function CatalogFiltersForm({
  catalog,
  searchParams,
}: {
  catalog: CatalogResponse;
  searchParams: CatalogSearchParams;
}) {
  const selected = catalog.filters.selected;

  return (
    <form className="catalogFilters" method="get" action="/#catalog-browser">
      {selected.category ? (
        <input type="hidden" name="category" value={selected.category} />
      ) : null}
      <input type="hidden" name="page" value="1" />
      <input
        type="hidden"
        name="limit"
        value={readSearchParam(searchParams, "limit") || String(catalog.pagination.limit)}
      />

      <label className="field wideField">
        <span>Search</span>
        <input
          name="q"
          type="search"
          defaultValue={selected.q || ""}
          placeholder="Curtain rod or hook"
        />
      </label>

      <div className="priceFields">
        <label className="field">
          <span>Min price (kopecks)</span>
          <input
            name="price_min"
            type="number"
            min="0"
            step="1"
            defaultValue={selected.price_min ?? ""}
            placeholder={
              catalog.filters.available.price.min === null
                ? ""
                : String(catalog.filters.available.price.min)
            }
          />
        </label>
        <label className="field">
          <span>Max price (kopecks)</span>
          <input
            name="price_max"
            type="number"
            min="0"
            step="1"
            defaultValue={selected.price_max ?? ""}
            placeholder={
              catalog.filters.available.price.max === null
                ? ""
                : String(catalog.filters.available.price.max)
            }
          />
        </label>
      </div>

      {CATALOG_FILTERS.map((filter) => (
        <FilterSelect
          key={filter.key}
          catalog={catalog}
          filterKey={filter.key}
          label={filter.label}
        />
      ))}

      <div className="filterActions">
        <button type="submit">Apply</button>
        <a href="/">Reset</a>
      </div>
    </form>
  );
}

function FilterSelect({
  catalog,
  filterKey,
  label,
}: {
  catalog: CatalogResponse;
  filterKey: CatalogFilterKey;
  label: string;
}) {
  const values = catalog.filters.available[filterKey];
  const selected = catalog.filters.selected[filterKey] || "";

  return (
    <label className="field">
      <span>{label}</span>
      <select name={filterKey} defaultValue={selected}>
        <option value="">Any</option>
        {values.map((value) => (
          <option key={value} value={value}>
            {formatCatalogValue(value)}
          </option>
        ))}
      </select>
    </label>
  );
}

function SelectedState({
  catalog,
  searchParams,
}: {
  catalog: CatalogResponse;
  searchParams: CatalogSearchParams;
}) {
  const selected = selectedCatalogFilters(catalog);

  return (
    <section className="selectedState" aria-label="Selected filters">
      <div>
        <h2>Results</h2>
        <p>
          Page {catalog.pagination.page} of {Math.max(catalog.pagination.total_pages, 1)}
        </p>
      </div>
      {selected.length > 0 ? (
        <ul className="selectedList">
          {selected.map((item) => (
            <li key={`${item.label}:${item.value}`}>
              <span>{item.label}</span>
              {item.value}
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">No filters selected</p>
      )}

    </section>
  );
}

function ProductResults({
  catalog,
  searchParams,
}: {
  catalog: CatalogResponse;
  searchParams: CatalogSearchParams;
}) {
  if (catalog.empty) {
    return (
      <section className="catalogState" role="status">
        <h2>No products match</h2>
        <p>Change search, category, price, or filters and try again.</p>
      </section>
    );
  }

  return (
    <>
      <section className="productGrid" aria-label="Catalog products">
        {catalog.products.map((product) => {
          const variantSummary = catalogProductVariantSummary(product);

          return (
            <article key={product.handle} className="productCard">
              <a href={`/products/${encodeURIComponent(product.handle)}`} className="objectPlate" aria-label={`View ${product.title}`}>{productDrawing(product.handle)?<img src={productDrawing(product.handle)!} alt="" width="430" height="235" loading="lazy"/>:<div className="plateUnavailable">No image available</div>}</a>
              <div className="productBody"><p className="productCategory">{product.category.name}</p><h3><a href={`/products/${encodeURIComponent(product.handle)}`}>{product.title}</a></h3>
                <p className="productPrice">
                  {product.price.min === product.price.max
                    ? formatCatalogMoney(
                        product.price.min,
                        product.price.currency_code
                      )
                    : `${formatCatalogMoney(
                        product.price.min,
                        product.price.currency_code
                      )} - ${formatCatalogMoney(
                        product.price.max,
                        product.price.currency_code
                      )}`}
                </p>
                <details className="itemSpecs"><summary>Item details</summary><p>{product.description}</p><p className="variantCount">
                  {variantSummary.sku_count}{" "}
                  {variantSummary.sku_count === 1 ? "SKU" : "SKUs"}
                </p>
                <ul className="attributeList">
                  {variantSummary.labels.map((attribute) => (
                    <li key={attribute}>{attribute}</li>
                  ))}
                </ul>
                {product.has_optional_attribute_gap ? (
                  <p className="attributeGap">
                    Some optional attributes are not set
                  </p>
                ) : null}
                </details>
                <a
                  className="productDetailLink"
                  href={`/products/${encodeURIComponent(product.handle)}`}
                >
                  View product
                </a>
                <WishlistToggle
                  productId={product.id}
                  productTitle={product.title}
                />
              </div>
            </article>
          );
        })}
      </section>
      <Pagination catalog={catalog} searchParams={searchParams} compact />
    </>
  );
}

function Pagination({
  catalog,
  searchParams,
  compact = false,
}: {
  catalog: CatalogResponse;
  searchParams: CatalogSearchParams;
  compact?: boolean;
}) {
  const page = catalog.pagination.page;

  return (
    <nav
      className={compact ? "pagination compactPagination" : "pagination"}
      aria-label="Catalog pagination"
    >
      {catalog.pagination.has_prev ? (
        <a href={buildCatalogHref(searchParams, { page: String(page - 1) })+"#catalog-browser"}>
          Previous
        </a>
      ) : (
        <span aria-disabled="true">Previous</span>
      )}
      <strong>
        {catalog.pagination.total === 0
          ? "0 products"
          : `${catalog.products.length} of ${catalog.pagination.total}`}
      </strong>
      {catalog.pagination.has_next ? (
        <a href={buildCatalogHref(searchParams, { page: String(page + 1) })+"#catalog-browser"}>
          Next
        </a>
      ) : (
        <span aria-disabled="true">Next</span>
      )}
    </nav>
  );
}
