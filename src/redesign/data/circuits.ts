import type { CategoryDef, Entity } from "../lib/types";

// name, venue, country, first GP, length km, turns, type, direction
type Row = [string, string, string, number, number, number, string, string];

const rows: Row[] = [
  ["Monaco", "Circuit de Monaco", "MON", 1950, 3.337, 19, "Street", "Clockwise"],
  ["Spa-Francorchamps", "Circuit de Spa-Francorchamps", "BEL", 1950, 7.004, 19, "Permanent", "Clockwise"],
  ["Silverstone", "Silverstone Circuit", "GBR", 1950, 5.891, 18, "Permanent", "Clockwise"],
  ["Monza", "Autodromo Nazionale Monza", "ITA", 1950, 5.793, 11, "Permanent", "Clockwise"],
  ["Suzuka", "Suzuka International Racing Course", "JPN", 1987, 5.807, 18, "Permanent", "Figure-8"],
  ["Interlagos", "Autódromo José Carlos Pace", "BRA", 1973, 4.309, 15, "Permanent", "Anti-clockwise"],
  ["Austin", "Circuit of the Americas", "USA", 2012, 5.513, 20, "Permanent", "Anti-clockwise"],
  ["Melbourne", "Albert Park Circuit", "AUS", 1996, 5.278, 14, "Semi-street", "Clockwise"],
  ["Bahrain", "Bahrain International Circuit", "BHR", 2004, 5.412, 15, "Permanent", "Clockwise"],
  ["Jeddah", "Jeddah Corniche Circuit", "KSA", 2021, 6.174, 27, "Street", "Anti-clockwise"],
  ["Imola", "Autodromo Enzo e Dino Ferrari", "ITA", 1980, 4.909, 19, "Permanent", "Anti-clockwise"],
  ["Miami", "Miami International Autodrome", "USA", 2022, 5.412, 19, "Street", "Anti-clockwise"],
  ["Barcelona", "Circuit de Barcelona-Catalunya", "ESP", 1991, 4.657, 14, "Permanent", "Clockwise"],
  ["Montréal", "Circuit Gilles Villeneuve", "CAN", 1978, 4.361, 14, "Semi-street", "Clockwise"],
  ["Spielberg", "Red Bull Ring", "AUT", 1970, 4.318, 10, "Permanent", "Clockwise"],
  ["Hungaroring", "Hungaroring", "HUN", 1986, 4.381, 14, "Permanent", "Clockwise"],
  ["Zandvoort", "Circuit Zandvoort", "NED", 1952, 4.259, 14, "Permanent", "Clockwise"],
  ["Baku", "Baku City Circuit", "AZE", 2016, 6.003, 20, "Street", "Anti-clockwise"],
  ["Singapore", "Marina Bay Street Circuit", "SGP", 2008, 4.94, 19, "Street", "Anti-clockwise"],
  ["Abu Dhabi", "Yas Marina Circuit", "UAE", 2009, 5.281, 16, "Permanent", "Anti-clockwise"],
  ["Lusail", "Lusail International Circuit", "QAT", 2021, 5.419, 16, "Permanent", "Clockwise"],
  ["Las Vegas", "Las Vegas Strip Circuit", "USA", 2023, 6.201, 17, "Street", "Anti-clockwise"],
  ["Mexico City", "Autódromo Hermanos Rodríguez", "MEX", 1963, 4.304, 17, "Permanent", "Clockwise"],
  ["Shanghai", "Shanghai International Circuit", "CHN", 2004, 5.451, 16, "Permanent", "Clockwise"],
];

const entities: Entity[] = rows.map(([name, sub, country, first, length, turns, type, dir]) => ({
  id: name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-"),
  name,
  sub,
  code: country,
  attrs: { country, first, length, turns, type, dir },
}));

export const circuits: CategoryDef = {
  id: "circuits",
  label: "Circuits",
  noun: "circuit",
  placeholder: "Type a circuit…",
  columns: [
    { key: "country", label: "LAND", kind: "text" },
    { key: "first", label: "FIRST GP", kind: "num", close: 6 },
    { key: "length", label: "KM", kind: "num", close: 0.5 },
    { key: "turns", label: "TURNS", kind: "num", close: 2 },
    { key: "type", label: "TYPE", kind: "text" },
    { key: "dir", label: "DIRECTION", kind: "text" },
  ],
  entities,
  hints: (t) => {
    const a = t.attrs as Record<string, string | number>;
    const len = a.length as number;
    return [
      `Hosted its first Grand Prix in the ${Math.floor((a.first as number) / 10) * 10}s.`,
      `Country code starts with “${(a.country as string)[0]}”.`,
      `Layout type: ${a.type}.`,
      `Lap direction: ${a.dir}.`,
      `One lap is between ${Math.floor(len)} and ${Math.floor(len) + 1} km.`,
      `Name starts with “${t.name[0]}” (${t.name.length} characters).`,
    ];
  },
};
