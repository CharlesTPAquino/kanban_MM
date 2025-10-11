import { P as ProductRepository, i as initializeDatabase } from '../../../chunks/product.repository_CTf6nD80.mjs';
import { z } from 'zod';
export { renderers } from '../../../renderers.mjs';

class ProductService {
  // Cache simples em memória (ideal evoluir para um cache externo em produção)
  static cache = /* @__PURE__ */ new Map();
  static CACHE_TTL_MS = 6e4;
  // 60s de TTL
  static makeCacheKey(filters, page = 1, limit = 20) {
    return JSON.stringify({ f: filters ?? {}, p: page, l: limit });
  }
  static getFromCache(key) {
    const item = this.cache.get(key);
    if (!item) return void 0;
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return void 0;
    }
    return item.value;
  }
  static setCache(key, value) {
    this.cache.set(key, { expiresAt: Date.now() + this.CACHE_TTL_MS, value });
  }
  static invalidateCache() {
    this.cache.clear();
  }
  // Add a new product with proper type handling
  static async addProduct(productData) {
    try {
      const existingProduct = await ProductRepository.findByBatch(productData.batch);
      if (existingProduct) {
        return {
          success: false,
          error: "Já existe um produto com este lote"
        };
      }
      const now = /* @__PURE__ */ new Date();
      const fiveYearsAgo = /* @__PURE__ */ new Date();
      fiveYearsAgo.setFullYear(now.getFullYear() - 5);
      if (new Date(productData.expiryDate) < fiveYearsAgo) {
        return {
          success: false,
          error: "Data de validade muito antiga (máximo 5 anos atrás)"
        };
      }
      const manufactureDate = productData.manufactureDate ? new Date(productData.manufactureDate) : null;
      const expiryDate = new Date(productData.expiryDate);
      const product = await ProductRepository.create({
        ...productData,
        status: productData.status || "active",
        manufactureDate,
        expiryDate
      });
      await ProductRepository.updateProductStatuses();
      this.invalidateCache();
      return { success: true, product };
    } catch (error) {
      console.error("Erro ao adicionar produto:", error);
      return {
        success: false,
        error: "Erro ao adicionar produto"
      };
    }
  }
  // Atualizar um produto existente
  static async updateProduct(id, updates) {
    try {
      if (updates.batch) {
        const existingProduct = await ProductRepository.findByBatch(updates.batch);
        if (existingProduct && existingProduct.id !== id) {
          return {
            success: false,
            error: "Já existe outro produto com este lote"
          };
        }
      }
      const product = await ProductRepository.update(id, updates);
      if (!product) {
        return {
          success: false,
          error: "Produto não encontrado"
        };
      }
      await ProductRepository.updateProductStatuses();
      return { success: true, product };
    } catch (error) {
      console.error("Erro ao atualizar produto:", error);
      return {
        success: false,
        error: "Erro ao atualizar produto"
      };
    }
  }
  // Obter estatísticas
  static async getDashboardStats() {
    try {
      const stats = await ProductRepository.getStats();
      return {
        success: true,
        stats: {
          totalProducts: stats.totalProducts,
          totalWeight: stats.totalQuantity.toFixed(2),
          expiredProducts: stats.expiredProducts,
          expiringSoonProducts: stats.expiringSoonProducts
        }
      };
    } catch (error) {
      console.error("Erro ao obter estatísticas:", error);
      return {
        success: false,
        error: "Erro ao obter estatísticas"
      };
    }
  }
  // Listar produtos com filtros
  static async listProducts(filters) {
    try {
      const page = filters?.page ?? 1;
      const limit = filters?.limit ?? 20;
      const baseFilters = { status: filters?.status, search: filters?.search };
      const cacheKey = this.makeCacheKey(baseFilters, page, limit);
      const cached = this.getFromCache(cacheKey);
      if (cached) {
        return { success: true, products: cached.products, total: cached.total };
      }
      const { items, total } = await ProductRepository.findAllWithPagination(baseFilters, page, limit);
      this.setCache(cacheKey, { products: items, total });
      return { success: true, products: items, total };
    } catch (error) {
      console.error("Erro ao listar produtos:", error);
      return {
        success: false,
        error: "Erro ao listar produtos"
      };
    }
  }
  // Deletar um produto
  static async deleteProduct(id) {
    try {
      const success = await ProductRepository.delete(id);
      if (!success) {
        return {
          success: false,
          error: "Produto não encontrado"
        };
      }
      this.invalidateCache();
      return { success: true };
    } catch (error) {
      console.error("Erro ao deletar produto:", error);
      return {
        success: false,
        error: "Erro ao deletar produto"
      };
    }
  }
}

const prerender = false;
function json(data, init = 200) {
  const status = typeof init === "number" ? init : init?.status ?? 200;
  const headers = new Headers(typeof init === "number" ? {} : init.headers);
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(data), { status, headers });
}
const GET = async ({ params }) => {
  await initializeDatabase();
  const id = params.id;
  const product = await (await import('../../../chunks/product.repository_CTf6nD80.mjs').then(n => n.p)).ProductRepository.findById(id);
  if (!product) return json({ error: "Produto não encontrado" }, 404);
  return json({ product });
};
const PUT = async ({ params, request }) => {
  await initializeDatabase();
  const id = params.id;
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
      status: z.enum(["active", "expired", "expiring_soon"]).optional()
    });
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return json({ error: "Validação falhou", issues: parsed.error.flatten() }, 400);
    }
    const v = parsed.data;
    const toDate = (val) => val == null ? void 0 : val instanceof Date ? val : new Date(val);
    const updates = {
      name: v.name,
      op: v.op,
      batch: v.batch,
      quantity: v.quantity,
      manufactureDate: toDate(v.manufactureDate),
      expiryDate: toDate(v.expiryDate),
      information: v.information,
      notes: v.notes,
      status: v.status
    };
    const result = await ProductService.updateProduct(id, updates);
    if (!result.success) return json({ error: result.error }, 400);
    return json({ product: result.product });
  } catch (e) {
    return json({ error: "JSON inválido" }, 400);
  }
};
const DELETE = async ({ params }) => {
  await initializeDatabase();
  const id = params.id;
  const success = await (await import('../../../chunks/product.repository_CTf6nD80.mjs').then(n => n.p)).ProductRepository.delete(id);
  if (!success) return json({ error: "Produto não encontrado" }, 404);
  return json({ ok: true });
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  DELETE,
  GET,
  PUT,
  prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
