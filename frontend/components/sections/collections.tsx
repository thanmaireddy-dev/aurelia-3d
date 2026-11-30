import { ProductCard } from "@/components/products/product-card";
import { PRODUCTS } from "@/data/products";

export function Collections() {
  return (
    <section id="collections" aria-labelledby="collections-title" className="section-space">
      <div className="shell">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="collections-title" className="heading-xl lg:col-span-7">
            Six pieces, each with a point of view
          </h2>
          <p className="max-w-md text-lg lg:col-span-4 lg:col-start-9">
            A small collection by design. Rings, necklaces, earrings and a bracelet, each drawn to reward a closer look.
          </p>
        </div>
        <ul className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-20">
          {PRODUCTS.map((product, index) => {
            // The first piece of each category carries the anchor the footer links to.
            const isFirst = PRODUCTS.findIndex((other) => other.category === product.category) === index;
            return (
              <li key={product.id} id={isFirst ? product.category : undefined} className={index % 3 === 1 ? "lg:mt-20" : ""}>
                <ProductCard product={product} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
