"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useSearch } from "@/hooks/use-search";
import type { Product } from "@/types/type";

type SearchItem = { name: string; type: string; href: string };

const PAGES: SearchItem[] = [
  { name: "Home", type: "Page", href: "/" },
  { name: "About Us", type: "Page", href: "/aboutus" },
  { name: "Product Services", type: "Page", href: "/productservices" },
  { name: "Contact Us", type: "Page", href: "/contactus" },
];

const SiteSearch = ({ onClose }: { onClose: () => void }) => {
  const [items, setItems] = useState(PAGES);
  const { query, setQuery, found } = useSearch(items, (item) => [item.name]);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : []))
      .then((products: Product[]) =>
        setItems([
          ...products.map((product) => ({
            name: product.name,
            type: "Product",
            href: `/productservices/${product.id}`,
          })),
          ...PAGES,
        ]),
      )
      .catch(() => null);
  }, []);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-label="Search"
      className="absolute left-0 right-0 top-full mx-auto mt-3 w-full max-w-xl rounded-2xl bg-white p-4 text-black shadow-xl"
    >
      <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
        <Search size={18} className="shrink-0 text-gray-500" />
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products and pages"
          aria-label="Search products and pages"
          className="w-full bg-transparent text-sm focus:outline-none"
        />
        <button type="button" onClick={onClose} aria-label="Close search">
          <X size={18} />
        </button>
      </div>
      <ul className="mt-2 max-h-72 overflow-y-auto">
        {found.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onClose}
              className="flex items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-sm hover:text-primary"
            >
              <span className="font-semibold">{item.name}</span>
              <span className="text-xs text-gray-500">{item.type}</span>
            </Link>
          </li>
        ))}
        {found.length === 0 && (
          <li className="px-3 py-6 text-center text-sm text-gray-500">
            No results for &quot;{query}&quot;.
          </li>
        )}
      </ul>
    </div>
  );
};

export default SiteSearch;
