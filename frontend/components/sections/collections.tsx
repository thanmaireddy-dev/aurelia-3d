import { Suspense } from "react";
import { CollectionBrowser } from "@/components/products/collection-browser";
import { ProductGrid } from "@/components/products/product-grid";
import { PRODUCTS } from "@/data/products";

export function Collections() {
  return (
    <section id="collections" aria-labelledby="collections-title" className="section-space">
      <div className="shell">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="collections-title" className="heading-xl lg:col-span-7">
            Seven pieces, each with a point of view
          </h2>
          <p className="max-w-md text-lg lg:col-span-4 lg:col-start-9">
            A small collection by design. Open any piece to turn it in your hands, change its gold and choose its stone.
          </p>
        </div>
        {/* The prerendered page lists every piece, so browsing works before and without JavaScript. */}
        <Suspense fallback={<ProductGrid products={PRODUCTS} />}>
          <CollectionBrowser />
        </Suspense>
      </div>
    </section>
  );
}
