import { FastifyRequest, FastifyReply } from 'fastify';
import { config } from '../config/env';

export async function authMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const key = request.headers['x-api-key'];
  if (!key || key !== config.apiKey) {
    reply.code(401).send({ error: 'Unauthorized', message: 'Invalid or missing x-api-key header' });
  }
}
