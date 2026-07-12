"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

import { serializeSearchPage } from "@/features/search/search.params";

export const LandingSearchBar = () => {
  const router = useRouter();
  const [value, setValue] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const q = value.trim();
    if (!q) {
      router.push("/search");
      return;
    }

    router.push(serializeSearchPage("/search", { q }));
  };

  return (
    <section aria-label="جستجو" className="mx-auto w-full max-w-md px-3 py-2">
      <form onSubmit={handleSubmit}>
        <div className="relative flex items-center rounded-2xl bg-card ring-1 ring-border/70 transition focus-within:ring-primary/30">
          <Search
            className="pointer-events-none absolute start-3 size-4 text-muted-foreground"
            aria-hidden
          />

          <input
            dir="rtl"
            type="text"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="جستجوی محصولات، آگهی‌ها و..."
            className="w-full rounded-2xl bg-transparent py-2.5 pe-10 ps-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            enterKeyHint="search"
          />

          {value ? (
            <button
              type="button"
              onClick={() => setValue("")}
              className="absolute end-2 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="پاک کردن"
            >
              <X size={16} />
            </button>
          ) : null}
        </div>
      </form>
    </section>
  );
};
