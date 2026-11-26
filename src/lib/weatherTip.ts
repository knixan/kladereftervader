// Klädregeln för hela appen: väderkod + temperatur + vind -> ett råd.
// Ren funktion: ingen React, fetch, localStorage eller Date.now().
// Används av huvudkortet, prognosen och /om (via WEATHER_GUIDE).
import {
  getTemperatureGuide,
  getTemperatureTip,
  type WeatherGuideEntry,
  type WeatherTip,
} from "@/lib/temperatureTips";

export type { WeatherGuideEntry, WeatherTip };

// Väderkoder från OpenWeather: https://openweathermap.org/weather-conditions
const THUNDER_CODES = [200, 232] as const;
const SLEET_CODES = [611, 613] as const; // ingår i snö, prövas därför före snö
const SNOW_CODES = [600, 622] as const;
const DRIZZLE_CODES = [300, 321] as const;
const RAIN_CODES = [500, 531] as const;
const FOG_CODES = [701, 781] as const;

// Gränser. Temperaturen är avrundad, gränsen gäller "upp till och med".
const STORM_WIND = 24; // m/s, och mer
const STORM_COLD_MAX = 5; // °
const WINDY_WIND = 10; // m/s, och mer
const WINDY_COLD_MAX = 0; // °
const SNOW_VERY_COLD_MAX = -3; // °
const RAIN_COLD_MAX = 10; // °
const FOG_COLD_MAX = 0; // °
const FOG_CHILLY_MAX = 10; // °

const WINTER_CLOTHES = [
  "tshirt",
  "hoodie",
  "jacka",
  "termobyxor",
  "halsduk",
  "mossa",
  "vantar",
  "strumpor",
  "vinterskor",
];

const THUNDER: WeatherTip = {
  title: "Åska",
  text: "Det åskar. Gå in nu.",
  imagePath: "/klader/åska.png",
  color: "#64748b",
  clothes: ["tshirt", "regnklader", "strumpor", "gummistovlar"],
};

const STORM_COLD: WeatherTip = {
  title: "Storm och kyla",
  text: "Mycket vind och kallt. Ta på varma kläder.",
  imagePath: "/klader/snöstorm.png",
  color: "#3b82f6",
  clothes: WINTER_CLOTHES,
};

const STORM: WeatherTip = {
  title: "Storm",
  text: "Mycket vind ute. Stanna inne om du vill.",
  imagePath: "/klader/storm.png",
  color: "#475569",
  clothes: ["tshirt", "jacka", "byxor", "strumpor", "skor"],
};

const WINDY_COLD: WeatherTip = {
  title: "Blåsigt och kallt",
  text: "Blåsigt och kallt. Skydda dig mot vinden.",
  imagePath: "/klader/snöstorm.png",
  color: "#3b82f6",
  clothes: WINTER_CLOTHES,
};

const SLEET: WeatherTip = {
  title: "Slask",
  text: "Det är slask ute. Ta på fleasfodrade regnkläder och gummistövlar.",
  imagePath: "/klader/slask.png",
  color: "#3b82f6",
  clothes: ["tshirt", "hoodie", "regnklader", "strumpor", "gummistovlar"],
};

const SNOW_VERY_COLD: WeatherTip = {
  title: "Snö och superkallt",
  text: "Det snöar och är superkallt. Ta på tjock vinterjacka, mössa, halsduk och vantar.",
  imagePath: "/klader/superkallt.png",
  color: "#2563eb",
  clothes: [
    "tshirt",
    "hoodie",
    "jacka",
    "langkalsonger",
    "termobyxor",
    "halsduk",
    "mossa",
    "vantar",
    "strumpor",
    "vinterskor",
  ],
};

const SNOW: WeatherTip = {
  title: "Snö",
  text: "Det snöar. Ta på vinterjacka, mössa, halsduk och vantar.",
  imagePath: "/klader/kallt.png",
  color: "#60a5fa",
  clothes: WINTER_CLOTHES,
};

const RAIN_COLD: WeatherTip = {
  title: "Regn och kallt",
  text: "Det regnar och är kallt. Ta på regnkläder och gummistövlar.",
  imagePath: "/klader/regn.png",
  color: "#3b82f6",
  clothes: ["tshirt", "regnklader", "strumpor", "gummistovlar"],
};

const RAIN: WeatherTip = {
  title: "Regn",
  text: "Det regnar. Ta på regnkläder eller ta paraply.",
  imagePath: "/klader/regn.png",
  color: "#60a5fa",
  clothes: ["tshirt", "regnklader", "strumpor", "paraply"],
};

const FOG_COLD: WeatherTip = {
  title: "Dimma och kallt",
  text: "Dimma och kallt. Ta på jacka, mössa, halsduk och vantar.",
  imagePath: "/klader/kallt.png",
  color: "#475569",
  clothes: WINTER_CLOTHES,
};

const FOG_CHILLY: WeatherTip = {
  title: "Dimma och lite kallt",
  text: "Det är dimma ute. Lite kallt — ta på jacka och mössa.",
  imagePath: "/klader/kyligt.png",
  color: "#64748b",
  clothes: ["tshirt", "hoodie", "jacka", "byxor", "mossa", "strumpor", "skor"],
};

const FOG: WeatherTip = {
  title: "Dimma",
  text: "Det är dimma ute. Svårt att se.",
  imagePath: "/klader/svalt.png",
  color: "#9ca3af",
  clothes: ["tshirt", "jacka", "byxor", "strumpor", "skor"],
};

const inRange = (id: number, [min, max]: readonly [number, number]) =>
  id >= min && id <= max;

// Ordningen spelar roll: åska → storm → blåsigt och kallt → slask → snö
// → regn → dimma → temperatur. Ett nytt block läggs på rätt plats.
export function getWeatherTip(
  weatherId: number,
  temperature: number,
  windSpeed: number,
): WeatherTip {
  // Avrunda en gång: samma tal som visas på skärmen väljer rådet.
  const t = Math.round(temperature);

  if (inRange(weatherId, THUNDER_CODES)) return THUNDER;

  if (windSpeed >= STORM_WIND) return t <= STORM_COLD_MAX ? STORM_COLD : STORM;

  if (windSpeed >= WINDY_WIND && t <= WINDY_COLD_MAX) return WINDY_COLD;

  if (inRange(weatherId, SLEET_CODES)) return SLEET;

  if (inRange(weatherId, SNOW_CODES))
    return t <= SNOW_VERY_COLD_MAX ? SNOW_VERY_COLD : SNOW;

  if (inRange(weatherId, DRIZZLE_CODES) || inRange(weatherId, RAIN_CODES))
    return t <= RAIN_COLD_MAX ? RAIN_COLD : RAIN;

  if (inRange(weatherId, FOG_CODES)) {
    if (t <= FOG_COLD_MAX) return FOG_COLD;
    if (t <= FOG_CHILLY_MAX) return FOG_CHILLY;
    return FOG;
  }

  return getTemperatureTip(t);
}

// Alla råd med villkor, för /om. Villkoren byggs från samma gränser
// som getWeatherTip använder, så sidan kan inte säga något annat än appen.
export const WEATHER_GUIDE: WeatherGuideEntry[] = [
  ...getTemperatureGuide(),
  { condition: "Åska", tip: THUNDER },
  {
    condition: `Vind ${STORM_WIND} m/s eller mer och ${STORM_COLD_MAX}° eller kallare`,
    tip: STORM_COLD,
  },
  { condition: `Vind ${STORM_WIND} m/s eller mer`, tip: STORM },
  {
    condition: `Vind ${WINDY_WIND} m/s eller mer och ${WINDY_COLD_MAX}° eller kallare`,
    tip: WINDY_COLD,
  },
  { condition: "Snöblandat regn", tip: SLEET },
  {
    condition: `Snö och ${SNOW_VERY_COLD_MAX}° eller kallare`,
    tip: SNOW_VERY_COLD,
  },
  { condition: "Snö", tip: SNOW },
  { condition: `Regn och ${RAIN_COLD_MAX}° eller kallare`, tip: RAIN_COLD },
  { condition: `Regn och ${RAIN_COLD_MAX + 1}° eller varmare`, tip: RAIN },
  { condition: `Dimma och ${FOG_COLD_MAX}° eller kallare`, tip: FOG_COLD },
  {
    condition: `Dimma och ${FOG_COLD_MAX + 1}° till ${FOG_CHILLY_MAX}°`,
    tip: FOG_CHILLY,
  },
  { condition: `Dimma och ${FOG_CHILLY_MAX + 1}° eller varmare`, tip: FOG },
];
