export type UserGeoPosition = {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
};

const GEO_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 20_000,
  maximumAge: 0,
};

/** Prefer a fresh reading if older than this. */
export const USER_LOCATION_MAX_AGE_MS = 20_000;
/** Good enough to stop early while sampling. */
const TARGET_ACCURACY_M = 25;
/** Hard reject noisy ISP/city-level guesses. */
const MAX_USEFUL_ACCURACY_M = 250;
const SAMPLE_WINDOW_MS = 5_500;
const HARD_DEADLINE_MS = 12_000;

const toUserPosition = (position: GeolocationPosition): UserGeoPosition => ({
  latitude: position.coords.latitude,
  longitude: position.coords.longitude,
  accuracy: Number.isFinite(position.coords.accuracy) ? position.coords.accuracy : 9999,
  timestamp: position.timestamp || Date.now(),
});

export const isFreshUserLocation = (
  location: UserGeoPosition | null | undefined,
  maxAgeMs = USER_LOCATION_MAX_AGE_MS,
) => {
  if (!location) return false;
  if (location.accuracy > MAX_USEFUL_ACCURACY_M) return false;
  return Date.now() - location.timestamp <= maxAgeMs;
};

export const distanceMeters = (
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
) => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earth = 6_371_000;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * earth * Math.asin(Math.min(1, Math.sqrt(h)));
};

/** Whether a new GPS sample should replace the current marker (anti-jitter). */
export const shouldAcceptGeoUpdate = (
  current: UserGeoPosition | null,
  next: UserGeoPosition,
) => {
  if (next.accuracy > MAX_USEFUL_ACCURACY_M) return false;
  if (!current) return true;

  const moved = distanceMeters(current, next);
  const muchBetter = next.accuracy <= current.accuracy * 0.75;
  const slightlyBetterAndStable =
    next.accuracy < current.accuracy && moved < 8 && next.accuracy <= TARGET_ACCURACY_M + 10;
  const realMove =
    moved >= 10 && next.accuracy <= Math.max(current.accuracy * 1.35, TARGET_ACCURACY_M + 15);

  return muchBetter || slightlyBetterAndStable || realMove;
};

/**
 * Sample GPS via watchPosition and return the best-accuracy fix.
 * Stops early when accuracy is good enough.
 */
export const acquireBestPosition = (): Promise<UserGeoPosition> => {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.reject(new Error("unsupported"));
  }

  return new Promise((resolve, reject) => {
    let best: UserGeoPosition | null = null;
    let settled = false;
    let watchId: number | null = null;
    let sampleTimer: ReturnType<typeof setTimeout> | null = null;
    let hardTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (watchId != null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      if (sampleTimer) clearTimeout(sampleTimer);
      if (hardTimer) clearTimeout(hardTimer);
    };

    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (best) resolve(best);
      else reject(error ?? new Error("unavailable"));
    };

    const consider = (position: GeolocationPosition) => {
      const next = toUserPosition(position);
      if (!Number.isFinite(next.latitude) || !Number.isFinite(next.longitude)) return;
      if (!best || next.accuracy < best.accuracy) best = next;
      if (best.accuracy <= TARGET_ACCURACY_M) finish();
    };

    try {
      watchId = navigator.geolocation.watchPosition(
        consider,
        (error) => {
          if (best) finish();
          else {
            const code = error?.code;
            if (code === 1) finish(new Error("denied"));
            else if (code === 3) finish(new Error("timeout"));
            else finish(new Error("unavailable"));
          }
        },
        GEO_OPTIONS,
      );
    } catch {
      finish(new Error("unsupported"));
      return;
    }

    // Also kick an immediate one-shot (some browsers give a faster first fix).
    navigator.geolocation.getCurrentPosition(consider, () => undefined, GEO_OPTIONS);

    sampleTimer = setTimeout(() => {
      if (best) finish();
    }, SAMPLE_WINDOW_MS);

    hardTimer = setTimeout(() => finish(new Error("timeout")), HARD_DEADLINE_MS);
  });
};

/** Continuous GPS updates; caller should clear on unmount. */
export const watchUserPosition = (
  onUpdate: (position: UserGeoPosition) => void,
  onError?: (reason: "denied" | "unavailable") => void,
) => {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    onError?.("unavailable");
    return () => undefined;
  }

  const watchId = navigator.geolocation.watchPosition(
    (position) => onUpdate(toUserPosition(position)),
    (error) => {
      if (error.code === 1) onError?.("denied");
      else onError?.("unavailable");
    },
    GEO_OPTIONS,
  );

  return () => navigator.geolocation.clearWatch(watchId);
};

/** Approx circle in meters around a point (WGS84). */
export const accuracyCircleGeoJson = (
  longitude: number,
  latitude: number,
  radiusMeters: number,
  points = 64,
): GeoJSON.FeatureCollection<GeoJSON.Polygon> => {
  const radius = Math.max(12, Math.min(radiusMeters, 400));
  const coords: [number, number][] = [];
  const latRad = (latitude * Math.PI) / 180;

  for (let i = 0; i <= points; i += 1) {
    const bearing = (i / points) * 2 * Math.PI;
    const dx = radius * Math.sin(bearing);
    const dy = radius * Math.cos(bearing);
    const dLat = dy / 111_320;
    const dLng = dx / (111_320 * Math.cos(latRad));
    coords.push([longitude + dLng, latitude + dLat]);
  }

  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "Polygon",
          coordinates: [coords],
        },
      },
    ],
  };
};
