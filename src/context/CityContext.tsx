import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_CITY, FEATURED_CITIES } from '../data/cities';
import type { CityInfo } from '../types';

export interface SelectedCityState {
  name: string;
  country: string;
  lat: number;
  lon: number;
  timezone: string;
  isAutoDetected?: boolean;
}

interface GeolocationDetectResult {
  ok: boolean;
  error?: string;
}

interface CityContextValue {
  selectedCity: SelectedCityState;
  setCity: (city: SelectedCityState) => void;
  presetCities: CityInfo[];
  detectLocation: () => Promise<GeolocationDetectResult>;
  detectingLocation: boolean;
  locationError: string | null;
}

const STORAGE_KEY = 'dlh_selected_city_v1';

const CityContext = createContext<CityContextValue | undefined>(undefined);

function readInitialCity(): SelectedCityState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SelectedCityState>;
      if (
        typeof parsed.name === 'string' &&
        typeof parsed.lat === 'number' &&
        typeof parsed.lon === 'number'
      ) {
        return {
          name: parsed.name,
          country: typeof parsed.country === 'string' ? parsed.country : 'International',
          lat: parsed.lat,
          lon: parsed.lon,
          timezone: typeof parsed.timezone === 'string' ? parsed.timezone : 'auto',
          isAutoDetected: Boolean(parsed.isAutoDetected),
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    name: DEFAULT_CITY.name,
    country: DEFAULT_CITY.country,
    lat: DEFAULT_CITY.lat,
    lon: DEFAULT_CITY.lon,
    timezone: DEFAULT_CITY.timezone,
    isAutoDetected: false,
  };
}

export function CityProvider({ children }: { children: React.ReactNode }) {
  const [selectedCity, setSelectedCity] = useState<SelectedCityState>(readInitialCity);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedCity));
    } catch {
      // Ignore storage write errors
    }
  }, [selectedCity]);

  const setCity = useCallback((city: SelectedCityState) => {
    setLocationError(null);
    setSelectedCity({ ...city, isAutoDetected: Boolean(city.isAutoDetected) });
  }, []);

  const detectLocation = useCallback((): Promise<GeolocationDetectResult> => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      const msg = 'Browser location detection is not supported in this browser. Please select a city manually.';
      setLocationError(msg);
      return Promise.resolve({ ok: false, error: msg });
    }

    setDetectingLocation(true);
    setLocationError(null);

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const { latitude, longitude } = pos.coords;
            const res = await fetch(
              `/api/weather/reverse?lat=${encodeURIComponent(String(latitude))}&lon=${encodeURIComponent(String(longitude))}`,
            );
            if (!res.ok) throw new Error('Reverse geocoding failed.');
            const json = (await res.json()) as {
              city?: { name: string; country: string; lat: number; lon: number; timezone: string };
            };
            if (json.city) {
              setSelectedCity({
                ...json.city,
                isAutoDetected: true,
              });
              setDetectingLocation(false);
              resolve({ ok: true });
              return;
            }
            throw new Error('Could not resolve locality name.');
          } catch {
            setSelectedCity({
              name: 'Nearest Forecast Grid',
              country: 'Detected Coordinates',
              lat: pos.coords.latitude,
              lon: pos.coords.longitude,
              timezone: 'auto',
              isAutoDetected: true,
            });
            setDetectingLocation(false);
            resolve({ ok: true });
          }
        },
        (err) => {
          let msg = 'Unable to determine your current location. Use manual city search instead.';
          if (err.code === err.PERMISSION_DENIED) {
            msg = 'Location permission was declined. You can search and save any city worldwide manually.';
          } else if (err.code === err.TIMEOUT) {
            msg = 'Location lookup timed out. Please search your city manually.';
          }
          setLocationError(msg);
          setDetectingLocation(false);
          resolve({ ok: false, error: msg });
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
      );
    });
  }, []);

  return (
    <CityContext.Provider
      value={{
        selectedCity,
        setCity,
        presetCities: FEATURED_CITIES,
        detectLocation,
        detectingLocation,
        locationError,
      }}
    >
      {children}
    </CityContext.Provider>
  );
}

export function useCity(): CityContextValue {
  const ctx = useContext(CityContext);
  if (!ctx) throw new Error('useCity must be used inside CityProvider');
  return ctx;
}
