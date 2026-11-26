import { useState, useEffect, useCallback } from "react";
import { getCookie, setCookie } from "cookies-next";
import { WeatherData, ForecastData, ForecastItem } from "@/types/weather.d";

const API_KEY = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;
const API_URL = "https://api.openweathermap.org/data/2.5";
const API_ICON_URL = "https://openweathermap.org/img/wn/";

export default function useWeather() {
  const [city, setCity] = useState<string>("");
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [forecastData, setForecastData] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Sök via stadsnamn
  const fetchWeatherData = useCallback(async (searchCity: string) => {
    if (!searchCity || !API_KEY) {
      setError("Skriv en stad och prova igen.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const currentWeatherResponse = await fetch(
        `${API_URL}/weather?q=${searchCity}&appid=${API_KEY}&units=metric&lang=sv`,
      );
      if (!currentWeatherResponse.ok) {
        throw new Error("Staden hittades inte, kontrollera stavningen!");
      }
      const currentData: WeatherData = await currentWeatherResponse.json();

      const forecastResponse = await fetch(
        `${API_URL}/forecast?lat=${currentData.coord.lat}&lon=${currentData.coord.lon}&appid=${API_KEY}&units=metric&lang=sv`,
      );
      if (!forecastResponse.ok) {
        throw new Error("Kunde inte hämta prognosdata.");
      }
      const fData: ForecastData = await forecastResponse.json();

      setWeatherData(currentData);
      setForecastData(fData);
      setCookie("last_city", searchCity, { maxAge: 60 * 60 * 24 * 30 });
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Ett okänt fel inträffade.");
      }
      setWeatherData(null);
      setForecastData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Sök via GPS / Min plats
  const getWeatherByLocation = useCallback(
    async (lat?: number, lon?: number) => {
      if (!API_KEY) {
        setError("API-nyckeln saknas. Kontrollera din .env-fil.");
        return;
      }

      const hasCoords = typeof lat === "number" && typeof lon === "number";
      const getCoords = () =>
        new Promise<GeolocationPosition>((resolve, reject) => {
          if (typeof navigator === "undefined" || !navigator.geolocation) {
            reject(new Error("Geolocation stöds inte i din webbläsare."));
            return;
          }
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
          });
        });

      setLoading(true);
      setError(null);

      try {
        let latitude = lat;
        let longitude = lon;

        if (!hasCoords) {
          const position = await getCoords();
          latitude = position.coords.latitude;
          longitude = position.coords.longitude;
        }

        const currentWeatherResponse = await fetch(
          `${API_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric&lang=sv`,
        );
        if (!currentWeatherResponse.ok) {
          throw new Error("Kunde inte hämta väder för din plats.");
        }
        const currentData: WeatherData = await currentWeatherResponse.json();

        const forecastResponse = await fetch(
          `${API_URL}/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric&lang=sv`,
        );
        if (!forecastResponse.ok) {
          throw new Error("Kunde inte hämta prognosdata för din plats.");
        }
        const fData: ForecastData = await forecastResponse.json();

        setWeatherData(currentData);
        setForecastData(fData);
        setCity(currentData.name || "");
        setCookie("last_city", currentData.name || "", {
          maxAge: 60 * 60 * 24 * 30,
        });
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Ett okänt fel inträffade.");
        }
        setWeatherData(null);
        setForecastData(null);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // 3. Filtrera timprognos (senare idag)
  const getFilteredForecast = useCallback(() => {
    if (!forecastData) return null;
    return forecastData.list.slice(0, 4);
  }, [forecastData]);

  // 4. Filtrera fram 7-dagarsprognosen — väljer datapunkten närmast kl 12:00 per dag
  const getSevenDayForecast = useCallback(() => {
    if (!forecastData) return null;

    const today = new Date().toLocaleDateString("sv-SE");
    const byDate: Record<string, ForecastItem[]> = {};

    forecastData.list.forEach((item) => {
      const dateStr = new Date(item.dt * 1000).toLocaleDateString("sv-SE");
      if (dateStr === today) return;
      if (!byDate[dateStr]) byDate[dateStr] = [];
      byDate[dateStr].push(item);
    });

    const dailyForecasts = Object.values(byDate).map((items) =>
      items.reduce((best, item) => {
        const hour = new Date(item.dt * 1000).getHours();
        const bestHour = new Date(best.dt * 1000).getHours();
        return Math.abs(hour - 12) < Math.abs(bestHour - 12) ? item : best;
      }),
    );

    return dailyForecasts.slice(0, 5);
  }, [forecastData]);

  // 5. Automatisk laddning vid start
  useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window as typeof window & {
      __mammasvaderInitialLoadDone?: boolean;
    };
    if (w.__mammasvaderInitialLoadDone) return;
    w.__mammasvaderInitialLoadDone = true;

    const loadInitial = async () => {
      try {
        const deniedBefore = localStorage.getItem("locationDenied") === "true";
        const lastLocation = localStorage.getItem("lastLocation");
        if (!deniedBefore && lastLocation) {
          const [latStr, lonStr] = lastLocation.split(",");
          const lat = parseFloat(latStr);
          const lon = parseFloat(lonStr);
          if (!isNaN(lat) && !isNaN(lon)) {
            await getWeatherByLocation(lat, lon);
            return;
          }
        }
      } catch {
        // ignore
      }

      const savedCity = getCookie("last_city");
      if (savedCity && typeof savedCity === "string") {
        setCity(savedCity);
        await fetchWeatherData(savedCity);
      }
    };

    void loadInitial();
  }, [fetchWeatherData, getWeatherByLocation]);

  return {
    city,
    setCity,
    weatherData,
    forecastData,
    loading,
    error,
    fetchWeatherData,
    getWeatherByLocation,
    getFilteredForecast,
    getSevenDayForecast,
    API_ICON_URL,
  };
}
