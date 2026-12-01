import Image from "next/image";
import Link from "next/link";
import { renderOf } from "@/data/products";
import type { Product } from "@/types/product";

/** Background tones give each category its own setting while staying within the palette. */
const BACKDROPS: Record<Product["category"], string> = {
  rings: "bg-[radial-gradient(circle_at_50%_40%,#7d3a54,var(--color-burgundy)_75%)]",
  necklaces: "bg-[radial-gradient(circle_at_50%_40%,#5a2a4c,var(--color-plum)_80%)]",
  earrings: "bg-[radial-gradient(circle_at_50%_40%,#8f5466,var(--color-wine)_80%)]",
  bracelets: "bg-[radial-gradient(circle_at_50%_40%,#f4ecdf,#d8c6b0_95%)]",
};

/** The image is a still from the piece's own 3D model. Opening the card brings it to life. */
export function ProductCard({ product, wide = false }: { product: Product; wide?: boolean }) {
  return (
    <article className={`group relative ${wide ? "sm:grid sm:grid-cols-[1.4fr_1fr] sm:items-center sm:gap-10" : ""}`}>
      <div className={`relative overflow-hidden ${wide ? "aspect-[4/5] sm:aspect-[16/11]" : "aspect-[4/5]"} ${BACKDROPS[product.category]}`}>
        <Image
          src={renderOf(product)}
          alt=""
          fill
          sizes={wide ? "(min-width: 40rem) 56vw, 92vw" : "(min-width: 64rem) 30vw, (min-width: 40rem) 46vw, 92vw"}
          className="object-contain p-[3%] transition-transform duration-700 ease-settle group-hover:scale-105"
        />
      </div>
      <div>
        <h3 className="mt-5 text-[1.75rem]">
          {/* The stretched link makes the whole card clickable with one accessible name. */}
          <Link
            href={`/collections/${product.id}`}
            className="decoration-gold decoration-1 underline-offset-8 after:absolute after:inset-0 group-hover:underline"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 max-w-sm">{product.description}</p>
        <p aria-hidden="true" className="mt-3 text-sm font-semibold text-wine">
          View in 3D
        </p>
      </div>
    </article>
  );
}
