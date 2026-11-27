import type { CategoryDef, Entity } from "../lib/types";

// name, full name, country, first entry, titles, wins, power unit, status
type Row = [string, string, string, number, number, number, string, string];

const rows: Row[] = [
  ["Ferrari", "Scuderia Ferrari", "ITA", 1950, 16, 243, "Ferrari", "Active"],
  ["McLaren", "McLaren Formula 1 Team", "GBR", 1966, 10, 189, "Mercedes", "Active"],
  ["Mercedes", "Mercedes-AMG Petronas", "GER", 1954, 8, 125, "Mercedes", "Active"],
  ["Red Bull", "Oracle Red Bull Racing", "AUT", 2005, 6, 122, "Honda", "Active"],
  ["Williams", "Williams Racing", "GBR", 1977, 9, 114, "Mercedes", "Active"],
  ["Alpine", "BWT Alpine F1 Team", "FRA", 1977, 2, 21, "Renault", "Active"],
  ["Aston Martin", "Aston Martin Aramco", "GBR", 2021, 0, 0, "Mercedes", "Active"],
  ["Haas", "MoneyGram Haas F1 Team", "USA", 2016, 0, 0, "Ferrari", "Active"],
  ["Sauber", "Stake F1 Team Kick Sauber", "SUI", 1993, 0, 1, "Ferrari", "Active"],
  ["Racing Bulls", "Visa Cash App RB · Toro Rosso", "ITA", 2006, 0, 2, "Honda", "Active"],
  ["Lotus", "Team Lotus", "GBR", 1958, 7, 79, "Ford", "Defunct"],
  ["Brabham", "Motor Racing Developments", "GBR", 1962, 2, 35, "Ford", "Defunct"],
  ["Tyrrell", "Tyrrell Racing Organisation", "GBR", 1970, 1, 23, "Ford", "Defunct"],
  ["Benetton", "Benetton Formula", "GBR", 1986, 1, 27, "Renault", "Defunct"],
  ["Brawn GP", "Brawn GP Formula One", "GBR", 2009, 1, 8, "Mercedes", "Defunct"],
  ["Cooper", "Cooper Car Company", "GBR", 1950, 2, 16, "Climax", "Defunct"],
  ["BRM", "British Racing Motors", "GBR", 1950, 1, 17, "BRM", "Defunct"],
  ["Matra", "Matra Sports", "FRA", 1968, 1, 9, "Ford", "Defunct"],
  ["Maserati", "Officine Alfieri Maserati", "ITA", 1950, 0, 9, "Maserati", "Defunct"],
  ["Alfa Romeo", "Alfa Romeo Racing", "ITA", 1950, 0, 10, "Alfa Romeo", "Defunct"],
];

const entities: Entity[] = rows.map(([name, sub, country, first, titles, wins, engine, status]) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  name,
  sub,
  code: country,
  attrs: { country, first, titles, wins, engine, status },
}));

export const teams: CategoryDef = {
  id: "teams",
  label: "Teams",
  noun: "constructor",
  placeholder: "Type a constructor…",
  columns: [
    { key: "country", label: "BASE", kind: "text" },
    { key: "first", label: "FIRST", kind: "num", close: 5 },
    { key: "titles", label: "TITLES", kind: "num", close: 1, rel: 0.25 },
    { key: "wins", label: "WINS", kind: "num", close: 6, rel: 0.2 },
    { key: "engine", label: "ENGINE", kind: "text" },
    { key: "status", label: "STATUS", kind: "text" },
  ],
  entities,
  hints: (t) => {
    const a = t.attrs as Record<string, string | number>;
    const titles = a.titles as number;
    return [
      `First entered the championship in the ${Math.floor((a.first as number) / 10) * 10}s.`,
      `Base country code starts with “${(a.country as string)[0]}”.`,
      titles === 0
        ? "Never won the Constructors’ Championship."
        : `${titles >= 10 ? "10 or more" : titles >= 3 ? "3 to 9" : "1 or 2"} Constructors’ titles.`,
      `Power unit: ${a.engine}.`,
      `Status on the grid: ${a.status}.`,
      `Name starts with “${t.name[0]}” and is ${t.name.replace(/\s/g, "").length} letters long.`,
    ];
  },
};
