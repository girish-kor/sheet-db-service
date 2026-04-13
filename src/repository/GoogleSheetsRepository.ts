import { google, sheets_v4 } from 'googleapis';
import { v4 as uuidv4 } from 'uuid';
import { DataRepository, Row } from './DataRepository';
import { cacheGet, cacheSet, cacheInvalidateSheet } from '../utils/cache';

export class GoogleSheetsRepository implements DataRepository {
  private sheetsClient!: sheets_v4.Sheets;

  constructor(
    private readonly spreadsheetId: string,
    private readonly credentialsPath: string
  ) {}

  async init(): Promise<void> {
    const auth = new google.auth.GoogleAuth({
      keyFile: this.credentialsPath,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    this.sheetsClient = google.sheets({ version: 'v4', auth: (await auth.getClient()) as never });
  }

  // ── private helpers ────────────────────────────────────────────────────────

  private async fetchRows(sheet: string): Promise<Row[]> {
    const res = await this.sheetsClient.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId,
      range: sheet,
    });

    const values = res.data.values ?? [];
    if (values.length < 2) return [];

    const [headers, ...dataRows] = values;
    return dataRows.map((r) =>
      Object.fromEntries(headers.map((h: string, i: number) => [h, r[i] ?? '']))
    );
  }

  private async appendRow(sheet: string, headers: string[], values: string[]): Promise<void> {
    await this.sheetsClient.spreadsheets.values.append({
      spreadsheetId: this.spreadsheetId,
      range: `${sheet}!A1`,
      valueInputOption: 'RAW',
      requestBody: { values: [values] },
    });
  }

  private async writeAllRows(sheet: string, headers: string[], rows: Row[]): Promise<void> {
    const data = [headers, ...rows.map((r) => headers.map((h) => String(r[h] ?? '')))];
    await this.sheetsClient.spreadsheets.values.update({
      spreadsheetId: this.spreadsheetId,
      range: `${sheet}!A1`,
      valueInputOption: 'RAW',
      requestBody: { values: data },
    });
  }

  // ── public API ─────────────────────────────────────────────────────────────

  async getAll(sheet: string): Promise<Row[]> {
    const cacheKey = `${sheet}:*`;
    const hit = cacheGet<Row[]>(cacheKey);
    if (hit) return hit;

    const rows = await this.fetchRows(sheet);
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
    const rows = await this.fetchRows(sheet);

    // Derive or extend header list
    const existingHeaders = rows.length ? Object.keys(rows[0]) : Object.keys(newRow);
    const headers = Array.from(new Set([...existingHeaders, ...Object.keys(newRow)]));

    if (rows.length === 0) {
      // Sheet is empty — write header row then data
      await this.writeAllRows(sheet, headers, [newRow]);
    } else {
      await this.appendRow(
        sheet,
        headers,
        headers.map((h) => String(newRow[h] ?? ''))
      );
    }

    cacheInvalidateSheet(sheet);
    return newRow;
  }

  async update(sheet: string, id: string, patch: Row): Promise<Row | null> {
    const rows = await this.fetchRows(sheet);
    const idx = rows.findIndex((r) => r['id'] === id);
    if (idx === -1) return null;

    const headers = Object.keys(rows[0]);
    rows[idx] = { ...rows[idx], ...patch, id, updatedAt: new Date().toISOString() };

    await this.writeAllRows(sheet, headers, rows);
    cacheInvalidateSheet(sheet);
    return rows[idx];
  }

  async delete(sheet: string, id: string): Promise<boolean> {
    const rows = await this.fetchRows(sheet);
    const filtered = rows.filter((r) => r['id'] !== id);
    if (filtered.length === rows.length) return false;

    const headers = rows.length ? Object.keys(rows[0]) : [];
    await this.writeAllRows(sheet, headers, filtered);
    cacheInvalidateSheet(sheet);
    return true;
  }
}
