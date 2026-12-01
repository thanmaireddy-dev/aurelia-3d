"use client";

import { useSearchParams } from "next/navigation";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import type { CategoryId } from "@/types/product";
import { ProductGrid } from "./product-grid";

const FILTERS: readonly { id: CategoryId | null; name: string }[] = [{ id: null, name: "All pieces" }, ...CATEGORIES];

/** The filter lives in the address, so filtered views can be linked to, shared and reloaded. */
export function CollectionBrowser() {
  const params = useSearchParams();
  const requested = params.get("category");
  const active = CATEGORIES.find((category) => category.id === requested)?.id ?? null;
  const products = active ? PRODUCTS.filter((product) => product.category === active) : PRODUCTS;

  const select = (id: CategoryId | null) => {
    const next = new URLSearchParams(params);
    if (id) next.set("category", id);
    else next.delete("category");
    const query = next.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}#collections`);
  };

  return (
    <>
      <div role="group" aria-label="Filter by category" className="mt-12 flex flex-wrap gap-x-7 gap-y-1 border-b border-ink/20">
        {FILTERS.map(({ id, name }) => (
          <button
            key={name}
            type="button"
            aria-pressed={active === id}
            onClick={() => select(id)}
            className="-mb-px min-h-12 border-b-2 border-transparent transition-colors hover:text-wine aria-pressed:border-wine aria-pressed:font-semibold aria-pressed:text-wine"
          >
            {name}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {products.length === 1 ? "1 piece shown" : `${products.length} pieces shown`}
      </p>
      <ProductGrid products={products} />
    </>
  );
}
