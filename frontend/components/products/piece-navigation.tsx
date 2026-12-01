import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import type { Product } from "@/types/product";

export function PieceNavigation({ product }: { product: Product }) {
  const index = PRODUCTS.indexOf(product);
  const previous = PRODUCTS.at(index - 1) ?? product;
  const next = PRODUCTS[(index + 1) % PRODUCTS.length] ?? product;

  return (
    <nav aria-label="Other pieces" className="shell grid grid-cols-2 gap-6 border-t border-ink/20">
      <Link href={`/collections/${previous.id}`} className="py-8 hover:text-wine">
        <span className="block text-sm">Previous piece</span>
        <span className="mt-1 block font-serif text-2xl leading-tight">{previous.name}</span>
      </Link>
      <Link href={`/collections/${next.id}`} className="py-8 text-right hover:text-wine">
        <span className="block text-sm">Next piece</span>
        <span className="mt-1 block font-serif text-2xl leading-tight">{next.name}</span>
      </Link>
    </nav>
  );
}
