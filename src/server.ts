import Fastify from 'fastify';
import { config } from './config/env';
import { sheetRoutes } from './routes/sheetRoutes';
import { XLSXRepository } from './repository/XLSXRepository';
import { GoogleSheetsRepository } from './repository/GoogleSheetsRepository';
import { DataRepository } from './repository/DataRepository';

type HttpError = Error & { statusCode?: number };

function normalizeError(error: unknown): HttpError {
  if (error instanceof Error) {
    return error as HttpError;
  }

  return {
    name: 'Error',
    message: 'Internal Server Error',
  };
}

async function buildServer(): Promise<void> {
  const fastify = Fastify({
    logger: {
      level: 'info',
      transport: { target: 'pino-pretty', options: { colorize: true } },
    },
  });

  // ── repository selection ───────────────────────────────────────────────────
  let repo: DataRepository;

  if (config.persistence === 'google') {
    if (!config.googleSheetId) {
      throw new Error('GOOGLE_SHEET_ID is required when PERSISTENCE=google');
    }
    const gsRepo = new GoogleSheetsRepository(config.googleSheetId, config.googleCredentialsPath);
    await gsRepo.init();
    repo = gsRepo;
    fastify.log.info('Using GoogleSheetsRepository');
  } else {
    repo = new XLSXRepository(config.xlsxPath);
    fastify.log.info(`Using XLSXRepository → ${config.xlsxPath}`);
  }

  // ── routes ─────────────────────────────────────────────────────────────────
  await fastify.register(sheetRoutes, { repo });

  // ── global error handler ───────────────────────────────────────────────────
  fastify.setErrorHandler((error, _request, reply) => {
    const normalizedError = normalizeError(error);
    fastify.log.error(normalizedError);
    reply.code(normalizedError.statusCode ?? 500).send({
      error: normalizedError.name,
      message: normalizedError.message,
    });
  });

  // ── start ──────────────────────────────────────────────────────────────────
  try {
    await fastify.listen({ port: config.port, host: '0.0.0.0' });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

buildServer();
