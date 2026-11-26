"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Building2, Loader2, MapPin, X } from "lucide-react";

import {
  usePlaceSearch,
  type PlaceSearchHit,
} from "@/features/ads/api/use-locations.api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type AdminCityPlaceFieldProps = {
  cityId: number | null;
  provinceId: number | null;
  cityName?: string | null;
  provinceName?: string | null;
  disabled?: boolean;
  required?: boolean;
  label?: string;
  onChange: (next: {
    cityId: number | null;
    provinceId: number | null;
    cityName: string | null;
    provinceName: string | null;
  }) => void;
};

export const AdminCityPlaceField = ({
  cityId,
  provinceId,
  cityName,
  provinceName,
  disabled,
  required,
  label = "شهر",
  onChange,
}: AdminCityPlaceFieldProps) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<PlaceSearchHit | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const search = usePlaceSearch(query, open && !disabled);
  const hits = search.data ?? [];

  useEffect(() => {
    if (!cityId) {
      setPicked(null);
      return;
    }
    if (picked?.cityId === cityId) return;
    if (cityName && provinceName) {
      setPicked({
        cityId,
        cityName,
        provinceId: provinceId ?? 0,
        provinceName,
        label: `${cityName} - ${provinceName}`,
      });
    }
  }, [cityId, cityName, provinceId, provinceName, picked?.cityId]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (target && rootRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const selectedLabel = useMemo(() => {
    if (picked?.label) return picked.label;
    if (cityName && provinceName) return `${cityName} - ${provinceName}`;
    if (cityName) return cityName;
    return "";
  }, [picked, cityName, provinceName]);

  const pick = (hit: PlaceSearchHit) => {
    setPicked(hit);
    setQuery("");
    setOpen(false);
    onChange({
      cityId: hit.cityId,
      provinceId: hit.provinceId,
      cityName: hit.cityName,
      provinceName: hit.provinceName,
    });
  };

  const clear = () => {
    setPicked(null);
    setQuery("");
    onChange({
      cityId: null,
      provinceId: null,
      cityName: null,
      provinceName: null,
    });
  };

  return (
    <div ref={rootRef} className="relative space-y-1.5">
      <Label className="text-sm">
        {label}
        {required ? " *" : ""}
      </Label>

      {selectedLabel && !open ? (
        <div className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2.5">
          <MapPin className="size-4 shrink-0 text-emerald-700" aria-hidden />
          <div className="min-w-0 flex-1 text-right">
            <p className="truncate text-sm font-semibold text-foreground">
              {picked?.cityName || cityName}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              استان: {picked?.provinceName || provinceName || "—"}
            </p>
          </div>
          {!disabled ? (
            <button
              type="button"
              onClick={clear}
              className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
              aria-label="پاک کردن شهر"
            >
              <X className="size-4" />
            </button>
          ) : null}
          {!disabled ? (
            <button
              type="button"
              onClick={() => {
                setOpen(true);
                setQuery("");
              }}
              className="rounded-lg px-2 py-1 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-50"
            >
              تغییر
            </button>
          ) : null}
        </div>
      ) : (
        <div className="relative">
          <Building2 className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            disabled={disabled}
            placeholder="جستجوی آزاد شهر…"
            className="h-11 rounded-xl pr-10"
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
          />
          {search.isFetching ? (
            <Loader2 className="absolute left-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          ) : null}
        </div>
      )}

      {open && !disabled ? (
        <div className="absolute z-40 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border bg-popover p-1 shadow-lg">
          {query.trim().length === 0 ? (
            <p className="px-3 py-3 text-center text-xs text-muted-foreground">
              نام شهر را بنویسید؛ استان از روی شهر انتخاب‌شده پر می‌شود.
            </p>
          ) : search.isLoading ? (
            <p className="px-3 py-3 text-center text-xs text-muted-foreground">
              در حال جستجو…
            </p>
          ) : hits.length === 0 ? (
            <p className="px-3 py-3 text-center text-xs text-muted-foreground">
              شهری پیدا نشد
            </p>
          ) : (
            hits.map((hit) => {
              const active = cityId != null && hit.cityId === cityId;
              return (
                <button
                  key={hit.cityId}
                  type="button"
                  onClick={() => pick(hit)}
                  className={cn(
                    "flex w-full flex-col gap-0.5 rounded-lg px-3 py-2.5 text-right transition",
                    active ? "bg-emerald-50 text-emerald-950" : "hover:bg-muted/70",
                  )}
                >
                  <span className="text-sm font-semibold">{hit.cityName}</span>
                  <span className="text-[11px] text-muted-foreground">
                    {hit.provinceName}
                  </span>
                </button>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
};
