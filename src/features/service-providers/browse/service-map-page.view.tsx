"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { parseAsInteger, useQueryState } from "nuqs";
import MapGL, { Marker, type MapRef } from "react-map-gl/maplibre";
import {
  ChevronLeft,
  ChevronRight,
  List,
  Loader2,
  LocateFixed,
  MapPin,
  MapPinOff,
  Megaphone,
  X,
} from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";

import { Button } from "@/components/ui/button";
import { useServiceMarkers } from "@/features/service-providers/api/use-service-providers.api";
import {
  SERVICE_CATEGORY_CONFIG,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  serviceListPath,
  serviceProviderPublicPath,
  serviceRequestPath,
} from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_PRESENCE_STATUS_LABELS,
  SERVICE_PRICING_BASIS_LABELS,
  resolveServicePrice,
  type ServiceMarker,
  type ServicePricingBasis,
} from "@/features/service-providers/types";
import { acquireBestPosition, type UserGeoPosition } from "@/features/map/map-geolocation";
import { IRAN_CENTER, DEFAULT_MAP_STYLE } from "@/features/map/map.utils";
import { profileInitials, resolveStorageUrl } from "@/features/profile/profile.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

const categoryAccent = (category: ServiceCategoryPhase0) => {
  if (category === "DRONE") return { pin: "bg-sky-600", tip: "border-t-sky-600" };
  if (category === "COMBINE") return { pin: "bg-amber-600", tip: "border-t-amber-600" };
  return { pin: "bg-emerald-700", tip: "border-t-emerald-700" };
};

const formatPriceAmount = (value?: string | number | null): string | null => {
  if (value == null || value === "") return null;
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num) || num <= 0) return null;
  return formatCurrency(num);
};

type ServiceMapPageViewProps = {
  category: ServiceCategoryPhase0;
};

export const ServiceMapPageView = ({ category }: ServiceMapPageViewProps) => {
  const config = SERVICE_CATEGORY_CONFIG[category];
  const accent = categoryAccent(category);
  const mapRef = useRef<MapRef>(null);
  const [focusParam] = useQueryState("focus", parseAsInteger);
  const focusId = focusParam && focusParam > 0 ? focusParam : null;
  const [userLocation, setUserLocation] = useState<UserGeoPosition | null>(null);
  const [selected, setSelected] = useState<ServiceMarker | null>(null);
  const [locating, setLocating] = useState(false);
  const focusHandled = useRef(false);

  const listHref = serviceListPath(category);
  const goBack = useNavigateBack(listHref);
  const isLive = config.locationPolicy === "LIVE";

  const markersQuery = useServiceMarkers(
    category,
    {
      latitude: userLocation?.latitude,
      longitude: userLocation?.longitude,
      limit: 1000,
    },
  );

  const markers = useMemo(
    () => markersQuery.data?.markers ?? [],
    [markersQuery.data?.markers],
  );
  const isLoadingMarkers = markersQuery.isLoading;
  const isEmpty = !isLoadingMarkers && markers.length === 0;

  useEffect(() => {
    void (async () => {
      setLocating(true);
      try {
        const position = await acquireBestPosition();
        setUserLocation(position);
        if (!focusId) {
          mapRef.current?.flyTo({
            center: [position.longitude, position.latitude],
            zoom: 10,
            duration: 1000,
          });
        }
      } catch {
        // keep Iran overview
      } finally {
        setLocating(false);
      }
    })();
  }, [focusId]);

  useEffect(() => {
    if (!focusId || focusHandled.current || !markers.length) return;
    const target = markers.find(
      (marker) =>
        marker.serviceProfileId === focusId ||
        marker.id === focusId ||
        marker.businessId === focusId,
    );
    if (!target) return;
    focusHandled.current = true;
    setSelected(target);
    mapRef.current?.flyTo({
      center: [target.longitude, target.latitude],
      zoom: 12,
      duration: 800,
    });
  }, [focusId, markers]);

  const locateMe = async () => {
    setLocating(true);
    try {
      const position = await acquireBestPosition();
      setUserLocation(position);
      mapRef.current?.flyTo({
        center: [position.longitude, position.latitude],
        zoom: 11,
        duration: 800,
      });
    } finally {
      setLocating(false);
    }
  };

  const detailHref = (marker: ServiceMarker) => {
    const slug = (marker.slug ?? marker.business?.slug)?.trim();
    if (slug) return serviceProviderPublicPath(slug);
    return listHref;
  };

  const selectMarker = (marker: ServiceMarker) => {
    setSelected(marker);
    mapRef.current?.flyTo({
      center: [marker.longitude, marker.latitude],
      zoom: Math.max(mapRef.current.getZoom(), 12),
      duration: 500,
    });
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-background" dir="rtl">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 bg-linear-to-b from-background via-background/80 to-transparent pb-10 pt-3">
        <div className="pointer-events-auto mx-auto flex w-full max-w-md items-center justify-between gap-2 px-3">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="shrink-0 rounded-full shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)]"
              onClick={goBack}
              aria-label="بازگشت"
            >
              <ChevronRight className="size-5" />
            </Button>

            <Button
              asChild
              variant="secondary"
              size="sm"
              className="shrink-0 gap-1.5 rounded-full shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)]"
            >
              <Link href={listHref}>
                <List className="size-4" />
                لیست
              </Link>
            </Button>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="rounded-full shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)]"
              onClick={locateMe}
              disabled={locating}
              aria-label="موقعیت من"
            >
              {locating ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <LocateFixed className="size-4" />
              )}
            </Button>

            <Button
              asChild
              size="sm"
              className="rounded-full px-3 shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)]"
            >
              <Link href={serviceRequestPath(category)}>
                <Megaphone className="size-3.5" />
                درخواست
              </Link>
            </Button>
          </div>
        </div>

        {isLoadingMarkers || isEmpty ? (
          <div className="pointer-events-none mx-auto mt-2 flex w-full max-w-md justify-center px-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-background/95 px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-sm backdrop-blur">
              {isLoadingMarkers ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  در حال بارگذاری...
                </>
              ) : (
                <>
                  <MapPinOff className="size-3.5" />
                  موردی پیدا نشد
                </>
              )}
            </span>
          </div>
        ) : null}
      </div>

      <MapGL
        ref={mapRef}
        initialViewState={IRAN_CENTER}
        mapStyle={DEFAULT_MAP_STYLE}
        style={{ width: "100%", height: "100%" }}
        attributionControl={false}
        onClick={() => setSelected(null)}
      >
        {userLocation ? (
          <Marker
            longitude={userLocation.longitude}
            latitude={userLocation.latitude}
            anchor="center"
          >
            <span className="relative flex size-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-60" />
              <span className="relative inline-flex size-4 rounded-full border-2 border-white bg-blue-500 shadow" />
            </span>
          </Marker>
        ) : null}
        {markers.map((marker) => {
          const isSelected = selected?.id === marker.id;
          const busy =
            isLive &&
            (marker.status === "BUSY" ||
              (marker.status !== "AVAILABLE" && marker.isAvailable === false));
          return (
            <Marker
              key={marker.id}
              longitude={marker.longitude}
              latitude={marker.latitude}
              anchor="bottom"
              onClick={(event) => {
                event.originalEvent.stopPropagation();
                selectMarker(marker);
              }}
            >
              <div
                className={cn(
                  "flex cursor-pointer flex-col items-center",
                  isSelected && "z-10",
                )}
              >
                <div
                  className={cn(
                    "relative flex size-10 items-center justify-center rounded-full border-2 border-white text-white shadow-lg transition-transform duration-200",
                    accent.pin,
                    isSelected && "scale-125 ring-2 ring-primary ring-offset-1",
                  )}
                >
                  <span className="relative size-5 overflow-hidden">
                    <Image
                      src={config.iconSrc}
                      alt=""
                      fill
                      sizes="20px"
                      className="object-contain brightness-0 invert"
                    />
                  </span>
                  {isLive ? (
                    <span
                      className={cn(
                        "absolute -left-0.5 -top-0.5 size-3 rounded-full border-2 border-white",
                        busy ? "bg-amber-500" : "bg-emerald-500",
                      )}
                    />
                  ) : null}
                </div>
                <span
                  className={cn(
                    "-mt-px size-0 border-x-8 border-t-8 border-x-transparent",
                    accent.tip,
                  )}
                />
              </div>
            </Marker>
          );
        })}
      </MapGL>

      {selected ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-10">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-black/25 to-transparent" />
          <div className="pointer-events-auto relative mx-auto w-full max-w-md px-3">
            <MapProviderCard
              marker={selected}
              category={category}
              isLive={isLive}
              profileHref={detailHref(selected)}
              onClose={() => setSelected(null)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
};

const MapProviderCard = ({
  marker,
  category,
  isLive,
  profileHref,
  onClose,
}: {
  marker: ServiceMarker;
  category: ServiceCategoryPhase0;
  isLive: boolean;
  profileHref: string;
  onClose: () => void;
}) => {
  const config = SERVICE_CATEGORY_CONFIG[category];
  const title =
    marker.name?.trim() ||
    marker.businessName?.trim() ||
    marker.business?.name?.trim() ||
    marker.title;
  const avatarUrl = resolveStorageUrl(
    marker.logoUrl ?? marker.coverUrl ?? marker.business?.logoUrl,
  );
  const priceAmount = formatPriceAmount(resolveServicePrice(marker));
  const priceBasis =
    marker.pricingBasis &&
    (SERVICE_PRICING_BASIS_LABELS[
      marker.pricingBasis as ServicePricingBasis
    ] ??
      marker.pricingBasis);
  const busy =
    isLive &&
    (marker.status === "BUSY" ||
      (marker.status !== "AVAILABLE" && marker.isAvailable === false));
  const statusLabel = isLive
    ? busy
      ? SERVICE_PRESENCE_STATUS_LABELS.BUSY
      : SERVICE_PRESENCE_STATUS_LABELS.AVAILABLE
    : null;
  const targetId = marker.serviceProfileId ?? marker.businessId ?? null;
  const requestHref = serviceRequestPath(category, {
    targetServiceProfileId: targetId,
  });

  return (
    <div className="overflow-hidden rounded-[1.35rem] bg-white shadow-[0_18px_44px_-14px_rgba(15,23,42,0.55)] ring-1 ring-black/5">
      <div className="flex items-start gap-3 p-3.5 pb-3">
        <Link
          href={profileHref}
          className="relative size-[4.25rem] shrink-0 overflow-hidden rounded-2xl bg-[#f4f4f0] ring-1 ring-[#e5eae6]"
        >
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt=""
              fill
              unoptimized
              className="object-cover"
              sizes="68px"
            />
          ) : (
            <span className="flex size-full items-center justify-center bg-primary/10 text-primary">
              <span className="text-[15px] font-black">
                {profileInitials({ firstName: title })}
              </span>
            </span>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1 pe-1">
              <Link href={profileHref} className="block">
                <h2 className="line-clamp-1 text-[15px] font-bold leading-6 text-[#1a1c1a]">
                  {title}
                </h2>
              </Link>

              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#6e7a6f]">
                {marker.cityName ? (
                  <span className="inline-flex min-w-0 items-center gap-0.5">
                    <MapPin className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{marker.cityName}</span>
                  </span>
                ) : null}
                {marker.distanceKm != null ? (
                  <>
                    {marker.cityName ? (
                      <span className="text-[#c5cbc5]">·</span>
                    ) : null}
                    <span className="tabular-nums">
                      {marker.distanceKm.toLocaleString("fa-IR")} کیلومتر
                    </span>
                  </>
                ) : null}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {statusLabel ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                      busy
                        ? "bg-amber-50 text-amber-800"
                        : "bg-emerald-50 text-emerald-800",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        busy ? "bg-amber-500" : "bg-emerald-500",
                      )}
                    />
                    {statusLabel}
                  </span>
                ) : (
                  <span className="rounded-full bg-[#edf3eb] px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                    {config.shortLabelFa}
                  </span>
                )}

                {priceAmount ? (
                  <span className="text-[13px] font-extrabold tabular-nums text-[#006a37]">
                    {priceAmount}
                    {priceBasis ? (
                      <span className="mr-1 text-[10px] font-medium text-[#6e7a6f]">
                        / {priceBasis}
                      </span>
                    ) : null}
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-[#8a928a]">
                    قیمت توافقی
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f4f4f0] text-[#6e7a6f] transition hover:bg-[#e8ebe6] hover:text-[#1a1c1a]"
              aria-label="بستن"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-[#e5eae6] bg-[#fafbfa] px-3.5 py-2.5">
        <Button
          asChild
          className="h-10 flex-1 rounded-xl bg-[#006a37] text-[13px] font-bold hover:bg-[#005229]"
        >
          <Link href={requestHref}>درخواست</Link>
        </Button>
        <Link
          href={profileHref}
          className="inline-flex h-10 flex-1 items-center justify-center gap-0.5 rounded-xl border border-[#e5eae6] bg-white text-[13px] font-bold text-[#1a1c1a] transition hover:bg-[#f7f8f6]"
        >
          مشاهده پروفایل
          <ChevronLeft className="size-4 text-[#8a928a]" />
        </Link>
      </div>
    </div>
  );
};
