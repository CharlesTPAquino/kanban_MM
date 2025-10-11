import { eq, or, sql, gte, lte, and } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import { sqliteTable, integer, text, real } from 'drizzle-orm/sqlite-core';
import { existsSync, mkdirSync } from 'fs';
import { dirname } from 'path';

function generateUUID$1() {
  return crypto.randomUUID();
}
const products = sqliteTable("products", {
  id: text("id").primaryKey().$defaultFn(() => generateUUID$1()),
  name: text("name").notNull(),
  op: text("op"),
  batch: text("batch").notNull().unique(),
  quantity: real("quantity").notNull(),
  manufactureDate: integer("manufacture_date", { mode: "timestamp_ms" }),
  expiryDate: integer("expiry_date", { mode: "timestamp_ms" }).notNull(),
  information: text("information"),
  notes: text("notes"),
  status: text("status", {
    enum: ["active", "expired", "expiring_soon"]
  }).notNull().default("active"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => /* @__PURE__ */ new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).$onUpdateFn(() => /* @__PURE__ */ new Date()).notNull().$defaultFn(() => /* @__PURE__ */ new Date())
});

const schema = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  products
}, Symbol.toStringTag, { value: 'Module' }));

const dbPath = process.env.DATABASE_URL || "./kanban.db";
const cleanDbPath = dbPath.startsWith("file:") ? dbPath.substring(5) : dbPath;
function ensureDatabaseDirectory() {
  const dbDir = dirname(cleanDbPath);
  if (!existsSync(dbDir)) {
    mkdirSync(dbDir, { recursive: true });
    console.log(`[DB] Created directory: ${dbDir}`);
  }
}
let db;
let sqlite;
try {
  ensureDatabaseDirectory();
  console.log(`[DB] Connecting to SQLite at: ${cleanDbPath}`);
  sqlite = new Database(cleanDbPath, {
    verbose: process.env.NODE_ENV === "development" ? console.log : void 0
  });
  sqlite.pragma('encoding = "UTF-8"');
  sqlite.pragma("foreign_keys = ON");
  db = drizzle(sqlite, { schema });
  console.log("Database connection established");
} catch (error) {
  console.error("Failed to create database connection:", error);
  throw error;
}
async function initializeDatabase() {
  try {
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        op TEXT,
        batch TEXT NOT NULL UNIQUE,
        quantity REAL NOT NULL,
        manufacture_date INTEGER,
        expiry_date INTEGER NOT NULL,
        information TEXT,
        notes TEXT,
        status TEXT DEFAULT 'active',
        created_at INTEGER DEFAULT (strftime('%s','now')*1000),
        updated_at INTEGER DEFAULT (strftime('%s','now')*1000)
      )
    `);
    sqlite.exec("CREATE INDEX IF NOT EXISTS idx_products_status ON products(status)");
    sqlite.exec("CREATE INDEX IF NOT EXISTS idx_products_expiry_date ON products(expiry_date)");
    console.log("Banco de dados inicializado com sucesso!");
    return true;
  } catch (error) {
    console.error("Erro ao inicializar o banco de dados:", error);
    throw error;
  }
}

function generateUUID() {
  return crypto.randomUUID();
}
class ProductRepository {
  // Criar um novo produto
  static async create(product) {
    const [newProduct] = await db.insert(products).values({
      ...product,
      id: generateUUID()
    }).returning();
    return newProduct;
  }
  // Buscar produto por ID
  static async findById(id) {
    const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return result[0];
  }
  // Buscar produto por lote
  static async findByBatch(batch) {
    const result = await db.select().from(products).where(eq(products.batch, batch)).limit(1);
    return result[0];
  }
  // Listar todos os produtos
  static async findAll(filters) {
    let conditions = [];
    if (filters?.status) {
      conditions.push(eq(products.status, filters.status));
    }
    if (filters?.search) {
      const searchTerm = `%${filters.search}%`;
      conditions.push(
        or(
          sql`LOWER(${products.name}) LIKE LOWER(${searchTerm})`,
          sql`LOWER(${products.batch}) LIKE LOWER(${searchTerm})`,
          sql`LOWER(${products.op}) LIKE LOWER(${searchTerm})`
        )
      );
    }
    if (filters?.startDate) {
      conditions.push(gte(products.expiryDate, new Date(filters.startDate)));
    }
    if (filters?.endDate) {
      conditions.push(lte(products.expiryDate, new Date(filters.endDate)));
    }
    const whereClause = conditions.length > 0 ? and(...conditions) : void 0;
    const result = await db.select().from(products).where(whereClause).orderBy(products.expiryDate);
    return result;
  }
  // Listar produtos com paginação no banco (COUNT + LIMIT/OFFSET)
  static async findAllWithPagination(filters, page, limit) {
    let conditions = [];
    if (filters?.status) {
      conditions.push(eq(products.status, filters.status));
    }
    if (filters?.search) {
      const searchTerm = `%${filters.search}%`;
      conditions.push(
        or(
          sql`LOWER(${products.name}) LIKE LOWER(${searchTerm})`,
          sql`LOWER(${products.batch}) LIKE LOWER(${searchTerm})`,
          sql`LOWER(${products.op}) LIKE LOWER(${searchTerm})`
        )
      );
    }
    if (filters?.startDate) {
      conditions.push(gte(products.expiryDate, new Date(filters.startDate)));
    }
    if (filters?.endDate) {
      conditions.push(lte(products.expiryDate, new Date(filters.endDate)));
    }
    const whereClause = conditions.length > 0 ? and(...conditions) : void 0;
    const [{ count }] = await db.select({ count: sql`count(*)` }).from(products).where(whereClause);
    const items = await db.select().from(products).where(whereClause).orderBy(products.expiryDate).limit(limit).offset((page - 1) * limit);
    return { items, total: count ?? 0 };
  }
  // Atualizar um produto
  static async update(id, updates) {
    const [updatedProduct] = await db.update(products).set({
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq(products.id, id)).returning();
    return updatedProduct;
  }
  // Deletar um produto
  static async delete(id) {
    const result = await db.delete(products).where(eq(products.id, id));
    return result.changes > 0;
  }
  // Atualizar status dos produtos baseado na data de validade
  static async updateProductStatuses() {
    const now = /* @__PURE__ */ new Date();
    const sevenDaysFromNow = /* @__PURE__ */ new Date();
    sevenDaysFromNow.setDate(now.getDate() + 7);
    await db.update(products).set({
      status: "expired",
      updatedAt: /* @__PURE__ */ new Date()
    }).where(
      and(
        eq(products.status, "active"),
        lte(products.expiryDate, now)
      )
    );
    await db.update(products).set({
      status: "expiring_soon",
      updatedAt: /* @__PURE__ */ new Date()
    }).where(
      and(
        eq(products.status, "active"),
        gte(products.expiryDate, now),
        lte(products.expiryDate, sevenDaysFromNow)
      )
    );
  }
  // Obter estatísticas
  static async getStats() {
    const now = /* @__PURE__ */ new Date();
    const sevenDaysFromNow = /* @__PURE__ */ new Date();
    sevenDaysFromNow.setDate(now.getDate() + 7);
    await this.updateProductStatuses();
    const stats = await db.transaction(async (tx) => {
      const [total] = await tx.select({
        count: sql`count(*)`,
        sum: sql`sum(quantity)`
      }).from(products);
      const [expired] = await tx.select({ count: sql`count(*)` }).from(products).where(eq(products.status, "expired"));
      const [expiringSoon] = await tx.select({ count: sql`count(*)` }).from(products).where(eq(products.status, "expiring_soon"));
      return {
        totalProducts: total?.count || 0,
        totalQuantity: total?.sum || 0,
        expiredProducts: expired?.count || 0,
        expiringSoonProducts: expiringSoon?.count || 0
      };
    });
    return stats;
  }
}

const product_repository = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  ProductRepository
}, Symbol.toStringTag, { value: 'Module' }));

export { ProductRepository as P, initializeDatabase as i, product_repository as p };
