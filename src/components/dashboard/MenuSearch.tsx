"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LayoutGrid, Search } from "lucide-react";
import { useSearch } from "@/hooks/use-search";
import { ROLE_MODULES } from "@/lib/access";
import { fioriMenuData } from "@/lib/dashboard-data";
import type { StaffRole } from "@/lib/session";

const PANEL =
  "absolute z-50 mt-2 rounded-xl border bg-white py-2 text-slate-800 shadow-lg";

// Kolom cari dan daftar semua menu yang boleh dibuka peran ini.
const MenuSearch = ({ role }: { role: string }) => {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<"search" | "menu" | null>(null);

  const modules = ROLE_MODULES[role as StaffRole] ?? [];
  const menus = modules.flatMap((module) =>
    (fioriMenuData[module] ?? []).flatMap((card) =>
      card.href ? [{ ...card, href: card.href, module }] : [],
    ),
  );
  const { query, setQuery, found } = useSearch(menus, (menu) => [
    menu.title,
    menu.desc,
    menu.module,
  ]);

  useEffect(() => {
    const closeOutside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, []);

  const close = () => {
    setOpen(null);
    setQuery("");
  };

  return (
    <div
      ref={rootRef}
      onKeyDown={(e) => e.key === "Escape" && close()}
      className="flex min-w-0 flex-1 items-center gap-4"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!query || !found[0]) return;
          router.push(found[0].href);
          close();
        }}
        className="relative mx-auto w-full max-w-xl"
      >
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen("search");
          }}
          placeholder="Cari menu..."
          aria-label="Cari menu"
          className="w-full rounded-md border-0 bg-white/10 py-2 pl-10 pr-4 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
        {open === "search" && query && (
          <ul className={`${PANEL} left-0 right-0 top-full max-h-80 overflow-y-auto`}>
            {found.map((menu) => (
              <li key={menu.href}>
                <Link
                  href={menu.href}
                  onClick={close}
                  className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-slate-50"
                >
                  <menu.icon className="h-4 w-4 shrink-0 text-primary" />
                  <span className="font-medium">{menu.title}</span>
                  <span className="ml-auto text-xs text-slate-500">{menu.module}</span>
                </Link>
              </li>
            ))}
            {found.length === 0 && (
              <li className="px-4 py-3 text-sm text-slate-500">Menu tidak ditemukan.</li>
            )}
          </ul>
        )}
      </form>

      <div className="relative">
        <button
          type="button"
          aria-label="Semua menu"
          aria-expanded={open === "menu"}
          onClick={() => setOpen(open === "menu" ? null : "menu")}
          className="cursor-pointer rounded p-1.5 transition-colors hover:bg-white/10"
        >
          <LayoutGrid className="h-5 w-5 text-white/70" />
        </button>
        {open === "menu" && (
          <div className={`${PANEL} right-0 max-h-[70vh] w-64 overflow-y-auto`}>
            <Link
              href="/admin/dashboard?tab=Overview"
              onClick={close}
              className="block px-4 py-2 text-sm font-semibold hover:bg-slate-50"
            >
              Dashboard Overview
            </Link>
            {modules.map((module) => (
              <div key={module} className="border-t border-slate-100 pt-2">
                <p className="px-4 py-1 text-xs font-semibold text-slate-500">{module}</p>
                {menus
                  .filter((menu) => menu.module === module)
                  .map((menu) => (
                    <Link
                      key={menu.href}
                      href={menu.href}
                      onClick={close}
                      className="block px-4 py-1.5 text-sm hover:bg-slate-50"
                    >
                      {menu.title}
                    </Link>
                  ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuSearch;
