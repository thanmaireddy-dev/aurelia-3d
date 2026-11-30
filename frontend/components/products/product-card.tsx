import { ProductDrawing } from "@/components/drawings/product-drawing";
import { GEMSTONE_NAMES, METAL_NAMES } from "@/data/products";
import type { Product } from "@/types/product";

/** Background tones give each piece its own setting while staying within the palette. */
const BACKDROPS: Record<Product["category"], string> = {
  rings: "bg-beige",
  necklaces: "bg-burgundy",
  earrings: "bg-rose/60",
  bracelets: "bg-plum",
};

export function ProductCard({ product }: { product: Product }) {
  const stone = product.gemstones[0];
  const materials = [METAL_NAMES[product.metals[0]], stone && GEMSTONE_NAMES[stone].toLowerCase()];

  return (
    <article className="group">
      <div className={`aspect-[4/5] overflow-hidden ${BACKDROPS[product.category]}`}>
        <ProductDrawing
          productId={product.id}
          label={`Illustration of ${product.name}`}
          className="h-full w-full scale-110 p-[2%] transition-transform duration-700 ease-settle group-hover:scale-[1.15]"
        />
      </div>
      <h3 className="mt-5 text-[1.75rem]">{product.name}</h3>
      <p className="mt-2 max-w-sm">{product.description}</p>
      <p className="mt-2 text-sm text-wine">{materials.filter(Boolean).join(" and ")}</p>
    </article>
  );
}
