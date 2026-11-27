export interface Stint {
  team: string;
  years: string;
}
export interface Career {
  driver: string;
  nat: string;
  stints: Stint[];
}

export const teamColors: Record<string, string> = {
  McLaren: "#ff8000",
  Mercedes: "#00d2be",
  Ferrari: "#e10600",
  "Red Bull": "#1e41ff",
  "Toro Rosso": "#4a6fd6",
  AlphaTauri: "#7aa7c7",
  Renault: "#ffe600",
  Williams: "#0a5bff",
  Benetton: "#2fbf71",
  Jordan: "#ffd800",
  "Aston Martin": "#0a8f7d",
  Alpine: "#1ea1ff",
  HRT: "#9b9b9b",
  BAR: "#dcdcdc",
  Honda: "#f2f2f2",
  "Brawn GP": "#d4ff3a",
  Sauber: "#52e252",
  "Alfa Romeo": "#a30d2d",
  "Force India": "#ff82c8",
  "Racing Point": "#f596c8",
  Haas: "#c9ccd1",
};

export const careers: Career[] = [
  {
    driver: "Max Verstappen",
    nat: "NED",
    stints: [
      { team: "Toro Rosso", years: "2015–16" },
      { team: "Red Bull", years: "2016–" },
    ],
  },
  {
    driver: "Lewis Hamilton",
    nat: "GBR",
    stints: [
      { team: "McLaren", years: "2007–12" },
      { team: "Mercedes", years: "2013–24" },
      { team: "Ferrari", years: "2025–" },
    ],
  },
  {
    driver: "Michael Schumacher",
    nat: "GER",
    stints: [
      { team: "Jordan", years: "1991" },
      { team: "Benetton", years: "1991–95" },
      { team: "Ferrari", years: "1996–2006" },
      { team: "Mercedes", years: "2010–12" },
    ],
  },
  {
    driver: "Pierre Gasly",
    nat: "FRA",
    stints: [
      { team: "Toro Rosso", years: "2017–18" },
      { team: "Red Bull", years: "2019" },
      { team: "AlphaTauri", years: "2019–22" },
      { team: "Alpine", years: "2023–24" },
    ],
  },
  {
    driver: "Valtteri Bottas",
    nat: "FIN",
    stints: [
      { team: "Williams", years: "2013–16" },
      { team: "Mercedes", years: "2017–21" },
      { team: "Alfa Romeo", years: "2022–23" },
      { team: "Sauber", years: "2024" },
    ],
  },
  {
    driver: "Sebastian Vettel",
    nat: "GER",
    stints: [
      { team: "Toro Rosso", years: "2007–08" },
      { team: "Red Bull", years: "2009–14" },
      { team: "Ferrari", years: "2015–20" },
      { team: "Aston Martin", years: "2021–22" },
    ],
  },
  {
    driver: "Carlos Sainz",
    nat: "ESP",
    stints: [
      { team: "Toro Rosso", years: "2015–17" },
      { team: "Renault", years: "2018" },
      { team: "McLaren", years: "2019–20" },
      { team: "Ferrari", years: "2021–24" },
      { team: "Williams", years: "2025–" },
    ],
  },
  {
    driver: "Daniel Ricciardo",
    nat: "AUS",
    stints: [
      { team: "HRT", years: "2011" },
      { team: "Toro Rosso", years: "2012–13" },
      { team: "Red Bull", years: "2014–18" },
      { team: "Renault", years: "2019–20" },
      { team: "McLaren", years: "2021–22" },
      { team: "AlphaTauri", years: "2023" },
    ],
  },
  {
    driver: "Jenson Button",
    nat: "GBR",
    stints: [
      { team: "Williams", years: "2000" },
      { team: "Benetton", years: "2001" },
      { team: "Renault", years: "2002" },
      { team: "BAR", years: "2003–05" },
      { team: "Honda", years: "2006–08" },
      { team: "Brawn GP", years: "2009" },
      { team: "McLaren", years: "2010–16" },
    ],
  },
];
