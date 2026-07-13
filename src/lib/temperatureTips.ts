export interface TemperatureTip {
  text: string;
  imagePath: string;
  color: string;
  clothes: string[];
}

interface TemperatureBracket extends TemperatureTip {
  maxTemp: number | null; // null = ingen övre gräns (sista steget)
}

// Enda källan för temperaturgränser -> bild/färg/text/kläder.
// Används av både huvudkortet och prognoskorten så att samma
// avrundade gradtal alltid ger samma bild överallt i appen.
const TEMPERATURE_BRACKETS: TemperatureBracket[] = [
  {
    maxTemp: -3,
    text: "Superkallt! Ta på tjock vinterjacka, termobyxor, mössa, halsduk och vantar.",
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
  },
  {
    maxTemp: 4,
    text: "Kallt ute. Ta på vinterjacka, termobyxor, mössa, halsduk och vantar.",
    imagePath: "/klader/kallt.png",
    color: "#60a5fa",
    clothes: [
      "tshirt",
      "hoodie",
      "jacka",
      "termobyxor",
      "halsduk",
      "mossa",
      "vantar",
      "strumpor",
      "vinterskor",
    ],
  },
  {
    maxTemp: 10,
    text: "Lite kallt. Ta på jacka, byxor, mössa och tunna vantar.",
    imagePath: "/klader/kyligt.png",
    color: "#0d9488",
    clothes: [
      "tshirt",
      "hoodie",
      "jacka",
      "byxor",
      "mossa",
      "tunnavantar",
      "strumpor",
      "skor",
    ],
  },
  {
    maxTemp: 14,
    text: "Svalt ute. Ta på en tröja och vanliga byxor.",
    imagePath: "/klader/svalt.png",
    color: "#16a34a",
    clothes: ["tshirt", "jacka", "byxor", "strumpor", "skor"],
  },
  {
    maxTemp: 18,
    text: "Milt ute. En tunn jacka och vanliga kläder räcker.",
    imagePath: "/klader/milt.png",
    color: "#22c55e",
    clothes: ["tshirt", "hoodie", "byxor", "strumpor", "skor"],
  },
  {
    maxTemp: 21,
    text: "Skönt ute. Du kan ha t-shirt och vanliga byxor.",
    imagePath: "/klader/jummet.png",
    color: "#facc15",
    clothes: ["tshirt", "byxor", "strumpor", "skor"],
  },
  {
    maxTemp: 24,
    text: "Varmt ute. Ta på t-shirt och shorts. Drick vatten.",
    imagePath: "/klader/varmt.png",
    color: "#ea580c",
    clothes: ["tshirt", "shorts", "vatten", "strumpor", "skor"],
  },
  {
    maxTemp: null,
    text: "Mycket varmt! Ta på sommarkläder. Kom ihåg solkräm och vatten.",
    imagePath: "/klader/supervarmt.png",
    color: "#dc2626",
    clothes: [
      "tshirt",
      "linne",
      "shorts",
      "tofflor",
      "keps",
      "vatten",
      "solkram",
    ],
  },
];

// Rundar av temperaturen EN gång, precis som gradtalet som visas för
// användaren, så att bildvalet aldrig kan hamna i en annan "hink" än
// den grad som faktiskt står på skärmen.
export function getTemperatureTip(temperature: number): TemperatureTip {
  const rounded = Math.round(temperature);
  const bracket =
    TEMPERATURE_BRACKETS.find(
      (b) => b.maxTemp === null || rounded <= b.maxTemp,
    ) ?? TEMPERATURE_BRACKETS[TEMPERATURE_BRACKETS.length - 1];
  const { maxTemp: _maxTemp, ...tip } = bracket;
  return tip;
}
