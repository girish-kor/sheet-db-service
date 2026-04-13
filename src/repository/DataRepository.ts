export type Row = Record<string, unknown>;

export interface DataRepository {
  getAll(sheet: string): Promise<Row[]>;
  getById(sheet: string, id: string): Promise<Row | null>;
  insert(sheet: string, row: Row): Promise<Row>;
  update(sheet: string, id: string, row: Row): Promise<Row | null>;
  delete(sheet: string, id: string): Promise<boolean>;
}
