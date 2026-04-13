import 'dotenv/config';

function required(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}

function optional(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const config = {
  port: parseInt(optional('PORT', '3000'), 10),
  apiKey: required('API_KEY'),
  persistence: optional('PERSISTENCE', 'xlsx') as 'xlsx' | 'google',
  googleSheetId: optional('GOOGLE_SHEET_ID', ''),
  googleCredentialsPath: optional('GOOGLE_CREDENTIALS_PATH', 'credentials.json'),
  xlsxPath: optional('XLSX_PATH', 'data.xlsx'),
} as const;
