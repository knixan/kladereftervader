// src\components\Forecast.tsx
import Image from "next/image";
import type { ForecastItem } from "@/types/weather.d";
import { getWeatherTip } from "@/lib/weatherTip";

interface ForecastProps {
  items: ForecastItem[];
  iconUrlBase: string;
}

export default function Forecast({ items, iconUrlBase }: ForecastProps) {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <aside className="w-full rounded-[32px] bg-[#eaf6ff] border border-[#d5edff] p-5 sm:p-6 shadow-sm">
      <h3 className="text-2xl font-black text-center mb-6">
        Prognos - Senare idag
      </h3>

      <div className="grid grid-cols-2 gap-4">
        {items.map((item) => {
          // Samma regel som huvudkortet: väderkod, temperatur och vind.
          const clothes = getWeatherTip(
            item.weather[0].id,
            item.main.temp,
            item.wind.speed,
          );

          return (
            <div
              key={item.dt}
              className="rounded-3xl p-4 text-center text-white shadow-lg"
              style={{
                backgroundColor: clothes.color,
              }}
            >
              <p className="font-black text-lg">
                Kl{" "}
                {new Date(item.dt * 1000).toLocaleTimeString("sv-SE", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>

              <Image
                src={`${iconUrlBase}${item.weather[0].icon}@2x.png`}
                alt={item.weather[0].description}
                width={70}
                height={70}
                className="mx-auto"
              />

              <Image
                src={clothes.imagePath}
                alt="Klädtips"
                width={250}
                height={350}
                className="mx-auto"
              />

              <p className="text-4xl font-black">
                {Math.round(item.main.temp)}°
              </p>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
