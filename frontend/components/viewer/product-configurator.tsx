"use client";

import { useState } from "react";
import Link from "next/link";
import { CATEGORIES, GEMSTONE_NAMES, METAL_NAMES, renderOf } from "@/data/products";
import type { Gemstone, Metal, Product } from "@/types/product";
import { ProductViewer } from "./product-viewer";

interface OptionsProps<T extends string> {
  legend: string;
  name: string;
  options: readonly T[];
  labels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}

function Options<T extends string>({ legend, name, options, labels, value, onChange }: OptionsProps<T>) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="relative flex min-h-11 cursor-pointer items-center border border-ink/40 px-4 text-[0.95rem] transition-colors hover:border-wine has-checked:border-wine has-checked:bg-wine has-checked:text-ivory has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-wine"
          >
            <input
              type="radio"
              name={name}
              checked={value === option}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {labels[option]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The viewer plus the choices that change the materials it renders. */
export function ProductConfigurator({ product }: { product: Product }) {
  const [metal, setMetal] = useState<Metal>(product.metals[0]);
  const [gemstone, setGemstone] = useState<Gemstone | undefined>(product.gemstones[0]);

  const category = CATEGORIES.find(({ id }) => id === product.category);

  return (
    <div className="grid lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[1.65fr_1fr]">
      <div className="h-[70svh] min-h-104 lg:sticky lg:top-18 lg:h-[calc(100svh-4.5rem)] lg:self-start lg:has-data-cover:z-50">
        <ProductViewer name={product.name} poster={renderOf(product)} model={product.model} metal={metal} gemstone={gemstone} />
      </div>
      <div className="flex flex-col justify-center gap-8 px-6 py-12 lg:px-14">
        <div>
          <p className="mb-4 text-sm">
            <Link href="/#collections" className="underline underline-offset-4">
              Collections
            </Link>
            <span aria-hidden="true"> / </span>
            <Link href={`/?category=${product.category}#collections`} className="underline underline-offset-4">
              {category?.name}
            </Link>
          </p>
          <h1 className="text-5xl lg:text-6xl">{product.name}</h1>
          <p className="mt-5 text-lg">{product.description}</p>
        </div>
        <Options legend="Metal" name="metal" options={product.metals} labels={METAL_NAMES} value={metal} onChange={setMetal} />
        {gemstone && (
          <Options
            legend="Gemstone"
            name="gemstone"
            options={product.gemstones}
            labels={GEMSTONE_NAMES}
            value={gemstone}
            onChange={setGemstone}
          />
        )}
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-ink/20 pt-6 text-[0.95rem]">
          <dt className="font-semibold">Design</dt>
          <dd>{product.details}</dd>
          <dt className="font-semibold">Metal</dt>
          <dd>{METAL_NAMES[metal]}</dd>
          {gemstone && (
            <>
              <dt className="font-semibold">Main stone</dt>
              <dd>{GEMSTONE_NAMES[gemstone]}</dd>
            </>
          )}
          <dt className="font-semibold">Craft</dt>
          <dd>{product.craftsmanship}</dd>
          <dt className="font-semibold">Reference</dt>
          <dd>{product.reference}</dd>
        </dl>
        <Link
          href={`/?piece=${product.id}#contact`}
          className="inline-flex min-h-13 items-center justify-center self-start bg-wine px-10 font-semibold text-ivory transition-colors hover:bg-burgundy"
        >
          Enquire about this piece
        </Link>
      </div>
    </div>
  );
}
