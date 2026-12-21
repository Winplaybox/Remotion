import { P, StoryDioramaSchema, type StoryDiorama, type StoryDioramaInput } from "../../engines/story-diorama/src/model";

/**
 * EpicBharatSaga — one episode per day, numbered globally across seasons.
 * Channel day N = global episode N. Seasons run back to back (SEASONS order).
 * Every episode cites its source in a comment. Unwritten episodes fail closed.
 */

export interface Season {
  id: string;
  /** Shown in the series header, e.g. "VISHNU SEASON". */
  name: string;
  /** Short name for titles, e.g. "Vishnu". */
  short: string;
  outline: readonly string[];
  palette: StoryDioramaInput["palette"];
  hashtags: string;
  tags: readonly string[];
}

const PAL = { paper: "#F5EEDF", ink: "#1C1A17", accent: "#F0533F", accent2: "#F6B93B", accent3: "#5BD17A" };

/** Season roadmap. Outlines after Vishnu are the plan; episodes are written ahead by the daily ops task. */
export const SEASONS: readonly Season[] = [
  {
    id: "vishnu", name: "VISHNU SEASON", short: "Vishnu", palette: PAL,
    outline: ["MATSYA", "KURMA", "VARAHA", "NARASIMHA", "VAMANA", "PARASHURAMA", "RAMA", "KRISHNA", "BUDDHA", "KALKI"],
    hashtags: "#sanatandharma #vishnu #dashavatar #hindumythology",
    tags: ["vishnu", "dashavatar", "bhagavata purana"]
  },
  {
    id: "shiva", name: "SHIV SEASON", short: "Mahadev", palette: { ...PAL, accent: "#4FA3D8" },
    outline: ["NEELKANTH", "SATI", "GANGADHAR", "ARDHANARISHWAR", "JYOTIRLINGA", "TRIPURARI", "MARKANDEYA", "KIRAT ARJUN", "RAVAN AUR KAILASH", "NANDI"],
    hashtags: "#sanatandharma #mahadev #shiva #harharmahadev",
    tags: ["shiva", "mahadev", "shiv puran"]
  },
  {
    id: "ganesha", name: "GANESH SEASON", short: "Ganesh", palette: { ...PAL, accent: "#E8731C" },
    outline: ["GANESH JANM", "GAJMUKH", "PARIKRAMA", "MOOSHAK", "CHANDRA SHRAAP", "MAHABHARAT KE LEKHAK", "EKDANT", "VIGHNAHARTA"],
    hashtags: "#sanatandharma #ganesh #ganpatibappa #vighnaharta",
    tags: ["ganesh", "ganpati", "ganesh puran"]
  },
  {
    id: "devi", name: "DEVI SEASON", short: "Maa Durga", palette: { ...PAL, accent: "#D6336C" },
    outline: ["SHAILPUTRI", "BRAHMACHARINI", "CHANDRAGHANTA", "KUSHMANDA", "SKANDAMATA", "KATYAYANI", "KAALRATRI", "MAHAGAURI", "SIDDHIDATRI", "MAHISHASUR MARDINI"],
    hashtags: "#sanatandharma #maadurga #navdurga #jaimatadi",
    tags: ["durga", "navdurga", "devi mahatmya"]
  },
  {
    id: "hanuman", name: "HANUMAN SEASON", short: "Hanuman", palette: { ...PAL, accent: "#E8501C" },
    outline: ["BAAL HANUMAN", "SURYA AUR HANUMAN", "RAM MILAN", "SAMUDRA LAANGHNA", "LANKA DAHAN", "SANJEEVANI", "PANCHMUKHI", "BHEEM AUR HANUMAN", "CHIRANJEEVI", "HANUMAN CHALISA"],
    hashtags: "#sanatandharma #hanuman #jaibajrangbali #ramayan",
    tags: ["hanuman", "bajrangbali", "ramayana"]
  }
];

/** Kept for existing imports. */
export const VISHNU_SEASON = { ...SEASONS[0]!, total: SEASONS[0]!.outline.length } as const;

export interface EpisodeInfo { global: number; season: Season; seasonIndex: number; local: number; total: number; name: string }

/** Global episode N -> season + episode within it. Null past the last planned season. */
export function episodeInfo(n: number): EpisodeInfo | null {
  let left = Math.max(1, Math.floor(n));
  for (let i = 0; i < SEASONS.length; i++) {
    const season = SEASONS[i]!;
    if (left <= season.outline.length) return { global: Math.floor(n), season, seasonIndex: i, local: left, total: season.outline.length, name: season.outline[left - 1]! };
    left -= season.outline.length;
  }
  return null;
}

type FullScene = StoryDioramaInput["scenes"][number];
/** Authored scene: `fig` is filled in automatically ("SCENE n"). */
type Scene = Omit<FullScene, "fig"> & { fig?: string };
type Ep = { scenes: Scene[] };

const OCEAN_SKY: [string, string] = ["#0E2A47", "#1E5F78"];
const STORM_SKY: [string, string] = ["#1B2233", "#3A4A5E"];
const NIGHT_SKY: [string, string] = ["#1E1A3A", "#4A2A4A"];
const DAWN_SKY: [string, string] = ["#F2C98B", "#E59A6B"];
const FIRE_SKY: [string, string] = ["#2A1440", "#6B3A2A"];
const FOREST_SKY: [string, string] = ["#1F3A2A", "#4E6B3A"];

const ASURA = { robe: "#3A2A4A", skin: "#7A5A8A", horns: true, glowEyes: true, head: "crown" };
const DEVA = { robe: "#F28C28", head: "crown", item: "namaste" };
const SAGE = { robe: "#E06A1B", head: "sage", item: "kamandalu" };

/** Dashavatar progress card for the closing scene of season episode `local` (1-based). */
function tracker(season: Season, local: number) {
  const total = season.outline.length;
  const start = Math.max(1, Math.min(local - 1, total - 4));
  return P("festivalTracker", 540, 1130, {
    depth: 0.7, at: 0.3, enter: "drop",
    data: { title: season.name.replace(" SEASON", ""), prefix: "EP", start, items: season.outline.slice(start - 1, start + 4), done: local - start + 1 }
  });
}

/** Closing scene: what comes tomorrow + follow CTA. */
function nextScene(season: Season, local: number, narration: string, caption: string, nextTitle: string | string[]): Scene {
  const titleLines = Array.isArray(nextTitle) ? nextTitle : [nextTitle];
  return {
    id: "next", seconds: 5.5, location: `${season.name.replace(" SEASON", "")} · AAGE`, sky: NIGHT_SKY, tone: "light", particles: "stars",
    narration, caption,
    headlines: [{ at: 0, lines: [{ text: `KAL: EP ${String(local + 1).padStart(2, "0")}` }, ...titleLines.map((text) => ({ text, tone: "accent3" as const }))] }],
    layers: [tracker(season, local)]
  };
}

const V = SEASONS[0]!;
const S = SEASONS[1]!;

const SHIVA = { robe: "#8A5A2E", skin: "#7FA7D9", head: "jata", sash: "#3E7A3A", moon: true };
const SATI = { robe: "#D6336C", head: "bun", item: "namaste", sash: "#F6B93B" };
const PARVATI = { robe: "#D6336C", head: "bun", sash: "#F6B93B" };
const DAKSH = { robe: "#F28C28", head: "crown", item: "abhaya" };
const BRAHMA = { robe: "#C9861A", head: "crown", heads: 4, item: "kamandalu", sash: "#F0533F" };
const VISHNU = { robe: "#F6B93B", skin: "#4A78B8", head: "crown", item: "abhaya", sash: "#F0533F" };
const BHAGIRATH = { robe: "#F28C28", head: "crown", item: "namaste" };
const YAMA = { robe: "#1C1A17", skin: "#3E4656", head: "crown", glowEyes: true, sash: "#8A2A2A" };
const MARKANDEYA = { robe: "#E06A1B", head: "child", item: "namaste" };
const G = SEASONS[2]!;
const D = SEASONS[3]!;
const H = SEASONS[4]!;
const GANESH = { robe: "#F6B93B", skin: "#E7A9A0", head: "gajmukh", sash: "#F0533F" };
const DEVI = { robe: "#D6336C", skin: "#E8B48A", head: "crown", item: "abhaya", sash: "#F6B93B" };
const HANUMAN = { robe: "#E06A1B", skin: "#C98A4A", head: "crown", item: "lift", sash: "#F6B93B", halo: true };
const RAMA = { ...VISHNU, item: "bow" };
const LAKSHMANA = { robe: "#C9861A", skin: "#4A78B8", head: "crown", item: "bow", sash: "#F0533F" };
const BHIMA = { robe: "#C9861A", skin: "#C98A4A", head: "crown", item: "bow", sash: "#F0533F" };
const SUGRIVA = { robe: "#C98A4A", skin: "#C98A4A", head: "crown", item: "abhaya" };
const BAAL_GANESH_HUMAN = { robe: "#F6B93B", head: "child", sash: "#F0533F" };
const KARTIKEYA = { robe: "#D6336C", head: "crown", item: "sword", sash: "#F6B93B", skin: "#E8B48A" };
const GANDHARVA = { robe: "#5BA3D8", head: "feather", item: "flute" };
const EKDANT = { ...GANESH, tusk: "one" };
const VYAS = { robe: "#E06A1B", head: "sage", item: "kamandalu", sash: "#F6B93B" };
const PARSHURAM = { robe: "#8A5A2E", head: "jata", item: "axe", sash: "#F0533F" };

/** Fully authored episodes, keyed by GLOBAL episode number. */
const EPISODES: Record<number, Ep> = {
  // EP01 Matsya. Source: Bhagavata Purana 8.24.
  1: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "SATYUG · PRALAY SE PEHLE", sky: ["#0B1B3A", "#174A6B"], particles: "stars",
        narration: "भगवान विष्णु का पहला अवतार... एक मछली था। मत्स्य अवतार।",
        caption: "Bhagwan Vishnu ka pehla avatar... ek machhli tha. Matsya avatar.",
        headlines: [
          { at: 0, lines: [{ text: "VISHNU KA" }, { text: "PEHLA AVATAR", tone: "accent2" }] },
          { at: 2.6, lines: [{ text: "EK MACHHLI:" }, { text: "MATSYA", tone: "accent2" }] }
        ],
        layers: [
          P("sun", 540, 900, { depth: 0.1, idle: "pulse", data: { color: "#FFE3A3" } }),
          P("fish", 560, 1220, { at: 0.8, enter: "rise", idle: "bob", depth: 1, scale: 1.25, data: { horn: true } }),
          P("water", 540, 1400, { depth: 0.5, data: { pads: false } })
        ]
      },
      {
        id: "anjali", seconds: 6.5, location: "KRITAMALA NADI · TARPAN", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "राजा सत्यव्रत कृतमाला नदी में तर्पण कर रहे थे। तभी उनकी अंजलि में एक छोटी सी मछली आ गई, और बोली, मुझे बड़ी मछलियों से बचा लो।",
        caption: "Raja Satyavrat nadi mein tarpan kar rahe the. Tabhi unki anjali mein ek chhoti machhli aayi aur boli: mujhe bachao.",
        headlines: [
          { at: 0, lines: [{ text: "RAJA SATYAVRAT" }, { text: "KI ANJALI MEIN…", tone: "accent" }] },
          { at: 3.4, lines: [{ text: "\"MUJHE" }, { text: "BACHA LO!\"", tone: "accent" }] }
        ],
        layers: [
          P("sun", 760, 760, { depth: 0.1, data: { color: "#FFF1C9" } }),
          P("hills", 540, 1300, { depth: 0.2, data: { color: "#B5734E" } }),
          P("water", 540, 1420, { depth: 0.5, data: { pads: false, c1: "#4FA3B8", c2: "#3B8DA3", c3: "#2C7489" } }),
          P("kamandalu", 540, 1500, { at: 0.6, enter: "rise", idle: "bob", depth: 1, scale: 1.3 })
        ],
        labels: [{ text: "KAMANDAL", x: 250, y: 1270, toX: 400, toY: 1400, at: 2.2 }, { text: "CHHOTI MACHHLI", x: 790, y: 1180, toX: 600, toY: 1360, at: 2.8 }]
      },
      {
        id: "growth", seconds: 7, location: "EK RAAT MEIN · CHAMATKAR", sky: ["#123B4A", "#1E6B78"], particles: "bubbles",
        narration: "राजा ने उसे कमंडल में रखा, पर वह रात भर में बढ़ गई। फिर मटका, फिर सरोवर, और अंत में समुद्र भी उसके लिए छोटा पड़ने लगा।",
        caption: "Kamandal mein rakha, raat bhar mein badi ho gayi. Phir matka, phir sarovar... aur samudra bhi chhota pad gaya!",
        headlines: [{ at: 0, lines: [{ text: "JITNA BADA BARTAN," }, { text: "UTNI BADI MACHHLI", tone: "accent2" }] }],
        layers: [P("growthSteps", 540, 1420, { depth: 0.6, at: 0.4, enter: "none", data: { stepSeconds: 1.2 } })]
      },
      {
        id: "warning", seconds: 6.5, location: "MATSYA KI CHETAVANI", sky: STORM_SKY, particles: "rain",
        narration: "मछली ने कहा, सात दिन बाद प्रलय आएगी। एक नाव आएगी। उसमें सप्तऋषि, सारे बीज और औषधियाँ ले जाना।",
        caption: "Machhli ne kaha: saat din baad pralay aayegi. Ek naav aayegi. Usmein saptarishi, beej aur aushadhiyan le jaana.",
        headlines: [{ at: 0, lines: [{ text: "SAAT DIN BAAD" }, { text: "PRALAY!", tone: "accent" }] }],
        layers: [
          P("clouds", 540, 900, { depth: 0.3, idle: "drift", data: { count: 4, spread: 250, color: "#7D879A" } }),
          P("noteCard", 540, 1080, { depth: 0.7, at: 0.5, enter: "drop", data: { title: "NAAV MEIN LE JAANA:", items: ["SAPTARISHI", "SAB BEEJ", "SAB AUSHADHI"] } }),
          P("water", 540, 1560, { depth: 0.6, data: { amp: 2.4, pads: false, c1: "#2E5A6E", c2: "#244B5C", c3: "#1A3A48" } })
        ]
      },
      {
        id: "towing", seconds: 7, location: "PRALAY · VASUKI KI RASSI", sky: STORM_SKY, particles: "rain", camera: "panRight",
        narration: "प्रलय आई। मत्स्य के सींग से वासुकि नाग की रस्सी बाँधी गई, और भगवान ने नाव को पूरी प्रलय में सुरक्षित रखा।",
        caption: "Pralay aayi. Matsya ke seeng se Vasuki naag ki rassi bandhi gayi, aur Bhagwan ne naav ko surakshit rakha.",
        headlines: [{ at: 0, lines: [{ text: "VASUKI KI RASSI," }, { text: "MATSYA KA SEENG", tone: "accent2" }] }],
        layers: [
          P("clouds", 540, 820, { depth: 0.2, idle: "drift", data: { count: 3, spread: 200, color: "#6E788A" } }),
          P("towing", 480, 1330, { depth: 0.9, at: 0.3, enter: "slideRight", scale: 0.95 }),
          P("water", 540, 1420, { depth: 0.5, data: { amp: 3, pads: false, c1: "#2E5A6E", c2: "#244B5C", c3: "#1A3A48" } })
        ],
        labels: [{ text: "VASUKI NAAG", x: 540, y: 1000, toX: 520, toY: 1150, at: 2.5 }, { text: "SAPTARISHI", x: 230, y: 1520, toX: 230, toY: 1290, at: 3.2 }]
      },
      {
        id: "vedas", seconds: 6, location: "ASUR HAYAGRIV KA ANT", sky: FIRE_SKY, particles: "embers",
        narration: "और मत्स्य ने असुर हयग्रीव का वध करके चुराए हुए वेद वापस लौटाए।",
        caption: "Aur Matsya ne asur Hayagriv ka vadh karke churaye hue Ved wapas laaye.",
        headlines: [{ at: 0, lines: [{ text: "HAYAGRIV SE" }, { text: "VED WAPAS", tone: "accent3" }] }],
        layers: [
          P("sun", 540, 1000, { depth: 0.1, idle: "pulse", data: { color: "#FFD58A" } }),
          P("vedas", 540, 1400, { depth: 0.8, at: 0.4, enter: "none" })
        ]
      },
      nextScene(V, 1, "कल देखिए, दूसरा अवतार, कूर्म। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye dusra avatar: KURMA. Follow kijiye Epic Bharat Saga.", "KURMA AVATAR")
    ]
  },

  // EP02 Kurma. Source: Bhagavata Purana 8.5–8.8 (samudra manthan; 8.7 Shiva drinks halahala; 8.8 Lakshmi, Dhanvantari with amrit).
  2: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "SATYUG · KSHEER SAGAR", sky: OCEAN_SKY, particles: "stars",
        narration: "भगवान विष्णु का दूसरा अवतार... एक विशाल कछुआ था। कूर्म अवतार।",
        caption: "Bhagwan Vishnu ka dusra avatar... ek vishal kachhua tha. Kurma avatar.",
        headlines: [
          { at: 0, lines: [{ text: "VISHNU KA" }, { text: "DOOSRA AVATAR", tone: "accent2" }] },
          { at: 2.6, lines: [{ text: "EK KACHHUA:" }, { text: "KURMA", tone: "accent2" }] }
        ],
        layers: [
          P("sun", 540, 900, { depth: 0.1, idle: "pulse", data: { color: "#FFE3A3" } }),
          P("tortoise", 540, 1360, { at: 0.8, enter: "rise", idle: "bob", depth: 1, scale: 1.3 }),
          P("water", 540, 1440, { depth: 0.5, data: { pads: false } })
        ]
      },
      {
        id: "plan", seconds: 7, location: "DEVTA SHAKTIHEEN", sky: DAWN_SKY, tone: "dark",
        narration: "असुरों से हारकर देवता शक्तिहीन हो गए। तब भगवान विष्णु ने कहा, असुरों के साथ मिलकर समुद्र मंथन करो। उससे अमृत निकलेगा।",
        caption: "Asuron se haar kar devta shaktiheen ho gaye. Vishnu ne kaha: asuron ke saath milkar samudra manthan karo, amrit niklega.",
        headlines: [
          { at: 0, lines: [{ text: "DEVTA HAARE…" }, { text: "AB AMRIT CHAHIYE", tone: "accent" }] }
        ],
        layers: [
          P("hills", 540, 1300, { depth: 0.2, data: { color: "#B5734E" } }),
          P("noteCard", 540, 1060, { depth: 0.7, at: 0.8, enter: "drop", data: { title: "SAMUDRA MANTHAN:", items: ["MATHANI: MANDAR", "RASSI: VASUKI", "INAAM: AMRIT"] } }),
          P("figure", 200, 1560, { depth: 0.9, at: 0.3, enter: "slideRight", scale: 0.7, data: DEVA }),
          P("figure", 880, 1560, { depth: 0.9, at: 0.5, enter: "slideLeft", scale: 0.7, flip: true, data: ASURA })
        ]
      },
      {
        id: "sink", seconds: 6.5, location: "MANDARACHAL · MATHANI", sky: STORM_SKY, particles: "bubbles",
        narration: "मंदराचल पर्वत को मथानी बनाया गया, और वासुकि नाग को रस्सी। पर पर्वत बहुत भारी था। वो समुद्र में डूबने लगा।",
        caption: "Mandarachal parvat ko mathani banaya, Vasuki naag ko rassi. Par parvat bhaari tha... woh doobne laga!",
        headlines: [
          { at: 0, lines: [{ text: "MANDAR PARVAT" }, { text: "BANA MATHANI", tone: "accent2" }] },
          { at: 3.6, lines: [{ text: "PARVAT" }, { text: "DOOBNE LAGA!", tone: "accent" }] }
        ],
        layers: [
          P("mountain", 540, 1500, { depth: 0.6, at: 0.3, enter: "drop", scale: 1.1 }),
          P("water", 540, 1360, { depth: 0.8, data: { amp: 2.6, pads: false, c1: "#2E5A6E", c2: "#244B5C", c3: "#1A3A48" } })
        ]
      },
      {
        id: "kurma", seconds: 7, location: "KURMA KI PEETH", sky: OCEAN_SKY, particles: "bubbles",
        narration: "तब भगवान ने विशाल कछुए का रूप लिया, और पूरे पर्वत को अपनी पीठ पर उठा लिया। अब मंथन शुरू हुआ।",
        caption: "Tab Bhagwan ne vishal kachhue ka roop liya, aur poore parvat ko apni peeth par utha liya. Manthan shuru!",
        headlines: [{ at: 0, lines: [{ text: "KURMA KI PEETH" }, { text: "PAR PARVAT", tone: "accent2" }] }],
        layers: [
          P("churning", 540, 1460, { depth: 0.9, at: 0.3, enter: "rise", scale: 0.95 }),
          P("water", 540, 1480, { depth: 0.5, data: { amp: 2, pads: false } })
        ],
        labels: [{ text: "ASUR", x: 150, y: 1030, toX: 110, toY: 1130, at: 2.4 }, { text: "DEVTA", x: 930, y: 1210, toX: 960, toY: 1290, at: 2.8 }, { text: "KURMA", x: 760, y: 1550, toX: 650, toY: 1440, at: 3.2 }]
      },
      {
        id: "halahal", seconds: 7.5, location: "HALAHAL VISH", sky: FIRE_SKY, particles: "embers",
        narration: "मंथन से सबसे पहले निकला हलाहल विष। संसार को बचाने के लिए भगवान शिव ने उसे पी लिया, और उनका कंठ नीला हो गया। वो कहलाए नीलकंठ।",
        caption: "Sabse pehle nikla halahal vish. Sansaar ko bachane ke liye Shiv ne use pee liya. Kanth neela hua: NEELKANTH.",
        headlines: [{ at: 0, lines: [{ text: "HALAHAL VISH," }, { text: "SHIV NEELKANTH", tone: "accent3" }] }],
        layers: [
          P("mountain", 540, 1300, { depth: 0.2, scale: 0.9, data: { color: "#3A2E40", trees: false } }),
          P("figure", 540, 1560, { depth: 0.9, at: 0.4, enter: "rise", data: { robe: "#8A6A3A", skin: "#7FA7D9", head: "jata", item: "namaste", sash: "#3E7A3A", halo: true } })
        ]
      },
      {
        id: "amrit", seconds: 7, location: "14 RATNA · AMRIT", sky: ["#1E3A5A", "#5A3A6A"], particles: "petals",
        narration: "फिर निकले चौदह रत्न। माँ लक्ष्मी प्रकट हुईं, और अंत में धन्वंतरि अमृत का कलश लेकर आए।",
        caption: "Phir nikle 14 ratna. Maa Lakshmi prakat huin, aur ant mein Dhanvantari amrit ka kalash lekar aaye.",
        headlines: [{ at: 0, lines: [{ text: "14 RATNA," }, { text: "AMRIT KALASH", tone: "accent2" }] }],
        layers: [
          P("lotus", 260, 1500, { depth: 0.6, at: 0.4, enter: "pop" }),
          P("kalash", 620, 1420, { depth: 0.9, at: 1.2, enter: "rise", idle: "bob" }),
          P("water", 540, 1540, { depth: 0.5, data: { pads: false } })
        ],
        labels: [{ text: "MAA LAKSHMI", x: 250, y: 1150, toX: 260, toY: 1380, at: 1.6 }, { text: "AMRIT KALASH", x: 820, y: 900, toX: 680, toY: 1000, at: 2.2 }]
      },
      nextScene(V, 2, "कल देखिए, तीसरा अवतार, वराह। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye teesra avatar: VARAHA. Follow kijiye Epic Bharat Saga.", "VARAHA AVATAR")
    ]
  },

  // EP03 Varaha. Source: Bhagavata Purana 3.13 (thumb-sized boar from Brahma's nostril, lifts earth on tusks), 3.17–3.19 (Hiranyaksha slain).
  3: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "SRISHTI KA AARAMBH", sky: OCEAN_SKY, particles: "stars",
        narration: "भगवान विष्णु का तीसरा अवतार... एक वराह। वराह अवतार।",
        caption: "Bhagwan Vishnu ka teesra avatar... ek varah. Varaha avatar.",
        headlines: [
          { at: 0, lines: [{ text: "VISHNU KA" }, { text: "TEESRA AVATAR", tone: "accent2" }] },
          { at: 2.6, lines: [{ text: "EK VARAH:" }, { text: "VARAHA", tone: "accent2" }] }
        ],
        layers: [
          P("sun", 540, 900, { depth: 0.1, idle: "pulse", data: { color: "#FFE3A3" } }),
          P("varaha", 470, 1520, { at: 0.8, enter: "rise", depth: 1, scale: 1.1, data: { earth: false } })
        ]
      },
      {
        id: "drowned", seconds: 7, location: "PRITHVI JAL MEIN", sky: ["#0A1426", "#16304A"], particles: "bubbles",
        narration: "पृथ्वी प्रलय के जल में डूबी हुई थी, और दैत्य हिरण्याक्ष समुद्र में आतंक मचा रहा था।",
        caption: "Prithvi pralay ke jal mein doobi hui thi, aur daitya Hiranyaksh samudra mein aatank macha raha tha.",
        headlines: [
          { at: 0, lines: [{ text: "PRITHVI" }, { text: "JAL MEIN DOOBI", tone: "accent" }] },
          { at: 3.6, lines: [{ text: "AUR DAITYA" }, { text: "HIRANYAKSH", tone: "accent" }] }
        ],
        layers: [
          P("water", 540, 900, { depth: 0.4, data: { amp: 2, pads: false, c1: "#1E4A66", c2: "#173C54", c3: "#102C40" } }),
          P("earth", 300, 1380, { depth: 0.7, at: 0.4, enter: "drop", scale: 1.1 }),
          P("figure", 770, 1560, { depth: 0.9, at: 3.4, enter: "slideLeft", flip: true, data: ASURA })
        ]
      },
      {
        id: "nostril", seconds: 7.5, location: "BRAHMA JI KI NAAK SE", sky: ["#2A3A5A", "#5A6A8A"], particles: "fireflies",
        narration: "तब ब्रह्मा जी की नाक से अंगूठे जितना एक छोटा सा वराह निकला, और देखते ही देखते पर्वत जितना विशाल हो गया।",
        caption: "Brahma ji ki naak se angoothe jitna chhota varah nikla... aur dekhte hi dekhte parvat jitna vishal ho gaya!",
        headlines: [
          { at: 0, lines: [{ text: "ANGOOTHE JITNA" }, { text: "CHHOTA VARAH…", tone: "accent2" }] },
          { at: 3.8, lines: [{ text: "…PARVAT JITNA" }, { text: "VISHAL!", tone: "accent2" }] }
        ],
        layers: [
          P("varaha", 820, 880, { depth: 0.6, at: 0.4, enter: "pop", scale: 0.3, data: { earth: false } }),
          P("varaha", 470, 1560, { depth: 1, at: 3.6, enter: "rise", scale: 1.15, data: { earth: false } })
        ]
      },
      {
        id: "lift", seconds: 7, location: "DAANT PAR PRITHVI", sky: OCEAN_SKY, particles: "bubbles", camera: "panRight",
        narration: "वराह ने समुद्र में गोता लगाया, और अपने दाँतों पर पृथ्वी को उठाकर बाहर ले आए।",
        caption: "Varaha ne samudra mein gota lagaya, aur apne daanton par Prithvi ko utha kar bahar le aaye.",
        headlines: [{ at: 0, lines: [{ text: "DAANTON PAR" }, { text: "PRITHVI!", tone: "accent3" }] }],
        layers: [
          P("varaha", 420, 1500, { depth: 0.9, at: 0.3, enter: "rise", scale: 1.05 }),
          P("water", 540, 1480, { depth: 0.5, data: { amp: 2.4, pads: false } })
        ],
        labels: [{ text: "BHUDEVI", x: 820, y: 860, toX: 790, toY: 1020, at: 2.2 }]
      },
      {
        id: "battle", seconds: 7, location: "HIRANYAKSH VADH", sky: FIRE_SKY, particles: "embers",
        narration: "रास्ते में हिरण्याक्ष ने युद्ध के लिए ललकारा। भयंकर युद्ध हुआ, और भगवान वराह ने उसका वध कर दिया।",
        caption: "Raste mein Hiranyaksh ne yuddh ke liye lalkara. Bhayankar yuddh hua, aur Varaha ne uska vadh kar diya.",
        headlines: [{ at: 0, lines: [{ text: "VARAHA VS" }, { text: "HIRANYAKSH", tone: "accent" }] }],
        layers: [
          P("sun", 540, 1000, { depth: 0.1, idle: "pulse", data: { color: "#FFB36B" } }),
          P("figure", 220, 1560, { depth: 0.8, at: 0.3, enter: "slideRight", scale: 0.85, data: ASURA }),
          P("varaha", 600, 1560, { depth: 1, at: 0.6, enter: "slideLeft", scale: 0.9, data: { earth: false } })
        ]
      },
      {
        id: "restore", seconds: 6.5, location: "PRITHVI PHIR SE JAL PAR", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "भगवान ने पृथ्वी को फिर से जल के ऊपर स्थापित कर दिया, और सृष्टि का काम आगे बढ़ा।",
        caption: "Bhagwan ne Prithvi ko phir se jal ke upar sthapit kar diya, aur srishti aage badhi.",
        headlines: [{ at: 0, lines: [{ text: "PRITHVI" }, { text: "PHIR SURAKSHIT", tone: "accent" }] }],
        layers: [
          P("sun", 760, 780, { depth: 0.1, data: { color: "#FFF1C9" } }),
          P("earth", 540, 1180, { depth: 0.8, at: 0.4, enter: "pop", scale: 1.6 }),
          P("lotus", 540, 1520, { depth: 0.6, at: 0.8, enter: "rise" }),
          P("water", 540, 1560, { depth: 0.5, data: { pads: true } })
        ]
      },
      nextScene(V, 3, "हिरण्याक्ष का भाई हिरण्यकशिपु बदला चाहता था। कल देखिए, चौथा अवतार, नरसिंह।", "Hiranyaksh ka bhai Hiranyakashipu badla chahta tha. Kal dekhiye chautha avatar: NARASIMHA.", "NARASIMHA")
    ]
  },

  // EP04 Narasimha. Source: Bhagavata Purana 7.3 (Brahma's boon), 7.5 (attempts on Prahlad), 7.8 (pillar, twilight, threshold, lap, nails).
  4: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "SATYUG · DAITYA RAJ", sky: FIRE_SKY, particles: "embers",
        narration: "भगवान विष्णु का चौथा अवतार... आधा मनुष्य, आधा सिंह। नरसिंह अवतार।",
        caption: "Bhagwan Vishnu ka chautha avatar... aadha manushya, aadha singh. Narasimha avatar.",
        headlines: [
          { at: 0, lines: [{ text: "VISHNU KA" }, { text: "CHAUTHA AVATAR", tone: "accent2" }] },
          { at: 2.6, lines: [{ text: "AADHA NAR," }, { text: "AADHA SINGH", tone: "accent2" }] }
        ],
        layers: [P("narasimha", 540, 1150, { at: 0.8, enter: "none", depth: 1, scale: 1.1 })]
      },
      {
        id: "boon", seconds: 8.5, location: "BRAHMA JI KA VARDAAN", sky: NIGHT_SKY, particles: "stars",
        narration: "हिरण्यकशिपु ने ब्रह्मा जी से वरदान लिया। न मनुष्य मारे, न पशु। न दिन में, न रात में। न घर के अंदर, न बाहर। न धरती पर, न आकाश में। न किसी अस्त्र से।",
        caption: "Hiranyakashipu ka vardaan: na manushya, na pashu. Na din, na raat. Na andar, na baahar. Na dharti, na aakash. Na koi astra.",
        headlines: [{ at: 0, lines: [{ text: "AMAR HONE KA" }, { text: "VARDAAN?", tone: "accent" }] }],
        layers: [P("boonList", 540, 1120, { depth: 0.7, at: 0.3, enter: "drop", data: { title: "MUJHE KOI NA MAARE:", items: ["NA MANUSHYA, NA PASHU", "NA DIN, NA RAAT", "NA ANDAR, NA BAAHAR", "NA DHARTI, NA AAKASH", "NA KOI ASTRA"] } })]
      },
      {
        id: "prahlad", seconds: 6.5, location: "BHAKT PRAHLAD", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "पर उसका अपना बेटा प्रह्लाद, दिन रात नारायण का नाम जपता था।",
        caption: "Par uska apna beta Prahlad, din raat Narayan ka naam japta tha.",
        headlines: [{ at: 0, lines: [{ text: "BETA PRAHLAD:" }, { text: "NARAYAN BHAKT", tone: "accent" }] }],
        layers: [
          P("sun", 540, 980, { depth: 0.1, idle: "pulse", data: { color: "#FFF1C9" } }),
          P("lotus", 540, 1560, { depth: 0.6 }),
          P("figure", 540, 1480, { depth: 0.9, at: 0.4, enter: "rise", scale: 0.85, data: { robe: "#F6C445", head: "child", item: "namaste", halo: true } })
        ]
      },
      {
        id: "saved", seconds: 6.5, location: "HAR BAAR BACHE", sky: FIRE_SKY, particles: "embers",
        narration: "पिता ने उसे मारने के कितने ही प्रयास किए, पर हर बार भगवान ने प्रह्लाद को बचा लिया।",
        caption: "Pita ne use maarne ki kitni koshish ki, par har baar Bhagwan ne Prahlad ko bacha liya.",
        headlines: [{ at: 0, lines: [{ text: "HAR BAAR" }, { text: "PRAHLAD BACHA", tone: "accent3" }] }],
        layers: [
          P("figure", 260, 1560, { depth: 0.8, at: 0.3, enter: "slideRight", data: { ...ASURA, horns: false, glowEyes: false, robe: "#5A1E2A", skin: "#C98A6A" } }),
          P("figure", 760, 1500, { depth: 0.9, at: 0.6, enter: "pop", scale: 0.75, data: { robe: "#F6C445", head: "child", item: "namaste", halo: true } })
        ]
      },
      {
        id: "pillar", seconds: 7.5, location: "\"KAHAN HAI TERA VISHNU?\"", sky: NIGHT_SKY, particles: "none",
        narration: "क्रोधित हिरण्यकशिपु बोला, कहाँ है तेरा विष्णु? क्या इस खंभे में है? और उसने खंभे पर प्रहार किया।",
        caption: "Krodhit Hiranyakashipu bola: kahan hai tera Vishnu? Kya is khambe mein hai? Aur usne khambe par prahaar kiya!",
        headlines: [
          { at: 0, lines: [{ text: "\"KYA IS KHAMBE" }, { text: "MEIN HAI?\"", tone: "accent" }] },
          { at: 5.4, lines: [{ text: "KHAMBA" }, { text: "PHATA!", tone: "accent" }] }
        ],
        layers: [
          P("pillar", 540, 1560, { depth: 0.9, at: 0, enter: "none", data: { burstAt: 5.6 } }),
          P("narasimha", 540, 1180, { depth: 1, at: 5.7, enter: "none", scale: 0.55 })
        ]
      },
      {
        id: "sandhya", seconds: 9, location: "SANDHYA · DEHLEEZ", sky: ["#3A1A2A", "#C2582A"], particles: "embers",
        narration: "खंभे से प्रकट हुए नरसिंह। संध्या के समय, घर की दहलीज़ पर, अपनी गोद में रखकर, नाखूनों से उन्होंने हिरण्यकशिपु का अंत किया। वरदान भी सच रहा।",
        caption: "Narasimha prakat hue. Sandhya ke samay, dehleez par, god mein rakh kar, nakhoon se ant kiya. Vardaan bhi sach raha!",
        headlines: [{ at: 0, lines: [{ text: "VARDAAN BHI" }, { text: "SACH RAHA", tone: "accent2" }] }],
        layers: [
          P("narasimha", 540, 880, { depth: 0.5, at: 0.2, enter: "none", scale: 0.62 }),
          P("noteCard", 540, 1270, { depth: 0.8, at: 2.2, enter: "drop", scale: 0.85, data: { title: "KAISE?", items: ["SANDHYA KA SAMAY", "GHAR KI DEHLEEZ", "NARASIMHA KI GOD", "SIRF NAKHOON"] } })
        ]
      },
      nextScene(V, 4, "कल देखिए, पाँचवाँ अवतार, वामन। और प्रह्लाद के पोते, राजा बलि की कहानी।", "Kal dekhiye paanchva avatar: VAMANA. Aur Prahlad ke pote Raja Bali ki kahani.", "VAMANA AVATAR")
    ]
  },

  // EP05 Vamana. Source: Bhagavata Purana 8.15 (Bali conquers heaven), 8.18–8.20 (Vamana at the yajna, Shukracharya's warning, Trivikrama), 8.22 (Bali offers his head, Sutala).
  5: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "TRETA SE PEHLE", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "भगवान विष्णु का पाँचवाँ अवतार... एक छोटा सा ब्राह्मण बालक। वामन अवतार।",
        caption: "Bhagwan Vishnu ka paanchva avatar... ek chhota sa brahman baalak. Vamana avatar.",
        headlines: [
          { at: 0, lines: [{ text: "VISHNU KA" }, { text: "PAANCHVA AVATAR", tone: "accent" }] },
          { at: 2.6, lines: [{ text: "CHHOTA BRAHMAN:" }, { text: "VAMANA", tone: "accent" }] }
        ],
        layers: [
          P("sun", 540, 900, { depth: 0.1, idle: "pulse", data: { color: "#FFF1C9" } }),
          P("figure", 520, 1540, { depth: 1, at: 0.8, enter: "rise", scale: 0.85, data: { robe: "#F6C445", head: "child", item: "umbrella", sash: "#F0533F" } })
        ]
      },
      {
        id: "bali", seconds: 6.5, location: "ASURRAJ BALI", sky: FIRE_SKY, particles: "embers",
        narration: "असुरराज बलि ने तीनों लोक जीत लिए। स्वर्ग से देवताओं को भी निकाल दिया।",
        caption: "Asurraj Bali ne teeno lok jeet liye. Swarg se devtaon ko bhi nikaal diya.",
        headlines: [{ at: 0, lines: [{ text: "RAJA BALI NE" }, { text: "TEENO LOK JEETE", tone: "accent2" }] }],
        layers: [
          P("temple", 830, 1500, { depth: 0.3, scale: 0.8 }),
          P("figure", 420, 1560, { depth: 0.9, at: 0.4, enter: "rise", data: { robe: "#6B3A8A", head: "crown", sash: "#F6B93B" } })
        ]
      },
      {
        id: "ask", seconds: 7, location: "BALI KA YAGYA", sky: DAWN_SKY, tone: "dark", particles: "embers",
        narration: "बलि यज्ञ कर रहा था। तभी वामन आए, और बोले, राजन, मुझे बस तीन पग भूमि चाहिए।",
        caption: "Bali yagya kar raha tha. Tabhi Vamana aaye aur bole: Rajan, mujhe bas teen pag bhoomi chahiye.",
        headlines: [{ at: 0, lines: [{ text: "\"BAS TEEN PAG" }, { text: "BHOOMI DO\"", tone: "accent" }] }],
        layers: [
          P("diya", 540, 1420, { depth: 0.6, at: 0.2, enter: "pop", scale: 1.6 }),
          P("figure", 230, 1560, { depth: 0.9, at: 0.4, enter: "slideRight", scale: 0.9, data: { robe: "#6B3A8A", head: "crown", sash: "#F6B93B" } }),
          P("figure", 850, 1560, { depth: 0.9, at: 1.0, enter: "slideLeft", scale: 0.7, flip: true, data: { robe: "#F6C445", head: "child", item: "umbrella", sash: "#F0533F" } })
        ],
        labels: [{ text: "RAJA BALI", x: 230, y: 1050, toX: 230, toY: 1130, at: 2 }, { text: "VAMANA", x: 850, y: 1150, toX: 850, toY: 1240, at: 2.4 }]
      },
      {
        id: "shukra", seconds: 6.5, location: "GURU KI CHETAVANI", sky: STORM_SKY, particles: "none",
        narration: "गुरु शुक्राचार्य ने चेताया, ये बालक स्वयं विष्णु हैं! पर बलि ने अपना वचन नहीं तोड़ा।",
        caption: "Guru Shukracharya ne chetaya: yeh baalak swayam Vishnu hain! Par Bali ne apna vachan nahi toda.",
        headlines: [
          { at: 0, lines: [{ text: "\"YEH SWAYAM" }, { text: "VISHNU HAIN!\"", tone: "accent" }] },
          { at: 3.6, lines: [{ text: "PAR BALI NE" }, { text: "VACHAN NIBHAYA", tone: "accent2" }] }
        ],
        layers: [
          P("figure", 300, 1560, { depth: 0.9, at: 0.3, enter: "rise", data: SAGE }),
          P("figure", 780, 1560, { depth: 0.8, at: 3.4, enter: "rise", scale: 0.9, data: { robe: "#6B3A8A", head: "crown", item: "namaste", sash: "#F6B93B" } })
        ]
      },
      {
        id: "trivikrama", seconds: 7.5, location: "VAMANA SE TRIVIKRAM", sky: ["#141A44", "#3A2A6A"], particles: "stars",
        narration: "वामन बढ़ने लगे, और विराट हो गए। एक पग में पृथ्वी, दूसरे पग में स्वर्ग नाप लिया। अब तीसरा पग कहाँ रखें?",
        caption: "Vamana badhne lage, viraat ho gaye. Ek pag mein Prithvi, doosre mein Swarg. Ab teesra pag kahan?",
        headlines: [{ at: 0, lines: [{ text: "DO PAG MEIN" }, { text: "SAB NAAP LIYA", tone: "accent2" }] }],
        layers: [
          P("earth", 300, 1440, { depth: 0.4, at: 0.2, enter: "pop", scale: 0.8 }),
          P("threeSteps", 540, 1100, { depth: 0.8, at: 0.6, enter: "none", data: { labels: ["PRITHVI", "SWARG"], stepSeconds: 1.6 } })
        ]
      },
      {
        id: "head", seconds: 8.5, location: "TEESRA PAG", sky: NIGHT_SKY, particles: "petals",
        narration: "बलि ने सिर झुकाया, और बोले, तीसरा पग मेरे सिर पर रखिए। भगवान प्रसन्न हुए। बलि को सुतल लोक का राजा बनाया, और स्वयं उसके रक्षक बने।",
        caption: "Bali ne sir jhukaya: teesra pag mere sir par rakhiye. Bhagwan prasann hue, Bali ko Sutal lok ka raja banaya.",
        headlines: [{ at: 0, lines: [{ text: "TEESRA PAG:" }, { text: "BALI KA SIR", tone: "accent2" }] }],
        layers: [
          P("threeSteps", 660, 640, { depth: 0.6, at: 0.3, enter: "none", data: { labels: ["BALI KA SIR"] } }),
          P("figure", 540, 1560, { depth: 0.9, at: 0.2, enter: "rise", data: { robe: "#6B3A8A", head: "crown", item: "namaste", sash: "#F6B93B", halo: true } })
        ]
      },
      nextScene(V, 5, "कल देखिए, छठा अवतार, परशुराम। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye chhatha avatar: PARASHURAMA. Follow kijiye Epic Bharat Saga.", "PARASHURAMA")
    ]
  },

  // EP06 Parashurama. Source: Bhagavata Purana 9.15 (Jamadagni, Renuka; Kartavirya Arjuna takes the cow and is slain), 9.16 (Jamadagni killed; earth freed 21 times; Mahendra mountain).
  6: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "TRETA YUG", sky: FIRE_SKY, particles: "embers",
        narration: "भगवान विष्णु का छठा अवतार... हाथ में फरसा लिए एक ऋषि। परशुराम।",
        caption: "Bhagwan Vishnu ka chhatha avatar... haath mein pharsa liye ek rishi. Parashuram.",
        headlines: [
          { at: 0, lines: [{ text: "VISHNU KA" }, { text: "CHHATHA AVATAR", tone: "accent2" }] },
          { at: 2.6, lines: [{ text: "FARSE WALE:" }, { text: "PARASHURAM", tone: "accent2" }] }
        ],
        layers: [
          P("mountain", 540, 1300, { depth: 0.2, scale: 1, data: { color: "#4A3040" } }),
          P("figure", 500, 1560, { depth: 1, at: 0.8, enter: "rise", data: { robe: "#E06A1B", head: "jata", item: "axe", skin: "#D9A07A" } })
        ]
      },
      {
        id: "birth", seconds: 6.5, location: "JAMADAGNI KA ASHRAM", sky: FOREST_SKY, particles: "fireflies",
        narration: "महर्षि जमदग्नि और रेणुका के पुत्र थे परशुराम। ऋषि कुल में जन्मे, पर महान योद्धा थे।",
        caption: "Maharshi Jamadagni aur Renuka ke putra the Parashuram. Rishi kul mein janme, par mahaan yoddha the.",
        headlines: [{ at: 0, lines: [{ text: "RISHI KA BETA," }, { text: "MAHAAN YODDHA", tone: "accent2" }] }],
        layers: [
          P("tree", 830, 1500, { depth: 0.3, scale: 0.8 }),
          P("figure", 280, 1560, { depth: 0.9, at: 0.3, enter: "rise", scale: 0.95, data: SAGE }),
          P("figure", 640, 1560, { depth: 0.9, at: 0.8, enter: "rise", scale: 0.95, data: { robe: "#E06A1B", head: "jata", item: "axe", skin: "#D9A07A" } })
        ],
        labels: [{ text: "JAMADAGNI", x: 280, y: 1060, toX: 280, toY: 1150, at: 2 }]
      },
      {
        id: "cow", seconds: 7, location: "KAAMDHENU CHHEENI", sky: STORM_SKY, particles: "none",
        narration: "एक दिन हज़ार भुजाओं वाला राजा कार्तवीर्य अर्जुन, ऋषि की कामधेनु गाय छीन ले गया।",
        caption: "Ek din hazaar bhujaon wala Raja Kartavirya Arjun, rishi ki Kaamdhenu gaay chheen le gaya.",
        headlines: [{ at: 0, lines: [{ text: "KAAMDHENU" }, { text: "CHHEEN LI!", tone: "accent" }] }],
        layers: [
          P("noteCard", 540, 1020, { depth: 0.6, at: 1.2, enter: "drop", data: { title: "KARTAVIRYA ARJUN:", items: ["HAZAAR BHUJAYEN", "RISHI KI GAAY CHHEENI"] } }),
          P("figure", 540, 1560, { depth: 0.9, at: 0.3, enter: "slideLeft", data: { robe: "#8A1E2A", head: "crown", item: "sword", sash: "#C9861A" } })
        ]
      },
      {
        id: "fight", seconds: 6.5, location: "AKELE YUDDH", sky: FIRE_SKY, particles: "embers", camera: "panLeft",
        narration: "परशुराम ने अकेले उसकी पूरी सेना से युद्ध किया, और कार्तवीर्य अर्जुन का वध करके गाय वापस ले आए।",
        caption: "Parashuram ne akele uski poori sena se yuddh kiya, aur Kartavirya ka vadh karke gaay wapas le aaye.",
        headlines: [{ at: 0, lines: [{ text: "AKELE" }, { text: "POORI SENA SE", tone: "accent" }] }],
        layers: [
          P("sun", 540, 1000, { depth: 0.1, idle: "pulse", data: { color: "#FFB36B" } }),
          P("figure", 540, 1560, { depth: 1, at: 0.3, enter: "rise", scale: 1.05, data: { robe: "#E06A1B", head: "jata", item: "axe", skin: "#D9A07A" } })
        ]
      },
      {
        id: "21", seconds: 8, location: "21 BAAR", sky: ["#2A0E14", "#6B1E1E"], particles: "embers",
        narration: "बदले में राजा के पुत्रों ने जमदग्नि ऋषि को मार डाला। दुखी परशुराम ने इक्कीस बार पृथ्वी को अत्याचारी राजाओं से मुक्त किया।",
        caption: "Raja ke beton ne Jamadagni rishi ko maar diya. Parashuram ne 21 baar Prithvi ko atyachari rajaon se mukt kiya.",
        headlines: [{ at: 0, lines: [{ text: "21 BAAR" }, { text: "ADHARM KA ANT", tone: "accent2" }] }],
        layers: [
          P("earth", 640, 960, { depth: 0.4, at: 0.3, enter: "pop", scale: 1.2 }),
          P("figure", 300, 1560, { depth: 0.9, at: 0.6, enter: "rise", scale: 0.9, data: { robe: "#E06A1B", head: "jata", item: "axe", skin: "#D9A07A" } })
        ]
      },
      {
        id: "tapas", seconds: 7, location: "MAHENDRA PARVAT", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "फिर उन्होंने सारी भूमि दान कर दी, और महेंद्र पर्वत पर तपस्या करने चले गए। कहा जाता है, वो आज भी वहीं हैं।",
        caption: "Phir unhone saari bhoomi daan kar di, aur Mahendra parvat par tapasya karne chale gaye. Kehte hain, aaj bhi wahin hain.",
        headlines: [{ at: 0, lines: [{ text: "AAJ BHI" }, { text: "CHIRANJEEVI", tone: "accent" }] }],
        layers: [
          P("mountain", 540, 1500, { depth: 0.3, scale: 1.2 }),
          P("figure", 540, 1560, { depth: 0.9, at: 0.5, enter: "rise", scale: 0.8, data: { robe: "#E06A1B", head: "jata", pose: "seated", item: "namaste", skin: "#D9A07A", halo: true } })
        ]
      },
      nextScene(V, 6, "कल देखिए, सातवाँ अवतार, श्री राम। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye saatva avatar: SHRI RAM. Follow kijiye Epic Bharat Saga.", "SHRI RAM")
    ]
  },

  // EP07 Rama. Source: Bhagavata Purana 9.10–9.11 (summary of the Ramayana); Valmiki Ramayana (Bala, Ayodhya, Aranya, Sundara, Yuddha Kanda).
  7: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "TRETA YUG · AYODHYA", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "भगवान विष्णु का सातवाँ अवतार... मर्यादा पुरुषोत्तम, श्री राम।",
        caption: "Bhagwan Vishnu ka saatva avatar... Maryada Purushottam, Shri Ram.",
        headlines: [
          { at: 0, lines: [{ text: "VISHNU KA" }, { text: "SAATVA AVATAR", tone: "accent" }] },
          { at: 2.6, lines: [{ text: "PURUSHOTTAM" }, { text: "SHRI RAM", tone: "accent" }] }
        ],
        layers: [
          P("sun", 540, 900, { depth: 0.1, idle: "pulse", data: { color: "#FFF1C9" } }),
          P("figure", 500, 1560, { depth: 1, at: 0.8, enter: "rise", data: { robe: "#F6C445", skin: "#5A86B8", head: "crown", item: "bow", sash: "#F0533F" } })
        ]
      },
      {
        id: "bow", seconds: 7, location: "SITA SWAYAMVAR · JANAKPUR", sky: ["#3A1A2A", "#8A3A2A"], particles: "petals",
        narration: "सीता स्वयंवर में, जिस शिव धनुष को कोई उठा भी नहीं पाया, राम ने उसे उठाया, और वो टूट गया।",
        caption: "Sita swayamvar mein, jis Shiv dhanush ko koi utha bhi nahi paya, Ram ne uthaya... aur woh toot gaya!",
        headlines: [
          { at: 0, lines: [{ text: "SHIV DHANUSH" }, { text: "KOI NA UTHA PAYA", tone: "accent2" }] },
          { at: 4.2, lines: [{ text: "DHANUSH" }, { text: "TOOT GAYA!", tone: "accent2" }] }
        ],
        layers: [P("greatBow", 540, 1160, { depth: 0.8, at: 0.2, enter: "pop", data: { breakAt: 4.2 } })]
      },
      {
        id: "vanvas", seconds: 7, location: "14 VARSH VANVAAS", sky: FOREST_SKY, particles: "fireflies",
        narration: "पिता के वचन के लिए, राम, सीता और लक्ष्मण के साथ चौदह वर्ष के वनवास पर गए।",
        caption: "Pita ke vachan ke liye, Ram, Sita aur Lakshman ke saath 14 varsh ke vanvaas par gaye.",
        headlines: [{ at: 0, lines: [{ text: "PITA KA VACHAN," }, { text: "14 VARSH VAN", tone: "accent3" }] }],
        layers: [
          P("tree", 160, 1400, { depth: 0.3, scale: 0.7 }),
          P("tree", 940, 1400, { depth: 0.3, scale: 0.7 }),
          P("figure", 290, 1560, { depth: 0.9, at: 0.3, enter: "rise", scale: 0.85, data: { robe: "#F6C445", skin: "#5A86B8", head: "bun", item: "bow", sash: "#8A6A3A" } }),
          P("figure", 540, 1560, { depth: 0.9, at: 0.6, enter: "rise", scale: 0.8, data: { robe: "#D6336C", head: "bun", item: "namaste", sash: "#F6B93B" } }),
          P("figure", 790, 1560, { depth: 0.9, at: 0.9, enter: "rise", scale: 0.85, data: { robe: "#F28C28", head: "bun", item: "bow", sash: "#8A6A3A" } })
        ],
        labels: [{ text: "RAM", x: 290, y: 1060, toX: 290, toY: 1150, at: 2 }, { text: "SITA", x: 540, y: 1080, toX: 540, toY: 1170, at: 2.3 }, { text: "LAKSHMAN", x: 790, y: 1060, toX: 790, toY: 1150, at: 2.6 }]
      },
      {
        id: "ravan", seconds: 6.5, location: "PANCHAVATI · SITA HARAN", sky: STORM_SKY, particles: "none",
        narration: "वन में लंकापति रावण ने छल से सीता का हरण कर लिया, और उन्हें लंका ले गया।",
        caption: "Van mein Lankapati Raavan ne chhal se Sita ka haran kar liya, aur unhe Lanka le gaya.",
        headlines: [{ at: 0, lines: [{ text: "RAAVAN NE" }, { text: "SITA HARAN KIYA", tone: "accent" }] }],
        layers: [
          P("clouds", 540, 820, { depth: 0.2, idle: "drift", data: { count: 3, spread: 220, color: "#5E6878" } }),
          P("figure", 540, 1560, { depth: 0.9, at: 0.3, enter: "rise", scale: 0.95, data: { robe: "#3A1A2A", skin: "#B07A5A", head: "crown", heads: 10, sash: "#C9861A" } })
        ]
      },
      {
        id: "setu", seconds: 7, location: "RAM SETU", sky: OCEAN_SKY, particles: "bubbles", camera: "panRight",
        narration: "हनुमान ने लंका में सीता को खोज निकाला, और वानर सेना ने समुद्र पर पत्थरों का सेतु बना दिया।",
        caption: "Hanuman ne Lanka mein Sita ko khoj nikala, aur vaanar sena ne samudra par pattharon ka setu bana diya.",
        headlines: [{ at: 0, lines: [{ text: "SAMUDRA PAR" }, { text: "RAM SETU", tone: "accent2" }] }],
        layers: [
          P("water", 540, 1300, { depth: 0.4, data: { amp: 2, pads: false } }),
          P("setu", 540, 1290, { depth: 0.8, at: 0.4, enter: "none" }),
          P("water", 540, 1520, { depth: 0.6, data: { amp: 2.2, pads: false, c1: "#2E7A96", c2: "#25677F", c3: "#1C5468" } })
        ]
      },
      {
        id: "victory", seconds: 7, location: "LANKA VIJAY · AYODHYA", sky: NIGHT_SKY, particles: "fireflies",
        narration: "युद्ध में राम ने रावण का वध किया, और सीता के साथ अयोध्या लौटे। रामराज्य शुरू हुआ।",
        caption: "Yuddh mein Ram ne Raavan ka vadh kiya, aur Sita ke saath Ayodhya laute. Ramrajya shuru hua.",
        headlines: [{ at: 0, lines: [{ text: "ADHARM HARA," }, { text: "RAMRAJYA AAYA", tone: "accent2" }] }],
        layers: [
          P("temple", 540, 1400, { depth: 0.3, scale: 0.9 }),
          P("diyaRow", 540, 1540, { depth: 0.8, at: 0.4, enter: "none", data: { count: 7, spacing: 140 } })
        ]
      },
      nextScene(V, 7, "कल देखिए, आठवाँ अवतार, श्री कृष्ण। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye aathva avatar: SHRI KRISHNA. Follow kijiye Epic Bharat Saga.", "SHRI KRISHNA")
    ]
  },

  // EP08 Krishna. Source: Bhagavata Purana 10.3 (birth in Kamsa's prison, carried to Gokul), 10.25 (Govardhan lifted with one hand), 10.44 (Kamsa slain); Bhagavad Gita 2.47 (Mahabharata, Bhishma Parva).
  8: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "DWAPAR YUG", sky: NIGHT_SKY, particles: "stars",
        narration: "भगवान विष्णु का आठवाँ अवतार... बाँसुरी वाले, श्री कृष्ण।",
        caption: "Bhagwan Vishnu ka aathva avatar... baansuri wale, Shri Krishna.",
        headlines: [
          { at: 0, lines: [{ text: "VISHNU KA" }, { text: "AATHVA AVATAR", tone: "accent2" }] },
          { at: 2.6, lines: [{ text: "BAANSURI WALE" }, { text: "SHRI KRISHNA", tone: "accent2" }] }
        ],
        layers: [
          P("moon", 800, 760, { depth: 0.1 }),
          P("figure", 500, 1560, { depth: 1, at: 0.8, enter: "rise", data: { robe: "#F6C445", skin: "#3E6DB5", head: "feather", item: "flute", sash: "#D6336C" } })
        ]
      },
      {
        id: "birth", seconds: 6.5, location: "MATHURA · KAARAGAAR", sky: ["#0B0F2E", "#1E1A4A"], particles: "stars",
        narration: "मथुरा के कारागार में, आधी रात को, देवकी और वसुदेव के यहाँ कृष्ण का जन्म हुआ।",
        caption: "Mathura ke kaaragaar mein, aadhi raat ko, Devaki aur Vasudev ke yahan Krishna ka janm hua.",
        headlines: [{ at: 0, lines: [{ text: "AADHI RAAT," }, { text: "KAARAGAAR MEIN", tone: "accent2" }] }],
        layers: [
          P("moon", 760, 760, { depth: 0.1 }),
          P("doorway", 540, 1560, { depth: 0.6, at: 0.3, enter: "rise" })
        ]
      },
      {
        id: "yamuna", seconds: 7, location: "YAMUNA PAAR · GOKUL", sky: STORM_SKY, particles: "rain", camera: "panRight",
        narration: "वसुदेव उन्हें टोकरी में रखकर, तूफ़ानी रात में यमुना पार करके, गोकुल ले गए।",
        caption: "Vasudev unhe tokri mein rakh kar, toofani raat mein Yamuna paar karke, Gokul le gaye.",
        headlines: [{ at: 0, lines: [{ text: "TOKRI MEIN" }, { text: "YAMUNA PAAR", tone: "accent2" }] }],
        layers: [
          P("clouds", 540, 820, { depth: 0.2, idle: "drift", data: { count: 3, spread: 220, color: "#5E6878" } }),
          P("figure", 540, 1560, { depth: 0.9, at: 0.3, enter: "slideRight", data: { robe: "#E9D3A6", head: "plain", item: "basket", sash: "#8A6A3A" } }),
          P("water", 540, 1440, { depth: 1, data: { amp: 3, pads: false, c1: "#2E5A6E", c2: "#244B5C", c3: "#1A3A48" } })
        ]
      },
      {
        id: "govardhan", seconds: 7.5, location: "GOVARDHAN PARVAT", sky: STORM_SKY, particles: "rain",
        narration: "इंद्र ने गोकुल पर भारी वर्षा की, तो कृष्ण ने पूरे गोवर्धन पर्वत को एक हाथ से उठा लिया, और सबकी रक्षा की।",
        caption: "Indra ne Gokul par bhaari baarish ki, to Krishna ne poora Govardhan parvat ek haath se utha liya!",
        headlines: [{ at: 0, lines: [{ text: "EK HAATH PAR" }, { text: "GOVARDHAN", tone: "accent3" }] }],
        layers: [
          P("mountain", 620, 1140, { depth: 0.8, at: 0.6, enter: "rise", scale: 0.75 }),
          P("figure", 600, 1560, { depth: 0.9, at: 0.2, enter: "rise", scale: 0.85, data: { robe: "#F6C445", skin: "#3E6DB5", head: "feather", item: "lift", sash: "#D6336C" } }),
          P("figure", 250, 1560, { depth: 0.7, at: 1.4, enter: "rise", scale: 0.6, data: { robe: "#E9D3A6", head: "plain", item: "namaste" } })
        ]
      },
      {
        id: "kamsa", seconds: 6, location: "MATHURA · KANS VADH", sky: FIRE_SKY, particles: "embers",
        narration: "बड़े होकर कृष्ण मथुरा लौटे, और अत्याचारी कंस का अंत किया।",
        caption: "Bade hokar Krishna Mathura laute, aur atyachari Kans ka ant kiya.",
        headlines: [{ at: 0, lines: [{ text: "ATYACHARI KANS" }, { text: "KA ANT", tone: "accent" }] }],
        layers: [
          P("figure", 260, 1560, { depth: 0.8, at: 0.3, enter: "slideRight", scale: 0.9, data: { robe: "#3A1A2A", skin: "#B07A5A", head: "crown", sash: "#C9861A" } }),
          P("figure", 780, 1560, { depth: 0.9, at: 0.7, enter: "slideLeft", flip: true, data: { robe: "#F6C445", skin: "#3E6DB5", head: "feather", sash: "#D6336C" } })
        ]
      },
      {
        id: "gita", seconds: 7, location: "KURUKSHETRA · GITA", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "और कुरुक्षेत्र में अर्जुन को गीता का ज्ञान दिया। कर्म करो, फल की चिंता मत करो।",
        caption: "Aur Kurukshetra mein Arjun ko Gita ka gyaan diya: karm karo, phal ki chinta mat karo.",
        headlines: [{ at: 0, lines: [{ text: "GITA KA" }, { text: "GYAAN", tone: "accent" }] }],
        layers: [
          P("feather", 150, 1560, { depth: 0.5, at: 0.3, enter: "rise", scale: 1.1 }),
          P("noteCard", 600, 1150, { depth: 0.8, at: 0.6, enter: "drop", data: { title: "GITA 2.47:", items: ["KARM KARO", "PHAL KI CHINTA MAT KARO"] } })
        ]
      },
      nextScene(V, 8, "कल देखिए, नौवाँ अवतार, बुद्ध। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye nauva avatar: BUDDHA. Follow kijiye Epic Bharat Saga.", "BUDDHA AVATAR")
    ]
  },

  // EP09 Buddha. Source: Bhagavata Purana 1.3.24 (Buddha, son of Anjana, in Kikata at the start of Kali Yuga);
  // Jayadeva, Gita Govinda 1 (Dashavatara stotra: Buddha condemns animal sacrifice out of compassion). Some traditions list Balarama as the ninth.
  9: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "KALIYUG KA AARAMBH", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "भगवान विष्णु का नौवाँ अवतार... करुणा के रूप, बुद्ध।",
        caption: "Bhagwan Vishnu ka nauva avatar... karuna ke roop, Buddha.",
        headlines: [
          { at: 0, lines: [{ text: "VISHNU KA" }, { text: "NAUVA AVATAR", tone: "accent" }] },
          { at: 2.6, lines: [{ text: "KARUNA KE ROOP:" }, { text: "BUDDHA", tone: "accent" }] }
        ],
        layers: [
          P("tree", 540, 1420, { depth: 0.3, scale: 1 }),
          P("figure", 540, 1560, { depth: 1, at: 0.8, enter: "rise", data: { robe: "#E8731C", head: "bun", pose: "seated", item: "abhaya", sash: "#C9861A", halo: true } })
        ]
      },
      {
        id: "purana", seconds: 8, location: "BHAGAVAT PURAN 1.3.24", sky: NIGHT_SKY, particles: "stars",
        narration: "भागवत पुराण में भगवान के अवतारों में बुद्ध का नाम आता है। कलियुग के आरंभ में, कीकट देश में, अंजना के पुत्र के रूप में।",
        caption: "Bhagavat Puran ke avataron mein Buddha ka naam aata hai: Kaliyug ke aarambh mein, Keekat desh mein, Anjana ke putra.",
        headlines: [{ at: 0, lines: [{ text: "BHAGAVAT PURAN" }, { text: "KYA KEHTA HAI?", tone: "accent2" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "BHAGAVAT 1.3.24:", items: ["KALIYUG KA AARAMBH", "KEEKAT DESH (GAYA)", "ANJANA KE PUTRA"] } })]
      },
      {
        id: "karuna", seconds: 7.5, location: "GEET GOVIND · JAYADEV", sky: FOREST_SKY, particles: "fireflies",
        narration: "कवि जयदेव के गीत गोविंद में भी दशावतार में बुद्ध हैं, जिन्होंने करुणा से पशु बलि का विरोध किया।",
        caption: "Kavi Jayadev ke Geet Govind mein bhi Dashavatar mein Buddha hain, jinhone karuna se pashu bali ka virodh kiya.",
        headlines: [{ at: 0, lines: [{ text: "PASHU BALI" }, { text: "KA VIRODH", tone: "accent3" }] }],
        layers: [
          P("lotus", 270, 1520, { depth: 0.6, at: 0.4, enter: "pop" }),
          P("lotus", 810, 1520, { depth: 0.6, at: 0.6, enter: "pop" }),
          P("figure", 540, 1560, { depth: 0.9, at: 0.2, enter: "rise", data: { robe: "#E8731C", head: "bun", item: "abhaya", sash: "#C9861A", halo: true } })
        ]
      },
      {
        id: "bodhi", seconds: 7, location: "BODHI VRIKSH", sky: ["#1E3A2A", "#6A8A4A"], particles: "petals",
        narration: "बोधि वृक्ष के नीचे ध्यान, और फिर संसार को संदेश: अहिंसा, करुणा, और मध्यम मार्ग।",
        caption: "Bodhi vriksh ke neeche dhyaan, aur phir sansaar ko sandesh: ahinsa, karuna aur madhyam maarg.",
        headlines: [{ at: 0, lines: [{ text: "BODHI VRIKSH" }, { text: "KE NEECHE", tone: "accent2" }] }],
        layers: [
          P("tree", 540, 1380, { depth: 0.3, scale: 1.05 }),
          P("noteCard", 540, 960, { depth: 0.7, at: 1.6, enter: "drop", scale: 0.85, data: { title: "SANDESH:", items: ["AHINSA", "KARUNA", "MADHYAM MAARG"] } }),
          P("figure", 540, 1560, { depth: 0.9, at: 0.3, enter: "rise", scale: 0.9, data: { robe: "#E8731C", head: "bun", pose: "seated", item: "namaste", sash: "#C9861A", halo: true } })
        ]
      },
      {
        id: "balarama", seconds: 6.5, location: "ALAG PARAMPARA", sky: NIGHT_SKY, particles: "stars",
        narration: "कुछ परंपराओं में नौवें अवतार बलराम माने जाते हैं। आपके यहाँ कौन? कमेंट में बताइए।",
        caption: "Kuch paramparaon mein nauve avatar Balaram maane jaate hain. Aapke yahan kaun? Comment mein bataiye!",
        headlines: [{ at: 0, lines: [{ text: "BUDDHA YA" }, { text: "BALARAM?", tone: "accent2" }] }],
        layers: [
          P("figure", 300, 1560, { depth: 0.9, at: 0.3, enter: "rise", scale: 0.85, data: { robe: "#E8731C", head: "bun", item: "abhaya", sash: "#C9861A" } }),
          P("figure", 780, 1560, { depth: 0.9, at: 0.6, enter: "rise", scale: 0.9, data: { robe: "#1E5FA8", skin: "#F2E6D8", head: "crown", sash: "#F6B93B" } })
        ],
        labels: [{ text: "BUDDHA", x: 300, y: 1060, toX: 300, toY: 1150, at: 1.6 }, { text: "BALARAM", x: 780, y: 1030, toX: 780, toY: 1120, at: 2 }]
      },
      nextScene(V, 9, "कल देखिए, दसवाँ और अंतिम अवतार, कल्कि। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye dasva aur antim avatar: KALKI. Follow kijiye Epic Bharat Saga.", "KALKI AVATAR")
    ]
  },

  // EP10 Kalki. Source: Bhagavata Purana 12.2.16–12.2.23 (born in Shambhala to Vishnuyasha, rides Devadatta, restores dharma; Satya Yuga follows), 1.3.25; Bhagavad Gita 4.7–4.8.
  10: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "KALIYUG KA ANT", sky: STORM_SKY, particles: "rain",
        narration: "भगवान विष्णु का दसवाँ अवतार... जो अभी आना बाकी है। कल्कि अवतार।",
        caption: "Bhagwan Vishnu ka dasva avatar... jo abhi aana baaki hai. Kalki avatar.",
        headlines: [
          { at: 0, lines: [{ text: "VISHNU KA" }, { text: "DASVA AVATAR", tone: "accent2" }] },
          { at: 2.6, lines: [{ text: "ABHI AANA HAI:" }, { text: "KALKI", tone: "accent2" }] }
        ],
        layers: [
          P("clouds", 540, 820, { depth: 0.2, idle: "drift", data: { count: 3, spread: 220, color: "#5E6878" } }),
          P("horse", 500, 1560, { depth: 1, at: 0.8, enter: "slideRight", scale: 1 })
        ]
      },
      {
        id: "kali", seconds: 7, location: "KALIYUG", sky: ["#14121E", "#3A3046"], particles: "rain",
        narration: "भागवत पुराण कहता है, कलियुग के अंत में धर्म बहुत कम रह जाएगा, और अधर्म बढ़ जाएगा।",
        caption: "Bhagavat Puran kehta hai: Kaliyug ke ant mein dharm bahut kam reh jaayega, aur adharm badh jaayega.",
        headlines: [{ at: 0, lines: [{ text: "DHARM KAM," }, { text: "ADHARM ZYADA", tone: "accent" }] }],
        layers: [
          P("clouds", 540, 860, { depth: 0.2, idle: "drift", data: { count: 4, spread: 250, color: "#4A5262" } }),
          P("rooftops", 540, 1560, { depth: 0.5 })
        ]
      },
      {
        id: "shambhal", seconds: 7, location: "SHAMBHAL GAON", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "तब शंभल गाँव में, विष्णुयश नाम के ब्राह्मण के घर, कल्कि का जन्म होगा।",
        caption: "Tab Shambhal gaon mein, Vishnuyash naam ke brahman ke ghar, Kalki ka janm hoga.",
        headlines: [{ at: 0, lines: [{ text: "SHAMBHAL GAON," }, { text: "VISHNUYASH", tone: "accent" }] }],
        layers: [
          P("sun", 540, 900, { depth: 0.1, idle: "pulse", data: { color: "#FFF1C9" } }),
          P("temple", 780, 1500, { depth: 0.3, scale: 0.8 }),
          P("figure", 340, 1560, { depth: 0.9, at: 0.4, enter: "rise", data: SAGE })
        ]
      },
      {
        id: "devadatta", seconds: 7.5, location: "DEVADATTA · SAFED GHODA", sky: FIRE_SKY, particles: "embers", camera: "panRight",
        narration: "देवदत्त नाम के सफ़ेद घोड़े पर, हाथ में तलवार लेकर, वो अधर्म का नाश करेंगे।",
        caption: "Devadatt naam ke safed ghode par, haath mein talwaar lekar, woh adharm ka naash karenge.",
        headlines: [{ at: 0, lines: [{ text: "SAFED GHODA" }, { text: "DEVADATT", tone: "accent2" }] }],
        layers: [
          P("sun", 540, 1000, { depth: 0.1, idle: "pulse", data: { color: "#FFB36B" } }),
          P("horse", 480, 1560, { depth: 1, at: 0.3, enter: "slideRight", scale: 1.1 })
        ]
      },
      {
        id: "satyug", seconds: 8, location: "PHIR SE SATYUG", sky: ["#F5D08B", "#F2A66B"], tone: "dark", particles: "petals",
        narration: "और फिर से सतयुग आएगा। दस अवतार, एक ही संदेश: जब जब धर्म की हानि होगी, भगवान आएँगे।",
        caption: "Aur phir se Satyug aayega. Das avatar, ek hi sandesh: jab jab dharm ki haani hogi, Bhagwan aayenge.",
        headlines: [
          { at: 0, lines: [{ text: "PHIR SE" }, { text: "SATYUG", tone: "accent" }] },
          { at: 3.6, lines: [{ text: "\"YADA YADA" }, { text: "HI DHARMASYA…\"", tone: "accent" }] }
        ],
        layers: [
          P("sun", 540, 1000, { depth: 0.1, idle: "pulse", data: { color: "#FFF6DA" } }),
          P("lotus", 540, 1500, { depth: 0.8, at: 0.4, enter: "rise", scale: 1.3 }),
          P("water", 540, 1560, { depth: 0.5, data: { pads: true } })
        ]
      },
      {
        id: "next", seconds: 6, location: "VISHNU SEASON · POORA", sky: NIGHT_SKY, particles: "stars",
        narration: "विष्णु सीज़न पूरा हुआ। कल से नया सीज़न, महादेव शिव। फॉलो कीजिए, एपिक भारत सागा।",
        caption: "Vishnu season poora hua! Kal se naya season: MAHADEV SHIV. Follow kijiye Epic Bharat Saga.",
        headlines: [{ at: 0, lines: [{ text: "KAL SE NAYA:" }, { text: "SHIV SEASON", tone: "accent3" }] }],
        layers: [tracker(V, 10)]
      }
    ]
  }  ,
  // ---------------- SHIV SEASON (EP11–EP17) ----------------

  // EP11 Neelkanth. Source: Bhagavata Purana 8.7 (halahala at the churning; Shiva drinks it, holds it in his throat, neck turns blue).
  11: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "SHIV SEASON · AARAMBH", sky: NIGHT_SKY, particles: "stars",
        narration: "महादेव को नीलकंठ क्यों कहते हैं? क्योंकि उन्होंने पूरी दुनिया का ज़हर पी लिया था।",
        caption: "Mahadev ko Neelkanth kyun kehte hain? Kyunki unhone poori duniya ka zehar pee liya tha.",
        headlines: [
          { at: 0, lines: [{ text: "MAHADEV KA" }, { text: "NEELA GALA?", tone: "accent2" }] },
          { at: 2.8, lines: [{ text: "NAAM PADA:" }, { text: "NEELKANTH", tone: "accent2" }] }
        ],
        layers: [
          P("moon", 760, 820, { depth: 0.1, idle: "pulse" }),
          P("mountain", 540, 1500, { depth: 0.3, scale: 1.3, data: { color: "#5E6A86", trees: false } }),
          P("figure", 540, 1580, { depth: 1, at: 0.6, enter: "rise", data: { ...SHIVA, pose: "seated", item: "abhaya", halo: true } })
        ]
      },
      {
        id: "manthan", seconds: 6.5, location: "KSHEER SAGAR · MANTHAN", sky: OCEAN_SKY, particles: "bubbles",
        narration: "समुद्र मंथन चल रहा था। मंदराचल पर्वत की मथानी, वासुकि नाग की रस्सी, और एक तरफ़ देवता, दूसरी तरफ़ असुर।",
        caption: "Samudra manthan chal raha tha. Mandarachal ki mathani, Vasuki ki rassi, ek taraf devta, doosri taraf asur.",
        headlines: [{ at: 0, lines: [{ text: "SAMUDRA" }, { text: "MANTHAN", tone: "accent2" }] }],
        layers: [
          P("churning", 540, 1460, { depth: 0.9, at: 0.3, enter: "rise", scale: 0.95 }),
          P("water", 540, 1560, { depth: 0.6, data: { amp: 2, pads: false } })
        ],
        labels: [{ text: "VASUKI NAAG", x: 540, y: 980, toX: 540, toY: 1150, at: 2.4 }]
      },
      {
        id: "halahal", seconds: 6.5, location: "PEHLE NIKLA · HALAHAL", sky: FIRE_SKY, particles: "embers",
        narration: "पर अमृत से पहले निकला, हलाहल विष। उसकी जलन से तीनों लोक काँप उठे।",
        caption: "Par amrit se pehle nikla HALAHAL vish. Uski jalan se teenon lok kaanp uthe.",
        headlines: [{ at: 0, lines: [{ text: "AMRIT SE PEHLE" }, { text: "HALAHAL VISH", tone: "accent" }] }],
        layers: [
          P("clouds", 540, 980, { depth: 0.3, idle: "drift", data: { count: 5, spread: 280, color: "#3E5A3A" } }),
          P("water", 540, 1560, { depth: 0.6, data: { amp: 3, pads: false, c1: "#2F4A3A", c2: "#26402F", c3: "#1C3024" } })
        ]
      },
      {
        id: "drink", seconds: 7, location: "KAILASH · KARUNA", sky: NIGHT_SKY, particles: "stars",
        narration: "देवता और असुर दोनों महादेव की शरण में गए। करुणा से शिव ने वह विष हथेली में लिया, और पी गए।",
        caption: "Devta aur asur dono Mahadev ki sharan mein gaye. Karuna se Shiv ne woh vish hatheli mein liya aur pee gaye.",
        headlines: [{ at: 0, lines: [{ text: "SHIV NE" }, { text: "VISH PEE LIYA", tone: "accent2" }] }],
        layers: [
          P("mountain", 540, 1500, { depth: 0.2, scale: 1.2, data: { color: "#4E5876", trees: false } }),
          P("figure", 540, 1580, { depth: 1, at: 0.4, enter: "rise", data: { ...SHIVA, item: "abhaya", halo: true } }),
          P("figure", 180, 1580, { depth: 0.8, at: 1.2, enter: "slideRight", scale: 0.6, data: DEVA }),
          P("figure", 900, 1580, { depth: 0.8, at: 1.4, enter: "slideLeft", scale: 0.6, flip: true, data: ASURA })
        ]
      },
      {
        id: "neelkanth", seconds: 7.5, location: "NEELKANTH MAHADEV", sky: ["#1B2A4A", "#2F4F7A"], particles: "fireflies",
        narration: "विष को उन्होंने न अंदर जाने दिया, न बाहर आने दिया। गले में ही रोक लिया। गला नीला हो गया, और नाम पड़ा, नीलकंठ।",
        caption: "Vish ko na andar jaane diya, na baahar. Gale mein hi rok liya. Gala neela ho gaya, naam pada NEELKANTH.",
        headlines: [{ at: 0, lines: [{ text: "GALE MEIN" }, { text: "ROKA VISH", tone: "accent3" }] }],
        layers: [
          P("figure", 300, 1580, { depth: 1, at: 0.3, enter: "rise", scale: 0.85, data: { ...SHIVA, pose: "seated", item: "trishul", halo: true } }),
          P("noteCard", 720, 1080, { depth: 0.7, at: 1.2, enter: "drop", scale: 0.8, data: { title: "NEELKANTH:", items: ["VISH GALE MEIN", "DUNIYA BACH GAYI"] } })
        ]
      },
      nextScene(S, 1, "कल देखिए, सती की कहानी, जिसने पिता के यज्ञ में सब बदल दिया। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: SATI ki kahani. Follow kijiye Epic Bharat Saga.", "SATI")
    ]
  },

  // EP12 Sati. Source: Bhagavata Purana 4.2–4.7 (Daksha's yajna; Sati gives up her body by yogic fire 4.4; Virabhadra 4.5; Daksha revived with a goat's head 4.7).
  12: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "DAKSH PRAJAPATI KA GHAR", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "सती, शिव की पत्नी, और राजा दक्ष की बेटी। पिता के यज्ञ में ऐसा क्या हुआ कि सब बदल गया?",
        caption: "Sati, Shiv ki patni aur Raja Daksh ki beti. Pita ke yagya mein aisa kya hua?",
        headlines: [
          { at: 0, lines: [{ text: "DAKSH KI BETI" }, { text: "SATI", tone: "accent" }] },
          { at: 2.8, lines: [{ text: "PITA KA" }, { text: "YAGYA…", tone: "accent" }] }
        ],
        layers: [
          P("sun", 540, 900, { depth: 0.1, idle: "pulse", data: { color: "#FFF1C9" } }),
          P("figure", 540, 1580, { depth: 1, at: 0.5, enter: "rise", data: SATI })
        ]
      },
      {
        id: "yagya", seconds: 6.5, location: "DAKSH KA MAHAYAGYA", sky: DAWN_SKY, tone: "dark", particles: "embers",
        narration: "दक्ष ने बड़ा यज्ञ किया। सारे देवता बुलाए गए, पर अपने दामाद शिव को नहीं।",
        caption: "Daksh ne bada yagya kiya. Saare devta bulaaye, par apne damaad Shiv ko nahi.",
        headlines: [{ at: 0, lines: [{ text: "SABKO BULAYA," }, { text: "SHIV KO NAHI", tone: "accent" }] }],
        layers: [
          P("temple", 780, 1480, { depth: 0.3, scale: 0.8 }),
          P("diyaRow", 540, 1640, { depth: 0.6 }),
          P("figure", 330, 1580, { depth: 1, at: 0.4, enter: "slideRight", data: DAKSH })
        ]
      },
      {
        id: "apmaan", seconds: 7, location: "YAGYA SABHA", sky: FIRE_SKY, particles: "embers",
        narration: "शिव ने रोका, फिर भी सती पिता के घर गईं। वहाँ सबके सामने दक्ष ने शिव का अपमान किया।",
        caption: "Shiv ne roka, phir bhi Sati pita ke ghar gayin. Wahan sabke saamne Daksh ne Shiv ka apmaan kiya.",
        headlines: [{ at: 0, lines: [{ text: "SABHA MEIN" }, { text: "SHIV KA APMAAN", tone: "accent" }] }],
        layers: [
          P("figure", 300, 1580, { depth: 1, at: 0.3, enter: "rise", data: DAKSH }),
          P("figure", 780, 1580, { depth: 1, at: 0.8, enter: "slideLeft", flip: true, data: SATI })
        ]
      },
      {
        id: "tyaag", seconds: 7, location: "YOG AGNI", sky: FIRE_SKY, particles: "embers", camera: "still",
        narration: "पति का अपमान सती सह न सकीं। उन्होंने योग की अग्नि से अपना शरीर त्याग दिया।",
        caption: "Pati ka apmaan Sati seh na sakin. Unhone yog ki agni se apna shareer tyaag diya.",
        headlines: [{ at: 0, lines: [{ text: "YOG AGNI SE" }, { text: "SATI KA TYAAG", tone: "accent2" }] }],
        layers: [
          P("sun", 540, 1200, { depth: 0.2, idle: "pulse", data: { color: "#FFB36B" } }),
          P("figure", 540, 1580, { depth: 1, at: 0.3, enter: "fade", data: { ...SATI, pose: "seated", halo: true } })
        ]
      },
      {
        id: "veerbhadra", seconds: 7, location: "KAILASH · KRODH", sky: STORM_SKY, particles: "rain",
        narration: "क्रोधित शिव ने अपनी जटा से वीरभद्र को प्रकट किया, और वीरभद्र ने दक्ष का यज्ञ नष्ट कर दिया।",
        caption: "Krodhit Shiv ne apni jata se Veerbhadra ko prakat kiya, aur Veerbhadra ne Daksh ka yagya nasht kar diya.",
        headlines: [{ at: 0, lines: [{ text: "JATA SE" }, { text: "VEERBHADRA", tone: "accent" }] }],
        layers: [
          P("clouds", 540, 860, { depth: 0.2, idle: "drift", data: { count: 4, spread: 260, color: "#4A5262" } }),
          P("figure", 540, 1600, { depth: 1, at: 0.4, enter: "rise", scale: 1.15, data: { robe: "#3A2A2A", skin: "#4A4660", head: "jata", item: "sword", glowEyes: true } })
        ]
      },
      {
        id: "shaant", seconds: 6.5, location: "YAGYA POORA", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "बाद में देवताओं की प्रार्थना पर शिव शांत हुए। दक्ष को बकरे का सिर देकर जीवन दिया, और यज्ञ पूरा हुआ।",
        caption: "Devtaon ki prarthana par Shiv shaant hue. Daksh ko bakre ka sir dekar jeevan diya, aur yagya poora hua.",
        headlines: [{ at: 0, lines: [{ text: "SHIV SHAANT," }, { text: "YAGYA POORA", tone: "accent" }] }],
        layers: [
          P("sun", 540, 900, { depth: 0.1, idle: "pulse", data: { color: "#FFF1C9" } }),
          P("figure", 540, 1580, { depth: 1, at: 0.4, enter: "rise", data: { ...SHIVA, item: "abhaya", halo: true } })
        ]
      },
      nextScene(S, 2, "कल देखिए, गंगा शिव की जटाओं में क्यों आईं। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: Ganga Shiv ki jataon mein kyun aayin? Follow kijiye Epic Bharat Saga.", "GANGADHAR")
    ]
  },

  // EP13 Gangadhar. Source: Valmiki Ramayana Bala Kanda 1.40–1.44 (Sagara's sons burnt by Kapila; Bhagiratha's tapas;
  // Shiva holds Ganga in his jata 1.43.7–9; releases her to Bindusaras, seven streams 1.43.10–14; name Bhagirathi 1.44).
  13: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "SWARG SE DHARTI", sky: ["#2A4A6E", "#5A8AB0"], particles: "rain",
        narration: "गंगा धरती पर आईं, पर सबसे पहले गिरीं, शिव की जटाओं में। ऐसा क्यों?",
        caption: "Ganga dharti par aayin, par sabse pehle giri Shiv ki jataon mein. Aisa kyun?",
        headlines: [
          { at: 0, lines: [{ text: "GANGA PEHLE" }, { text: "JATA MEIN?", tone: "accent2" }] },
          { at: 2.8, lines: [{ text: "SHIV BANE:" }, { text: "GANGADHAR", tone: "accent2" }] }
        ],
        layers: [
          P("clouds", 540, 860, { depth: 0.2, idle: "drift", data: { count: 3, spread: 220, color: "#C9D6E6" } }),
          P("figure", 540, 1580, { depth: 1, at: 0.5, enter: "rise", data: { ...SHIVA, item: "abhaya", halo: true } })
        ]
      },
      {
        id: "sagar", seconds: 7, location: "KAPIL MUNI KA ASHRAM", sky: FIRE_SKY, particles: "embers",
        narration: "राजा सगर के साठ हज़ार पुत्र, कपिल मुनि के क्रोध से भस्म हो गए। उनकी मुक्ति सिर्फ़ गंगा के जल से हो सकती थी।",
        caption: "Raja Sagar ke saath hazaar putra Kapil muni ke krodh se bhasm ho gaye. Mukti sirf Ganga jal se.",
        headlines: [{ at: 0, lines: [{ text: "60,000 PUTRA" }, { text: "BHASM", tone: "accent" }] }],
        layers: [
          P("hills", 540, 1400, { depth: 0.2, data: { color: "#5A3A2A" } }),
          P("figure", 540, 1580, { depth: 1, at: 0.4, enter: "rise", data: { ...SAGE, pose: "seated" } })
        ],
        labels: [{ text: "KAPIL MUNI", x: 830, y: 1120, toX: 640, toY: 1300, at: 2.2 }]
      },
      {
        id: "tap", seconds: 7, location: "HIMALAYA · BHAGIRATH KA TAP", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "उनके वंशज भगीरथ ने कठोर तप किया। ब्रह्मा बोले, गंगा का वेग धरती नहीं सह पाएगी। उसे सिर्फ़ शिव सह सकते हैं।",
        caption: "Unke vanshaj Bhagirath ne kathor tap kiya. Brahma bole: Ganga ka veg dharti nahi seh paayegi, sirf Shiv seh sakte hain.",
        headlines: [{ at: 0, lines: [{ text: "BHAGIRATH" }, { text: "KA TAP", tone: "accent" }] }],
        layers: [
          P("mountain", 540, 1460, { depth: 0.2, scale: 1.2, data: { color: "#8A8FA0", trees: false } }),
          P("figure", 540, 1580, { depth: 1, at: 0.4, enter: "rise", data: BHAGIRATH })
        ]
      },
      {
        id: "jata", seconds: 7.5, location: "SHIV KI JATA", sky: ["#1E3A5A", "#3A6A8E"], particles: "rain", camera: "push",
        narration: "शिव ने गंगा को सिर पर धारण किया। गंगा को अपने वेग पर घमंड था, तो शिव ने उन्हें जटाओं में ही बाँध लिया। बरसों तक गंगा वहीं घूमती रहीं।",
        caption: "Shiv ne Ganga ko sir par dhaaran kiya. Ganga ko veg ka ghamand tha, to Shiv ne unhe jataon mein hi baandh liya.",
        headlines: [{ at: 0, lines: [{ text: "JATA MEIN" }, { text: "BANDH GAYIN", tone: "accent2" }] }],
        layers: [
          P("clouds", 540, 760, { depth: 0.3, idle: "drift", data: { count: 4, spread: 240, color: "#9FB6CC" } }),
          P("figure", 540, 1600, { depth: 1, at: 0.3, enter: "rise", scale: 1.15, data: { ...SHIVA, item: "trishul", halo: true } })
        ],
        labels: [{ text: "GANGA", x: 820, y: 900, toX: 600, toY: 1040, at: 2.6 }]
      },
      {
        id: "bindusar", seconds: 7, location: "BINDUSAR · SAAT DHARAYEN", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "भगीरथ ने फिर तप किया। तब शिव ने गंगा को बिंदुसर की ओर छोड़ा, और वो सात धाराओं में बह निकलीं।",
        caption: "Bhagirath ne phir tap kiya. Tab Shiv ne Ganga ko Bindusar ki or chhoda, aur woh saat dharaon mein beh nikli.",
        headlines: [{ at: 0, lines: [{ text: "BINDUSAR SE" }, { text: "7 DHARAYEN", tone: "accent" }] }],
        layers: [
          P("hills", 540, 1300, { depth: 0.2, data: { color: "#7A8A6A" } }),
          P("water", 540, 1480, { depth: 0.5, data: { pads: false } }),
          P("noteCard", 540, 1060, { depth: 0.7, at: 1, enter: "drop", scale: 0.85, data: { title: "SAAT DHARAYEN:", items: ["3 POORAB", "3 PASHCHIM", "1 BHAGIRATH KE SAATH"] } })
        ]
      },
      {
        id: "bhagirathi", seconds: 6.5, location: "SAGAR TAK", sky: OCEAN_SKY, particles: "bubbles", camera: "panRight",
        narration: "गंगा भगीरथ के रथ के पीछे चलीं, और सगर के पुत्रों को मुक्ति मिली। इसीलिए गंगा का एक नाम है, भागीरथी।",
        caption: "Ganga Bhagirath ke rath ke peeche chalin, aur Sagar-putron ko mukti mili. Isliye Ganga ka naam: BHAGIRATHI.",
        headlines: [{ at: 0, lines: [{ text: "ISILIYE NAAM:" }, { text: "BHAGIRATHI", tone: "accent2" }] }],
        layers: [
          P("water", 540, 1440, { depth: 0.6, data: { amp: 2.4, pads: true } }),
          P("lotus", 540, 1420, { depth: 0.9, at: 0.6, enter: "rise", scale: 1.1 })
        ]
      },
      nextScene(S, 3, "कल देखिए, आधे शिव, आधी शक्ति, अर्धनारीश्वर। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: aadha Shiv, aadhi Shakti. Follow kijiye Epic Bharat Saga.", "ARDHANARISHWAR")
    ]
  },

  // EP14 Ardhanarishwar. Source: Shiva Purana, Shatarudra Samhita ch. 3 (Brahma's creation stalls; Shiva appears as
  // Ardhanarishvara and separates Shakti, after which creation proceeds). Other Puranas tell variants; we follow Shiva Purana.
  14: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "SHIV SEASON · EP 04", sky: NIGHT_SKY, particles: "stars",
        narration: "आधा शिव, आधी शक्ति। अर्धनारीश्वर रूप का असली मतलब क्या है?",
        caption: "Aadha Shiv, aadhi Shakti. Ardhanarishwar roop ka asli matlab kya hai?",
        headlines: [
          { at: 0, lines: [{ text: "AADHA SHIV," }, { text: "AADHI SHAKTI", tone: "accent2" }] },
          { at: 2.6, lines: [{ text: "YE ROOP HAI:" }, { text: "ARDHANARISHWAR", tone: "accent2" }] }
        ],
        layers: [
          P("moon", 540, 860, { depth: 0.1, idle: "pulse" }),
          P("figure", 450, 1580, { depth: 1, at: 0.4, enter: "slideRight", data: { ...SHIVA, item: "trishul" } }),
          P("figure", 640, 1580, { depth: 1, at: 0.6, enter: "slideLeft", flip: true, data: { ...PARVATI, item: "abhaya" } })
        ]
      },
      {
        id: "brahma", seconds: 6.5, location: "SRISHTI KA AARAMBH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "शिव पुराण कहता है, ब्रह्मा सृष्टि रच रहे थे, पर सृष्टि अपने आप आगे नहीं बढ़ रही थी।",
        caption: "Shiv Puran kehta hai: Brahma srishti rach rahe the, par srishti aage nahi badh rahi thi.",
        headlines: [{ at: 0, lines: [{ text: "BRAHMA KI" }, { text: "MUSHKIL", tone: "accent" }] }],
        layers: [
          P("lotus", 540, 1500, { depth: 0.6, at: 0.2, enter: "rise", scale: 1.2 }),
          P("figure", 540, 1420, { depth: 1, at: 0.5, enter: "rise", scale: 0.8, data: BRAHMA })
        ]
      },
      {
        id: "prakat", seconds: 7, location: "TAP KA PHAL", sky: ["#3A2A5A", "#7A4A7A"], particles: "fireflies",
        narration: "ब्रह्मा ने शिव का ध्यान किया। तब शिव प्रकट हुए, एक ही शरीर में, आधे पुरुष, आधी नारी।",
        caption: "Brahma ne Shiv ka dhyaan kiya. Tab Shiv prakat hue: ek hi shareer mein aadhe purush, aadhi naari.",
        headlines: [{ at: 0, lines: [{ text: "EK SHAREER," }, { text: "DO ROOP", tone: "accent2" }] }],
        layers: [
          P("sun", 545, 1150, { depth: 0.2, idle: "pulse", data: { color: "#FFE3A3" } }),
          P("figure", 470, 1580, { depth: 1, at: 0.3, enter: "rise", data: { ...SHIVA, item: "trishul", halo: true } }),
          P("figure", 620, 1580, { depth: 1, at: 0.3, enter: "rise", flip: true, data: { ...PARVATI, item: "abhaya", halo: true } })
        ]
      },
      {
        id: "shakti", seconds: 7, location: "SHAKTI SE SRISHTI", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "फिर शिव ने अपने शरीर से शक्ति को अलग किया। शक्ति से ही सृष्टि आगे बढ़ी।",
        caption: "Phir Shiv ne apne shareer se Shakti ko alag kiya. Shakti se hi srishti aage badhi.",
        headlines: [{ at: 0, lines: [{ text: "SHAKTI SE" }, { text: "SRISHTI", tone: "accent" }] }],
        layers: [
          P("figure", 300, 1580, { depth: 1, at: 0.2, enter: "slideLeft", data: { ...SHIVA, item: "abhaya" } }),
          P("figure", 780, 1580, { depth: 1, at: 0.4, enter: "slideRight", flip: true, data: { ...PARVATI, item: "namaste", halo: true } }),
          P("tree", 540, 1640, { depth: 0.5, at: 1.6, enter: "rise", scale: 0.8 })
        ]
      },
      {
        id: "sandesh", seconds: 7, location: "SANDESH", sky: NIGHT_SKY, particles: "stars",
        narration: "संदेश साफ़ है। शिव और शक्ति अलग नहीं। एक के बिना दूसरा अधूरा है।",
        caption: "Sandesh saaf hai: Shiv aur Shakti alag nahi. Ek ke bina doosra adhoora hai.",
        headlines: [{ at: 0, lines: [{ text: "SHIV + SHAKTI" }, { text: "= POORNA", tone: "accent2" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "SANDESH:", items: ["SHIV AUR SHAKTI", "ALAG NAHI", "EK HI SATYA"] } })]
      },
      nextScene(S, 4, "कल देखिए, आग का वो खंभा, जिसका न आदि मिला, न अंत। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: aag ka khamba jiska na aadi mila, na ant. Follow kijiye Epic Bharat Saga.", "JYOTIRLINGA")
    ]
  },

  // EP15 Jyotirlinga. Source: Shiva Purana, Vidyeshvara Samhita ch. 6–8 (Brahma–Vishnu dispute; endless pillar of fire;
  // Vishnu as boar goes down, Brahma as swan goes up; Ketaki false witness; Shiva rebukes Brahma, honours Vishnu).
  // Twelve Jyotirlingas: Shiva Purana, Shatarudra Samhita 42.2–4; Kotirudra Samhita ch. 14–33.
  15: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "SHIV SEASON · EP 05", sky: NIGHT_SKY, particles: "stars",
        narration: "ब्रह्मा और विष्णु में बहस, सबसे बड़ा कौन? जवाब आया, आग के एक खंभे से।",
        caption: "Brahma aur Vishnu mein behas: sabse bada kaun? Jawab aaya aag ke ek khambe se.",
        headlines: [
          { at: 0, lines: [{ text: "SABSE BADA" }, { text: "KAUN?", tone: "accent2" }] },
          { at: 2.6, lines: [{ text: "JAWAB:" }, { text: "AGNI STAMBH", tone: "accent2" }] }
        ],
        layers: [
          P("figure", 230, 1580, { depth: 1, at: 0.3, enter: "slideRight", scale: 0.8, data: BRAHMA }),
          P("figure", 850, 1580, { depth: 1, at: 0.5, enter: "slideLeft", scale: 0.8, flip: true, data: VISHNU })
        ]
      },
      {
        id: "stambh", seconds: 6.5, location: "ANANT AGNI STAMBH", sky: ["#14121E", "#3A1E2A"], particles: "embers",
        narration: "तभी दोनों के बीच प्रकट हुआ, आग का एक अनंत खंभा। न उसकी शुरुआत दिखे, न अंत।",
        caption: "Tabhi dono ke beech prakat hua aag ka ek anant khamba. Na shuruaat dikhe, na ant.",
        headlines: [{ at: 0, lines: [{ text: "NA AADI," }, { text: "NA ANT", tone: "accent" }] }],
        layers: [
          P("firePillar", 540, 1700, { depth: 0.8, at: 0.3, enter: "none" }),
          P("figure", 180, 1620, { depth: 1, scale: 0.6, data: BRAHMA }),
          P("figure", 900, 1620, { depth: 1, scale: 0.6, flip: true, data: VISHNU })
        ]
      },
      {
        id: "khoj", seconds: 7, location: "KHOJ · UPAR AUR NEECHE", sky: ["#14121E", "#3A1E2A"], particles: "embers", camera: "still",
        narration: "विष्णु वराह बनकर नीचे गए, जड़ ढूँढने। ब्रह्मा हंस बनकर ऊपर उड़े, शिखर ढूँढने।",
        caption: "Vishnu Varaha bankar neeche gaye, jad dhoondhne. Brahma hans bankar upar ude, shikhar dhoondhne.",
        headlines: [{ at: 0, lines: [{ text: "VISHNU: NEECHE" }, { text: "BRAHMA: UPAR", tone: "accent2" }] }],
        layers: [
          P("firePillar", 540, 1700, { depth: 0.8, enter: "none" }),
          P("varaha", 280, 1680, { depth: 1, at: 0.4, enter: "rise", scale: 0.45, data: { earth: false } })
        ],
        labels: [{ text: "VARAHA (VISHNU)", x: 260, y: 1300, toX: 280, toY: 1520, at: 1.2 }, { text: "HANS (BRAHMA)", x: 820, y: 760, toX: 660, toY: 640, at: 2 }]
      },
      {
        id: "ketaki", seconds: 7.5, location: "SACH YA JHOOTH?", sky: NIGHT_SKY, particles: "stars",
        narration: "विष्णु लौटे और सच बोले, अंत नहीं मिला। पर ब्रह्मा ने केतकी के फूल को गवाह बनाकर कहा, मैंने शिखर देख लिया।",
        caption: "Vishnu laute aur sach bole: ant nahi mila. Par Brahma ne Ketaki phool ko gawah banakar kaha: maine shikhar dekh liya.",
        headlines: [{ at: 0, lines: [{ text: "SACH YA" }, { text: "JHOOTH?", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "KAUN SACHCHA?", items: ["VISHNU: NAHI MILA", "BRAHMA: MIL GAYA", "GAWAH: KETAKI"] } })]
      },
      {
        id: "shiv", seconds: 7, location: "STAMBH SE SHIV", sky: FIRE_SKY, particles: "embers",
        narration: "तब खंभे से शिव प्रकट हुए। सच बोलने के लिए विष्णु का सम्मान हुआ, और झूठ की वजह से केतकी शिव पूजा से बाहर हो गई।",
        caption: "Tab khambe se Shiv prakat hue. Sach ke liye Vishnu ka samman hua, aur jhooth ki wajah se Ketaki Shiv pooja se baahar.",
        headlines: [{ at: 0, lines: [{ text: "SACH KI JEET" }, { text: "JHOOTH BAAHAR", tone: "accent3" }] }],
        layers: [
          P("firePillar", 540, 1700, { depth: 0.6, enter: "none" }),
          P("figure", 540, 1600, { depth: 1, at: 0.6, enter: "pop", data: { ...SHIVA, item: "abhaya", halo: true } })
        ]
      },
      {
        id: "baarah", seconds: 7, location: "12 JYOTIRLINGA", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "यही प्रकाश स्तंभ, ज्योतिर्लिंग कहलाया। शिव पुराण में बारह ज्योतिर्लिंग गिनाए गए हैं, सोमनाथ से केदारनाथ तक।",
        caption: "Yahi prakash stambh Jyotirlinga kehlaya. Shiv Puran mein 12 Jyotirlinga ginaaye gaye hain, Somnath se Kedarnath tak.",
        headlines: [{ at: 0, lines: [{ text: "12" }, { text: "JYOTIRLINGA", tone: "accent" }] }],
        layers: [
          P("shivling", 280, 1620, { depth: 1, at: 0.3, enter: "rise", scale: 0.8 }),
          P("noteCard", 700, 1100, { depth: 0.7, at: 0.8, enter: "drop", scale: 0.8, data: { title: "KUCH NAAM:", items: ["SOMNATH", "MAHAKAL", "KASHI VISHWANATH", "KEDARNATH"] } })
        ]
      },
      nextScene(S, 5, "कल देखिए, एक तीर और तीन शहर, त्रिपुरारी। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: ek teer, teen shehar. Follow kijiye Epic Bharat Saga.", "TRIPURARI")
    ]
  },

  // EP16 Tripurari. Sources: Mahabharata Karna Parva 33–34 (Tripura of Tarakasura's sons; chariot of all the gods;
  // Vishnu, Agni and Soma as the arrow; one shot); Shiva Purana Rudra Samhita, Yuddha Khanda 1–10. Versions differ on the
  // bow (Karna Parva: the Year; Puranas: Meru with Vasuki as string), so the narration names only the shared elements.
  16: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "SHIV SEASON · EP 06", sky: NIGHT_SKY, particles: "stars",
        narration: "एक तीर, तीन शहर। शिव को त्रिपुरारी क्यों कहते हैं?",
        caption: "Ek teer, teen shehar. Shiv ko Tripurari kyun kehte hain?",
        headlines: [
          { at: 0, lines: [{ text: "EK TEER," }, { text: "TEEN SHEHAR", tone: "accent2" }] },
          { at: 2.4, lines: [{ text: "SHIV KA NAAM:" }, { text: "TRIPURARI", tone: "accent2" }] }
        ],
        layers: [P("tripura", 540, 1150, { depth: 0.7, at: 0.3, enter: "pop", data: { align: 0 } })]
      },
      {
        id: "nagar", seconds: 7, location: "TEEN UDTE NAGAR", sky: ["#1E1A3A", "#3A2A5A"], particles: "stars",
        narration: "तारकासुर के तीन बेटों के लिए, मय दानव ने तीन उड़ते नगर बनाए। एक सोने का, एक चाँदी का, एक लोहे का।",
        caption: "Tarakasur ke teen beton ke liye Maya danav ne teen udte nagar banaye: sone, chaandi aur lohe ke.",
        headlines: [{ at: 0, lines: [{ text: "SONA, CHAANDI," }, { text: "LOHA", tone: "accent2" }] }],
        layers: [P("tripura", 540, 1150, { depth: 0.7, data: { align: 0 } })],
        labels: [{ text: "SONA", x: 200, y: 820, toX: 240, toY: 960, at: 1.6 }, { text: "LOHA", x: 900, y: 1450, toX: 840, toY: 1250, at: 2.2 }]
      },
      {
        id: "vardaan", seconds: 6.5, location: "VARDAAN KI SHART", sky: FIRE_SKY, particles: "embers",
        narration: "उनका वरदान था, ये नगर तभी नष्ट होंगे, जब तीनों एक सीध में हों, और एक ही तीर से।",
        caption: "Vardaan tha: ye nagar tabhi nasht honge jab teenon ek seedh mein hon, aur ek hi teer se.",
        headlines: [{ at: 0, lines: [{ text: "SHART:" }, { text: "SIRF EK TEER", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "VARDAAN:", items: ["TEENON EK SEEDH MEIN", "SIRF EK TEER"] } })]
      },
      {
        id: "rath", seconds: 7.5, location: "SARVA-DEVMAYA RATH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "जब उन्होंने अधर्म फैलाया, तो देवताओं ने शिव के लिए रथ बनाया। धरती बनी रथ, ब्रह्मा बने सारथी, और बाण में स्वयं विष्णु।",
        caption: "Devtaon ne Shiv ke liye rath banaya: dharti bani rath, Brahma bane saarathi, aur baan mein swayam Vishnu.",
        headlines: [{ at: 0, lines: [{ text: "DEVTAON KA" }, { text: "RATH", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "SHIV KA RATH:", items: ["DHARTI = RATH", "BRAHMA = SAARATHI", "VISHNU = BAAN"] } })]
      },
      {
        id: "teer", seconds: 7, location: "EK PAL · EK SEEDH", sky: ["#1E1A3A", "#3A2A5A"], particles: "stars", camera: "still",
        narration: "फिर वो एक पल आया, जब तीनों नगर एक सीध में आए। शिव ने एक ही तीर चलाया।",
        caption: "Phir woh ek pal aaya jab teenon nagar ek seedh mein aaye. Shiv ne ek hi teer chalaaya.",
        headlines: [{ at: 0, lines: [{ text: "EK PAL," }, { text: "EK TEER", tone: "accent2" }] }],
        layers: [
          P("tripura", 700, 1000, { depth: 0.6, data: { align: 0, alignSpeed: 0.35 } }),
          P("figure", 250, 1620, { depth: 1, at: 0.3, enter: "rise", scale: 0.85, data: { ...SHIVA, item: "bow" } })
        ]
      },
      {
        id: "dahan", seconds: 6, location: "TRIPUR DAHAN", sky: FIRE_SKY, particles: "embers",
        narration: "तीनों नगर एक साथ जलकर राख हो गए। तभी से शिव कहलाए, त्रिपुरारी।",
        caption: "Teenon nagar ek saath jalkar raakh ho gaye. Tabhi se Shiv kehlaaye: TRIPURARI.",
        headlines: [{ at: 0, lines: [{ text: "TRIPUR DAHAN" }, { text: "TRIPURARI", tone: "accent" }] }],
        layers: [P("tripura", 540, 1150, { depth: 0.7, data: { align: 1, burnAt: 0.6 } })]
      },
      nextScene(S, 6, "कल देखिए, सोलह साल का बालक, और सामने यमराज। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: 16 saal ka baalak aur saamne Yamraj. Follow kijiye Epic Bharat Saga.", "MARKANDEYA")
    ]
  },

  // EP17 Markandeya. Sources: Markandeya legend as told in the Puranas and the Thirukkadaiyur/Thrikkadavoor temple traditions
  // (Mrikandu's choice; Yama's noose falls on the linga; Shiva as Kalantaka; Markandeya remains sixteen). Details vary by
  // tradition (e.g. whether Yama is slain and revived), so the narration keeps to the common core.
  17: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "SHIV SEASON · EP 07", sky: STORM_SKY, particles: "rain",
        narration: "सोलह साल का बालक, और सामने खुद यमराज। फिर शिवलिंग से कौन प्रकट हुआ?",
        caption: "16 saal ka baalak aur saamne khud Yamraj. Phir Shivling se kaun prakat hua?",
        headlines: [
          { at: 0, lines: [{ text: "16 SAAL KA" }, { text: "BAALAK", tone: "accent2" }] },
          { at: 2.6, lines: [{ text: "SAAMNE:" }, { text: "YAMRAJ", tone: "accent" }] }
        ],
        layers: [
          P("shivling", 700, 1620, { depth: 0.9, at: 0.3, enter: "rise", scale: 0.8 }),
          P("figure", 480, 1620, { depth: 1, at: 0.6, enter: "rise", scale: 0.7, data: MARKANDEYA })
        ]
      },
      {
        id: "vardaan", seconds: 7, location: "RISHI MRIKANDU KA TAP", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "ऋषि मृकंडु ने संतान के लिए शिव का तप किया। शिव ने पूछा, लंबी उम्र वाला साधारण पुत्र चाहिए, या सोलह साल का गुणी पुत्र?",
        caption: "Rishi Mrikandu ne santaan ke liye tap kiya. Shiv ne poocha: lambi umar ka saadharan putra, ya 16 saal ka guni putra?",
        headlines: [{ at: 0, lines: [{ text: "KAUN SA" }, { text: "PUTRA?", tone: "accent" }] }],
        layers: [
          P("figure", 250, 1600, { depth: 1, at: 0.3, enter: "rise", scale: 0.8, data: { ...SAGE, item: "namaste" } }),
          P("noteCard", 700, 1100, { depth: 0.7, at: 1, enter: "drop", scale: 0.8, data: { title: "VIKALP:", items: ["LAMBI UMAR, SAADHARAN", "16 SAAL, GUNI"] } })
        ]
      },
      {
        id: "bhakt", seconds: 6.5, location: "MARKANDEYA · SHIV BHAKT", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "उन्होंने गुणी पुत्र चुना। मार्कंडेय बड़े होकर शिव के परम भक्त बने।",
        caption: "Unhone guni putra chuna. Markandeya bade hokar Shiv ke param bhakt bane.",
        headlines: [{ at: 0, lines: [{ text: "PARAM BHAKT" }, { text: "MARKANDEYA", tone: "accent" }] }],
        layers: [
          P("diyaRow", 540, 1660, { depth: 0.6 }),
          P("shivling", 680, 1600, { depth: 0.9, scale: 0.8 }),
          P("figure", 420, 1620, { depth: 1, at: 0.4, enter: "rise", scale: 0.75, data: { ...MARKANDEYA, pose: "seated" } })
        ]
      },
      {
        id: "yam", seconds: 7, location: "SOLAHVAN SAAL", sky: STORM_SKY, particles: "rain", camera: "still",
        narration: "सोलहवें साल यमराज खुद आए, और अपना पाश फेंका। मार्कंडेय ने शिवलिंग को कसकर पकड़ लिया।",
        caption: "Solahven saal Yamraj khud aaye aur apna paash phenka. Markandeya ne Shivling ko kaskar pakad liya.",
        headlines: [{ at: 0, lines: [{ text: "YAMRAJ KA" }, { text: "PAASH", tone: "accent" }] }],
        layers: [
          P("figure", 220, 1620, { depth: 1, at: 0.3, enter: "slideRight", data: YAMA }),
          P("shivling", 760, 1620, { depth: 0.9, scale: 0.8 }),
          P("figure", 600, 1620, { depth: 1, scale: 0.7, data: MARKANDEYA })
        ]
      },
      {
        id: "kaalantak", seconds: 7.5, location: "SHIVLING SE SHIV", sky: FIRE_SKY, particles: "embers",
        narration: "पाश शिवलिंग पर जा गिरा, और शिव प्रकट हुए। उन्होंने यम को रोक दिया, और मार्कंडेय सदा के लिए सोलह साल के ही रह गए।",
        caption: "Paash Shivling par gira aur Shiv prakat hue. Unhone Yam ko rok diya, aur Markandeya sada 16 saal ke reh gaye.",
        headlines: [{ at: 0, lines: [{ text: "SADA KE LIYE" }, { text: "16 SAAL", tone: "accent3" }] }],
        layers: [
          P("figure", 640, 1620, { depth: 1, at: 0.3, enter: "pop", scale: 1.1, data: { ...SHIVA, item: "trishul", halo: true } }),
          P("figure", 220, 1640, { depth: 0.9, scale: 0.8, data: YAMA })
        ]
      },
      {
        id: "naam", seconds: 6.5, location: "KAALANTAK", sky: NIGHT_SKY, particles: "stars",
        narration: "इसीलिए शिव कहलाए, कालांतक, यानी काल का भी अंत करने वाले। परंपरा महामृत्युंजय मंत्र को भी मार्कंडेय से जोड़ती है।",
        caption: "Isliye Shiv kehlaaye KAALANTAK, kaal ka bhi ant karne waale. Parampara Mahamrityunjay mantra ko Markandeya se jodti hai.",
        headlines: [{ at: 0, lines: [{ text: "SHIV KA NAAM:" }, { text: "KAALANTAK", tone: "accent2" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "KAALANTAK:", items: ["KAAL KA BHI ANT", "MAHAMRITYUNJAY"] } })]
      },
      nextScene(S, 7, "कल देखिए, जब शिव शिकारी बनकर अर्जुन से लड़े। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: jab Shiv kiraat banke Arjun se lade. Follow kijiye Epic Bharat Saga.", "KIRAT ARJUN")
    ]
  },
  21: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "GANESH SEASON · EP 01", sky: DAWN_SKY, particles: "petals",
        narration: "एक बालक ने दरवाज़े पर खुद महादेव को रोक दिया। कौन था वो?",
        caption: "Ek baalak ne darwaze par khud Mahadev ko rok diya. Kaun tha wo?",
        headlines: [
          { at: 0, lines: [{ text: "MAHADEV KO" }, { text: "ROKA", tone: "accent" }] },
          { at: 2.6, lines: [{ text: "KAUN THA" }, { text: "YE BAALAK?", tone: "accent2" }] }
        ],
        layers: [
          P("doorway", 540, 1640, { depth: 0.6 }),
          P("figure", 420, 1620, { depth: 1, at: 0.4, enter: "rise", scale: 0.75, data: { ...BAAL_GANESH_HUMAN, item: "abhaya" } }),
          P("figure", 760, 1620, { depth: 0.9, at: 0.8, enter: "slideLeft", flip: true, data: { ...SHIVA, item: "trishul" } })
        ]
      },
      {
        id: "rachna", seconds: 7.5, location: "KAILASH · MAA PARVATI", sky: DAWN_SKY, tone: "dark", particles: "fireflies",
        narration: "शिव पुराण कहता है, माँ पार्वती स्नान से पहले उबटन लगा रही थीं। उसी उबटन से उन्होंने एक बालक बनाया, और उसमें प्राण डाल दिए।",
        caption: "Shiv Puran kehta hai: Maa Parvati ne ubtan se ek baalak banaya aur usmein praan daal diye.",
        headlines: [{ at: 0, lines: [{ text: "UBTAN SE" }, { text: "BAALAK", tone: "accent2" }] }],
        layers: [
          P("figure", 640, 1620, { depth: 1, at: 0.3, enter: "rise", data: { ...PARVATI, item: "abhaya" } }),
          P("figure", 380, 1640, { depth: 1, at: 1.2, enter: "pop", scale: 0.7, data: BAAL_GANESH_HUMAN })
        ]
      },
      {
        id: "pahra", seconds: 6.5, location: "DWAR KA PEHRA", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "माँ ने कहा, तुम मेरे पुत्र हो। द्वार पर खड़े रहो, और किसी को भी अंदर मत आने देना।",
        caption: "Maa ne kaha: tum mere putra ho. Dwaar par khade raho, kisi ko andar mat aane dena.",
        headlines: [{ at: 0, lines: [{ text: "KISI KO" }, { text: "ANDAR NAHI", tone: "accent" }] }],
        layers: [
          P("doorway", 540, 1640, { depth: 0.6 }),
          P("figure", 540, 1640, { depth: 1, at: 0.3, enter: "rise", scale: 0.75, data: { ...BAAL_GANESH_HUMAN, item: "abhaya" } })
        ]
      },
      {
        id: "shiv", seconds: 7, location: "SHIV LAUTE", sky: STORM_SKY, particles: "embers", camera: "still",
        narration: "तभी शिव लौटे। बालक ने उन्हें भी रोक दिया। शिव के गणों ने समझाया, पर बालक अपनी माँ की आज्ञा से नहीं हटा।",
        caption: "Tabhi Shiv laute. Baalak ne unhe bhi roka. Ganon ne samjhaya, par baalak maa ki aagya se nahi hata.",
        headlines: [{ at: 0, lines: [{ text: "MAA KI" }, { text: "AAGYA", tone: "accent2" }] }],
        layers: [
          P("figure", 300, 1620, { depth: 1, at: 0.2, enter: "rise", scale: 0.75, data: { ...BAAL_GANESH_HUMAN, item: "abhaya" } }),
          P("figure", 740, 1620, { depth: 1, at: 0.4, enter: "slideLeft", flip: true, data: { ...SHIVA, item: "trishul" } })
        ]
      },
      {
        id: "yuddh", seconds: 7, location: "YUDDH", sky: FIRE_SKY, particles: "embers",
        narration: "युद्ध हुआ। देवता भी उस बालक को हरा नहीं पाए। अंत में शिव के त्रिशूल से बालक का सिर कट गया।",
        caption: "Yuddh hua. Devta bhi us baalak ko hara nahi paaye. Ant mein Shiv ke trishul se baalak ka sir kat gaya.",
        headlines: [{ at: 0, lines: [{ text: "TRISHUL" }, { text: "CHALA", tone: "accent" }] }],
        layers: [P("figure", 540, 1620, { depth: 1, at: 0.3, enter: "pop", scale: 1.05, data: { ...SHIVA, item: "trishul", glowEyes: true } })]
      },
      {
        id: "krodh", seconds: 6.5, location: "MAA KA KRODH", sky: STORM_SKY, particles: "rain",
        narration: "माँ पार्वती ने देखा, तो उनका क्रोध पूरी सृष्टि को डराने लगा। अब शिव को बालक को वापस लाना था।",
        caption: "Maa Parvati ka krodh poori srishti ko daraane laga. Ab Shiv ko baalak ko waapas laana tha.",
        headlines: [{ at: 0, lines: [{ text: "MAA KA" }, { text: "KRODH", tone: "accent" }] }],
        layers: [P("figure", 540, 1620, { depth: 1, at: 0.3, enter: "rise", scale: 1.05, data: { ...PARVATI, item: "trishul", halo: true } })]
      },
      nextScene(G, 1, "कल देखिए, बालक को हाथी का सिर कैसे मिला। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: baalak ko haathi ka sir kaise mila. Follow kijiye Epic Bharat Saga.", "GAJMUKH")
    ]
  },
  22: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "GANESH SEASON · EP 02", sky: NIGHT_SKY, particles: "stars",
        narration: "गणेश जी का सिर हाथी का क्यों है? शिव पुराण की पूरी कथा।",
        caption: "Ganesh ji ka sir haathi ka kyon hai? Shiv Puran ki poori katha.",
        headlines: [
          { at: 0, lines: [{ text: "SIR HAATHI KA" }, { text: "KYON?", tone: "accent" }] },
          { at: 2.6, lines: [{ text: "NAAM:" }, { text: "GAJMUKH", tone: "accent2" }] }
        ],
        layers: [
          P("moon", 540, 860, { depth: 0.1, idle: "pulse" }),
          P("figure", 540, 1620, { depth: 1, at: 0.4, enter: "rise", scale: 0.9, data: { ...GANESH, item: "abhaya" } })
        ]
      },
      {
        id: "pichhla", seconds: 6.5, location: "PICHHLI KATHA", sky: STORM_SKY, particles: "rain",
        narration: "माँ पार्वती के बनाए बालक ने शिव को द्वार पर रोका, और युद्ध में उसका सिर कट गया। माँ का क्रोध थमा नहीं।",
        caption: "Maa Parvati ke banaaye baalak ne Shiv ko roka, aur yuddh mein uska sir kat gaya. Maa ka krodh thama nahi.",
        headlines: [{ at: 0, lines: [{ text: "MAA KI" }, { text: "SHART", tone: "accent" }] }],
        layers: [P("figure", 540, 1620, { depth: 1, at: 0.3, enter: "rise", data: { ...PARVATI, halo: true } })]
      },
      {
        id: "uttar", seconds: 7, location: "UTTAR DISHA", sky: FOREST_SKY, particles: "fireflies",
        narration: "शिव ने अपने गणों को उत्तर दिशा में भेजा। आदेश था, जो पहला प्राणी मिले, उसका सिर ले आओ।",
        caption: "Shiv ne gano ko uttar disha bheja: jo pehla praani mile, uska sir le aao.",
        headlines: [{ at: 0, lines: [{ text: "PEHLA" }, { text: "PRAANI", tone: "accent2" }] }],
        layers: [
          P("hills", 540, 1500, { depth: 0.3 }),
          P("tree", 260, 1600, { depth: 0.6 }),
          P("animal", 680, 1640, { depth: 1, at: 0.6, enter: "rise", data: { kind: "elephant", mood: "sleepy" } })
        ]
      },
      {
        id: "gajmukh", seconds: 7, location: "NAYA JEEVAN", sky: DAWN_SKY, particles: "petals",
        narration: "गणों को एक हाथी मिला। शिव ने वो सिर बालक के धड़ पर रखा, और उसे फिर से जीवन दे दिया।",
        caption: "Gano ko ek haathi mila. Shiv ne wo sir baalak ke dhad par rakha aur use phir se jeevan diya.",
        headlines: [{ at: 0, lines: [{ text: "PHIR SE" }, { text: "JEEVAN", tone: "accent3" }] }],
        layers: [
          P("figure", 380, 1620, { depth: 0.9, at: 0.2, enter: "rise", data: { ...SHIVA, item: "abhaya" } }),
          P("figure", 680, 1640, { depth: 1, at: 1, enter: "pop", scale: 0.8, data: { ...GANESH, halo: true } })
        ]
      },
      {
        id: "vardaan", seconds: 7.5, location: "DEVTAON KA VARDAAN", sky: NIGHT_SKY, particles: "stars",
        narration: "शिव ने उन्हें अपने गणों का अध्यक्ष बनाया, इसलिए नाम पड़ा गणेश। और वरदान दिया, हर पूजा में सबसे पहले इन्हीं की पूजा होगी।",
        caption: "Shiv ne unhe gano ka adhyaksh banaya, isliye naam pada GANESH. Vardaan: har pooja mein pehle inki pooja.",
        headlines: [{ at: 0, lines: [{ text: "PRATHAM" }, { text: "PUJYA", tone: "accent2" }] }],
        layers: [
          P("diyaRow", 540, 1660, { depth: 0.6 }),
          P("figure", 540, 1620, { depth: 1, at: 0.3, enter: "rise", scale: 1.05, data: { ...GANESH, item: "abhaya", halo: true } })
        ]
      },
      {
        id: "arth", seconds: 6.5, location: "GAN + ISH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "गण यानी शिव के गण, ईश यानी स्वामी। गणेश, गणपति, गजानन, तीनों नाम इसी कथा से आते हैं।",
        caption: "Gan yaani Shiv ke gan, Ish yaani swaami. Ganesh, Ganpati, Gajanan: teeno naam isi katha se.",
        headlines: [{ at: 0, lines: [{ text: "GAN + ISH" }, { text: "GANESH", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "TEEN NAAM:", items: ["GANESH", "GANPATI", "GAJANAN"] } })]
      },
      nextScene(G, 2, "कल देखिए, जब गणेश ने माता-पिता की परिक्रमा से दौड़ जीत ली। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: jab Ganesh ne maata-pita ki parikrama se daud jeet li. Follow kijiye Epic Bharat Saga.", "PARIKRAMA")
    ]
  },
  23: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "GANESH SEASON · EP 03", sky: DAWN_SKY, particles: "petals",
        narration: "एक भाई मोर पर पूरी पृथ्वी घूमने निकला। दूसरा तीन कदम में जीत गया। कैसे?",
        caption: "Ek bhai mor par poori prithvi ghoomne nikla. Doosra teen kadam mein jeet gaya. Kaise?",
        headlines: [
          { at: 0, lines: [{ text: "POORI PRITHVI" }, { text: "VS", tone: "accent" }] },
          { at: 2.6, lines: [{ text: "MAATA-PITA", tone: "accent2" }] }
        ],
        layers: [
          P("figure", 380, 1620, { depth: 1, at: 0.3, enter: "rise", scale: 0.85, data: GANESH }),
          P("figure", 720, 1620, { depth: 1, at: 0.6, enter: "slideLeft", flip: true, scale: 0.85, data: KARTIKEYA })
        ]
      },
      {
        id: "shart", seconds: 7, location: "KAILASH · SHART", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "शिव पुराण कहता है, दोनों पुत्र पहले विवाह करना चाहते थे। शिव और पार्वती ने शर्त रखी, जो पहले पृथ्वी की परिक्रमा कर आए, उसका विवाह पहले।",
        caption: "Shiv Puran: dono putra pehle vivaah chahte the. Shart: jo pehle prithvi ki parikrama kare, uska vivaah pehle.",
        headlines: [{ at: 0, lines: [{ text: "PRITHVI KI" }, { text: "PARIKRAMA", tone: "accent2" }] }],
        layers: [
          P("figure", 380, 1620, { depth: 0.9, data: { ...SHIVA, item: "abhaya" } }),
          P("figure", 680, 1620, { depth: 0.9, flip: true, data: PARVATI }),
          P("earth", 540, 1080, { depth: 0.5, at: 0.6, enter: "drop", scale: 0.7 })
        ]
      },
      {
        id: "kartikeya", seconds: 6, location: "KARTIKEYA NIKLE", sky: OCEAN_SKY, particles: "none",
        narration: "कार्तिकेय तुरंत अपने मोर पर बैठकर पृथ्वी की परिक्रमा के लिए निकल पड़े।",
        caption: "Kartikeya turant apne mor par baith kar prithvi ki parikrama ke liye nikal pade.",
        headlines: [{ at: 0, lines: [{ text: "MOR PAR" }, { text: "KARTIKEYA", tone: "accent" }] }],
        layers: [
          P("clouds", 540, 900, { depth: 0.2 }),
          P("figure", 540, 1500, { depth: 1, at: 0.2, enter: "slideRight", idle: "drift", data: KARTIKEYA })
        ]
      },
      {
        id: "ganesh", seconds: 7.5, location: "GANESH KI BUDDHI", sky: DAWN_SKY, particles: "petals",
        narration: "गणेश ने माता-पिता को आसन पर बैठाया, उनकी पूजा की, और उनकी सात परिक्रमाएँ कर लीं।",
        caption: "Ganesh ne maata-pita ko aasan par baithaya, pooja ki aur unki saat parikrama kar li.",
        headlines: [{ at: 0, lines: [{ text: "SAAT" }, { text: "PARIKRAMA", tone: "accent2" }] }],
        layers: [
          P("lotus", 540, 1560, { depth: 0.6 }),
          P("figure", 440, 1560, { depth: 0.9, scale: 0.8, data: { ...SHIVA, pose: "seated" } }),
          P("figure", 640, 1560, { depth: 0.9, scale: 0.8, flip: true, data: { ...PARVATI, pose: "seated" } }),
          P("figure", 820, 1660, { depth: 1, at: 0.6, enter: "slideLeft", scale: 0.7, data: { ...GANESH, item: "namaste" } })
        ]
      },
      {
        id: "uttar", seconds: 7, location: "GANESH KA UTTAR", sky: NIGHT_SKY, particles: "stars",
        narration: "गणेश बोले, शास्त्र कहते हैं, माता-पिता की परिक्रमा पृथ्वी की परिक्रमा के बराबर है। शिव और पार्वती प्रसन्न हुए।",
        caption: "Ganesh bole: shaastra kehte hain, maata-pita ki parikrama prithvi ki parikrama ke baraabar hai.",
        headlines: [{ at: 0, lines: [{ text: "MAATA-PITA =" }, { text: "PRITHVI", tone: "accent3" }] }],
        layers: [P("figure", 540, 1620, { depth: 1, at: 0.3, enter: "pop", scale: 1.05, data: { ...GANESH, item: "abhaya", halo: true } })]
      },
      {
        id: "seekh", seconds: 6.5, location: "SEEKH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "उनका विवाह सिद्धि और बुद्धि से हुआ। संदेश साफ़ है, बुद्धि और माता-पिता का सम्मान, दोनों से जीत मिलती है।",
        caption: "Unka vivaah Siddhi aur Buddhi se hua. Sandesh: buddhi aur maata-pita ka samman, dono se jeet.",
        headlines: [{ at: 0, lines: [{ text: "SIDDHI +" }, { text: "BUDDHI", tone: "accent2" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "SEEKH:", items: ["BUDDHI SE JEET", "MAATA-PITA KA SAMMAN"] } })]
      },
      nextScene(G, 3, "कल देखिए, एक चूहा गणेश का वाहन कैसे बना। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: ek chooha Ganesh ka vaahan kaise bana. Follow kijiye Epic Bharat Saga.", "MOOSHAK")
    ]
  },
  24: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "GANESH SEASON · EP 04", sky: NIGHT_SKY, particles: "stars",
        narration: "इतने बड़े गणेश, और वाहन एक छोटा सा चूहा? इसके पीछे एक श्राप है।",
        caption: "Itne bade Ganesh, aur vaahan ek chhota sa chooha? Iske peeche ek shraap hai.",
        headlines: [
          { at: 0, lines: [{ text: "VAAHAN:" }, { text: "CHOOHA?", tone: "accent" }] },
          { at: 2.6, lines: [{ text: "PEECHHE:" }, { text: "EK SHRAAP", tone: "accent2" }] }
        ],
        layers: [
          P("figure", 600, 1620, { depth: 1, at: 0.3, enter: "rise", data: GANESH }),
          P("animal", 300, 1660, { depth: 1, at: 0.8, enter: "pop", data: { kind: "mouse", small: true } })
        ]
      },
      {
        id: "krauncha", seconds: 7.5, location: "INDRA KI SABHA", sky: NIGHT_SKY, particles: "fireflies",
        narration: "गणेश पुराण की कथा है। गंधर्व क्रौंच का पैर गलती से ऋषि वामदेव पर पड़ गया। ऋषि ने श्राप दिया, तुम चूहा बन जाओ।",
        caption: "Ganesh Puran ki katha: gandharva Krauncha ka pair Rishi Vamadev par pada. Shraap mila: chooha ban jaao.",
        headlines: [{ at: 0, lines: [{ text: "RISHI KA" }, { text: "SHRAAP", tone: "accent" }] }],
        layers: [
          P("figure", 320, 1600, { depth: 1, at: 0.3, enter: "rise", data: { ...SAGE, item: "kamandalu" } }),
          P("figure", 720, 1620, { depth: 1, at: 0.6, enter: "slideLeft", flip: true, scale: 0.85, data: GANDHARVA })
        ]
      },
      {
        id: "utpaat", seconds: 7, location: "RISHI PARASHAR KA ASHRAM", sky: FOREST_SKY, particles: "none",
        narration: "वो पहाड़ जितना बड़ा चूहा बना, और ऋषि पराशर के आश्रम में सब कुछ कुतरने लगा।",
        caption: "Wo pahaad jitna bada chooha bana aur Rishi Parashar ke ashram mein sab kuch kutarne laga.",
        headlines: [{ at: 0, lines: [{ text: "PAHAAD JITNA" }, { text: "CHOOHA", tone: "accent" }] }],
        layers: [
          P("temple", 300, 1560, { depth: 0.5 }),
          P("animal", 640, 1660, { depth: 1, at: 0.3, enter: "rise", scale: 1.6, data: { kind: "mouse", mood: "proud" } })
        ]
      },
      {
        id: "paash", seconds: 7, location: "GANESH KA PAASH", sky: FIRE_SKY, particles: "embers",
        narration: "गणेश ने अपना पाश फेंका। पाश ने चूहे को बाँध लिया, और खींचकर गणेश के चरणों में ला दिया।",
        caption: "Ganesh ne apna paash phenka. Paash ne choohe ko baandh kar Ganesh ke charanon mein la diya.",
        headlines: [{ at: 0, lines: [{ text: "PAASH MEIN" }, { text: "BANDHA", tone: "accent2" }] }],
        layers: [
          P("figure", 700, 1620, { depth: 1, at: 0.2, enter: "rise", data: { ...GANESH, item: "abhaya" } }),
          P("animal", 300, 1660, { depth: 1, at: 0.6, enter: "slideRight", data: { kind: "mouse", mood: "scared" } })
        ]
      },
      {
        id: "vaahan", seconds: 7, location: "MOOSHAK VAAHAN", sky: DAWN_SKY, particles: "petals",
        narration: "क्रौंच ने क्षमा माँगी। गणेश ने उसे अपना वाहन बना लिया, और नाम पड़ा मूषक।",
        caption: "Krauncha ne kshama maangi. Ganesh ne use apna vaahan bana liya. Naam pada MOOSHAK.",
        headlines: [{ at: 0, lines: [{ text: "VAAHAN:" }, { text: "MOOSHAK", tone: "accent3" }] }],
        layers: [
          P("figure", 600, 1620, { depth: 1, at: 0.2, enter: "rise", data: { ...GANESH, item: "abhaya", halo: true } }),
          P("animal", 320, 1660, { depth: 1, at: 0.6, enter: "pop", data: { kind: "mouse", small: true, mood: "happy" } })
        ]
      },
      {
        id: "arth", seconds: 6.5, location: "ARTH", sky: NIGHT_SKY, particles: "stars",
        narration: "परंपरा कहती है, चूहा चंचल मन और इच्छाओं का प्रतीक है, और गणेश उस मन पर सवार हैं।",
        caption: "Parampara: chooha chanchal mann aur ichhaon ka prateek hai, aur Ganesh us mann par savaar hain.",
        headlines: [{ at: 0, lines: [{ text: "MANN PAR" }, { text: "SAVAARI", tone: "accent2" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "PRATEEK:", items: ["CHOOHA = CHANCHAL MANN", "GANESH = BUDDHI"] } })]
      },
      nextScene(G, 4, "कल देखिए, चंद्रमा को गणेश ने श्राप क्यों दिया। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: Chandrama ko Ganesh ne shraap kyon diya. Follow kijiye Epic Bharat Saga.", "CHANDRA SHRAAP")
    ]
  },
  25: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "GANESH SEASON · EP 05", sky: NIGHT_SKY, particles: "stars",
        narration: "चंद्रमा हँसा, और गणेश ने उसे श्राप दे दिया। इसलिए चाँद घटता है?",
        caption: "Chandrama hansa, aur Ganesh ne use shraap de diya. Isliye chaand ghatta hai?",
        headlines: [
          { at: 0, lines: [{ text: "CHANDRA KO" }, { text: "SHRAAP", tone: "accent" }] },
          { at: 2.6, lines: [{ text: "KYON GHATTA" }, { text: "HAI CHAAND?", tone: "accent2" }] }
        ],
        layers: [
          P("moon", 540, 860, { depth: 0.1, idle: "pulse" }),
          P("figure", 540, 1620, { depth: 1, at: 0.4, enter: "rise", data: { ...GANESH, item: "abhaya" } })
        ]
      },
      {
        id: "modak", seconds: 7, location: "CHATURTHI KI RAAT", sky: NIGHT_SKY, particles: "fireflies",
        narration: "गणेश पुराण की कथा है। एक रात गणेश ढेर सारे मोदक खाकर अपने मूषक पर घर लौट रहे थे।",
        caption: "Ganesh Puran ki katha: ek raat Ganesh dher saare modak kha kar mooshak par ghar laut rahe the.",
        headlines: [{ at: 0, lines: [{ text: "DHER SAARE" }, { text: "MODAK", tone: "accent2" }] }],
        layers: [
          P("moon", 820, 760, { depth: 0.1 }),
          P("figure", 560, 1600, { depth: 1, at: 0.2, enter: "slideRight", data: GANESH }),
          P("animal", 300, 1680, { depth: 1, at: 0.4, enter: "slideRight", data: { kind: "mouse", small: true } })
        ]
      },
      {
        id: "gire", seconds: 6.5, location: "SAANP AUR MOOSHAK", sky: NIGHT_SKY, particles: "none",
        narration: "रास्ते में एक साँप दिखा। मूषक डरकर उछला, और गणेश नीचे गिर पड़े।",
        caption: "Raaste mein ek saanp dikha. Mooshak darr kar uchhla, aur Ganesh neeche gir pade.",
        headlines: [{ at: 0, lines: [{ text: "MOOSHAK" }, { text: "UCHHLA", tone: "accent" }] }],
        layers: [
          P("animal", 400, 1680, { depth: 1, at: 0.2, enter: "pop", data: { kind: "mouse", mood: "scared" } }),
          P("figure", 700, 1640, { depth: 1, at: 0.5, enter: "drop", data: GANESH })
        ]
      },
      {
        id: "hansi", seconds: 7, location: "CHANDRA KI HANSI", sky: NIGHT_SKY, particles: "stars", camera: "still",
        narration: "ऊपर से चंद्रमा ने देखा, और अपनी सुंदरता के घमंड में ज़ोर से हँस पड़ा।",
        caption: "Upar se Chandrama ne dekha, aur apni sundarta ke ghamand mein zor se hans pada.",
        headlines: [{ at: 0, lines: [{ text: "GHAMAND KI" }, { text: "HANSI", tone: "accent" }] }],
        layers: [P("moon", 540, 1000, { depth: 0.2, at: 0.2, enter: "pop", scale: 1.4, idle: "pulse" })]
      },
      {
        id: "shraap", seconds: 7.5, location: "GANESH KA SHRAAP", sky: FIRE_SKY, particles: "embers",
        narration: "गणेश ने श्राप दिया, आज से तुम्हें कोई नहीं देखेगा। चंद्रमा ने क्षमा माँगी, तो श्राप घटाया, तुम घटोगे और फिर बढ़ोगे।",
        caption: "Shraap: aaj se tumhe koi nahi dekhega. Kshama maangi to shraap ghataaya: tum ghatoge aur phir badhoge.",
        headlines: [{ at: 0, lines: [{ text: "GHATO AUR" }, { text: "BADHO", tone: "accent2" }] }],
        layers: [
          P("figure", 540, 1640, { depth: 1, at: 0.2, enter: "rise", data: { ...GANESH, item: "abhaya", glowEyes: true } }),
          P("moonPhases", 540, 1000, { depth: 0.6, at: 1.4, enter: "none" })
        ]
      },
      {
        id: "parampara", seconds: 7, location: "AAJ KI PARAMPARA", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "इसीलिए परंपरा है, भाद्रपद शुक्ल चतुर्थी यानी गणेश चतुर्थी की रात चंद्रमा को नहीं देखते।",
        caption: "Isiliye parampara: Bhadrapad Shukla Chaturthi, yaani Ganesh Chaturthi ki raat chaand nahi dekhte.",
        headlines: [{ at: 0, lines: [{ text: "GANESH CHATURTHI:" }, { text: "CHAAND NAHI", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "SEEKH:", items: ["GHAMAND MAT KARO", "KISI PAR MAT HANSO"] } })]
      },
      nextScene(G, 5, "कल देखिए, जब गणेश ने बिना रुके पूरा महाभारत लिखा। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: jab Ganesh ne bina ruke poora Mahabharat likha. Follow kijiye Epic Bharat Saga.", "MAHABHARAT KE LEKHAK")
    ]
  },
  26: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "GANESH SEASON · EP 06", sky: DAWN_SKY, particles: "petals",
        narration: "दुनिया का सबसे लंबा महाकाव्य किसने लिखा? बोले व्यास, लिखा गणेश ने।",
        caption: "Duniya ka sabse lamba mahakavya kisne likha? Bole Vyas, likha Ganesh ne.",
        headlines: [
          { at: 0, lines: [{ text: "MAHABHARAT" }, { text: "KISNE LIKHA?", tone: "accent" }] },
          { at: 2.6, lines: [{ text: "LEKHAK:" }, { text: "GANESH", tone: "accent2" }] }
        ],
        layers: [
          P("figure", 340, 1600, { depth: 1, at: 0.3, enter: "rise", data: VYAS }),
          P("figure", 720, 1620, { depth: 1, at: 0.6, enter: "rise", flip: true, data: { ...GANESH, item: "abhaya" } })
        ]
      },
      {
        id: "vyas", seconds: 7, location: "VYAS KI CHINTA", sky: FOREST_SKY, particles: "fireflies",
        narration: "महाभारत की परंपरा कहती है, वेद व्यास के मन में पूरी कथा थी, पर उसे लिखने वाला कोई चाहिए था।",
        caption: "Mahabharat ki parampara: Ved Vyas ke mann mein poori katha thi, par likhne wala koi chahiye tha.",
        headlines: [{ at: 0, lines: [{ text: "LIKHEGA" }, { text: "KAUN?", tone: "accent" }] }],
        layers: [
          P("tree", 260, 1600, { depth: 0.6 }),
          P("figure", 600, 1600, { depth: 1, at: 0.2, enter: "rise", data: { ...VYAS, pose: "seated" } })
        ]
      },
      {
        id: "brahma", seconds: 6.5, location: "BRAHMA KI SALAAH", sky: NIGHT_SKY, particles: "stars",
        narration: "ब्रह्मा जी ने सलाह दी, गणेश को याद करो। बुद्धि के देवता से अच्छा लेखक कोई नहीं।",
        caption: "Brahma ji ne salaah di: Ganesh ko yaad karo. Buddhi ke devta se achha lekhak koi nahi.",
        headlines: [{ at: 0, lines: [{ text: "BUDDHI KE" }, { text: "DEVTA", tone: "accent2" }] }],
        layers: [P("figure", 540, 1620, { depth: 1, at: 0.3, enter: "rise", data: { ...BRAHMA, halo: true } })]
      },
      {
        id: "shart", seconds: 7.5, location: "DO SHARTEIN", sky: DAWN_SKY, particles: "none",
        narration: "गणेश ने शर्त रखी, मेरी कलम एक पल भी नहीं रुकेगी। व्यास ने भी शर्त रखी, हर श्लोक का अर्थ समझकर ही लिखना।",
        caption: "Ganesh: meri kalam ek pal bhi nahi rukegi. Vyas: har shlok ka arth samajh kar hi likhna.",
        headlines: [{ at: 0, lines: [{ text: "KALAM NAHI" }, { text: "RUKEGI", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "DO SHARTEIN:", items: ["GANESH: BINA RUKE", "VYAS: ARTH SAMAJH KAR"] } })]
      },
      {
        id: "likhna", seconds: 7, location: "LEKHAN", sky: FOREST_SKY, particles: "fireflies",
        narration: "जब व्यास को सोचने का समय चाहिए होता, वो एक कठिन श्लोक बोल देते। गणेश उसे समझते, तब तक व्यास अगला सोच लेते।",
        caption: "Vyas ko samay chahiye hota to kathin shlok bolte. Ganesh samajhte, tab tak Vyas agla soch lete.",
        headlines: [{ at: 0, lines: [{ text: "KATHIN" }, { text: "SHLOK", tone: "accent2" }] }],
        layers: [
          P("figure", 340, 1640, { depth: 1, scale: 0.85, data: { ...VYAS, pose: "seated" } }),
          P("figure", 740, 1640, { depth: 1, scale: 0.85, flip: true, data: { ...GANESH, pose: "seated" } })
        ]
      },
      {
        id: "granth", seconds: 6.5, location: "MAHAGRANTH", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "इसी तरह लिखा गया महाभारत, जिसमें भगवद गीता भी है। धैर्य और बुद्धि, दोनों की कथा।",
        caption: "Isi tarah likha gaya Mahabharat, jismein Bhagavad Gita bhi hai. Dhairya aur buddhi, dono ki katha.",
        headlines: [{ at: 0, lines: [{ text: "MAHABHARAT +" }, { text: "GITA", tone: "accent3" }] }],
        layers: [P("figure", 540, 1620, { depth: 1, at: 0.3, enter: "pop", scale: 1.05, data: { ...GANESH, item: "abhaya", halo: true } })]
      },
      nextScene(G, 6, "कल देखिए, गणेश का एक दाँत कैसे टूटा। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: Ganesh ka ek daant kaise toota. Follow kijiye Epic Bharat Saga.", "EKDANT")
    ]
  },
  27: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "GANESH SEASON · EP 07", sky: FIRE_SKY, particles: "embers",
        narration: "गणेश के पास एक ही दाँत क्यों है? परशुराम के फरसे की कथा।",
        caption: "Ganesh ke paas ek hi daant kyon hai? Parshuram ke farse ki katha.",
        headlines: [
          { at: 0, lines: [{ text: "EK HI" }, { text: "DAANT?", tone: "accent" }] },
          { at: 2.6, lines: [{ text: "NAAM:" }, { text: "EKDANT", tone: "accent2" }] }
        ],
        layers: [P("figure", 540, 1620, { depth: 1, at: 0.4, enter: "rise", scale: 1.05, data: { ...EKDANT, item: "abhaya" } })]
      },
      {
        id: "parshuram", seconds: 7, location: "KAILASH KA DWAAR", sky: STORM_SKY, particles: "none",
        narration: "ब्रह्माण्ड पुराण कहता है, परशुराम अपने गुरु शिव से मिलने कैलाश आए। शिव उस समय विश्राम में थे।",
        caption: "Brahmand Puran: Parshuram apne guru Shiv se milne Kailash aaye. Shiv us samay vishraam mein the.",
        headlines: [{ at: 0, lines: [{ text: "PARSHURAM" }, { text: "KAILASH PAR", tone: "accent" }] }],
        layers: [
          P("doorway", 540, 1640, { depth: 0.6 }),
          P("figure", 740, 1620, { depth: 1, at: 0.3, enter: "slideLeft", flip: true, data: PARSHURAM })
        ]
      },
      {
        id: "roka", seconds: 6.5, location: "GANESH NE ROKA", sky: STORM_SKY, particles: "none",
        narration: "द्वार पर गणेश थे। उन्होंने कहा, पिता विश्राम कर रहे हैं, अभी अंदर नहीं जा सकते।",
        caption: "Dwaar par Ganesh the. Bole: pita vishraam kar rahe hain, abhi andar nahi ja sakte.",
        headlines: [{ at: 0, lines: [{ text: "ABHI" }, { text: "NAHI", tone: "accent" }] }],
        layers: [
          P("figure", 340, 1620, { depth: 1, at: 0.2, enter: "rise", data: { ...GANESH, item: "abhaya" } }),
          P("figure", 740, 1620, { depth: 1, flip: true, data: PARSHURAM })
        ]
      },
      {
        id: "farsa", seconds: 7.5, location: "SHIV KA FARSA", sky: FIRE_SKY, particles: "embers",
        narration: "बहस युद्ध बन गई। परशुराम ने वो फरसा चलाया जो शिव ने ही उन्हें दिया था।",
        caption: "Bahas yuddh ban gayi. Parshuram ne wo farsa chalaya jo Shiv ne hi unhe diya tha.",
        headlines: [{ at: 0, lines: [{ text: "SHIV KA" }, { text: "FARSA", tone: "accent" }] }],
        layers: [P("figure", 540, 1620, { depth: 1, at: 0.3, enter: "pop", scale: 1.05, data: { ...PARSHURAM, glowEyes: true } })]
      },
      {
        id: "daant", seconds: 7.5, location: "PITA KA SAMMAN", sky: DAWN_SKY, particles: "petals",
        narration: "गणेश पहचान गए, ये पिता का अस्त्र है। उसका वार खाली न जाए, इसलिए उन्होंने उसे अपने दाँत पर ले लिया। दाँत टूट गया।",
        caption: "Ganesh pehchaan gaye: ye pita ka astra hai. Uska vaar khaali na jaaye, isliye daant par le liya. Daant toot gaya.",
        headlines: [{ at: 0, lines: [{ text: "DAANT" }, { text: "TOOT GAYA", tone: "accent2" }] }],
        layers: [P("figure", 540, 1620, { depth: 1, at: 0.3, enter: "rise", scale: 1.05, data: { ...EKDANT, item: "namaste", halo: true } })]
      },
      {
        id: "naam", seconds: 6.5, location: "EKDANT", sky: NIGHT_SKY, particles: "stars",
        narration: "तभी से गणेश कहलाए एकदंत। अपनी जीत से बड़ा, पिता के अस्त्र का सम्मान।",
        caption: "Tabhi se Ganesh kehlaaye EKDANT. Apni jeet se bada, pita ke astra ka samman.",
        headlines: [{ at: 0, lines: [{ text: "JEET SE BADA:" }, { text: "SAMMAN", tone: "accent3" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "NAAM:", items: ["EKDANT", "EK DAANT WALE"] } })]
      },
      nextScene(G, 7, "कल देखिए, गणेश सीज़न का आख़िरी एपिसोड, विघ्नहर्ता। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye: Ganesh season ka aakhri episode, Vighnaharta. Follow kijiye Epic Bharat Saga.", "VIGHNAHARTA")
    ]
  },
  28: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "GANESH SEASON · EP 08", sky: DAWN_SKY, particles: "petals",
        narration: "हर शुभ काम से पहले श्री गणेश क्यों? गणेश सीज़न का आख़िरी एपिसोड।",
        caption: "Har shubh kaam se pehle Shri Ganesh kyon? Ganesh season ka aakhri episode.",
        headlines: [
          { at: 0, lines: [{ text: "PEHLE" }, { text: "SHRI GANESH", tone: "accent" }] },
          { at: 2.6, lines: [{ text: "KYON?", tone: "accent2" }] }
        ],
        layers: [
          P("diyaRow", 540, 1660, { depth: 0.6 }),
          P("figure", 540, 1620, { depth: 1, at: 0.4, enter: "rise", data: { ...GANESH, item: "abhaya", halo: true } })
        ]
      },
      {
        id: "vardaan", seconds: 7, location: "SHIV KA VARDAAN", sky: NIGHT_SKY, particles: "stars",
        narration: "याद है, शिव पुराण में शिव ने वरदान दिया था, हर पूजा में सबसे पहले गणेश की पूजा होगी।",
        caption: "Yaad hai? Shiv Puran mein vardaan: har pooja mein sabse pehle Ganesh ki pooja hogi.",
        headlines: [{ at: 0, lines: [{ text: "PRATHAM" }, { text: "PUJYA", tone: "accent2" }] }],
        layers: [
          P("figure", 380, 1620, { depth: 0.9, data: { ...SHIVA, item: "abhaya" } }),
          P("figure", 700, 1640, { depth: 1, at: 0.5, enter: "pop", scale: 0.85, data: { ...GANESH, halo: true } })
        ]
      },
      {
        id: "vighna", seconds: 7, location: "VIGHNAHARTA", sky: DAWN_SKY, particles: "petals",
        narration: "विघ्न यानी रुकावट। गणेश रुकावटें हटाते हैं, इसलिए विघ्नहर्ता, और काम की शुरुआत को कहते हैं श्री गणेश करना।",
        caption: "Vighna yaani rukaavat. Ganesh rukaavat hataate hain: VIGHNAHARTA. Shuruaat = Shri Ganesh karna.",
        headlines: [{ at: 0, lines: [{ text: "RUKAAVAT" }, { text: "HATAANE WALE", tone: "accent3" }] }],
        layers: [
          P("toran", 540, 760, { depth: 0.4 }),
          P("figure", 540, 1620, { depth: 1, at: 0.3, enter: "rise", scale: 1.05, data: { ...GANESH, item: "abhaya" } })
        ]
      },
      {
        id: "shlok", seconds: 8, location: "GANESH VANDANA", sky: NIGHT_SKY, particles: "stars", camera: "still",
        narration: "वक्रतुण्ड महाकाय, सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव, सर्वकार्येषु सर्वदा।",
        caption: "Vakratunda Mahakaya, Suryakoti Samaprabha. Nirvighnam Kuru Me Deva, Sarva-Karyeshu Sarvada.",
        headlines: [
          { at: 0, lines: [{ text: "VAKRATUNDA" }, { text: "MAHAKAYA", tone: "accent" }] },
          { at: 4, lines: [{ text: "NIRVIGHNAM" }, { text: "KURU ME DEVA", tone: "accent2" }] }
        ],
        layers: [
          P("sun", 540, 1000, { depth: 0.1, idle: "pulse", data: { color: "#FFF6DA" } }),
          P("lotus", 540, 1560, { depth: 0.8, at: 0.4, enter: "rise", scale: 1.2 })
        ]
      },
      {
        id: "saar", seconds: 7, location: "GANESH SEASON · SAAR", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "आठ कथाएँ, एक संदेश। माँ की आज्ञा, माता-पिता का सम्मान, बुद्धि, धैर्य, और घमंड से दूरी।",
        caption: "Aath kathayein, ek sandesh: maa ki aagya, maata-pita ka samman, buddhi, dhairya, aur ghamand se doori.",
        headlines: [{ at: 0, lines: [{ text: "8 KATHAYEIN" }, { text: "EK SANDESH", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "GANESH SE SEEKHO:", items: ["BUDDHI", "DHAIRYA", "SAMMAN"] } })]
      },
      {
        id: "next", seconds: 6, location: "GANESH SEASON · POORA", sky: NIGHT_SKY, particles: "stars",
        narration: "गणेश सीज़न पूरा हुआ। कल से नया सीज़न, माँ दुर्गा के नौ रूप। फॉलो कीजिए, एपिक भारत सागा।",
        caption: "Ganesh season poora hua! Kal se naya season: MAA DURGA ke nau roop. Follow kijiye Epic Bharat Saga.",
        headlines: [{ at: 0, lines: [{ text: "KAL SE NAYA:" }, { text: "DEVI SEASON", tone: "accent3" }] }],
        layers: [tracker(G, 8)]
      }
    ]
  },
  // EP29 Shailputri. Sources: Shiva Purana (Sati reborn as Himavan's daughter); Devi Kavacham (Navadurga name); popular iconography for Nandi and her emblems.
  29: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "HIMAVAN · SHAIL", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "नवदुर्गा की पहली कथा, पर्वतराज हिमवान की पुत्री से शुरू होती है।",
        caption: "Navdurga ki pehli katha, parvatraaj Himavan ki putri se shuru hoti hai.",
        headlines: [{ at: 0, lines: [{ text: "PEHLI SHAKTI" }, { text: "SHAILPUTRI", tone: "accent" }] }],
        layers: [
          P("mountain", 540, 1210, { depth: 0.1, data: { color: "#94745C" } }),
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...DEVI, item: "trishul" } }),
          P("lotus", 760, 1550, { depth: 0.8, scale: 0.5 })
        ]
      },
      {
        id: "punarjanm", seconds: 7, location: "HIMAVAN KA GHAR", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "शिव पुराण की कथा में सती ने पुनर्जन्म लेकर हिमवान और मैना के घर पार्वती रूप लिया।",
        caption: "Shiv Puran ki katha mein Sati ne punarjanm lekar Himavan aur Maina ke ghar Parvati roop liya.",
        headlines: [{ at: 0, lines: [{ text: "SATI SE PARVATI" }, { text: "NAYA AARAMBH", tone: "ink" }] }],
        layers: [
          P("mountain", 530, 1260, { depth: 0.15, data: { color: "#8E755F" } }),
          P("figure", 540, 1490, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "namaste" } }),
          P("diya", 330, 1550, { depth: 0.75, at: 0.8 })
        ]
      },
      {
        id: "naam", seconds: 6.5, location: "NAVDURGA KA PEHLA ROOP", sky: ["#F4D7A0", "#D98767"], tone: "dark", particles: "petals",
        narration: "पर्वतों की पुत्री होने से उनका नाम शैलपुत्री पड़ा। लोक-परंपरा में नवरात्रि का पहला दिन उनसे जुड़ा है।",
        caption: "Parvaton ki putri hone se naam pada Shailputri. Lok-parampara mein Navratri ka pehla din unse juda hai.",
        headlines: [{ at: 0, lines: [{ text: "NAVRATRI KA DIN" }, { text: "LOK-MANYATA", tone: "accent" }] }],
        layers: [
          P("mountain", 540, 1330, { depth: 0.2, data: { color: "#806A57" } }),
          P("figure", 540, 1510, { depth: 0.7, at: 0.35, enter: "rise", data: { ...DEVI, item: "abhaya" } }),
          tracker(D, 1)
        ]
      },
      {
        id: "nandi", seconds: 7, location: "NANDI AUR TRISHUL", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "लोक-चित्रों में माँ नंदी वृषभ पर विराजती हैं; उनके हाथ में त्रिशूल और कमल दिखते हैं।",
        caption: "Lok-chitron mein Maa Nandi vrishabh par virajti hain; haath mein trishul aur kamal dikhte hain.",
        headlines: [{ at: 0, lines: [{ text: "NANDI KI SAWARI" }, { text: "TRISHUL AUR KAMAL", tone: "ink" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...DEVI, item: "trishul" } }),
          P("lotus", 760, 1530, { depth: 0.8, scale: 0.55 })
        ]
      },
      {
        id: "aarambh", seconds: 6, location: "PARVAT KI STHIRTA", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "शैलपुत्री का रूप हमें धरती-सा धैर्य और हर नये पथ पर स्थिर कदम याद दिलाता है।",
        caption: "Shailputri ka roop dharti-sa dhairya aur har naye path par sthir kadam yaad dilata hai.",
        headlines: [{ at: 0, lines: [{ text: "DHARTI SA DHAIRYA" }, { text: "STHIR KADAM", tone: "accent3" }] }],
        layers: [
          P("tree", 250, 1480, { depth: 0.3, scale: 1.1 }),
          P("figure", 540, 1510, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "namaste" } }),
          P("lotus", 760, 1550, { depth: 0.8, scale: 0.45 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "AAJ KI SEEKH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "सीख: हर ऊँची यात्रा एक स्थिर और सच्चे कदम से शुरू होती है।",
        caption: "Seekh: Har oonchi yatra ek sthir aur sachche kadam se shuru hoti hai.",
        headlines: [{ at: 0, lines: [{ text: "PEHLA KADAM" }, { text: "SACHCHI SHAKTI", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "SHAILPUTRI SE SEEKHO:", items: ["DHAIRYA", "STHIRTA", "NAYA AARAMBH"] } })]
      },
      nextScene(D, 1, "कल मिलेंगे माँ के तपस्विनी रूप, ब्रह्मचारिणी से। फॉलो कीजिए, एपिक भारत सागा।", "Kal milenge Maa ke tapasvini roop, BRAHMACHARINI se. Follow kijiye Epic Bharat Saga.", "BRAHMACHARINI")
    ]
  },
  // EP30 Brahmacharini. Sources: Shiva Purana (Parvati's tapasya); Devi Kavacham (Navadurga name); japamala and kamandalu are traditional iconography.
  30: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "TAPOVAN · BRAHMACHARINI", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "शिव को पाने के लिए राजकुमारी पार्वती ने कौन-सा मार्ग चुना? अटूट तपस्या।",
        caption: "Shiv ko paane ke liye Rajkumari Parvati ne kaunsa maarg chuna? Atut tapasya.",
        headlines: [{ at: 0, lines: [{ text: "EK SANKALP" }, { text: "BRAHMACHARINI", tone: "accent" }] }],
        layers: [
          P("tree", 280, 1460, { depth: 0.25, scale: 1.15 }),
          P("figure", 570, 1500, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "kamandalu", pose: "seated" } }),
          P("kamandalu", 800, 1530, { depth: 0.75, scale: 0.55 })
        ]
      },
      {
        id: "tapasya", seconds: 7, location: "PARVATI KI SADHANA", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "शिव पुराण में पार्वती की साधना का वर्णन है; उन्होंने शिव को पाने के लिए तप का संकल्प लिया।",
        caption: "Shiv Puran mein Parvati ki sadhana ka varnan hai; unhone Shiv ke liye tap ka sankalp liya.",
        headlines: [{ at: 0, lines: [{ text: "SHIVA KI TAPASYA" }, { text: "ATUT SANKALP", tone: "accent2" }] }],
        layers: [
          P("moon", 790, 1160, { depth: 0.15, scale: 0.55 }),
          P("figure", 540, 1510, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "namaste", pose: "seated" } }),
          P("diya", 300, 1540, { depth: 0.75, at: 0.8 })
        ]
      },
      {
        id: "sadhana", seconds: 6.5, location: "MAN KI EKAGRATA", sky: ["#254633", "#779267"], tone: "light", particles: "fireflies",
        narration: "दिन बीते, ऋतुएँ बदलीं, पर उनकी साधना का ध्येय नहीं बदला।",
        caption: "Din beete, rituen badli, par unki sadhana ka dhyey nahi badla.",
        headlines: [{ at: 0, lines: [{ text: "EK HI DHYEY" }, { text: "MAN KI EKAGRATA", tone: "accent3" }] }],
        layers: [
          P("tree", 250, 1470, { depth: 0.25, scale: 0.9 }),
          P("figure", 540, 1500, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "namaste", pose: "seated" } }),
          P("sun", 810, 1160, { depth: 0.1, idle: "pulse", data: { color: "#FFF2C4" } })
        ]
      },
      {
        id: "chinh", seconds: 7, location: "JAPA AUR KAMANDALU", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "लोक-परंपरा में उनके हाथों की जपमाला और कमंडलु तप, संयम और साधना के चिह्न हैं।",
        caption: "Lok-parampara mein japamala aur kamandalu tapasya, sanyam aur sadhana ke chinh hain.",
        headlines: [{ at: 0, lines: [{ text: "JAPA AUR TAP" }, { text: "SANYAM", tone: "accent" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.65, at: 0.35, enter: "rise", data: { ...DEVI, item: "kamandalu", pose: "seated" } }),
          P("kamandalu", 790, 1520, { depth: 0.8, scale: 0.5 }),
          P("lotus", 300, 1560, { depth: 0.8, scale: 0.45 })
        ]
      },
      {
        id: "dhairya", seconds: 6.5, location: "SAADGI KA BAL", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "उनका शांत रूप बताता है कि साधना का बल दिखावे में नहीं, मन की दृढ़ता में है।",
        caption: "Unka shaant roop batata hai ki sadhana ka bal dikhave mein nahi, man ki dridhata mein hai.",
        headlines: [{ at: 0, lines: [{ text: "SHAANT SANKALP" }, { text: "ANDAR KA BAL", tone: "accent2" }] }],
        layers: [
          P("figure", 540, 1510, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "abhaya", pose: "seated" } }),
          P("diyaRow", 540, 1580, { depth: 0.8, scale: 0.75 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "AAJ KI SEEKH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "सीख: धैर्य और सच्ची लगन से कठिन लक्ष्य भी पास आते हैं।",
        caption: "Seekh: Dhairya aur sachchi lagan se kathin lakshya bhi paas aate hain.",
        headlines: [{ at: 0, lines: [{ text: "DHAIRYA RAKHO" }, { text: "LAKSHYA MILEGA", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "BRAHMACHARINI SE SEEKHO:", items: ["TAPASYA", "SANYAM", "DHIRAJ"] } })]
      },
      nextScene(D, 2, "कल मिलेंगे घंटे-से चंद्रचिह्न वाली माँ चंद्रघंटा से। फॉलो कीजिए, एपिक भारत सागा।", "Kal milenge ghanta-se chandra-chihn wali Maa CHANDRAGHANTA se. Follow kijiye Epic Bharat Saga.", "CHANDRAGHANTA")
    ]
  },
  // EP31 Chandraghanta. Source: Devi Kavacham (Navadurga name); the moon-bell, ten arms and lion/tiger are popular iconography.
  31: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "CHANDRAGHANTA", sky: ["#EAB980", "#8A5B72"], tone: "dark", particles: "petals",
        narration: "मस्तक पर घंटी-सा चंद्रचिह्न—नवदुर्गा का तीसरा रूप, माँ चंद्रघंटा।",
        caption: "Mastak par ghanti-sa chandra-chihn — Navdurga ka teesra roop, Maa Chandraghanta.",
        headlines: [{ at: 0, lines: [{ text: "CHANDRA KI GHANTI" }, { text: "CHANDRAGHANTA", tone: "accent" }] }],
        layers: [
          P("moon", 540, 1030, { depth: 0.15, scale: 0.75 }),
          P("figure", 540, 1480, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "trishul" } }),
          P("animal", 820, 1510, { depth: 0.7, scale: 0.48, data: { kind: "lion" } })
        ]
      },
      {
        id: "chinh", seconds: 6.5, location: "ARDHCHANDRA KA ROOP", sky: ["#E9C997", "#B77B73"], tone: "dark", particles: "petals",
        narration: "लोक-मान्यता में उनके माथे का अर्धचंद्र घंटी-सा दमकता है, इसी से उनका नाम चंद्रघंटा पड़ा।",
        caption: "Lok-maanyata mein maathe ka ardhchandra ghanti-sa damakta hai, isi se naam Chandraghanta pada.",
        headlines: [{ at: 0, lines: [{ text: "ARDHCHANDRA" }, { text: "GHANTI SA NAAD", tone: "ink" }] }],
        layers: [
          P("moon", 540, 1060, { depth: 0.15, scale: 0.65 }),
          P("figure", 540, 1510, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "abhaya" } }),
          P("diyaRow", 540, 1580, { depth: 0.8, scale: 0.7 })
        ]
      },
      {
        id: "dashbhuja", seconds: 7, location: "DAS BHUJA", sky: FIRE_SKY, tone: "light", particles: "embers",
        narration: "लोक-चित्रों में माँ दस भुजाओं वाली, सिंह या व्याघ्र पर आरूढ़ दिखाई देती हैं।",
        caption: "Lok-chitron mein Maa das bhujaon wali, singh ya vyaghra par aaruh dikhayi deti hain.",
        headlines: [{ at: 0, lines: [{ text: "DAS BHUJA" }, { text: "SAHAS KA ROOP", tone: "accent" }] }],
        layers: [
          P("animal", 300, 1510, { depth: 0.65, scale: 0.52, data: { kind: "lion" } }),
          P("figure", 570, 1480, { depth: 0.7, at: 0.4, enter: "rise", data: { ...DEVI, item: "trishul" } }),
          P("moon", 760, 1100, { depth: 0.15, scale: 0.45 })
        ]
      },
      {
        id: "sahas", seconds: 7, location: "GHANTI KA SANDESH", sky: ["#532C44", "#C37C50"], tone: "light", particles: "embers",
        narration: "उनका नाद कथा में सजगता और अन्याय के सामने निर्भय खड़े होने का साहस जगाता है।",
        caption: "Unka naad sajag rehne aur anyay ke saamne nirbhay khade hone ka sahas jagata hai.",
        headlines: [{ at: 0, lines: [{ text: "NIRBHAY RAHO" }, { text: "SAHAS JAGAO", tone: "accent2" }] }],
        layers: [
          P("figure", 540, 1490, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "abhaya" } }),
          P("lotus", 540, 1570, { depth: 0.8, scale: 0.6 }),
          P("diya", 820, 1510, { depth: 0.75, at: 0.8 })
        ]
      },
      {
        id: "daya", seconds: 6.5, location: "SHAKTI AUR KARUNA", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "शक्ति का अर्थ केवल तेज नहीं; उसमें रक्षा, करुणा और सही समय पर सही कदम भी हैं।",
        caption: "Shakti ka arth sirf tej nahi; raksha, karuna aur sahi samay par sahi kadam bhi hai.",
        headlines: [{ at: 0, lines: [{ text: "SHAKTI AUR DAYA" }, { text: "SAHI KADAM", tone: "ink" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "namaste" } }),
          P("lotus", 540, 1570, { depth: 0.8, scale: 0.5 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "AAJ KI SEEKH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "सीख: साहस के साथ करुणा रखो, तभी शक्ति सबकी रक्षा करती है।",
        caption: "Seekh: Sahas ke saath karuna rakho, tabhi shakti sabki raksha karti hai.",
        headlines: [{ at: 0, lines: [{ text: "SAHAS KE SAATH" }, { text: "KARUNA", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "CHANDRAGHANTA SE SEEKHO:", items: ["SAHAS", "KARUNA", "RAKSHA"] } })]
      },
      nextScene(D, 3, "कल मिलेंगे सृष्टि को मुस्कान देने वाली माँ कूष्माण्डा से। फॉलो कीजिए, एपिक भारत सागा।", "Kal milenge srishti ko muskaan dene wali Maa KUSHMANDA se. Follow kijiye Epic Bharat Saga.", "KUSHMANDA")
    ]
  },
  // EP32 Kushmanda. Sources: Devi Bhagavata Purana (the Goddess as cosmic creator); Devi Kavacham (Navadurga name); solar dwelling is popular tradition.
  32: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "BRAHMAND KI MUSKAAN", sky: ["#F4B85E", "#C46954"], tone: "dark", particles: "stars",
        narration: "एक मुस्कान से ब्रह्मांड में उजाला—लोक-मान्यता में यह माँ कूष्माण्डा की सृष्टि-कथा है।",
        caption: "Ek muskaan se brahmand mein ujala — lok-maanyata mein Maa Kushmanda ki srishti-katha.",
        headlines: [{ at: 0, lines: [{ text: "EK MUSKAAN" }, { text: "ANANT SRIJAN", tone: "accent" }] }],
        layers: [
          P("sun", 540, 1030, { depth: 0.12, idle: "pulse", data: { color: "#FFF1B0" } }),
          P("figure", 540, 1500, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "abhaya" } }),
          P("lotus", 540, 1580, { depth: 0.8, scale: 0.55 })
        ]
      },
      {
        id: "srishti", seconds: 7, location: "ADISHAKTI KA TEJ", sky: DAWN_SKY, tone: "dark", particles: "stars",
        narration: "देवी भागवत पुराण में आदिशक्ति को जगत की सृजन-शक्ति और पालन का आधार कहा गया है।",
        caption: "Devi Bhagavat Puran mein Adishakti ko jagat ki srijan-shakti aur paalan ka aadhaar kaha gaya hai.",
        headlines: [{ at: 0, lines: [{ text: "SRIJAN KI SHAKTI" }, { text: "ADISHAKTI", tone: "ink" }] }],
        layers: [
          P("sun", 540, 1090, { depth: 0.12, idle: "pulse", data: { color: "#FFF5CD" } }),
          P("figure", 540, 1490, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "namaste" } }),
          P("moon", 790, 1180, { depth: 0.2, scale: 0.4 })
        ]
      },
      {
        id: "lok", seconds: 7, location: "SURAJ KE ANDAR", sky: ["#F6D48D", "#E58C58"], tone: "dark", particles: "stars",
        narration: "लोक-मान्यता है कि उनकी मुस्कान से सृष्टि जागी और उनका निवास सूर्य-मंडल में है।",
        caption: "Lok-maanyata hai ki unki muskaan se srishti jaagi aur unka nivaas Surya-mandal mein hai.",
        headlines: [{ at: 0, lines: [{ text: "SURAJ KA ALOK" }, { text: "SRIJAN KI MUSKAAN", tone: "accent" }] }],
        layers: [
          P("sun", 540, 1050, { depth: 0.1, idle: "pulse", data: { color: "#FFF2B8" } }),
          P("figure", 540, 1510, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, robe: "#E87936", item: "abhaya" } }),
          P("lotus", 540, 1580, { depth: 0.8, scale: 0.5 })
        ]
      },
      {
        id: "jyoti", seconds: 6.5, location: "ANDHERE MEIN UJALA", sky: ["#392746", "#A25756"], tone: "light", particles: "stars",
        narration: "उनकी कथा कहती है—जहाँ आशा की छोटी ज्योति हो, वहाँ सृजन का नया रास्ता खुल सकता है।",
        caption: "Unki katha kehti hai: jahan aasha ki chhoti jyoti ho, wahan naya raasta khul sakta hai.",
        headlines: [{ at: 0, lines: [{ text: "AASHA KI JYOTI" }, { text: "NAYA RAASTA", tone: "accent3" }] }],
        layers: [
          P("diya", 340, 1510, { depth: 0.75, at: 0.4 }),
          P("figure", 570, 1490, { depth: 0.65, at: 0.5, enter: "rise", data: { ...DEVI, item: "abhaya" } }),
          P("sun", 810, 1110, { depth: 0.1, idle: "pulse", data: { color: "#FFF6DA" } })
        ]
      },
      {
        id: "srishti-bhav", seconds: 6, location: "MUSKAAN KA BAL", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "कूष्माण्डा का स्मरण बताता है कि सृजन में उजास, धैर्य और आशा का भी स्थान है।",
        caption: "Kushmanda ka smaran batata hai ki srijan mein ujaas, dhairya aur aasha ka bhi sthaan hai.",
        headlines: [{ at: 0, lines: [{ text: "UJAAS AUR AASHA" }, { text: "SRIJAN KA BAL", tone: "ink" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "namaste" } }),
          P("lotus", 540, 1570, { depth: 0.8, scale: 0.55 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "AAJ KI SEEKH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "सीख: एक उजली मुस्कान और आशा, नई शुरुआत का कारण बन सकती है।",
        caption: "Seekh: Ek ujli muskaan aur aasha, nayi shuruaat ka kaaran ban sakti hai.",
        headlines: [{ at: 0, lines: [{ text: "MUSKAAN SE" }, { text: "NAYI SHURUAAT", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "KUSHMANDA SE SEEKHO:", items: ["AASHA", "UJAAS", "SRIJAN"] } })]
      },
      nextScene(D, 4, "कल मिलेंगे बाल स्कंद को गोद में रखने वाली माँ स्कंदमाता से। फॉलो कीजिए, एपिक भारत सागा।", "Kal milenge baal Skanda ko god mein rakhne wali Maa SKANDAMATA se. Follow kijiye Epic Bharat Saga.", "SKANDAMATA")
    ]
  },
  // EP33 Skandamata. Sources: Shiva Purana (Skanda/Kartikeya's birth); Devi Kavacham (Navadurga name); lion, lotus and child-on-lap are popular iconography.
  33: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "SKANDAMATA", sky: ["#E8C786", "#9B7A68"], tone: "dark", particles: "petals",
        narration: "गोद में बाल कार्तिकेय, पास में सिंह—माँ का ममतामय रूप है स्कंदमाता।",
        caption: "God mein baal Kartikeya, paas mein singh — Maa ka mamta-bhara roop hai Skandamata.",
        headlines: [{ at: 0, lines: [{ text: "MAA AUR SKANDA" }, { text: "SKANDAMATA", tone: "accent" }] }],
        layers: [
          P("animal", 820, 1510, { depth: 0.7, scale: 0.48, data: { kind: "lion" } }),
          P("figure", 490, 1500, { depth: 0.65, at: 0.4, enter: "rise", scale: 0.82, data: { ...DEVI, item: "abhaya", pose: "seated" } }),
          P("figure", 630, 1450, { depth: 0.75, at: 0.55, enter: "rise", scale: 0.42, data: { ...KARTIKEYA, item: "abhaya", pose: "seated" } }),
          P("lotus", 540, 1580, { depth: 0.8, scale: 0.55 })
        ]
      },
      {
        id: "skanda", seconds: 7, location: "SHIVA AUR PARVATI KE PUTRA", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "शिव पुराण की कथाओं में स्कंद, जिन्हें कार्तिकेय भी कहते हैं, शिव और पार्वती के पुत्र हैं।",
        caption: "Shiv Puran ki kathao mein Skanda, jinhe Kartikeya kehte hain, Shiv aur Parvati ke putra hain.",
        headlines: [{ at: 0, lines: [{ text: "SKANDA KARTIKEYA" }, { text: "SHIVA-PARVATI", tone: "ink" }] }],
        layers: [
          P("figure", 380, 1490, { depth: 0.6, at: 0.4, enter: "rise", scale: 0.72, data: { ...SHIVA, item: "namaste" } }),
          P("figure", 600, 1490, { depth: 0.65, at: 0.5, enter: "rise", scale: 0.75, data: { ...DEVI, item: "namaste", pose: "seated" } }),
          P("figure", 700, 1430, { depth: 0.75, at: 0.6, enter: "rise", scale: 0.4, data: { ...KARTIKEYA, item: "abhaya", pose: "seated" } })
        ]
      },
      {
        id: "roop", seconds: 7, location: "SINGH AUR KAMAL", sky: ["#E7D09B", "#B8846B"], tone: "dark", particles: "petals",
        narration: "लोक-चित्रों में बाल स्कंद उनकी गोद में, माँ के साथ सिंह और कमल के चिह्न दिखाई देते हैं।",
        caption: "Lok-chitron mein baal Skanda god mein, aur Maa ke saath singh aur kamal dikhte hain.",
        headlines: [{ at: 0, lines: [{ text: "GOD MEIN SKANDA" }, { text: "SINGH AUR KAMAL", tone: "accent" }] }],
        layers: [
          P("animal", 300, 1510, { depth: 0.65, scale: 0.5, data: { kind: "lion" } }),
          P("figure", 570, 1490, { depth: 0.65, at: 0.4, enter: "rise", scale: 0.8, data: { ...DEVI, item: "abhaya", pose: "seated" } }),
          P("figure", 680, 1430, { depth: 0.75, at: 0.5, enter: "rise", scale: 0.42, data: { ...KARTIKEYA, item: "abhaya", pose: "seated" } }),
          P("lotus", 760, 1570, { depth: 0.8, scale: 0.5 })
        ]
      },
      {
        id: "mamta", seconds: 6.5, location: "MAMTA KI SHAKTI", sky: FOREST_SKY, tone: "light", particles: "petals",
        narration: "माँ की ममता बालक को सुरक्षा देती है, और उसका साहस संसार की ओर बढ़ाता है।",
        caption: "Maa ki mamta bachche ko suraksha deti hai, aur uska sahas duniya ki ore badhata hai.",
        headlines: [{ at: 0, lines: [{ text: "MAMTA KA AANCHAL" }, { text: "SAHAS KI DISHA", tone: "accent3" }] }],
        layers: [
          P("figure", 530, 1500, { depth: 0.65, at: 0.4, enter: "rise", scale: 0.78, data: { ...DEVI, item: "abhaya", pose: "seated" } }),
          P("figure", 640, 1440, { depth: 0.75, at: 0.5, enter: "rise", scale: 0.4, data: { ...KARTIKEYA, item: "abhaya", pose: "seated" } }),
          P("lotus", 540, 1570, { depth: 0.8, scale: 0.52 })
        ]
      },
      {
        id: "raksha", seconds: 7, location: "KARUNA AUR BAL", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "स्कंदमाता का रूप करुणा और शक्ति को साथ रखता है—स्नेह भी, निर्भयता भी।",
        caption: "Skandamata ka roop karuna aur shakti ko saath rakhta hai — sneh bhi, nirbhayta bhi.",
        headlines: [{ at: 0, lines: [{ text: "SNEH AUR SHAKTI" }, { text: "DONO SAATH", tone: "ink" }] }],
        layers: [
          P("animal", 800, 1510, { depth: 0.65, scale: 0.45, data: { kind: "lion" } }),
          P("figure", 500, 1500, { depth: 0.65, at: 0.4, enter: "rise", scale: 0.78, data: { ...DEVI, item: "namaste", pose: "seated" } }),
          P("figure", 620, 1440, { depth: 0.75, at: 0.5, enter: "rise", scale: 0.4, data: { ...KARTIKEYA, item: "abhaya", pose: "seated" } })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "AAJ KI SEEKH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "सीख: ममता और शक्ति साथ चलें, तो नया जीवन निडर होकर आगे बढ़ता है।",
        caption: "Seekh: Mamta aur shakti saath chalein, to naya jeevan nidar hokar aage badhta hai.",
        headlines: [{ at: 0, lines: [{ text: "MAMTA AUR BAL" }, { text: "SAATH CHALO", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "SKANDAMATA SE SEEKHO:", items: ["MAMTA", "KARUNA", "SAHAS"] } })]
      },
      nextScene(D, 5, "कल मिलेंगे ऋषि कात्यायन के आश्रम से जुड़ी माँ कात्यायनी से। फॉलो कीजिए, एपिक भारत सागा।", "Kal milenge Rishi Katyayan ke ashram se judi Maa KATYAYANI se. Follow kijiye Epic Bharat Saga.", "KATYAYANI")
    ]
  },
  // EP34 Katyayani. Sources: Vamana Purana (Katyayani and sage Katyayana); Devi Kavacham (Navadurga name).
  34: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "KATYAYAN KA ASHRAM", sky: FOREST_SKY, tone: "light", particles: "petals",
        narration: "ऋषि कात्यायन के आश्रम में प्रकट हुईं माँ कात्यायनी—नवदुर्गा का छठा रूप।",
        caption: "Rishi Katyayan ke ashram mein prakat hui Maa Katyayani — Navdurga ka chhatha roop.",
        headlines: [{ at: 0, lines: [{ text: "RISHI KA ASHRAM" }, { text: "KATYAYANI", tone: "accent" }] }],
        layers: [
          P("tree", 260, 1480, { depth: 0.25, scale: 1.05 }),
          P("figure", 380, 1490, { depth: 0.6, at: 0.35, enter: "rise", scale: 0.66, data: { ...SAGE, item: "kamandalu" } }),
          P("figure", 680, 1490, { depth: 0.7, at: 0.45, enter: "rise", data: { ...DEVI, item: "trishul" } })
        ]
      },
      {
        id: "janm", seconds: 7, location: "VAMANA PURAN KI KATHA", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "वामन पुराण की कथा-परंपरा में देवी कात्यायनी का जन्म ऋषि कात्यायन के आश्रम से जुड़ा है।",
        caption: "Vamana Puran ki katha-parampara mein Katyayani ka janm Rishi Katyayan ke ashram se juda hai.",
        headlines: [{ at: 0, lines: [{ text: "ASHRAM MEIN JANM" }, { text: "KATYAYANI", tone: "ink" }] }],
        layers: [
          P("temple", 540, 1300, { depth: 0.2, scale: 0.85 }),
          P("figure", 540, 1500, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "namaste" } }),
          P("lotus", 540, 1580, { depth: 0.8, scale: 0.55 })
        ]
      },
      {
        id: "rishi", seconds: 6.5, location: "KATYAYAN KI BHAKTI", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "ऋषि ने देवी को श्रद्धा से पुकारा; आश्रम की कथा में उनका नाम कात्यायनी बनकर अमर हुआ।",
        caption: "Rishi ne Devi ko shraddha se pukara; ashram ki katha mein naam Katyayani amar hua.",
        headlines: [{ at: 0, lines: [{ text: "SHRADDHA KI PUKAR" }, { text: "DEVI KA PRAKATYA", tone: "accent" }] }],
        layers: [
          P("figure", 360, 1490, { depth: 0.6, at: 0.4, enter: "rise", scale: 0.65, data: { ...SAGE, item: "namaste" } }),
          P("figure", 680, 1480, { depth: 0.7, at: 0.5, enter: "rise", data: { ...DEVI, item: "abhaya" } }),
          P("diya", 540, 1560, { depth: 0.8, at: 0.8 })
        ]
      },
      {
        id: "tej", seconds: 7, location: "DHARMA KI RAKSHA", sky: ["#B35748", "#E3A765"], tone: "light", particles: "embers",
        narration: "कात्यायनी का तेज अन्याय के सामने धर्म और निर्बल की रक्षा का संकल्प जगाता है।",
        caption: "Katyayani ka tej anyay ke saamne dharma aur nirbal ki raksha ka sankalp jagata hai.",
        headlines: [{ at: 0, lines: [{ text: "DHARMA KI RAKSHA" }, { text: "NIRBAL KA SAHARA", tone: "accent2" }] }],
        layers: [
          P("figure", 540, 1490, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "trishul" } }),
          P("lotus", 300, 1560, { depth: 0.8, scale: 0.45 }),
          P("diyaRow", 540, 1610, { depth: 0.8, scale: 0.65 })
        ]
      },
      {
        id: "sankalp", seconds: 7, location: "SAHAS KA SANKALP", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "उनकी कथा हमें सिखाती है—शक्ति का सही उपयोग दूसरों के अधिकार बचाने में है।",
        caption: "Unki katha sikhati hai: shakti ka sahi upyog doosron ke adhikar bachane mein hai.",
        headlines: [{ at: 0, lines: [{ text: "SAHAS KA SANKALP" }, { text: "NYAY KE LIYE", tone: "ink" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "abhaya" } }),
          P("tree", 850, 1470, { depth: 0.25, scale: 0.9 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "AAJ KI SEEKH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "सीख: सत्य और न्याय के लिए खड़े होने का साहस रखो।",
        caption: "Seekh: Satya aur nyay ke liye khade hone ka sahas rakho.",
        headlines: [{ at: 0, lines: [{ text: "SATYA KE LIYE" }, { text: "SAHAS RAKHO", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "KATYAYANI SE SEEKHO:", items: ["SAHAS", "NYAY", "RAKSHA"] } })]
      },
      nextScene(D, 6, "कल मिलेंगे अंधकार में भी भय हरने वाली माँ कालरात्रि से। फॉलो कीजिए, एपिक भारत सागा।", "Kal milenge andhkaar mein bhi bhay harne wali Maa KAALRATRI se. Follow kijiye Epic Bharat Saga.", "KAALRATRI")
    ]
  },
  // EP35 Kaalratri. Sources: Devi Kavacham (Navadurga name); Devi Mahatmya (Markandeya Purana ch. 81–93); dark iconography is popular tradition.
  35: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "KAALRATRI", sky: ["#1E1A3A", "#6B536F"], tone: "light", particles: "stars",
        narration: "अंधकार-सा रूप, पर भक्तों के लिए अभय—माँ कालरात्रि का यही अनोखा स्मरण है।",
        caption: "Andhkaar-sa roop, par bhakton ke liye abhay — Maa Kaalratri ka anokha smaran.",
        headlines: [{ at: 0, lines: [{ text: "RATRI KA ROOP" }, { text: "ABHAY KI MAA", tone: "accent" }] }],
        layers: [
          P("figure", 540, 1490, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, robe: "#2B2438", skin: "#523D53", head: "jata", glowEyes: true, halo: true, item: "abhaya" } }),
          P("moon", 790, 1120, { depth: 0.15, scale: 0.45 }),
          P("diya", 310, 1530, { depth: 0.75, at: 0.7 })
        ]
      },
      {
        id: "ugra", seconds: 7, location: "NIRBHAYATA KI SHAKTI", sky: ["#211D35", "#735D75"], tone: "light", particles: "embers",
        narration: "देवी कवच में कालरात्रि नवदुर्गा के नामों में आती हैं; लोक-मान्यता में उनका उग्र रूप भय हरता है।",
        caption: "Devi Kavach mein Kaalratri Navdurga ke naamon mein hain; lok-maanyata mein unka roop bhay hartaa hai.",
        headlines: [{ at: 0, lines: [{ text: "UGRA PAR DAYALU" }, { text: "BHAKTON KI RAKSHA", tone: "accent2" }] }],
        layers: [
          P("figure", 540, 1490, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, robe: "#2B2438", skin: "#523D53", head: "jata", halo: true, item: "abhaya" } }),
          P("firePillar", 810, 1370, { depth: 0.25, scale: 0.55 }),
          P("lotus", 300, 1570, { depth: 0.8, scale: 0.45 })
        ]
      },
      {
        id: "andhkaar", seconds: 6.5, location: "ANDHERE MEIN SAHAS", sky: ["#27203B", "#6F6078"], tone: "light", particles: "stars",
        narration: "कालरात्रि का नाम याद दिलाता है कि भय के बीच भी रक्षा और साहस की आशा बनी रहती है।",
        caption: "Kaalratri ka naam yaad dilata hai ki bhay ke beech bhi raksha aur sahas ki aasha rehti hai.",
        headlines: [{ at: 0, lines: [{ text: "ANDHERE MEIN" }, { text: "SAHAS KI AASHA", tone: "accent3" }] }],
        layers: [
          P("figure", 540, 1490, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, robe: "#30223B", skin: "#5A4259", head: "jata", halo: true, item: "abhaya" } }),
          P("diyaRow", 540, 1580, { depth: 0.8, scale: 0.7 }),
          P("moon", 800, 1120, { depth: 0.15, scale: 0.4 })
        ]
      },
      {
        id: "raksha", seconds: 7, location: "DEVI MAHATMYA KI CHANDIKA", sky: ["#2A1440", "#825B63"], tone: "light", particles: "embers",
        narration: "देवी माहात्म्य में चंडिका का तेज अधर्म को रोकता है; यह कथा निर्भय रक्षा का संदेश देती है।",
        caption: "Devi Mahatmya mein Chandika ka tej adharm ko rokta hai; katha nirbhay raksha ka sandesh deti hai.",
        headlines: [{ at: 0, lines: [{ text: "ADHARM RUKTA HAI" }, { text: "RAKSHA KA TEJ", tone: "accent" }] }],
        layers: [
          P("figure", 560, 1490, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, robe: "#34233D", skin: "#5A405B", head: "jata", halo: true, item: "trishul" } }),
          P("firePillar", 290, 1390, { depth: 0.2, scale: 0.45 }),
          P("diya", 810, 1530, { depth: 0.75, at: 0.7 })
        ]
      },
      {
        id: "asha", seconds: 7, location: "BHAY SE MUKTI", sky: ["#302344", "#9D654F"], tone: "light", particles: "fireflies",
        narration: "उनका अभय-हस्त कहता है—डर को पहचानो, फिर धर्म के साथ आगे बढ़ो।",
        caption: "Unka abhaya-hast kehta hai: dar ko pehchaano, phir dharma ke saath aage badho.",
        headlines: [{ at: 0, lines: [{ text: "DAR KO PEHCHANO" }, { text: "AAGE BADHO", tone: "accent2" }] }],
        layers: [
          P("figure", 540, 1490, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, robe: "#34233D", skin: "#5A405B", head: "jata", halo: true, item: "abhaya" } }),
          P("lotus", 540, 1570, { depth: 0.8, scale: 0.48 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "AAJ KI SEEKH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "सीख: भय में भी सही राह चुनो और किसी निर्बल को अकेला मत छोड़ो।",
        caption: "Seekh: Bhay mein bhi sahi raah chuno aur kisi nirbal ko akela mat chhodo.",
        headlines: [{ at: 0, lines: [{ text: "SAHI RAAH CHUNO" }, { text: "SAATH NIBHAO", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "KAALRATRI SE SEEKHO:", items: ["SAHAS", "RAKSHA", "KARUNA"] } })]
      },
      nextScene(D, 7, "कल मिलेंगे उज्ज्वल रूप माँ महागौरी से। फॉलो कीजिए, एपिक भारत सागा।", "Kal milenge ujjwal roop Maa MAHAGAURI se. Follow kijiye Epic Bharat Saga.", "MAHAGAURI")
    ]
  },
  // EP36 Mahagauri. Sources: Devi Kavacham (Navadurga name); Shiva Purana (Parvati and Ganga narratives); bathing account and white bull are popular tradition.
  36: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "MAHAGAURI", sky: ["#A8CCDA", "#B2637E"], tone: "dark", particles: "petals",
        narration: "गंगा का निर्मल जल, श्वेत वृषभ और उजला रूप—लोक-परंपरा में यह माँ महागौरी की कथा है।",
        caption: "Ganga ka nirmal jal, shvet vrishabh aur ujla roop — lok-parampara mein Maa Mahagauri ki katha.",
        headlines: [{ at: 0, lines: [{ text: "UJLA ROOP" }, { text: "MAHAGAURI", tone: "accent" }] }],
        layers: [
          P("figure", 540, 1490, { depth: 0.7, at: 0.4, enter: "rise", data: { ...DEVI, robe: "#F7F2E8", skin: "#F2E8D7", sash: "#D7C6A1", item: "abhaya" } }),
          P("lotus", 760, 1550, { depth: 0.8, scale: 0.48 })
        ]
      },
      {
        id: "tap", seconds: 7, location: "PARVATI KI TAPASYA", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "शिव पुराण में पार्वती की कठिन तपस्या का वर्णन है; उनका धैर्य वर्षों तक अडिग रहा।",
        caption: "Shiv Puran mein Parvati ki kathin tapasya ka varnan hai; unka dhairya varshon tak atal raha.",
        headlines: [{ at: 0, lines: [{ text: "TAP AUR DHAIRYA" }, { text: "ATAL SANKALP", tone: "accent2" }] }],
        layers: [
          P("tree", 260, 1470, { depth: 0.25, scale: 1.05 }),
          P("figure", 540, 1500, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, robe: "#725A4E", skin: "#6F554B", item: "namaste", pose: "seated" } }),
          P("diya", 800, 1530, { depth: 0.75, at: 0.8 })
        ]
      },
      {
        id: "ganga", seconds: 7, location: "GANGA JAL KI KATHA", sky: ["#A8CCDA", "#B2637E"], tone: "dark", particles: "rain",
        narration: "लोक-परंपरा की कथा है कि शिव ने गंगा-जल से पार्वती का स्नान कराया; उनका रूप महागौरी कहलाया।",
        caption: "Lok-parampara ki katha hai ki Shiv ne Ganga-jal se Parvati ko snan karaya; roop Mahagauri kehlaya.",
        headlines: [{ at: 0, lines: [{ text: "GANGA KA SNAN" }, { text: "MAHAGAURI", tone: "accent" }] }],
        layers: [
          P("water", 540, 1440, { depth: 0.2, scale: 1.1 }),
          P("figure", 330, 1490, { depth: 0.6, at: 0.35, enter: "rise", scale: 0.58, data: { ...SHIVA, item: "abhaya" } }),
          P("figure", 690, 1490, { depth: 0.7, at: 0.45, enter: "rise", data: { ...DEVI, robe: "#F7F2E8", skin: "#F2E8D7", sash: "#D7C6A1", item: "abhaya" } })
        ]
      },
      {
        id: "vrishabh", seconds: 6.5, location: "SHVET VRISHABH", sky: ["#A8CCDA", "#B2637E"], tone: "dark", particles: "petals",
        narration: "लोक-चित्रों में महागौरी श्वेत वृषभ पर विराजती हैं; शांति और निर्मलता उनके रूप में झलकती है।",
        caption: "Lok-chitron mein Mahagauri shvet vrishabh par virajti hain; shanti aur nirmalta unke roop mein jhalakti hai.",
        headlines: [{ at: 0, lines: [{ text: "SHVET VRISHABH" }, { text: "SHANTI KA ROOP", tone: "ink" }] }],
        layers: [
          P("figure", 540, 1490, { depth: 0.7, at: 0.4, enter: "rise", data: { ...DEVI, robe: "#F7F2E8", skin: "#F2E8D7", sash: "#D7C6A1", item: "namaste" } }),
          P("lotus", 760, 1550, { depth: 0.8, scale: 0.48 })
        ]
      },
      {
        id: "nirmalta", seconds: 7, location: "MAN KI UJJWALTA", sky: ["#A8CCDA", "#B2637E"], tone: "dark", particles: "petals",
        narration: "महागौरी का स्मरण बाहरी उजाले से अधिक, मन की करुणा और निर्मलता की ओर ले जाता है।",
        caption: "Mahagauri ka smaran baahari ujaale se zyada, man ki karuna aur nirmalta ki ore le jaata hai.",
        headlines: [{ at: 0, lines: [{ text: "MAN KI NIRMALTA" }, { text: "KARUNA KA UJAAS", tone: "ink" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, robe: "#F7F2E8", skin: "#F2E8D7", sash: "#D7C6A1", item: "abhaya" } }),
          P("lotus", 540, 1570, { depth: 0.8, scale: 0.55 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "AAJ KI SEEKH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "सीख: करुणा और पवित्रता से मन का हर कोना उजला होता है।",
        caption: "Seekh: Karuna aur pavitrata se man ka har kona ujla hota hai.",
        headlines: [{ at: 0, lines: [{ text: "KARUNA SE" }, { text: "MAN UJLA", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "MAHAGAURI SE SEEKHO:", items: ["KARUNA", "PAVITRATA", "SHANTI"] } })]
      },
      nextScene(D, 8, "कल मिलेंगे सिद्धियाँ देने वाली माँ सिद्धिदात्री से। फॉलो कीजिए, एपिक भारत सागा।", "Kal milenge siddhiyaan dene wali Maa SIDDHIDATRI se. Follow kijiye Epic Bharat Saga.", "SIDDHIDATRI")
    ]
  },
  // EP37 Siddhidatri. Sources: Devi Bhagavata Purana (siddhis and the Goddess); Devi Kavacham (Navadurga name); lotus iconography is popular tradition.
  37: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "SIDDHIDATRI", sky: ["#B9C9E2", "#796E9B"], tone: "dark", particles: "stars",
        narration: "कमल पर विराजतीं, साधकों को सिद्धि देने वाली—नवदुर्गा का नौवाँ रूप सिद्धिदात्री।",
        caption: "Kamal par virajti, sadhakon ko siddhi dene wali — Navdurga ka nauva roop Siddhidatri.",
        headlines: [{ at: 0, lines: [{ text: "SIDDHI KA VAR" }, { text: "SIDDHIDATRI", tone: "accent" }] }],
        layers: [
          P("lotus", 540, 1570, { depth: 0.8, scale: 0.8 }),
          P("figure", 540, 1470, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "abhaya", pose: "seated" } }),
          P("moon", 790, 1100, { depth: 0.15, scale: 0.45 })
        ]
      },
      {
        id: "siddhi", seconds: 7, location: "DEVI KI KRIPA", sky: ["#AEBAD9", "#8A78A2"], tone: "dark", particles: "stars",
        narration: "देवी भागवत पुराण में सिद्धियों का वर्णन आता है; भक्त मानते हैं कि देवी की कृपा से साधना फलती है।",
        caption: "Devi Bhagavat Puran mein siddhiyon ka varnan hai; bhakt maante hain Devi ki kripa se sadhana phalti hai.",
        headlines: [{ at: 0, lines: [{ text: "SADHANA KA PHAL" }, { text: "DEVI KI KRIPA", tone: "ink" }] }],
        layers: [
          P("figure", 540, 1480, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "abhaya", pose: "seated" } }),
          P("lotus", 540, 1570, { depth: 0.8, scale: 0.65 }),
          P("diyaRow", 540, 1620, { depth: 0.85, scale: 0.6 })
        ]
      },
      {
        id: "var", seconds: 6.5, location: "SIDDHI AUR VINAMRATA", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "लोक-मान्यता में सिद्धिदात्री साधकों को सिद्धियाँ देती हैं; हर उपलब्धि के साथ विनम्रता भी जरूरी है।",
        caption: "Lok-maanyata mein Siddhidatri siddhiyaan deti hain; har uplabdhi ke saath vinamrata zaroori hai.",
        headlines: [{ at: 0, lines: [{ text: "SIDDHI KA SAATH" }, { text: "VINAMRATA", tone: "accent" }] }],
        layers: [
          P("figure", 540, 1480, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "abhaya", pose: "seated" } }),
          P("lotus", 540, 1570, { depth: 0.8, scale: 0.62 })
        ]
      },
      {
        id: "siddhi-bhav", seconds: 7, location: "SADHANA AUR SEVA", sky: ["#E8D4A3", "#C59376"], tone: "dark", particles: "petals",
        narration: "सच्ची सिद्धि वही है जो अहंकार न बढ़ाए, बल्कि ज्ञान और सेवा का मार्ग खोले।",
        caption: "Sachchi siddhi wahi hai jo ahankaar na badhaye, balki gyaan aur seva ka maarg khole.",
        headlines: [{ at: 0, lines: [{ text: "GYAN AUR SEVA" }, { text: "SIDDHI KA ARTH", tone: "ink" }] }],
        layers: [
          P("figure", 540, 1480, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "namaste", pose: "seated" } }),
          P("lotus", 540, 1570, { depth: 0.8, scale: 0.62 }),
          P("diya", 810, 1530, { depth: 0.75, at: 0.8 })
        ]
      },
      {
        id: "navroop", seconds: 7, location: "NAVDURGA KA SAAR", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "शैलपुत्री से सिद्धिदात्री तक, नौ नाम शक्ति, भक्ति, धैर्य और करुणा की याद दिलाते हैं।",
        caption: "Shailputri se Siddhidatri tak, nau naam shakti, bhakti, dhairya aur karuna yaad dilate hain.",
        headlines: [{ at: 0, lines: [{ text: "NAU NAAM" }, { text: "EK SHAKTI", tone: "ink" }] }],
        layers: [tracker(D, 9), P("lotus", 540, 1570, { depth: 0.8, scale: 0.52 })]
      },
      {
        id: "seekh", seconds: 6.5, location: "AAJ KI SEEKH", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "सीख: उपलब्धि के साथ विनम्रता हो, तो ज्ञान सबके काम आता है।",
        caption: "Seekh: Uplabdhi ke saath vinamrata ho, to gyaan sabke kaam aata hai.",
        headlines: [{ at: 0, lines: [{ text: "VINAMRATA RAKHO" }, { text: "GYAN BAANTO", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "SIDDHIDATRI SE SEEKHO:", items: ["SADHANA", "VINAMRATA", "SEVA"] } })]
      },
      nextScene(D, 9, "कल सुनेंगे महिषासुर पर देवी की विजय की कथा—माँ महिषासुर मर्दिनी। फॉलो कीजिए, एपिक भारत सागा।", "Kal sunenge Mahishasur par Devi ki vijay-katha: Maa MAHISHASUR MARDINI. Follow kijiye Epic Bharat Saga.", ["MAHISHASUR", "MARDINI"])
    ]
  },
  // EP38 Mahishasura Mardini. Source: Devi Mahatmya, Markandeya Purana ch. 81–93 (Mahishasura's origin and defeat, Devī Māhātmyam ch. 2–3).
  38: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "MAHISHASUR MARDINI", sky: FIRE_SKY, tone: "light", particles: "embers",
        narration: "देवी माहात्म्य के दूसरे अध्याय में देवताओं के संयुक्त तेज से माँ महिषासुर मर्दिनी के प्राकट्य की कथा आती है।",
        caption: "Devi Mahatmya ke doosre adhyay mein sanyukt dev-tej se Maa Mahishasur Mardini ke prakatya ki katha hai.",
        headlines: [{ at: 0, lines: [{ text: "DEVON KA TEJ" }, { text: "MAHISHASUR", tone: "accent" }, { text: "MARDINI", tone: "accent" }] }],
        layers: [
          P("sun", 540, 1060, { depth: 0.12, idle: "pulse", data: { color: "#FFD98A" } }),
          P("figure", 540, 1480, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "trishul" } }),
          P("animal", 810, 1520, { depth: 0.7, scale: 0.48, data: { kind: "lion" } })
        ]
      },
      {
        id: "shastra", seconds: 7, location: "DEVON KE AAYUDH", sky: ["#54283B", "#D88750"], tone: "light", particles: "embers",
        narration: "देवताओं ने अपने-अपने दिव्य शस्त्र अर्पित किए; सिंह देवी के साथ धर्म-रक्षा का प्रतीक बना।",
        caption: "Devtaon ne apne divya shastra arpit kiye; singh Devi ke saath dharma-raksha ka prateek bana.",
        headlines: [{ at: 0, lines: [{ text: "SHASTRA ARPAN" }, { text: "SINGH KI SAWARI", tone: "accent" }] }],
        layers: [
          P("animal", 300, 1510, { depth: 0.65, scale: 0.5, data: { kind: "lion" } }),
          P("figure", 570, 1490, { depth: 0.7, at: 0.4, enter: "rise", data: { ...DEVI, item: "trishul" } }),
          P("lotus", 790, 1550, { depth: 0.8, scale: 0.48 })
        ]
      },
      {
        id: "yuddh", seconds: 7.5, location: "DEVI AUR MAHISHASUR", sky: FIRE_SKY, tone: "light", particles: "embers",
        narration: "तीसरे अध्याय में देवी और महिषासुर का संग्राम आता है; अंततः देवी ने महिषासुर का वध किया।",
        caption: "Teesre adhyay mein Devi aur Mahishasur ka sangram hai; ant mein Devi ne uska vadh kiya.",
        headlines: [{ at: 0, lines: [{ text: "DHARMA KA RAN" }, { text: "ADHARM KA ANT", tone: "accent2" }] }],
        layers: [
          P("animal", 760, 1510, { depth: 0.65, scale: 0.48, data: { kind: "lion" } }),
          P("figure", 500, 1460, { depth: 0.75, at: 0.45, enter: "rise", data: { ...DEVI, item: "trishul" } })
        ]
      },
      {
        id: "vijay", seconds: 7, location: "VIJAY AUR STUTI", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "विजय के बाद देवताओं ने देवी की स्तुति की; कथा साहस और धर्म की रक्षा का उत्सव बनी।",
        caption: "Vijay ke baad devtaon ne Devi ki stuti ki; katha sahas aur dharma-raksha ka utsav bani.",
        headlines: [{ at: 0, lines: [{ text: "VIJAY KI STUTI" }, { text: "DHARMA KI JEET", tone: "ink" }] }],
        layers: [
          P("figure", 540, 1490, { depth: 0.65, at: 0.4, enter: "rise", data: { ...DEVI, item: "abhaya" } }),
          P("lotus", 540, 1570, { depth: 0.8, scale: 0.6 }),
          P("diyaRow", 540, 1620, { depth: 0.85, scale: 0.65 })
        ]
      },
      {
        id: "saar", seconds: 7, location: "DEVI SEASON · SAAR", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "दस कथाएँ, एक सीख—शक्ति का अर्थ है अन्याय रोकना और धर्म के साथ खड़े होना।",
        caption: "Das kathayein, ek seekh: shakti ka arth hai anyay rokna aur dharma ke saath khade hona.",
        headlines: [{ at: 0, lines: [{ text: "DAS KATHAYEIN" }, { text: "EK SEEKH", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "DEVI SE SEEKHO:", items: ["SAHAS", "KARUNA", "DHARMA"] } })]
      },
      {
        id: "next", seconds: 6, location: "DEVI SEASON · POORA", sky: NIGHT_SKY, tone: "light", particles: "stars",
        narration: "देवी सीज़न पूरा हुआ। कल से हनुमान सीज़न की नई कथा। फॉलो कीजिए, एपिक भारत सागा।",
        caption: "Devi season poora hua! Kal se HANUMAN SEASON ki nayi katha. Follow kijiye Epic Bharat Saga.",
        headlines: [{ at: 0, lines: [{ text: "KAL SE NAYA:" }, { text: "HANUMAN SEASON", tone: "accent3" }] }],
        layers: [tracker(D, 10)]
      }
    ]
  },
  // EP39 Baal Hanuman. Source: Valmiki Ramayana, Uttara Kanda 35–36.
  39: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "HANUMAN SEASON · EP 01", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "बाल हनुमान ने उगते सूरज को लाल फल समझा, और उसे पाने आकाश की ओर छलाँग लगा दी।",
        caption: "Baal Hanuman ne ugte suraj ko laal phal samjha, aur use paane aakash ki ore chhalaang laga di.",
        headlines: [{ at: 0, lines: [{ text: "BAAL HANUMAN" }, { text: "SURAJ KI ORE", tone: "accent" }] }],
        layers: [
          P("sun", 770, 1030, { depth: 0.12, idle: "pulse", data: { color: "#FFF0A8" } }),
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "lift" } }),
          P("clouds", 540, 1070, { depth: 0.3, data: { count: 3, spread: 220, color: "#E9B794" } })
        ]
      },
      {
        id: "janm", seconds: 7, location: "HANUMAN SEASON · EP 01", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "अंजना के पुत्र और वायुपुत्र हनुमान, बचपन से ही अपार उत्साह और साहस से भरे थे।",
        caption: "Anjana ke putra aur Vayuputra Hanuman bachpan se hi apar utsaah aur sahas se bhare the.",
        headlines: [{ at: 0, lines: [{ text: "ANJANA KE PUTRA" }, { text: "VAYUPUTRA", tone: "accent" }] }],
        layers: [
          P("mountain", 540, 1450, { depth: 0.2, data: { color: "#94745C" } }),
          P("figure", 540, 1510, { depth: 0.7, at: 0.35, enter: "rise", data: { ...HANUMAN, pose: "seated", item: "namaste" } }),
          P("lotus", 760, 1550, { depth: 0.8, scale: 0.5 })
        ]
      },
      {
        id: "udaan", seconds: 6.5, location: "HANUMAN SEASON · EP 01", sky: ["#F2C98B", "#D77E68"], tone: "dark", particles: "petals",
        narration: "वाल्मीकि रामायण के उत्तरकांड में बालक हनुमान सूर्य की ओर उड़ते हैं, मानो वह फल हो।",
        caption: "Valmiki Ramayan ke Uttarkand mein baalak Hanuman suraj ki ore udte hain, maano woh phal ho.",
        headlines: [{ at: 0, lines: [{ text: "LAAL PHAL SAMJHA" }, { text: "SURAJ KI UDAAN", tone: "accent" }] }],
        layers: [
          P("sun", 540, 960, { depth: 0.1, idle: "pulse", data: { color: "#FFF0A8" } }),
          P("figure", 560, 1510, { depth: 0.7, at: 0.35, enter: "rise", data: { ...HANUMAN, item: "lift" } })
        ]
      },
      {
        id: "vajra", seconds: 7, location: "HANUMAN SEASON · EP 01", sky: STORM_SKY, tone: "light", particles: "rain",
        narration: "इंद्र के वज्र से उन्हें चोट लगी; पुत्र को व्याकुल देख पवनदेव ने वायु-प्रवाह रोक दिया।",
        caption: "Indra ke vajra se unhe chot lagi; putra ko vyakul dekh Pavandev ne hawa ka pravah rok diya.",
        headlines: [{ at: 0, lines: [{ text: "INDRA KA VAJRA" }, { text: "PAVANDEV KA SHOK", tone: "accent2" }] }],
        layers: [
          P("clouds", 540, 1050, { depth: 0.2, data: { count: 4, spread: 260, color: "#65768B" } }),
          P("figure", 540, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, pose: "seated", item: "namaste" } }),
          P("mountain", 250, 1570, { depth: 0.25, scale: 0.7, data: { color: "#55685E" } })
        ]
      },
      {
        id: "vardan", seconds: 6, location: "HANUMAN SEASON · EP 01", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "देवताओं ने बाल हनुमान को वरदान दिए; उनकी शक्ति को करुणा और विवेक की दिशा मिली।",
        caption: "Devtaon ne Baal Hanuman ko vardaan diye; unki shakti ko karuna aur vivek ki disha mili.",
        headlines: [{ at: 0, lines: [{ text: "DEVON KE VAR" }, { text: "SHAKTI KO DISHA", tone: "accent" }] }],
        layers: [
          P("figure", 540, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya" } }),
          P("sun", 540, 1040, { depth: 0.1, idle: "pulse", data: { color: "#FFF0A8" } }),
          P("lotus", 540, 1580, { depth: 0.8, scale: 0.55 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "HANUMAN SEASON · EP 01", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "सीख: अद्भुत शक्ति को विवेक और करुणा के साथ साधना चाहिए।",
        caption: "Seekh: Adbhut shakti ko vivek aur karuna ke saath saadhna chahiye.",
        headlines: [{ at: 0, lines: [{ text: "SHAKTI KE SAATH" }, { text: "VIVEK ZAROORI", tone: "accent2" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "HANUMAN SE SEEKHO:", items: ["SAHAS", "VIVEK", "KARUNA"] } })]
      },
      { ...nextScene(H, 1, "कल मिलेंगे सूर्यदेव के शिष्य, हनुमान की ज्ञान-यात्रा से। फॉलो कीजिए, एपिक भारत सागा।", "Kal milenge Surya dev ke shishya Hanuman ki gyaan-yatra se. Follow kijiye Epic Bharat Saga.", "SURYA AUR HANUMAN"), location: "HANUMAN SEASON · EP 01" }
    ]
  },
  // EP40 Surya Aur Hanuman. Source: Valmiki Ramayana, Kishkindha Kanda 3; Surya as guru is a popular devotional tradition; Hanuman Chalisa.
  40: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "HANUMAN SEASON · EP 02", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "मान्यता है, सूर्यदेव की गति के साथ चलकर हनुमान ने गुरु से विद्या पाई।",
        caption: "Maanyata hai, Surya dev ki gati ke saath chalkar Hanuman ne guru se vidya paayi.",
        headlines: [{ at: 0, lines: [{ text: "SURAJ KE GURU" }, { text: "HANUMAN KI VIDYA", tone: "accent" }] }],
        layers: [
          P("sun", 540, 970, { depth: 0.1, idle: "pulse", data: { color: "#FFF0A8" } }),
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "lift" } }),
          P("clouds", 540, 1120, { depth: 0.3, data: { count: 3, spread: 240, color: "#E9B794" } })
        ]
      },
      {
        id: "shishya", seconds: 7, location: "HANUMAN SEASON · EP 02", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "लोक-परंपरा कहती है कि हनुमान ने सूर्यदेव को अपना गुरु मानकर शिक्षा माँगी।",
        caption: "Lok-parampara kehti hai ki Hanuman ne Surya dev ko apna guru maankar shiksha maangi.",
        headlines: [{ at: 0, lines: [{ text: "GURU KO NAMAN" }, { text: "GYAN KI ARZ", tone: "accent" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("sun", 770, 1080, { depth: 0.1, idle: "pulse", data: { color: "#FFF0A8" } }),
          P("lotus", 300, 1560, { depth: 0.8, scale: 0.45 })
        ]
      },
      {
        id: "paath", seconds: 6.5, location: "HANUMAN SEASON · EP 02", sky: ["#F2C98B", "#D98767"], tone: "dark", particles: "petals",
        narration: "मान्यता है, चलते सूर्यरथ के आगे रहकर हनुमान ने ध्यान से पाठ सुना।",
        caption: "Maanyata hai, chalte Suryarath ke aage rehkar Hanuman ne dhyan se paath suna.",
        headlines: [{ at: 0, lines: [{ text: "CHALTA GURU" }, { text: "EKAGRA SHISHYA", tone: "accent" }] }],
        layers: [
          P("sun", 540, 980, { depth: 0.1, idle: "pulse", data: { color: "#FFF0A8" } }),
          P("figure", 560, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "lift" } })
        ]
      },
      {
        id: "vaani", seconds: 7, location: "HANUMAN SEASON · EP 02", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "किष्किंधा कांड में राम, हनुमान की संतुलित और मधुर वाणी की प्रशंसा करते हैं।",
        caption: "Kishkindha Kand mein Ram Hanuman ki santulit aur madhur vaani ki prashansa karte hain.",
        headlines: [{ at: 0, lines: [{ text: "MADHUR VANI" }, { text: "GEHRA GYAAN", tone: "accent2" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya" } }),
          P("tree", 250, 1490, { depth: 0.25, scale: 0.95 }),
          P("sun", 810, 1120, { depth: 0.1, idle: "pulse", data: { color: "#FFE7A3" } })
        ]
      },
      {
        id: "seva", seconds: 6, location: "HANUMAN SEASON · EP 02", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "विद्या के साथ उनकी पहचान विनय और निष्काम सेवा से बनी।",
        caption: "Vidya ke saath unki pehchaan vinay aur nishkaam seva se bani.",
        headlines: [{ at: 0, lines: [{ text: "GYAAN AUR VINAY" }, { text: "SEVA KA BAL", tone: "accent" }] }],
        layers: [
          P("figure", 540, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("lotus", 540, 1580, { depth: 0.8, scale: 0.55 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "HANUMAN SEASON · EP 02", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "सीख: गुरु के प्रति श्रद्धा और विनय, ज्ञान का सच्चा मार्ग खोलते हैं।",
        caption: "Seekh: Guru ke prati shraddha aur vinay, gyaan ka sachcha maarg kholte hain.",
        headlines: [{ at: 0, lines: [{ text: "GURU KI SHRADDHA" }, { text: "GYAAN KA MARG", tone: "accent2" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "HANUMAN SE SEEKHO:", items: ["SHRADDHA", "VINAY", "GYAAN"] } })]
      },
      { ...nextScene(H, 2, "कल मिलेंगे ऋष्यमूक पर्वत पर राम से हनुमान के प्रथम मिलन में। फॉलो कीजिए, एपिक भारत सागा।", "Kal milenge Rishyamook par Ram se Hanuman ke pehle milan mein. Follow kijiye Epic Bharat Saga.", "RAM MILAN"), location: "HANUMAN SEASON · EP 02" }
    ]
  },
  // EP41 Ram Milan. Source: Valmiki Ramayana, Kishkindha Kanda 3–4.
  41: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "HANUMAN SEASON · EP 03", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "ऋष्यमूक के पास राम और लक्ष्मण को देखकर, हनुमान उनके पास संदेश लेकर गए।",
        caption: "Rishyamook ke paas Ram aur Lakshman ko dekhkar Hanuman unke paas sandesh lekar gaye.",
        headlines: [{ at: 0, lines: [{ text: "RAM SE MILAN" }, { text: "RISHYAMUKH", tone: "accent" }] }],
        layers: [
          P("mountain", 540, 1430, { depth: 0.2, data: { color: "#94745C" } }),
          P("figure", 540, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "namaste" } })
        ]
      },
      {
        id: "sandesh", seconds: 7, location: "HANUMAN SEASON · EP 03", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "सुग्रीव ने उन दो राजकुमारों का परिचय जानने हनुमान को भेजा; वे तपस्वी का वेश लेकर पहुँचे।",
        caption: "Sugreev ne dono rajkumaron ka parichay jaanne Hanuman ko bheja; ve tapasvi ka vesh lekar pahunche.",
        headlines: [{ at: 0, lines: [{ text: "SUGRIV KA PAIGAM" }, { text: "VINAMRA AAGMAN", tone: "accent2" }] }],
        layers: [
          P("figure", 310, 1510, { depth: 0.65, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("figure", 700, 1510, { depth: 0.7, at: 0.5, enter: "rise", data: RAMA })
        ]
      },
      {
        id: "parichay", seconds: 6.5, location: "HANUMAN SEASON · EP 03", sky: ["#D7E3D3", "#91B49B"], tone: "dark", particles: "fireflies",
        narration: "हनुमान ने आदर से कुशल पूछी, फिर अपना परिचय और सुग्रीव की मैत्री का संदेश दिया।",
        caption: "Hanuman ne aadar se kushal poochhi, phir apna parichay aur Sugreev ki dosti ka sandesh diya.",
        headlines: [{ at: 0, lines: [{ text: "PEHLA PARICHAY" }, { text: "MITRATA KA PAIGAM", tone: "accent" }] }],
        layers: [
          P("figure", 330, 1510, { depth: 0.65, at: 0.35, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("figure", 720, 1510, { depth: 0.7, at: 0.45, enter: "rise", data: RAMA })
        ]
      },
      {
        id: "prashansa", seconds: 7, location: "HANUMAN SEASON · EP 03", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "राम ने लक्ष्मण से कहा—हनुमान की वाणी में गहरा अध्ययन, संतुलन और विनय झलकता है।",
        caption: "Ram ne Lakshman se kaha: Hanuman ki vaani mein gehra adhyayan, santulan aur vinay jhalakta hai.",
        headlines: [{ at: 0, lines: [{ text: "RAM KI PRASHANSA" }, { text: "VANI KA KAUSHAL", tone: "accent" }] }],
        layers: [
          P("figure", 300, 1510, { depth: 0.65, at: 0.4, enter: "rise", data: RAMA }),
          P("figure", 590, 1510, { depth: 0.7, at: 0.45, enter: "rise", data: { ...HANUMAN, item: "abhaya" } }),
          P("figure", 850, 1510, { depth: 0.72, at: 0.5, enter: "rise", data: LAKSHMANA })
        ]
      },
      {
        id: "maitri", seconds: 6, location: "HANUMAN SEASON · EP 03", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "हनुमान की मध्यस्थता से राम और सुग्रीव की मैत्री का मार्ग खुला।",
        caption: "Hanuman ki madhyasthata se Ram aur Sugreev ki dosti ka maarg khula.",
        headlines: [{ at: 0, lines: [{ text: "MITRATA KA SETU" }, { text: "SEVA SE SHURU", tone: "accent2" }] }],
        layers: [
          P("figure", 330, 1510, { depth: 0.65, at: 0.4, enter: "rise", data: RAMA }),
          P("figure", 570, 1510, { depth: 0.7, at: 0.45, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("figure", 810, 1510, { depth: 0.72, at: 0.5, enter: "rise", data: SUGRIVA })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "HANUMAN SEASON · EP 03", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "सीख: सेवा का पहला कदम है विनम्रता और सच्चा संवाद।",
        caption: "Seekh: Seva ka pehla kadam hai vinamrata aur sachcha samvaad.",
        headlines: [{ at: 0, lines: [{ text: "VINAMRA SAMVAAD" }, { text: "SEVA KI SHURUAAT", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "HANUMAN SE SEEKHO:", items: ["VINAY", "SACHCHI BAAT", "SEVA"] } })]
      },
      { ...nextScene(H, 3, "कल देखिए, जब हनुमान ने समुद्र पार करने का संकल्प लिया। फॉलो कीजिए, एपिक भारत सागा।", "Kal dekhiye, jab Hanuman ne samudra paar karne ka sankalp liya. Follow kijiye Epic Bharat Saga.", "SAMUDRA LAANGHNA"), location: "HANUMAN SEASON · EP 03" }
    ]
  },
  // EP42 Samudra Laanghna. Source: Valmiki Ramayana, Kishkindha Kanda 66 and Sundara Kanda 1–3.
  42: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "HANUMAN SEASON · EP 04", sky: OCEAN_SKY, tone: "light", particles: "stars",
        narration: "सीता की खोज में, हनुमान ने एक ही छलाँग में विशाल समुद्र पार करने का संकल्प लिया।",
        caption: "Sita ki khoj mein Hanuman ne ek hi chhalaang mein vishal samudra paar karne ka sankalp liya.",
        headlines: [{ at: 0, lines: [{ text: "SAMUDRA PAAR" }, { text: "EK MAHA UDAAN", tone: "accent2" }] }],
        layers: [
          P("water", 540, 1570, { depth: 0.5, data: { pads: true } }),
          P("figure", 540, 1480, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "lift" } }),
          P("mountain", 190, 1520, { depth: 0.2, scale: 0.65, data: { color: "#677A69" } })
        ]
      },
      {
        id: "smaran", seconds: 7, location: "HANUMAN SEASON · EP 04", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "दक्षिणी खोज-दल समुद्र-तट पर रुका; जाम्बवान ने हनुमान को उनकी शक्ति याद दिलाई।",
        caption: "Dakshini khoj-dal samudra tat par ruka; Jambavan ne Hanuman ko unki shakti yaad dilaayi.",
        headlines: [{ at: 0, lines: [{ text: "JAMBAVAN KI YAAD" }, { text: "BAL JAAG UTHA", tone: "accent2" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya" } }),
          P("mountain", 250, 1530, { depth: 0.2, data: { color: "#607B68" } }),
          P("water", 540, 1630, { depth: 0.5, data: { pads: true } })
        ]
      },
      {
        id: "chhalaang", seconds: 6.5, location: "HANUMAN SEASON · EP 04", sky: OCEAN_SKY, tone: "light", particles: "stars",
        narration: "महेन्द्र पर्वत से हनुमान उछले; रामकाज के लिए सागर के पार बढ़ चले।",
        caption: "Mahendra parvat se Hanuman uchhle; Ram-kaaj ke liye saagar paar badh chale.",
        headlines: [{ at: 0, lines: [{ text: "MAHENDRA SE UDAAN" }, { text: "RAMKAAJ KE LIYE", tone: "accent2" }] }],
        layers: [
          P("mountain", 250, 1530, { depth: 0.2, data: { color: "#657B6B" } }),
          P("figure", 560, 1480, { depth: 0.7, at: 0.35, enter: "rise", data: { ...HANUMAN, item: "lift" } }),
          P("clouds", 540, 980, { depth: 0.3, idle: "drift", data: { count: 4, spread: 250, color: "#93B8C5" } })
        ]
      },
      {
        id: "mainak", seconds: 7, location: "HANUMAN SEASON · EP 04", sky: ["#E4C88F", "#5C9EAA"], tone: "dark", particles: "none",
        narration: "समुद्र से उठे मैना पर्वत ने विश्राम का आग्रह किया; हनुमान ने आभार जताकर यात्रा जारी रखी।",
        caption: "Samudra se uthe Mainak parvat ne vishraam ka aagrah kiya; Hanuman ne aabhar jataakar yatra jaari rakhi.",
        headlines: [{ at: 0, lines: [{ text: "MAINAK KA SWAGAT" }, { text: "YATRA JAARI", tone: "accent" }] }],
        layers: [
          P("water", 540, 1590, { depth: 0.5, data: { pads: true } }),
          P("mountain", 720, 1490, { depth: 0.25, scale: 0.85, data: { color: "#8C7B5A" } }),
          P("figure", 390, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya" } })
        ]
      },
      {
        id: "pareeksha", seconds: 6, location: "HANUMAN SEASON · EP 04", sky: OCEAN_SKY, tone: "light", particles: "stars",
        narration: "सुरसा की परीक्षा को बुद्धि से पार किया; छाया पकड़ने वाली सिंहिका को रोककर लंका पहुँचे।",
        caption: "Surasa ki pareeksha buddhi se paar ki; chhaya pakadne wali Simhika ko rok kar Lanka pahunche.",
        headlines: [{ at: 0, lines: [{ text: "BUDDHI KI PARIKSHA" }, { text: "LANKA KE PAAR", tone: "accent2" }] }],
        layers: [
          P("water", 540, 1570, { depth: 0.5, data: { pads: true } }),
          P("figure", 540, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "lift" } }),
          P("mountain", 810, 1550, { depth: 0.2, scale: 0.55, data: { color: "#5A6C67" } })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "HANUMAN SEASON · EP 04", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "सीख: अपनी क्षमता पहचानें; साहस को बुद्धि सही दिशा देती है।",
        caption: "Seekh: Apni kshamta pehchanein; sahas ko buddhi sahi disha deti hai.",
        headlines: [{ at: 0, lines: [{ text: "SAHAS AUR BUDDHI" }, { text: "SAHI DISHA", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "HANUMAN SE SEEKHO:", items: ["APNI SHAKTI", "SAHAS", "BUDDHI"] } })]
      },
      { ...nextScene(H, 4, "कल देखिए, हनुमान की लंका में लगी ज्वाला और सीता की सुरक्षा की कथा।", "Kal dekhiye, Lanka ki jwaala aur Sita ki suraksha ki katha. Follow kijiye Epic Bharat Saga.", "LANKA DAHAN"), location: "HANUMAN SEASON · EP 04" }
    ]
  },
  // EP43 Lanka Dahan. Source: Valmiki Ramayana, Sundara Kanda 36 and 52–55.
  43: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "HANUMAN SEASON · EP 05", sky: FIRE_SKY, tone: "light", particles: "embers",
        narration: "सीता का संदेश लेकर लौटते हनुमान की पूँछ में लंका में आग लगाई गई।",
        caption: "Sita ka sandesh lekar laute Hanuman ki poonch mein Lanka mein aag lagaayi gayi.",
        headlines: [{ at: 0, lines: [{ text: "LANKA DAHAN" }, { text: "SITA SURAKSHIT", tone: "accent2" }] }],
        layers: [
          P("rooftops", 540, 1570, { depth: 0.35 }),
          P("figure", 540, 1490, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya" } }),
          P("firePillar", 220, 1490, { depth: 0.2, scale: 0.42, enter: "none" }),
          P("firePillar", 860, 1500, { depth: 0.2, scale: 0.38, enter: "none" })
        ]
      },
      {
        id: "ashok", seconds: 7, location: "HANUMAN SEASON · EP 05", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "अशोक वाटिका में हनुमान ने सीता को राम की मुद्रिका दी और उनका संदेश पहुँचाया।",
        caption: "Ashok Vatika mein Hanuman ne Sita ko Ram ki mudrika di aur unka sandesh pahunchaya.",
        headlines: [{ at: 0, lines: [{ text: "ASHOK VATIKA" }, { text: "RAM KI MUDRIKA", tone: "accent2" }] }],
        layers: [
          P("tree", 250, 1510, { depth: 0.25, scale: 1.05 }),
          P("figure", 540, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("lotus", 800, 1570, { depth: 0.8, scale: 0.48 })
        ]
      },
      {
        id: "aadesh", seconds: 6.5, location: "HANUMAN SEASON · EP 05", sky: FIRE_SKY, tone: "light", particles: "embers",
        narration: "रावण की सभा ने दूत की पूँछ जलाने का आदेश दिया; हनुमान ने धैर्य रखा।",
        caption: "Ravan ki sabha ne doot ki poonch jalaane ka aadesh diya; Hanuman ne dhairya rakha.",
        headlines: [{ at: 0, lines: [{ text: "POONCH MEIN AAG" }, { text: "HANUMAN KA DHAIRYA", tone: "accent2" }] }],
        layers: [
          P("rooftops", 540, 1560, { depth: 0.35 }),
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya" } })
        ]
      },
      {
        id: "agni", seconds: 7, location: "HANUMAN SEASON · EP 05", sky: FIRE_SKY, tone: "light", particles: "embers",
        narration: "कथा कहती है, हनुमान की ज्वाला लंका के भवनों तक फैली; सीता सुरक्षित रहीं।",
        caption: "Katha kehti hai, Hanuman ki jwaala Lanka ke bhavnon tak phaili; Sita surakshit rahi.",
        headlines: [{ at: 0, lines: [{ text: "JWAALA IN LANKA" }, { text: "SITA SURAKSHIT", tone: "accent2" }] }],
        layers: [
          P("rooftops", 540, 1580, { depth: 0.35 }),
          P("firePillar", 210, 1510, { depth: 0.2, scale: 0.45, enter: "none" }),
          P("firePillar", 850, 1510, { depth: 0.2, scale: 0.45, enter: "none" }),
          P("figure", 540, 1490, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "lift" } })
        ]
      },
      {
        id: "suraksha", seconds: 6, location: "HANUMAN SEASON · EP 05", sky: OCEAN_SKY, tone: "light", particles: "stars",
        narration: "आग बुझाकर, हनुमान का पहला विचार सीता की कुशलता जानना था।",
        caption: "Aag bujhaakar Hanuman ka pehla vichaar Sita ki kushalta jaan-na tha.",
        headlines: [{ at: 0, lines: [{ text: "PEHLE SURAKSHA" }, { text: "SITA KI KUSHALTA", tone: "accent2" }] }],
        layers: [
          P("water", 540, 1590, { depth: 0.5, data: { pads: true } }),
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("lotus", 780, 1570, { depth: 0.8, scale: 0.48 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "HANUMAN SEASON · EP 05", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "सीख: संकट के बाद परिणामों और सबकी सुरक्षा पर ध्यान देना जरूरी है।",
        caption: "Seekh: Sankat ke baad nateejon aur sabki suraksha par dhyan dena zaroori hai.",
        headlines: [{ at: 0, lines: [{ text: "SOCHO AUR SAMBHAALO" }, { text: "SABKI SURAKSHA", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "HANUMAN SE SEEKHO:", items: ["SANYAM", "SURAKSHA", "ZIMMEDARI"] } })]
      },
      { ...nextScene(H, 5, "कल देखिए, लक्ष्मण के लिए संजीवनी पर्वत लाने का हनुमान का संकल्प।", "Kal dekhiye, Lakshman ke liye Sanjeevani parvat laane ka Hanuman ka sankalp. Follow kijiye.", "SANJEEVANI"), location: "HANUMAN SEASON · EP 05" }
    ]
  },
  // EP44 Sanjeevani. Source: Valmiki Ramayana, Yuddha Kanda 101–102.
  44: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "HANUMAN SEASON · EP 06", sky: STORM_SKY, tone: "light", particles: "rain",
        narration: "युद्ध में लक्ष्मण मूर्छित हुए; वैद्य सुषेण ने संजीवनी औषधि मँगवाई।",
        caption: "Yuddh mein Lakshman moorchhit hue; vaidya Sushen ne Sanjeevani aushadhi mangwaayi.",
        headlines: [{ at: 0, lines: [{ text: "LAKSHMAN GIRE" }, { text: "HANUMAN NIKLE", tone: "accent2" }] }],
        layers: [
          P("figure", 350, 1510, { depth: 0.65, at: 0.35, enter: "rise", data: LAKSHMANA }),
          P("figure", 700, 1510, { depth: 0.7, at: 0.45, enter: "rise", data: { ...RAMA, item: "abhaya" } }),
          P("clouds", 540, 1050, { depth: 0.2, data: { count: 4, spread: 250, color: "#65768B" } })
        ]
      },
      {
        id: "aadesh", seconds: 7, location: "HANUMAN SEASON · EP 06", sky: OCEAN_SKY, tone: "light", particles: "stars",
        narration: "समय कम था; हनुमान जीवनरक्षक जड़ी-बूटियों वाला पर्वत खोजने उत्तर दिशा में उड़े।",
        caption: "Samay kam tha; Hanuman jeevan-rakshak jadi-bootiyon wala parvat khojne uttar disha mein ude.",
        headlines: [{ at: 0, lines: [{ text: "SAMAY KAM THA" }, { text: "SEVA KA SANKALP", tone: "accent2" }] }],
        layers: [
          P("figure", 540, 1480, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "lift" } }),
          P("clouds", 540, 1000, { depth: 0.2, idle: "drift", data: { count: 4, spread: 250, color: "#6E8493" } }),
          P("mountain", 810, 1520, { depth: 0.25, scale: 0.65, data: { color: "#607B68" } })
        ]
      },
      {
        id: "dronagiri", seconds: 6.5, location: "HANUMAN SEASON · EP 06", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "द्रोणगिरि पर अनेक औषधियाँ थीं; हनुमान संजीवनी को पहचान नहीं पाए।",
        caption: "Dronagiri par anek aushadhiyaan thi; Hanuman Sanjeevani ko pehchaan nahi paaye.",
        headlines: [{ at: 0, lines: [{ text: "AUSHADHI KA PARVAT" }, { text: "PEHCHAAN NA PAAYE", tone: "accent2" }] }],
        layers: [
          P("mountain", 540, 1500, { depth: 0.2, data: { color: "#587448" } }),
          P("figure", 540, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya" } })
        ]
      },
      {
        id: "parvat", seconds: 7, location: "HANUMAN SEASON · EP 06", sky: OCEAN_SKY, tone: "light", particles: "stars",
        narration: "देर न हो, इसलिए हनुमान ने औषधियों से भरा पर्वत-शिखर ही उठा लिया।",
        caption: "Der na ho, isliye Hanuman ne aushadhiyon se bhara parvat-shikhar hi utha liya.",
        headlines: [{ at: 0, lines: [{ text: "PARVAT HI SAHI" }, { text: "RAMKAAJ KE LIYE", tone: "accent2" }] }],
        layers: [
          P("mountain", 760, 1380, { depth: 0.25, scale: 0.72, data: { color: "#587448" } }),
          P("figure", 360, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "lift" } }),
          P("clouds", 540, 980, { depth: 0.2, data: { count: 3, spread: 230, color: "#8CAAB7" } })
        ]
      },
      {
        id: "arogya", seconds: 6, location: "HANUMAN SEASON · EP 06", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "सुषेण ने पर्वत से औषधि ली; लक्ष्मण की चेतना लौट आई और राम ने राहत की साँस ली।",
        caption: "Sushen ne parvat se aushadhi li; Lakshman ki chetna lauti aur Ram ne rahat ki saans li.",
        headlines: [{ at: 0, lines: [{ text: "LAKSHMAN JAAGE" }, { text: "SEVA SAFAL", tone: "accent" }] }],
        layers: [
          P("figure", 300, 1510, { depth: 0.65, at: 0.4, enter: "rise", data: LAKSHMANA }),
          P("figure", 570, 1510, { depth: 0.7, at: 0.45, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("figure", 830, 1510, { depth: 0.72, at: 0.5, enter: "rise", data: RAMA }),
          P("lotus", 540, 1580, { depth: 0.8, scale: 0.5 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "HANUMAN SEASON · EP 06", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "सीख: सेवा में तत्परता और धैर्य कठिन घड़ी में आशा जगाते हैं।",
        caption: "Seekh: Seva mein tatparta aur dhairya kathin ghadi mein aasha jagaate hain.",
        headlines: [{ at: 0, lines: [{ text: "SEVA KA SANKALP" }, { text: "AASHA JAGAAYE", tone: "accent2" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "HANUMAN SE SEEKHO:", items: ["TATPARTA", "DHAIRYA", "SEVA"] } })]
      },
      { ...nextScene(H, 6, "कल सुनिए, लोक-परंपरा में वर्णित हनुमान के पंचमुखी रूप की कथा।", "Kal suniye, lok-parampara mein varnit Hanuman ke Panchmukhi roop ki katha. Follow kijiye.", "PANCHMUKHI"), location: "HANUMAN SEASON · EP 06" }
    ]
  },
  // EP45 Panchmukhi. Source: popular Panchamukhi Hanuman and Ahiravana traditions; versions vary and are not a Valmiki Ramayana episode.
  45: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "HANUMAN SEASON · EP 07", sky: NIGHT_SKY, tone: "light", particles: "stars",
        narration: "पंचमुखी हनुमान की कथा लोक-परंपराओं में अलग-अलग रूपों में सुनाई जाती है।",
        caption: "Panchmukhi Hanuman ki katha lok-paramparaon mein alag-alag roop mein sunaayi jaati hai.",
        headlines: [{ at: 0, lines: [{ text: "PANCHMUKHI" }, { text: "LOK-KATHA", tone: "accent2" }] }],
        layers: [
          P("moon", 540, 1010, { depth: 0.1, scale: 0.75 }),
          P("figure", 540, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya", heads: 4 } })
        ]
      },
      {
        id: "sankat", seconds: 7, location: "HANUMAN SEASON · EP 07", sky: NIGHT_SKY, tone: "light", particles: "stars",
        narration: "एक लोककथा में अहिरावण राम और लक्ष्मण को पाताल ले जाता है; हनुमान उन्हें खोजने निकलते हैं।",
        caption: "Ek lok-katha mein Ahiravan Ram aur Lakshman ko Pataal le jaata hai; Hanuman unhe khojne nikalte hain.",
        headlines: [{ at: 0, lines: [{ text: "PATAAL KA SANKAT" }, { text: "HANUMAN KI KHOJ", tone: "accent2" }] }],
        layers: [
          P("doorway", 540, 1540, { depth: 0.25, scale: 0.55 }),
          P("figure", 330, 1510, { depth: 0.65, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "lift" } }),
          P("figure", 730, 1510, { depth: 0.7, at: 0.45, enter: "rise", data: RAMA })
        ]
      },
      {
        id: "roop", seconds: 6.5, location: "HANUMAN SEASON · EP 07", sky: ["#24214A", "#57436F"], tone: "light", particles: "stars",
        narration: "मान्यता है, पाँच दिशाओं की रक्षा के लिए हनुमान ने पंचमुखी रूप धारण किया।",
        caption: "Maanyata hai, paanch dishaon ki raksha ke liye Hanuman ne Panchmukhi roop dhaaran kiya.",
        headlines: [{ at: 0, lines: [{ text: "PAANCH DISHA" }, { text: "EK ROOP", tone: "accent2" }] }],
        layers: [
          P("moon", 540, 1020, { depth: 0.1, scale: 0.65 }),
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya", halo: true, heads: 4 } })
        ]
      },
      {
        id: "deep", seconds: 7, location: "HANUMAN SEASON · EP 07", sky: NIGHT_SKY, tone: "light", particles: "stars",
        narration: "लोककथा कहती है, पाँच दीपक एक साथ बुझाकर उन्होंने राम और लक्ष्मण को मुक्त कराया।",
        caption: "Lok-katha kehti hai, paanch deepak ek saath bujhaakar unhone Ram aur Lakshman ko mukt karaaya.",
        headlines: [{ at: 0, lines: [{ text: "PAANCH DEEPAK" }, { text: "EK SAATH", tone: "accent2" }] }],
        layers: [
          P("diyaRow", 540, 1570, { depth: 0.8, scale: 0.8 }),
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya" } }),
        ]
      },
      {
        id: "bhakti", seconds: 6, location: "HANUMAN SEASON · EP 07", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "रूप के अलग वर्णनों में भी कथा का केंद्र अटल भक्ति और संकट में सजग बुद्धि है।",
        caption: "Roop ke alag varnanon mein bhi katha ka kendr atal bhakti aur sankat mein sajag buddhi hai.",
        headlines: [{ at: 0, lines: [{ text: "ATAL BHAKTI" }, { text: "SAJAG BUDDHI", tone: "accent" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("lotus", 540, 1580, { depth: 0.8, scale: 0.55 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "HANUMAN SEASON · EP 07", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "सीख: संकट में अडिग भक्ति और स्थिर बुद्धि रास्ता दिखाती है।",
        caption: "Seekh: Sankat mein adig bhakti aur sthir buddhi raasta dikhaati hai.",
        headlines: [{ at: 0, lines: [{ text: "BHAKTI AUR BUDDHI" }, { text: "SANKAT KA MARG", tone: "accent2" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "HANUMAN SE SEEKHO:", items: ["BHAKTI", "BUDDHI", "SAHAS"] } })]
      },
      { ...nextScene(H, 7, "कल मिलेंगे वन-पथ पर हनुमान और भीम की सीख देने वाली भेंट में।", "Kal milenge van-path par Hanuman aur Bheem ki seekh dene wali mulaqat mein. Follow kijiye.", "BHEEM AUR HANUMAN"), location: "HANUMAN SEASON · EP 07" }
    ]
  },
  // EP46 Bheem Aur Hanuman. Source: Mahabharata, Vana Parva 146–150.
  46: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "HANUMAN SEASON · EP 08", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "सुगंधिका कमल खोजते भीम के रास्ते में एक वृद्ध वानर की पूँछ पड़ी थी।",
        caption: "Saugandhika kamal khojte Bheem ke raaste mein ek vriddh vaanar ki poonch padi thi.",
        headlines: [{ at: 0, lines: [{ text: "BHEEM KI BHENT" }, { text: "VAN KA RAASTA", tone: "accent2" }] }],
        layers: [
          P("tree", 250, 1500, { depth: 0.25, scale: 1.05 }),
          P("figure", 350, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: BHIMA }),
          P("figure", 750, 1510, { depth: 0.68, at: 0.45, enter: "rise", data: { ...HANUMAN, pose: "seated", item: "abhaya" } })
        ]
      },
      {
        id: "poonch", seconds: 7, location: "HANUMAN SEASON · EP 08", sky: ["#365A3F", "#789064"], tone: "light", particles: "fireflies",
        narration: "भीम ने वानर से पूँछ हटाने को कहा; वृद्ध ने विनम्रता से स्वयं हटाने की विनती की।",
        caption: "Bheem ne vaanar se poonch hataane ko kaha; vriddh ne vinamrata se khud hataane ki vinati ki.",
        headlines: [{ at: 0, lines: [{ text: "EK SARAL VINATI" }, { text: "BHEEM KA ABHIMAAN", tone: "accent2" }] }],
        layers: [
          P("figure", 330, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: BHIMA }),
          P("figure", 750, 1510, { depth: 0.68, at: 0.45, enter: "rise", data: { ...HANUMAN, pose: "seated", item: "abhaya" } }),
          P("tree", 540, 1470, { depth: 0.2, scale: 0.85 })
        ]
      },
      {
        id: "asafal", seconds: 6.5, location: "HANUMAN SEASON · EP 08", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "बलशाली भीम ने पूँछ उठाने की कोशिश की, पर तनिक भी हिला न सके।",
        caption: "Balshaali Bheem ne poonch uthaane ki koshish ki, par use zara bhi hila na sake.",
        headlines: [{ at: 0, lines: [{ text: "BAL KI PARIKSHA" }, { text: "POONCH NA HILI", tone: "accent" }] }],
        layers: [
          P("figure", 340, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...BHIMA, item: "lift" } }),
          P("figure", 750, 1510, { depth: 0.68, at: 0.45, enter: "rise", data: { ...HANUMAN, pose: "seated", item: "abhaya" } })
        ]
      },
      {
        id: "pehchaan", seconds: 7, location: "HANUMAN SEASON · EP 08", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "तब हनुमान ने अपना परिचय दिया—वे भी पवनदेव के पुत्र और भीम के ज्येष्ठ भ्राता थे।",
        caption: "Tab Hanuman ne apna parichay diya: ve bhi Pavandev ke putra aur Bheem ke jyeshth bhraata the.",
        headlines: [{ at: 0, lines: [{ text: "VAYU KE DO PUTRA" }, { text: "JYESHTH BHAI", tone: "accent2" }] }],
        layers: [
          P("figure", 350, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: BHIMA }),
          P("figure", 740, 1510, { depth: 0.72, at: 0.45, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("sun", 540, 1050, { depth: 0.1, idle: "pulse", data: { color: "#FFE7A3" } })
        ]
      },
      {
        id: "updesh", seconds: 6, location: "HANUMAN SEASON · EP 08", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "हनुमान ने भीम को बल का घमंड छोड़कर धैर्य और विनय अपनाने की सीख दी।",
        caption: "Hanuman ne Bheem ko bal ka ghamand chhodkar dhairya aur vinay apnaane ki seekh di.",
        headlines: [{ at: 0, lines: [{ text: "BAL KE SAATH" }, { text: "VINAY ZAROORI", tone: "accent" }] }],
        layers: [
          P("figure", 350, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...BHIMA, item: "namaste" } }),
          P("figure", 740, 1510, { depth: 0.72, at: 0.45, enter: "rise", data: { ...HANUMAN, item: "abhaya" } })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "HANUMAN SEASON · EP 08", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "सीख: बल का घमंड नहीं, विनम्रता सच्ची शक्ति का परिचय है।",
        caption: "Seekh: Bal ka ghamand nahi, vinamrata sachchi shakti ka parichay hai.",
        headlines: [{ at: 0, lines: [{ text: "VINAMRATA" }, { text: "SACHCHI SHAKTI", tone: "accent2" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "HANUMAN SE SEEKHO:", items: ["VINAY", "DHAIRYA", "SEVA"] } })]
      },
      { ...nextScene(H, 8, "कल सुनिए, हनुमान को चिरंजीवी मानने वाली भक्त-परंपरा की कथा।", "Kal suniye, Hanuman ko Chiranjeevi maanne wali bhakt-parampara ki katha. Follow kijiye.", "CHIRANJEEVI"), location: "HANUMAN SEASON · EP 08" }
    ]
  },
  // EP47 Chiranjeevi. Source: Tulsidas, Hanuman Chalisa; Ramcharitmanas, Sundara and Uttar Kanda; popular Chiranjeevi tradition.
  47: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "HANUMAN SEASON · EP 09", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "मान्यता है, हनुमान जी चिरंजीवी हैं—भक्ति और सेवा के अमर प्रतीक।",
        caption: "Maanyata hai, Hanuman ji Chiranjeevi hain — bhakti aur seva ke amar prateek.",
        headlines: [{ at: 0, lines: [{ text: "CHIRANJEEVI" }, { text: "SEVA AMAR", tone: "accent" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("sun", 540, 1020, { depth: 0.1, idle: "pulse", data: { color: "#FFE7A3" } }),
          P("lotus", 540, 1580, { depth: 0.8, scale: 0.55 })
        ]
      },
      {
        id: "ramkatha", seconds: 7, location: "HANUMAN SEASON · EP 09", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "मान्यता है, जहाँ प्रेम से रामकथा गाई जाती है, वहाँ हनुमान जी की उपस्थिति मानी जाती है।",
        caption: "Maanyata hai, jahan prem se Ram-katha gaayi jaati hai, wahan Hanuman ji ki upasthiti maani jaati hai.",
        headlines: [{ at: 0, lines: [{ text: "JAHAN RAMKATHA" }, { text: "WAHAN HANUMAN", tone: "accent2" }] }],
        layers: [
          P("temple", 540, 1580, { depth: 0.35, scale: 0.8 }),
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya" } }),
          P("diyaRow", 540, 1630, { depth: 0.8, scale: 0.65 })
        ]
      },
      {
        id: "nishtha", seconds: 6.5, location: "HANUMAN SEASON · EP 09", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "रामचरितमानस में, राम के प्रति हनुमान की अटूट निष्ठा और सेवा का भाव झलकता है।",
        caption: "Ramcharitmanas mein Ram ke prati Hanuman ki atal nishtha aur seva ka bhaav jhalakta hai.",
        headlines: [{ at: 0, lines: [{ text: "RAM KE ANANYA" }, { text: "SEVAK HANUMAN", tone: "accent" }] }],
        layers: [
          P("figure", 330, 1510, { depth: 0.65, at: 0.4, enter: "rise", data: RAMA }),
          P("figure", 730, 1510, { depth: 0.7, at: 0.45, enter: "rise", data: { ...HANUMAN, item: "namaste" } })
        ]
      },
      {
        id: "gun", seconds: 7, location: "HANUMAN SEASON · EP 09", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "हनुमान चालीसा उनके बल के साथ बुद्धि, विद्या और विनम्रता का भी स्मरण कराती है।",
        caption: "Hanuman Chalisa unke bal ke saath buddhi, vidya aur vinamrata ka bhi smaran karaati hai.",
        headlines: [{ at: 0, lines: [{ text: "BAL AUR BUDDHI" }, { text: "VINAY BHI", tone: "accent2" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya" } }),
          P("sun", 810, 1110, { depth: 0.1, idle: "pulse", data: { color: "#FFE7A3" } }),
          P("lotus", 300, 1570, { depth: 0.8, scale: 0.48 })
        ]
      },
      {
        id: "seva", seconds: 6, location: "HANUMAN SEASON · EP 09", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "चिरंजीवी होने की मान्यता, लोककल्याण की सेवा को निरंतर रखने का संदेश देती है।",
        caption: "Chiranjeevi hone ki maanyata, lok-kalyan ki seva jaari rakhne ka sandesh deti hai.",
        headlines: [{ at: 0, lines: [{ text: "SEVA NIRANTAR" }, { text: "LOK-KALYAN", tone: "accent" }] }],
        layers: [
          P("figure", 540, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("tree", 150, 1500, { depth: 0.25, scale: 0.7 }),
          P("lotus", 790, 1570, { depth: 0.8, scale: 0.45 })
        ]
      },
      {
        id: "seekh", seconds: 6.5, location: "HANUMAN SEASON · EP 09", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "सीख: सच्ची शक्ति भक्ति, सेवा और विनम्रता में जीवित रहती है।",
        caption: "Seekh: Sachchi shakti bhakti, seva aur vinamrata mein jeevit rehti hai.",
        headlines: [{ at: 0, lines: [{ text: "BHAKTI AUR SEVA" }, { text: "SADA JEEVIT", tone: "accent2" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "HANUMAN SE SEEKHO:", items: ["BHAKTI", "SEVA", "VINAY"] } })]
      },
      { ...nextScene(H, 9, "कल सुनिए तुलसीदास से जुड़ी हनुमान चालीसा की भक्तिमय यात्रा।", "Kal suniye Tulsidas se judi Hanuman Chalisa ki bhaktimay yatra. Follow kijiye.", "HANUMAN CHALISA"), location: "HANUMAN SEASON · EP 09" }
    ]
  },
  // EP48 Hanuman Chalisa. Source: Tulsidas, Hanuman Chalisa; Ramcharitmanas, Sundara Kanda and Uttar Kanda.
  48: {
    scenes: [
      {
        id: "hook", seconds: 5, location: "HANUMAN SEASON · EP 10", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "हनुमान चालीसा, भक्ति और सेवा के स्वर में हनुमान जी के गुणों का स्मरण करती है।",
        caption: "Hanuman Chalisa bhakti aur seva ke swar mein Hanuman ji ke gunon ka smaran karaati hai.",
        headlines: [{ at: 0, lines: [{ text: "HANUMAN CHALISA" }, { text: "BHAKTI KE SWAR", tone: "accent" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("diyaRow", 540, 1620, { depth: 0.8, scale: 0.7 }),
          P("lotus", 540, 1580, { depth: 0.75, scale: 0.5 })
        ]
      },
      {
        id: "chaupai", seconds: 7, location: "HANUMAN SEASON · EP 10", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "तुलसीदास से जुड़ी यह अवधी स्तुति, चालीस चौपाइयों में रची गई है।",
        caption: "Tulsidas se judi yeh Awadhi stuti chaalis chaupaiyon mein rachi gayi hai.",
        headlines: [{ at: 0, lines: [{ text: "CHAALIS CHAUPAI" }, { text: "EK STUTI", tone: "accent2" }] }],
        layers: [
          P("vedas", 540, 1510, { depth: 0.45, scale: 0.9 }),
          P("figure", 540, 1490, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "namaste" } })
        ]
      },
      {
        id: "gun", seconds: 7.5, location: "HANUMAN SEASON · EP 10", sky: DAWN_SKY, tone: "dark", particles: "petals",
        narration: "इन चौपाइयों में साहस, ज्ञान, विनय और रामकाज के प्रति समर्पण गूँजता है।",
        caption: "In chaupaiyon mein sahas, gyaan, vinay aur Ram-kaaj ke prati samarpan goonjta hai.",
        headlines: [{ at: 0, lines: [{ text: "SAHAS AUR GYAAN" }, { text: "RAMKAAJ SAMARPAN", tone: "accent" }] }],
        layers: [
          P("figure", 540, 1500, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "abhaya" } }),
          P("sun", 810, 1090, { depth: 0.1, idle: "pulse", data: { color: "#FFE7A3" } }),
          P("lotus", 300, 1570, { depth: 0.8, scale: 0.48 })
        ]
      },
      {
        id: "paath", seconds: 7, location: "HANUMAN SEASON · EP 10", sky: FOREST_SKY, tone: "light", particles: "fireflies",
        narration: "भक्त इस पाठ में संकट का सामना करने का भरोसा और मन की स्थिरता खोजते हैं।",
        caption: "Bhakt is paath mein sankat ka saamna karne ka bharosa aur man ki sthirta khojte hain.",
        headlines: [{ at: 0, lines: [{ text: "MAN KI STHIRTA" }, { text: "BHAKTI KA BAL", tone: "accent2" }] }],
        layers: [
          P("figure", 540, 1510, { depth: 0.7, at: 0.4, enter: "rise", data: { ...HANUMAN, item: "namaste" } }),
          P("diyaRow", 540, 1630, { depth: 0.8, scale: 0.65 })
        ]
      },
      {
        id: "saar", seconds: 7, location: "HANUMAN SEASON · EP 10", sky: DAWN_SKY, tone: "dark", particles: "none",
        narration: "सीख: भक्ति को सेवा, साहस और करुणा में बदलो।",
        caption: "Seekh: Bhakti ko seva, sahas aur karuna mein badlo.",
        headlines: [{ at: 0, lines: [{ text: "DAS KATHAYEIN" }, { text: "EK SEEKH", tone: "accent" }] }],
        layers: [P("noteCard", 540, 1120, { depth: 0.7, at: 0.4, enter: "drop", data: { title: "HANUMAN SE SEEKHO:", items: ["BHAKTI", "SAHAS", "KARUNA"] } })]
      },
      {
        id: "next", seconds: 6, location: "HANUMAN SEASON · EP 10", sky: NIGHT_SKY, tone: "light", particles: "stars",
        narration: "हनुमान सीज़न का यह अध्याय पूरा हुआ। रोज़ नई कथा के लिए एपिक भारत सागा से जुड़े रहें।",
        caption: "Hanuman season ka yeh adhyay poora hua. Roz nayi kahani ke liye Epic Bharat Saga se jude rahiye.",
        headlines: [{ at: 0, lines: [{ text: "HANUMAN SEASON" }, { text: "POORA HUA", tone: "accent3" }] }],
        layers: [tracker(H, 10)]
      }
    ]
  }

};

/** Channel day N -> global episode N. Throws if that episode is not written yet (fail closed). */
export function epicBharatSagaForDay(day: number): StoryDiorama {
  const ep = Math.max(1, Math.floor(day));
  const info = episodeInfo(ep);
  const authored = EPISODES[ep];
  if (!authored || !info) throw new Error(`EpicBharatSaga EP${ep} (${info ? `${info.season.short} ${info.local}: ${info.name}` : "no season planned"}) is not written yet in content/epicbharatsaga/vishnu-season.ts`);
  const input: StoryDioramaInput = {
    brand: "EPIC BHARAT SAGA",
    handle: "@EpicBharatSaga",
    tag: `${info.season.name} · EP `,
    tagAccent: `${String(info.local).padStart(2, "0")}/${info.total}`,
    palette: info.season.palette,
    transitionFrames: 10,
    scenes: authored.scenes.map((s, i) => ({ ...s, audio: s.audio ?? undefined, fig: s.fig ?? `SCENE ${i + 1}` }))
  };
  return StoryDioramaSchema.parse(input);
}

export function authoredEpisodes(): number[] {
  return Object.keys(EPISODES).map(Number).sort((a, b) => a - b);
}
