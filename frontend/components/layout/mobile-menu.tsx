"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { NAV_LINKS } from "@/data/site";

/** Uses a native modal dialog, which provides focus trapping, Escape to close and an inert page. */
export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  // Closing on resize prevents an open menu from blocking the desktop layout.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    const onChange = () => desktop.matches && dialog.current?.close();
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="min-h-11 px-2 text-[0.95rem] font-medium"
      >
        Menu
      </button>

      <dialog
        ref={dialog}
        aria-label="Site menu"
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-plum px-5 text-ivory"
      >
        <div className="flex h-18 items-center justify-end">
          <button type="button" onClick={close} className="min-h-11 px-2 text-[0.95rem] font-medium">
            Close
          </button>
        </div>
        <nav aria-label="Mobile">
          <ul className="mt-10 space-y-3">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={close} className="block py-2 font-serif text-5xl leading-tight">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </div>
  );
}
