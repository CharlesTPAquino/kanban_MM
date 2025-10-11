import type { APIRoute } from 'astro';
import { initializeDatabase } from '../../../lib/db';
import { ProductService } from '../../../lib/services/product.service';
import { z } from 'zod';

// Torna esta rota server-rendered (não pré-renderizada)
export const prerender = false;

function json(data: any, init: number | ResponseInit = 200) {
  const status = typeof init === 'number' ? init : init?.status ?? 200;
  const headers = new Headers(typeof init === 'number' ? {} : init.headers);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(data), { status, headers });
}

export const GET: APIRoute = async ({ params }) => {
  await initializeDatabase();
  const id = params.id as string;
  const product = await (await import('../../../lib/repositories/product.repository')).ProductRepository.findById(id);
  if (!product) return json({ error: 'Produto não encontrado' }, 404);
  return json({ product });
};

export const PUT: APIRoute = async ({ params, request }) => {
  await initializeDatabase();
  const id = params.id as string;
  try {
    const body = await request.json();

    const schema = z.object({
      name: z.string().min(1).optional(),
      batch: z.string().min(1).optional(),
      quantity: z.coerce.number().finite().nonnegative().optional(),
      expiryDate: z.union([z.string(), z.number(), z.date()]).optional(),
      op: z.string().optional().nullable(),
      manufactureDate: z.union([z.string(), z.number(), z.date()]).optional().nullable(),
      information: z.string().optional().nullable(),
      notes: z.string().optional().nullable(),
      status: z.enum(['active','expired','expiring_soon']).optional(),
    });

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return json({ error: 'Validação falhou', issues: parsed.error.flatten() }, 400);
    }

    const v = parsed.data as any;
    const toDate = (val: any) => val == null ? undefined : (val instanceof Date ? val : new Date(val));
    const updates = {
      name: v.name,
      op: v.op,
      batch: v.batch,
      quantity: v.quantity,
      manufactureDate: toDate(v.manufactureDate),
      expiryDate: toDate(v.expiryDate),
      information: v.information,
      notes: v.notes,
      status: v.status,
    } as any;

    const result = await ProductService.updateProduct(id, updates);
    if (!result.success) return json({ error: result.error }, 400);
    return json({ product: result.product });
  } catch (e) {
    return json({ error: 'JSON inválido' }, 400);
  }
};

export const DELETE: APIRoute = async ({ params }) => {
  await initializeDatabase();
  const id = params.id as string;
  const success = await (await import('../../../lib/repositories/product.repository')).ProductRepository.delete(id);
  if (!success) return json({ error: 'Produto não encontrado' }, 404);
  return json({ ok: true });
};
