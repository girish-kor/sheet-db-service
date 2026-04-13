import * as XLSX from 'xlsx';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { DataRepository, Row } from './DataRepository';
import { Mutex } from '../utils/lock';
import { cacheGet, cacheSet, cacheInvalidateSheet } from '../utils/cache';

export class XLSXRepository implements DataRepository {
  private readonly mutex = new Mutex();

  constructor(private readonly filePath: string) {}

  // ── private helpers ────────────────────────────────────────────────────────

  private loadWorkbook(): XLSX.WorkBook {
    if (!fs.existsSync(this.filePath)) {
      return XLSX.utils.book_new();
    }
    return XLSX.readFile(this.filePath);
  }

  private saveWorkbook(wb: XLSX.WorkBook): void {
    XLSX.writeFile(wb, this.filePath);
  }

  private getRows(wb: XLSX.WorkBook, sheet: string): Row[] {
    const ws = wb.Sheets[sheet];
    if (!ws) return [];
    return XLSX.utils.sheet_to_json<Row>(ws);
  }

  private setRows(wb: XLSX.WorkBook, sheet: string, rows: Row[]): void {
    const ws = XLSX.utils.json_to_sheet(rows);
    if (wb.SheetNames.includes(sheet)) {
      wb.Sheets[sheet] = ws;
    } else {
      XLSX.utils.book_append_sheet(wb, ws, sheet);
    }
  }

  // ── public API ─────────────────────────────────────────────────────────────

  async getAll(sheet: string): Promise<Row[]> {
    const cacheKey = `${sheet}:*`;
    const hit = cacheGet<Row[]>(cacheKey);
    if (hit) return hit;

    const rows = await this.mutex.runExclusive(async () => {
      return this.getRows(this.loadWorkbook(), sheet);
    });

    cacheSet(cacheKey, rows);
    return rows;
  }

  async getById(sheet: string, id: string): Promise<Row | null> {
    const cacheKey = `${sheet}:${id}`;
    const hit = cacheGet<Row>(cacheKey);
    if (hit) return hit;

    const rows = await this.getAll(sheet);
    const row = rows.find((r) => r['id'] === id) ?? null;
    if (row) cacheSet(cacheKey, row);
    return row;
  }

  async insert(sheet: string, row: Row): Promise<Row> {
    const newRow: Row = { id: uuidv4(), ...row, createdAt: new Date().toISOString() };

    await this.mutex.runExclusive(async () => {
      const wb = this.loadWorkbook();
      const rows = this.getRows(wb, sheet);
      rows.push(newRow);
      this.setRows(wb, sheet, rows);
      this.saveWorkbook(wb);
    });

    cacheInvalidateSheet(sheet);
    return newRow;
  }

  async update(sheet: string, id: string, patch: Row): Promise<Row | null> {
    let updated: Row | null = null;

    await this.mutex.runExclusive(async () => {
      const wb = this.loadWorkbook();
      const rows = this.getRows(wb, sheet);
      const idx = rows.findIndex((r) => r['id'] === id);
      if (idx === -1) return;

      rows[idx] = { ...rows[idx], ...patch, id, updatedAt: new Date().toISOString() };
      updated = rows[idx];
      this.setRows(wb, sheet, rows);
      this.saveWorkbook(wb);
    });

    if (updated) cacheInvalidateSheet(sheet);
    return updated;
  }

  async delete(sheet: string, id: string): Promise<boolean> {
    let deleted = false;

    await this.mutex.runExclusive(async () => {
      const wb = this.loadWorkbook();
      const rows = this.getRows(wb, sheet);
      const filtered = rows.filter((r) => r['id'] !== id);
      if (filtered.length === rows.length) return;

      deleted = true;
      this.setRows(wb, sheet, filtered);
      this.saveWorkbook(wb);
    });

    if (deleted) cacheInvalidateSheet(sheet);
    return deleted;
  }
}
