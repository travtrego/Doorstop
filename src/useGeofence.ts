import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabaseClient';
import { todayLocal } from './storage';

export interface GeofenceSettings {
  homeLat: number | null;
  homeLng: number | null;
  radiusMeters: number;
  enabled: boolean;
}

interface Row {
  home_lat: number | null;
  home_lng: number | null;
  radius_meters: number;
  geofence_enabled: boolean;
}

function mapRow(row: Row | null): GeofenceSettings {
  return {
    homeLat: row?.home_lat ?? null,
    homeLng: row?.home_lng ?? null,
    radiusMeters: row?.radius_meters ?? 150,
    enabled: row?.geofence_enabled ?? false,
  };
}

/** Great-circle distance in meters between two lat/lng points. */
function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function useGeofenceSettings(userId: string) {
  const [settings, setSettings] = useState<GeofenceSettings>({
    homeLat: null,
    homeLng: null,
    radiusMeters: 150,
    enabled: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('user_settings')
        .select('home_lat, home_lng, radius_meters, geofence_enabled')
        .eq('user_id', userId)
        .maybeSingle();
      if (!cancelled) {
        setSettings(mapRow(data));
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const save = useCallback(
    async (patch: Partial<GeofenceSettings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      const { error } = await supabase.from('user_settings').upsert({
        user_id: userId,
        home_lat: next.homeLat,
        home_lng: next.homeLng,
        radius_meters: next.radiusMeters,
        geofence_enabled: next.enabled,
        updated_at: new Date().toISOString(),
      });
      return error;
    },
    [settings, userId],
  );

  return { settings, loading, save };
}

/**
 * Foreground-only best-effort nudge: while the app is open and this hook is
 * mounted, watches position and fires a Notification if the user has
 * wandered outside the home radius without checking in today. Cannot run
 * when the app/tab is closed — that would need a native app with background
 * location permission, which a PWA can't get.
 */
export function useGeofenceWatcher(
  settings: GeofenceSettings,
  checkedInToday: boolean,
): void {
  const nudgedDateRef = useRef<string | null>(null);

  useEffect(() => {
    if (!settings.enabled || settings.homeLat == null || settings.homeLng == null) return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const today = todayLocal();
        if (checkedInToday) return;
        if (nudgedDateRef.current === today) return;

        const distance = distanceMeters(
          settings.homeLat!,
          settings.homeLng!,
          pos.coords.latitude,
          pos.coords.longitude,
        );
        if (distance <= settings.radiusMeters) return;

        nudgedDateRef.current = today;
        if (typeof Notification === 'undefined') return;
        if (Notification.permission === 'granted') {
          new Notification('Doorstop', {
            body: "You're away from home and haven't checked in today.",
            icon: '/icon-192.svg',
          });
        } else if (Notification.permission !== 'denied') {
          void Notification.requestPermission().then((perm) => {
            if (perm === 'granted') {
              new Notification('Doorstop', {
                body: "You're away from home and haven't checked in today.",
                icon: '/icon-192.svg',
              });
            }
          });
        }
      },
      () => {
        // permission denied or unavailable — silently do nothing, this is best-effort
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 20_000 },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [settings.enabled, settings.homeLat, settings.homeLng, settings.radiusMeters, checkedInToday]);
}
