export type Category = "drivers" | "teams" | "circuits";

export interface Column {
  key: string;
  label: string;
  kind: "text" | "num";
  /** absolute distance that still counts as "close" */
  close?: number;
  /** relative distance (fraction of target) that still counts as "close" */
  rel?: number;
  suffix?: string;
}

export interface Entity {
  id: string;
  name: string;
  sub: string;
  code: string;
  attrs: Record<string, string | number>;
}

export interface CategoryDef {
  id: Category;
  label: string;
  noun: string;
  placeholder: string;
  columns: Column[];
  entities: Entity[];
  hints: (t: Entity) => string[];
}

export type CellState = "hit" | "near" | "miss";
export interface CellResult {
  state: CellState;
  dir?: "up" | "down";
  value: string;
}
