import { useState } from "react";

// Nilai relasi Odoo berbentuk [id, nama], jadi yang dicari hanya namanya.
const toText = (value: unknown) =>
  Array.isArray(value) ? String(value[1] ?? "") : value ? String(value) : "";

export const useSearch = <T,>(items: T[], pick: (item: T) => unknown[]) => {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const list = Array.isArray(items) ? items : [];

  const found = list.filter((item) => {
    const text = pick(item).map(toText).join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });

  return { query, setQuery, found };
};
