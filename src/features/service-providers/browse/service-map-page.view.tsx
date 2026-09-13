"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import MapGL, { Marker, type MapRef } from "react-map-gl/maplibre";
import {
  CheckCircle2,
  ChevronLeft,
  Headset,
  Home,
  List,
  Loader2,
  LocateFixed,
  Lock,
  MapPin,
  MapPinOff,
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
import { ServiceRequestLockBanner } from "@/features/service-providers/components/service-request-lock-banner.view";
import {
  SERVICE_PRESENCE_STATUS_LABELS,
  SERVICE_PRICING_BASIS_LABELS,
  resolveServicePrice,
  type ServiceMarker,
  type ServicePricingBasis,
} from "@/features/service-providers/types";
import {
  acquireBestPosition,
  type UserGeoPosition,
} from "@/features/map/map-geolocation";
import { IRAN_CENTER, DEFAULT_MAP_STYLE } from "@/features/map/map.utils";
import { profileInitials, resolveStorageUrl } from "@/features/profile/profile.utils";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

/** Below this zoom, markers stay icon-only (still fully clickable in browse). */
const DETAIL_LABEL_MIN_ZOOM = 10.5;

/** Soft zoom when focusing a provider pin (avoid jumping in too hard). */
const PIN_FOCUS_ZOOM = 9.5;

const formatPriceAmount = (value?: string | number | null): string | null => {
  if (value == null || value === "") return null;
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num) || num <= 0) return null;
  return formatCurrency(num);
};

const markerDisplayName = (marker: ServiceMarker) =>
  marker.name?.trim() ||
  marker.businessName?.trim() ||
  marker.business?.name?.trim() ||
  marker.title;

const isMarkerBusy = (marker: ServiceMarker, isLive: boolean) =>
  isLive &&
  (marker.status === "BUSY" ||
    (marker.status !== "AVAILABLE" && marker.isAvailable === false));

const mapStatusChip = (marker: ServiceMarker, isLive: boolean, busy: boolean) => {
  if (!isLive) return null;
  if (busy) return "در حال کار";
  if (marker.status === "AVAILABLE" || marker.isAvailable !== false) {
    return "آماده خدمت";
  }
  return SERVICE_PRESENCE_STATUS_LABELS.OFFLINE;
};

const markerTiltClass = (id: number) => {
  const tilt = id % 3;
  if (tilt === 1) return "-rotate-12";
  if (tilt === 2) return "rotate-12";
  return "";
};

type ServiceMapPageViewProps = {
  category: ServiceCategoryPhase0;
};

type MapMode = "browse" | "pickFarm";

type PendingRequestTarget = {
  serviceProfileId: number;
  name: string;
};

/**
 * Browse: all provider pins stay clickable.
 * Request: for LIVE categories, enter Snapp-style farm pick on the same map,
 * then continue to the request form with lat/lng prefilled.
 * Pin-card request always locks to that service provider (DIRECT).
 */
export const ServiceMapPageView = ({ category }: ServiceMapPageViewProps) => {
  const router = useRouter();
  const config = SERVICE_CATEGORY_CONFIG[category];
  const mapRef = useRef<MapRef>(null);
  const [focusParam] = useQueryState("focus", parseAsInteger);
  const [lockRequestParam] = useQueryState("lockRequest", parseAsString);
  const [providerNameParam] = useQueryState("providerName", parseAsString);
  const focusId = focusParam && focusParam > 0 ? focusParam : null;
  const lockRequest =
    lockRequestParam === "1" || lockRequestParam === "true";
  const [mode, setMode] = useState<MapMode>("browse");
  const [pendingTarget, setPendingTarget] = useState<PendingRequestTarget | null>(
    null,
  );
  const [mapMoving, setMapMoving] = useState(false);
  const [gpsLocation, setGpsLocation] = useState<UserGeoPosition | null>(null);
  const [selected, setSelected] = useState<ServiceMarker | null>(null);
  const [locating, setLocating] = useState(false);
  const [mapZoom, setMapZoom] = useState(IRAN_CENTER.zoom);
  const focusHandled = useRef(false);
  const lockRequestHandled = useRef(false);

  const listHref = serviceListPath(category);
  const isLive = config.locationPolicy === "LIVE";
  /** Drone/combine need farm pin before the form; lab goes straight to form. */
  const needsFarmPick = isLive;
  const isPickingFarm = mode === "pickFarm";
  const listPillLabel = `لیست ارائه‌دهندگان خدمات ${config.shortLabelFa}`;
  const showDetailLabels = mapZoom >= DETAIL_LABEL_MIN_ZOOM;

  const markersQuery = useServiceMarkers(category, { limit: 1000 });
  const markers = useMemo(
    () => markersQuery.data?.markers ?? [],
    [markersQuery.data?.markers],
  );
  const isLoadingMarkers = markersQuery.isLoading;
  const isEmpty = !isLoadingMarkers && markers.length === 0;

  useEffect(() => {
    if (!focusId || focusHandled.current || !markers.length) return;
    if (isPickingFarm || lockRequest) return;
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
      zoom: Math.max(mapRef.current.getZoom(), PIN_FOCUS_ZOOM),
      duration: 800,
    });
  }, [focusId, isPickingFarm, lockRequest, markers]);

  const locateMe = async () => {
    setLocating(true);
    try {
      const position = await acquireBestPosition();
      setGpsLocation(position);
      mapRef.current?.flyTo({
        center: [position.longitude, position.latitude],
        zoom: Math.max(mapRef.current.getZoom(), 11),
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
    if (isPickingFarm) return;
    setSelected(marker);
    mapRef.current?.flyTo({
      center: [marker.longitude, marker.latitude],
      zoom: Math.max(mapRef.current.getZoom(), PIN_FOCUS_ZOOM),
      duration: 500,
    });
  };

  const startRequest = (target?: PendingRequestTarget | null) => {
    const locked =
      target != null && target.serviceProfileId > 0 ? target : null;

    if (!needsFarmPick) {
      router.push(
        serviceRequestPath(category, {
          targetServiceProfileId: locked?.serviceProfileId ?? null,
          providerName: locked?.name ?? null,
        }),
      );
      return;
    }

    setPendingTarget(locked);
    setSelected(null);
    setMode("pickFarm");
  };

  const cancelFarmPick = () => {
    setMode("browse");
    setPendingTarget(null);
    setMapMoving(false);
  };

  const confirmFarmAndContinue = () => {
    const map = mapRef.current?.getMap();
    const center = map?.getCenter();
    if (!center || !Number.isFinite(center.lat) || !Number.isFinite(center.lng)) {
      return;
    }
    router.push(
      serviceRequestPath(category, {
        targetServiceProfileId: pendingTarget?.serviceProfileId ?? null,
        providerName: pendingTarget?.name ?? null,
        latitude: center.lat,
        longitude: center.lng,
      }),
    );
  };

  const lockTargetFromMarker = (marker: ServiceMarker): PendingRequestTarget | null => {
    const serviceProfileId =
      marker.serviceProfileId ?? marker.businessId ?? marker.id;
    if (serviceProfileId == null || serviceProfileId <= 0) return null;
    return {
      serviceProfileId,
      name: markerDisplayName(marker),
    };
  };

  useEffect(() => {
    if (!lockRequest || !focusId || lockRequestHandled.current || !markers.length) {
      return;
    }
    if (isPickingFarm) return;
    const target = markers.find(
      (marker) =>
        marker.serviceProfileId === focusId ||
        marker.id === focusId ||
        marker.businessId === focusId,
    );
    if (!target) return;
    lockRequestHandled.current = true;
    focusHandled.current = true;
    const locked = lockTargetFromMarker(target);
    if (!locked) return;
    const nameFromUrl = providerNameParam?.trim();
    const pending = nameFromUrl ? { ...locked, name: nameFromUrl } : locked;
    if (!needsFarmPick) {
      router.push(
        serviceRequestPath(category, {
          targetServiceProfileId: pending.serviceProfileId,
          providerName: pending.name,
        }),
      );
      return;
    }
    setPendingTarget(pending);
    setSelected(null);
    setMode("pickFarm");
  }, [
    category,
    focusId,
    isPickingFarm,
    lockRequest,
    markers,
    needsFarmPick,
    providerNameParam,
    router,
  ]);

  return (
    <div
      className="relative h-dvh w-full overflow-hidden bg-[#EBF2E8]"
      dir="rtl"
    >
      <MapGL
        ref={mapRef}
        initialViewState={IRAN_CENTER}
        mapStyle={DEFAULT_MAP_STYLE}
        style={{ width: "100%", height: "100%" }}
        attributionControl={false}
        onLoad={() => {
          const zoom = mapRef.current?.getZoom();
          if (zoom != null) setMapZoom(zoom);
        }}
        onMoveStart={() => {
          if (isPickingFarm) setMapMoving(true);
        }}
        onMoveEnd={() => {
          setMapMoving(false);
          const zoom = mapRef.current?.getZoom();
          if (zoom != null) setMapZoom(zoom);
        }}
        onClick={() => {
          if (!isPickingFarm) setSelected(null);
        }}
      >
        {gpsLocation ? (
          <Marker
            longitude={gpsLocation.longitude}
            latitude={gpsLocation.latitude}
            anchor="center"
          >
            <span className="relative flex size-3.5" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-sky-400/50" />
              <span className="relative size-3.5 rounded-full border-2 border-white bg-sky-500 shadow" />
            </span>
          </Marker>
        ) : null}

        {markers.map((marker) => {
          const isSelected = !isPickingFarm && selected?.id === marker.id;
          const busy = isMarkerBusy(marker, isLive);
          const emphasize = isSelected || busy;
          return (
            <Marker
              key={marker.id}
              longitude={marker.longitude}
              latitude={marker.latitude}
              anchor="center"
              style={isPickingFarm ? { pointerEvents: "none" } : undefined}
              onClick={(event) => {
                event.originalEvent.stopPropagation();
                selectMarker(marker);
              }}
            >
              <ServiceMapMarker
                name={markerDisplayName(marker)}
                statusLabel={mapStatusChip(marker, isLive, busy)}
                mapIconSrc={config.mapIconSrc}
                emphasize={emphasize}
                busy={busy}
                compact={isPickingFarm || (!showDetailLabels && !emphasize)}
                tiltClass={markerTiltClass(marker.id)}
              />
            </Marker>
          );
        })}
      </MapGL>

      {/* Snapp-style fixed center pin — only while choosing farm for a request */}
      {isPickingFarm ? (
        <div className="pointer-events-none absolute inset-0 z-20" aria-hidden>
          <div
            className={cn(
              "absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center transition-transform duration-150 ease-out",
              mapMoving && "-translate-y-[calc(100%+10px)]",
            )}
          >
            <FarmCenterPin lifting={mapMoving} />
          </div>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="pointer-events-auto mx-auto flex w-full max-w-md items-center justify-between gap-2 px-4">
          {isPickingFarm ? (
            <button
              type="button"
              onClick={cancelFarmPick}
              aria-label="بازگشت"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[#111c2d] shadow-md transition active:scale-95 hover:text-[#006b2c]"
            >
              <ChevronLeft className="size-5 rotate-180" strokeWidth={2} />
            </button>
          ) : (
            <Link
              href="/"
              aria-label="خانه"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[#111c2d] shadow-md transition active:scale-95 hover:text-[#006b2c]"
            >
              <Home className="size-5" strokeWidth={2} />
            </Link>
          )}

          <div className="flex h-11 max-w-[240px] flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 text-[#111c2d] shadow-md">
            {isPickingFarm ? (
              <span className="truncate text-xs font-bold sm:text-sm">
                انتخاب موقعیت مزرعه
              </span>
            ) : (
              <Link
                href={listHref}
                className="flex min-w-0 items-center justify-center gap-2 hover:text-[#006b2c]"
              >
                <List
                  className="size-5 shrink-0 text-[#006b2c]"
                  strokeWidth={2.25}
                />
                <span className="truncate text-xs font-bold sm:text-sm">
                  {listPillLabel}
                </span>
              </Link>
            )}
          </div>

          <Link
            href="/support/tickets"
            aria-label="پشتیبانی"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[#111c2d] shadow-md transition active:scale-95 hover:text-[#006b2c]"
          >
            <Headset className="size-[1.35rem]" strokeWidth={2} />
          </Link>
        </div>

        <div className="pointer-events-auto mx-auto flex w-full max-w-md justify-end px-4 pt-3">
          <button
            type="button"
            onClick={locateMe}
            disabled={locating}
            aria-label="موقعیت من"
            className="flex size-11 items-center justify-center rounded-full bg-white text-[#006b2c] shadow-md transition active:scale-95 hover:bg-slate-50 disabled:opacity-70"
          >
            {locating ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <LocateFixed className="size-5" strokeWidth={2.25} />
            )}
          </button>
        </div>

        {!isPickingFarm && (isLoadingMarkers || isEmpty) ? (
          <div className="pointer-events-none mx-auto mt-2 flex w-full max-w-md justify-center px-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/95 px-3 py-1.5 text-[11px] font-medium text-[#3e4a3d] shadow-md backdrop-blur">
              {isLoadingMarkers ? (
                <>
                  <Loader2 className="size-3.5 animate-spin text-[#006b2c]" />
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

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 pb-[max(1rem,env(safe-area-inset-bottom))] pt-10">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-[#EBF2E8]/90 via-[#EBF2E8]/40 to-transparent" />
        <div className="pointer-events-auto relative mx-auto w-full max-w-md px-4">
          {isPickingFarm ? (
            <div className="space-y-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-xl">
              {pendingTarget ? (
                <ServiceRequestLockBanner
                  compact
                  providerName={pendingTarget.name}
                />
              ) : (
                <p className="px-1 text-center text-[12px] font-medium leading-5 text-[#3e4a3d]">
                  نقشه را جابه‌جا کنید تا پین روی مزرعه قرار بگیرد
                </p>
              )}
              {pendingTarget ? (
                <p className="px-1 text-center text-[11px] leading-5 text-[#6e7b6c]">
                  حالا پین را روی مزرعه بگذارید؛ درخواست فقط برای همین نفر ثبت می‌شود
                </p>
              ) : null}
              <Button
                type="button"
                onClick={confirmFarmAndContinue}
                className="h-12 w-full gap-2 rounded-full bg-[#006b2c] text-sm font-bold text-white shadow-md hover:bg-[#00873a] sm:text-base"
              >
                <CheckCircle2 className="size-5" />
                تأیید و ادامه درخواست
              </Button>
            </div>
          ) : selected ? (
            <MapProviderCard
              marker={selected}
              category={category}
              isLive={isLive}
              profileHref={detailHref(selected)}
              onRequest={() => {
                const locked = lockTargetFromMarker(selected);
                if (!locked) return;
                startRequest(locked);
              }}
              onClose={() => setSelected(null)}
            />
          ) : (
            <Button
              type="button"
              onClick={() => startRequest(null)}
              className="h-12 w-full gap-2 rounded-full bg-[#006b2c] text-sm font-bold text-white shadow-md hover:bg-[#00873a] sm:text-base"
            >
              <CheckCircle2 className="size-5" />
              ثبت درخواست خدمت {config.shortLabelFa}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

const FarmCenterPin = ({ lifting = false }: { lifting?: boolean }) => (
  <div className="flex flex-col items-center">
    <div className="mb-1.5 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-[#006b2c] px-3 py-1 text-xs font-bold text-white shadow-lg">
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#7ffc97] opacity-75" />
        <span className="relative size-1.5 rounded-full bg-[#7ffc97]" />
      </span>
      <span>محل مزرعه</span>
    </div>
    <div className="relative flex flex-col items-center drop-shadow-xl">
      <div className="flex size-10 items-center justify-center rounded-full bg-[#006b2c] text-white shadow-lg ring-4 ring-white">
        <MapPin className="size-5 fill-white" strokeWidth={0} />
      </div>
      <div className="-mt-0.5 size-0 border-x-[5px] border-t-[8px] border-x-transparent border-t-[#006b2c]" />
    </div>
    <div
      className={cn(
        "mt-0.5 h-1.5 w-4 rounded-full bg-black/25 blur-[1.5px] transition-opacity",
        lifting ? "opacity-40" : "opacity-100",
      )}
    />
  </div>
);

const ServiceMapMarker = ({
  name,
  statusLabel,
  mapIconSrc,
  emphasize,
  busy,
  compact = false,
  tiltClass,
}: {
  name: string;
  statusLabel: string | null;
  mapIconSrc: string;
  emphasize: boolean;
  busy: boolean;
  compact?: boolean;
  tiltClass: string;
}) => {
  const labelText = statusLabel ? `${name} (${statusLabel})` : name;
  const showLabel = !compact || emphasize;

  return (
    <div
      className={cn(
        "group relative flex cursor-pointer flex-col items-center",
        emphasize ? "z-20" : "z-10",
      )}
    >
      {showLabel ? (
        <div
          className={cn(
            "mb-1 flex max-w-[11.5rem] items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium shadow-md transition-transform group-hover:scale-105",
            emphasize
              ? "border-white/10 bg-[#16221c] px-3 py-1 text-xs font-bold text-white shadow-lg"
              : "border-slate-100 bg-white/95 text-[#111c2d]",
          )}
        >
          <span
            className={cn(
              "size-1.5 shrink-0 rounded-full",
              emphasize
                ? busy
                  ? "size-2 animate-pulse bg-[#62df7d]"
                  : "size-2 bg-[#62df7d]"
                : "bg-[#2f6a45]",
            )}
          />
          <span className="truncate">{labelText}</span>
        </div>
      ) : null}

      <div
        className={cn(
          "relative flex items-center justify-center",
          emphasize ? "size-24" : compact ? "size-12" : "size-16",
        )}
      >
        {emphasize ? (
          <>
            <div className="absolute size-24 animate-ping rounded-full bg-[#006b2c]/20 opacity-60" />
            <div className="absolute size-20 rounded-full border border-[#006b2c]/40 bg-[#006b2c]/10" />
          </>
        ) : null}
        <div
          className={cn(
            "relative z-10 flex items-center justify-center drop-shadow-xl transition-transform group-hover:scale-110",
            emphasize
              ? "size-20"
              : cn(compact ? "size-12" : "size-16", "drop-shadow-md", tiltClass),
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- map marker asset from /public */}
          <img
            src={mapIconSrc}
            alt=""
            className={cn(
              "pointer-events-none size-full select-none object-contain drop-shadow-sm",
              !emphasize && "opacity-95",
            )}
            draggable={false}
          />
        </div>
      </div>
      <div
        className={cn(
          "rounded-full bg-black/25",
          emphasize
            ? "-mt-1 h-2 w-8 blur-[2px]"
            : compact
              ? "h-1 w-4 blur-[1px]"
              : "h-1.5 w-6 blur-[1.5px]",
        )}
      />
    </div>
  );
};

const MapProviderCard = ({
  marker,
  category,
  isLive,
  profileHref,
  onRequest,
  onClose,
}: {
  marker: ServiceMarker;
  category: ServiceCategoryPhase0;
  isLive: boolean;
  profileHref: string;
  onRequest: () => void;
  onClose: () => void;
}) => {
  const config = SERVICE_CATEGORY_CONFIG[category];
  const title = markerDisplayName(marker);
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
  const busy = isMarkerBusy(marker, isLive);
  const statusLabel = isLive
    ? busy
      ? SERVICE_PRESENCE_STATUS_LABELS.BUSY
      : SERVICE_PRESENCE_STATUS_LABELS.AVAILABLE
    : null;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl">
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
            <span className="flex size-full items-center justify-center bg-[#006b2c]/10 text-[#006b2c]">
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
                <h2 className="line-clamp-1 text-[15px] font-bold leading-6 text-[#111c2d]">
                  {title}
                </h2>
              </Link>

              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#3e4a3d]">
                {marker.cityName ? (
                  <span className="inline-flex min-w-0 items-center gap-0.5">
                    <MapPin className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{marker.cityName}</span>
                  </span>
                ) : null}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {statusLabel ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                      busy
                        ? "bg-amber-50 text-amber-800"
                        : "bg-[#b2f1c2]/50 text-[#14512f]",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        busy ? "bg-amber-500" : "bg-[#006b2c]",
                      )}
                    />
                    {statusLabel}
                  </span>
                ) : (
                  <span className="rounded-full bg-[#edf3eb] px-2 py-0.5 text-[10px] font-bold text-[#14512f]">
                    {config.shortLabelFa}
                  </span>
                )}

                {priceAmount ? (
                  <span className="text-[13px] font-extrabold tabular-nums text-[#006b2c]">
                    {priceAmount}
                    {priceBasis ? (
                      <span className="mr-1 text-[10px] font-medium text-[#6e7b6c]">
                        / {priceBasis}
                      </span>
                    ) : null}
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-[#6e7b6c]">
                    قیمت توافقی
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f0f3ff] text-[#3e4a3d] transition hover:bg-[#e7eeff] hover:text-[#111c2d]"
              aria-label="بستن"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-slate-100 bg-[#fafbfa] px-3.5 py-2.5">
        <Button
          type="button"
          onClick={onRequest}
          className="h-11 flex-1 gap-1.5 rounded-full bg-[#006b2c] text-[13px] font-bold hover:bg-[#00873a]"
        >
          <Lock className="size-3.5" />
          درخواست از این ارائه‌دهنده
        </Button>
        <Link
          href={profileHref}
          className="inline-flex h-11 flex-1 items-center justify-center gap-0.5 rounded-full border border-slate-100 bg-white text-[13px] font-bold text-[#111c2d] transition hover:bg-[#f7f8f6]"
        >
          مشاهده پروفایل
          <ChevronLeft className="size-4 text-[#6e7b6c]" />
        </Link>
      </div>
    </div>
  );
};
