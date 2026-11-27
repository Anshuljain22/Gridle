import type { CategoryDef, Entity } from "../lib/types";

// name, nationality, team, debut, born, wins, titles   (career snapshot through the 2024 season)
type Row = [string, string, string, number, number, number, number];

const rows: Row[] = [
  ["Max Verstappen", "NED", "Red Bull", 2015, 1997, 63, 4],
  ["Lewis Hamilton", "GBR", "Ferrari", 2007, 1985, 105, 7],
  ["Charles Leclerc", "MON", "Ferrari", 2018, 1997, 8, 0],
  ["Lando Norris", "GBR", "McLaren", 2019, 1999, 4, 0],
  ["Oscar Piastri", "AUS", "McLaren", 2023, 2001, 2, 0],
  ["George Russell", "GBR", "Mercedes", 2019, 1998, 3, 0],
  ["Kimi Antonelli", "ITA", "Mercedes", 2025, 2006, 0, 0],
  ["Carlos Sainz", "ESP", "Williams", 2015, 1994, 3, 0],
  ["Alex Albon", "THA", "Williams", 2019, 1996, 0, 0],
  ["Fernando Alonso", "ESP", "Aston Martin", 2001, 1981, 32, 2],
  ["Lance Stroll", "CAN", "Aston Martin", 2017, 1998, 0, 0],
  ["Pierre Gasly", "FRA", "Alpine", 2017, 1996, 1, 0],
  ["Franco Colapinto", "ARG", "Alpine", 2024, 2003, 0, 0],
  ["Esteban Ocon", "FRA", "Haas", 2016, 1996, 1, 0],
  ["Oliver Bearman", "GBR", "Haas", 2024, 2005, 0, 0],
  ["Nico Hülkenberg", "GER", "Sauber", 2010, 1987, 0, 0],
  ["Gabriel Bortoleto", "BRA", "Sauber", 2025, 2004, 0, 0],
  ["Yuki Tsunoda", "JPN", "Red Bull", 2021, 2000, 0, 0],
  ["Liam Lawson", "NZL", "Racing Bulls", 2023, 2002, 0, 0],
  ["Isack Hadjar", "FRA", "Racing Bulls", 2025, 2004, 0, 0],
  ["Sergio Pérez", "MEX", "Red Bull", 2011, 1990, 6, 0],
  ["Valtteri Bottas", "FIN", "Sauber", 2013, 1989, 10, 0],
  ["Daniel Ricciardo", "AUS", "Racing Bulls", 2011, 1989, 8, 0],
  ["Kevin Magnussen", "DEN", "Haas", 2014, 1992, 0, 0],
  ["Sebastian Vettel", "GER", "Red Bull", 2007, 1987, 53, 4],
  ["Kimi Räikkönen", "FIN", "Ferrari", 2001, 1979, 21, 1],
  ["Jenson Button", "GBR", "Brawn GP", 2000, 1980, 15, 1],
  ["Nico Rosberg", "GER", "Mercedes", 2006, 1985, 23, 1],
  ["Felipe Massa", "BRA", "Ferrari", 2002, 1981, 11, 0],
  ["Mark Webber", "AUS", "Red Bull", 2002, 1976, 9, 0],
  ["Michael Schumacher", "GER", "Ferrari", 1991, 1969, 91, 7],
  ["Mika Häkkinen", "FIN", "McLaren", 1991, 1968, 20, 2],
  ["Damon Hill", "GBR", "Williams", 1992, 1960, 22, 1],
  ["Jacques Villeneuve", "CAN", "Williams", 1996, 1971, 11, 1],
  ["Ayrton Senna", "BRA", "McLaren", 1984, 1960, 41, 3],
  ["Alain Prost", "FRA", "McLaren", 1980, 1955, 51, 4],
  ["Nigel Mansell", "GBR", "Williams", 1980, 1953, 31, 1],
  ["Nelson Piquet", "BRA", "Brabham", 1978, 1952, 23, 3],
  ["Niki Lauda", "AUT", "Ferrari", 1971, 1949, 25, 3],
  ["Emerson Fittipaldi", "BRA", "McLaren", 1970, 1946, 14, 2],
  ["Jackie Stewart", "GBR", "Tyrrell", 1965, 1939, 27, 3],
  ["Jim Clark", "GBR", "Lotus", 1960, 1936, 25, 2],
  ["Jack Brabham", "AUS", "Brabham", 1955, 1926, 14, 3],
  ["Juan Manuel Fangio", "ARG", "Mercedes", 1950, 1911, 24, 5],
  ["Alberto Ascari", "ITA", "Ferrari", 1950, 1918, 13, 2],
  ["Gilles Villeneuve", "CAN", "Ferrari", 1977, 1950, 6, 0],
];

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

const entities: Entity[] = rows.map(([name, nat, team, debut, born, wins, titles]) => ({
  id: slug(name),
  name,
  sub: team,
  code: nat,
  attrs: { nat, team, debut, born, wins, titles },
}));

export const drivers: CategoryDef = {
  id: "drivers",
  label: "Drivers",
  noun: "driver",
  placeholder: "Type a driver…",
  columns: [
    { key: "nat", label: "NAT", kind: "text" },
    { key: "team", label: "TEAM", kind: "text" },
    { key: "debut", label: "DEBUT", kind: "num", close: 3 },
    { key: "born", label: "BORN", kind: "num", close: 4 },
    { key: "wins", label: "WINS", kind: "num", close: 3, rel: 0.2 },
    { key: "titles", label: "TITLES", kind: "num", close: 1 },
  ],
  entities,
  hints: (t) => {
    const a = t.attrs as Record<string, string | number>;
    const wins = a.wins as number;
    const titles = a.titles as number;
    const parts = t.name.split(" ");
    return [
      `Made their F1 debut in the ${Math.floor((a.debut as number) / 10) * 10}s.`,
      `Nationality code starts with “${(a.nat as string)[0]}”.`,
      wins === 0
        ? "Has never won a Grand Prix."
        : `Has ${wins >= 50 ? "50+" : wins >= 20 ? "20–49" : wins >= 5 ? "5–19" : "1–4"} Grand Prix wins.`,
      titles === 0 ? "Never been World Champion." : `${titles}× World Champion.`,
      `Best known with a team starting “${(a.team as string)[0]}”.`,
      `Initials: ${parts[0][0]}. ${parts[parts.length - 1][0]}.`,
    ];
  },
};
