export const PHOTOS: [file: string, alt: string][] = [
  ["trip_012.jpg", "Dhauladhar peaks at dusk"],
  ["trip_013.jpg", "Mountains above Naddi"],
  ["trip_011.jpg", "Village beneath mountains and clouds"],
  ["trip_015.jpg", "Sunset over the hills"],
  ["trip_010.jpg", "Bare trees and a hillside cabin"],
  ["trip_060.jpg", "City lights seen from the mountain at night"],
  ["trip_066.jpg", "Dharamshala cricket stadium"],
  ["trip_101.jpg", "Snowy mountain stream"],
  ["trip_061.jpg", "Snow peak from the plateau"],
  ["trip_150.jpg", "Forested hills from the rooftop"],
  ["trip_151.jpg", "Morning sun over the valley"],
  ["trip_099.jpg", "Misty mountain plateau"],
  ["trip_003.jpg", "A pause beside the rail tracks"],
  ["mumbai_052.jpg", "Hazy Mumbai skyline across the sea"],
  ["mumbai_121.jpg", "Sunrise over Mumbai"],
  ["mumbai_132.jpg", "Sunset over the water and city"],
  ["mumbai_184.jpg", "Skyline from the Sea Link"],
  ["mumbai_174.jpg", "A rainy Mumbai road"],
  ["mumbai_100.jpg", "Dusk street beneath a lamp"],
  ["mumbai_195.jpg", "Palms and flyover at dusk"],
  ["mumbai_205.jpg", "Golden building at night"],
  ["mumbai_251.jpg", "Blue night buildings"],
  ["mumbai_214.jpg", "Streetlamp after dark"],
  ["mumbai_028.jpg", "Lit temple entrance at night"],
  ["mumbai_257.jpg", "Rainy station platform"],
  ["mumbai_169.jpg", "Waterfall in the green hills"],
  ["mumbai_278.jpg", "Pink clouds over the hills"],
  ["mumbai_021.jpg", "View from a plateau cliff"],
  ["mumbai_046.jpg", "Ganpati pandal"],
  ["mumbai_183.jpg", "Sea Link bridge and skyline"],
  ["mumbai_165.jpg", "Green meadow beneath clouds"],
  ["IMG_20260925_174754574.jpg", "A procession moving through the crowd"],
  ["IMG_20260927_190251042.jpg", "A reflection inside the metro"],
  ["IMG_20250615_102804104.jpg", "Mountain trail at sunrise"],
  ["IMG_20250615_103053915.jpg", "A Mumbai street corner"],
  ["IMG_20250615_105538363_HDR.jpg", "Trek campsite"],
  ["IMG-20220718-WA0020.jpg", "City skyline"],
  ["IMG-20230218-WA0035.jpg", "Looking out from the summit"],
  ["IMG-20230218-WA0056.jpg", "Street vendor at work"],
  ["soham.jpeg", "Portrait of Soham"],
];
export const thumb = (file: string) => `/images/thumb/${file}`;

/** A picture made for each project and skill, all from one set. */
const art = (name: string) => `/images/art/${name}.webp`;
export const PROJECT_ART: Record<string, string> = {
  "Quant execution lab": art("quant"), StratLab: art("strat"), "Stock backtesting engine": art("backtest"),
  "Broker data pipeline": art("pipeline"), "LLM observability dashboard": art("trace"), "WhatsApp CRM and engagement platform": art("chat"),
};
export const SKILL_ART: Record<string, string> = {
  Languages: art("languages"), Markets: art("markets"), Finance: art("markets"), AI: art("ai"), "AI engineering": art("ai"),
  Production: art("production"), Infrastructure: art("production"), Backend: art("backend"), Data: art("data"),
};
