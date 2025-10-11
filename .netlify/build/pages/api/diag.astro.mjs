import Database from 'better-sqlite3';
import { existsSync } from 'fs';
import { join } from 'path';
export { renderers } from '../../renderers.mjs';

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}
const GET = async () => {
  try {
    const dbPath = join(process.cwd(), "kanban.db");
    if (!existsSync(dbPath)) {
      return json({
        ok: false,
        error: "Database file not found",
        database: "Not initialized"
      }, 404);
    }
    const sqlite = new Database(dbPath);
    const countResult = sqlite.prepare("SELECT COUNT(*) as count FROM products").get();
    const count = countResult?.count ?? 0;
    const lastResult = sqlite.prepare(`
      SELECT id, batch, created_at as createdAt
      FROM products
      ORDER BY created_at DESC
      LIMIT 3
    `).all();
    sqlite.close();
    return json({
      ok: true,
      database: "SQLite via better-sqlite3",
      products: count,
      sample: lastResult,
      performance: "OK",
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (e) {
    return json({
      ok: false,
      error: String(e?.message || e),
      stack: e?.stack
    }, 500);
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
