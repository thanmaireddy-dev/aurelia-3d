import type { Product } from "@/types/product";
import { ProductCard } from "./product-card";

export function ProductGrid({ products }: { products: readonly Product[] }) {
  // A piece left alone on the last row of three becomes a full-width feature.
  const featureLast = products.length > 1 && products.length % 3 === 1;

  return (
    <ul className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-20">
      {products.map((product, index) => {
        const wide = featureLast && index === products.length - 1;
        return (
          <li key={product.id} className={wide ? "sm:col-span-2 lg:col-span-3" : undefined}>
            <ProductCard product={product} wide={wide} />
          </li>
        );
      })}
    </ul>
  );
}
