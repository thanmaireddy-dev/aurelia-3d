import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ProductConfigurator } from "@/components/viewer/product-configurator";
import { PRODUCTS } from "@/data/products";

export const dynamicParams = false;

const findProduct = (id: string) => PRODUCTS.find((product) => product.id === id);

/** Only pieces with a working interactive model get a page. */
export const generateStaticParams = () =>
  PRODUCTS.filter((product) => product.model).map((product) => ({ id: product.id }));

export async function generateMetadata({ params }: PageProps<"/collections/[id]">): Promise<Metadata> {
  const product = findProduct((await params).id);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function ProductPage({ params }: PageProps<"/collections/[id]">) {
  const product = findProduct((await params).id);
  if (!product?.model) notFound();

  return (
    <>
      <Header />
      <main id="main">
        <ProductConfigurator product={product} model={product.model} />
      </main>
      <Footer />
    </>
  );
}
