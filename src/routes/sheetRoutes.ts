import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { DataRepository } from '../repository/DataRepository';
import { authMiddleware } from '../middleware/auth';

interface SheetParams {
  sheet: string;
  id?: string;
}

function validateBody(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new Error('Request body must be a non-null JSON object');
  }
  return body as Record<string, unknown>;
}

export async function sheetRoutes(
  fastify: FastifyInstance,
  opts: { repo: DataRepository }
): Promise<void> {
  const { repo } = opts;

  fastify.addHook('preHandler', authMiddleware);

  // GET /:sheet
  fastify.get<{ Params: SheetParams }>(
    '/:sheet',
    async (request: FastifyRequest<{ Params: SheetParams }>, reply: FastifyReply) => {
      const rows = await repo.getAll(request.params.sheet);
      return reply.send({ data: rows, count: rows.length });
    }
  );

  // GET /:sheet/:id
  fastify.get<{ Params: Required<SheetParams> }>(
    '/:sheet/:id',
    async (request: FastifyRequest<{ Params: Required<SheetParams> }>, reply: FastifyReply) => {
      const row = await repo.getById(request.params.sheet, request.params.id);
      if (!row) return reply.code(404).send({ error: 'Not found' });
      return reply.send({ data: row });
    }
  );

  // POST /:sheet
  fastify.post<{ Params: SheetParams }>(
    '/:sheet',
    async (request: FastifyRequest<{ Params: SheetParams }>, reply: FastifyReply) => {
      const body = validateBody(request.body);
      const row = await repo.insert(request.params.sheet, body);
      return reply.code(201).send({ data: row });
    }
  );

  // PUT /:sheet/:id
  fastify.put<{ Params: Required<SheetParams> }>(
    '/:sheet/:id',
    async (request: FastifyRequest<{ Params: Required<SheetParams> }>, reply: FastifyReply) => {
      const body = validateBody(request.body);
      const row = await repo.update(request.params.sheet, request.params.id, body);
      if (!row) return reply.code(404).send({ error: 'Not found' });
      return reply.send({ data: row });
    }
  );

  // DELETE /:sheet/:id
  fastify.delete<{ Params: Required<SheetParams> }>(
    '/:sheet/:id',
    async (request: FastifyRequest<{ Params: Required<SheetParams> }>, reply: FastifyReply) => {
      const deleted = await repo.delete(request.params.sheet, request.params.id);
      if (!deleted) return reply.code(404).send({ error: 'Not found' });
      return reply.send({ message: 'Deleted' });
    }
  );
}
