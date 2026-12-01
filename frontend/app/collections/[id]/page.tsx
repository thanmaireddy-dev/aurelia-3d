import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { PieceNavigation } from "@/components/products/piece-navigation";
import { ProductConfigurator } from "@/components/viewer/product-configurator";
import { findProduct, PRODUCTS } from "@/data/products";

export const dynamicParams = false;

export const generateStaticParams = () => PRODUCTS.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: PageProps<"/collections/[id]">): Promise<Metadata> {
  const product = findProduct((await params).id);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function ProductPage({ params }: PageProps<"/collections/[id]">) {
  const product = findProduct((await params).id);
  if (!product) notFound();

  return (
    <>
      <Header />
      <main id="main">
        {/* The key resets the chosen finish when moving between pieces. */}
        <ProductConfigurator key={product.id} product={product} />
        <PieceNavigation product={product} />
      </main>
      <Footer />
    </>
  );
}
