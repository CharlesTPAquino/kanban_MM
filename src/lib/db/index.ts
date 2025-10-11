import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema';
import { existsSync, mkdirSync } from 'fs';
import { dirname } from 'path';

// Caminho para o banco de dados SQLite
const dbPath = process.env.DATABASE_URL || './kanban.db';

// Remove o prefixo 'file:' se presente
const cleanDbPath = dbPath.startsWith('file:') ? dbPath.substring(5) : dbPath;

// Garante que o diretório existe
function ensureDatabaseDirectory() {
  const dbDir = dirname(cleanDbPath);
  if (!existsSync(dbDir)) {
    mkdirSync(dbDir, { recursive: true });
    console.log(`[DB] Created directory: ${dbDir}`);
  }
}

// Cria conexão com o banco de dados
let db: ReturnType<typeof drizzle>;
let sqlite: Database;

try {
  // Garante que o diretório existe
  ensureDatabaseDirectory();

  console.log(`[DB] Connecting to SQLite at: ${cleanDbPath}`);
  sqlite = new Database(cleanDbPath, {
    verbose: process.env.NODE_ENV === 'development' ? console.log : undefined,
  });

  // Configurar encoding UTF-8 no SQLite
  sqlite.pragma('encoding = "UTF-8"');
  sqlite.pragma('foreign_keys = ON');

  db = drizzle(sqlite, { schema });
  console.log('Database connection established');
} catch (error) {
  console.error('Failed to create database connection:', error);
  throw error;
}

// Função para inicializar o banco de dados
async function initializeDatabase() {
  try {
    // Criar tabela usando raw SQL com o cliente SQLite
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

    // Criar índices
    sqlite.exec('CREATE INDEX IF NOT EXISTS idx_products_status ON products(status)');
    sqlite.exec('CREATE INDEX IF NOT EXISTS idx_products_expiry_date ON products(expiry_date)');

    console.log('Banco de dados inicializado com sucesso!');
    return true;
  } catch (error) {
    console.error('Erro ao inicializar o banco de dados:', error);
    throw error;
  }
}

// Testar conexão
async function testConnection() {
  try {
    await initializeDatabase();
    console.log('✅ Database connection test successful');
  } catch (error) {
    console.error('❌ Database connection test failed:', error);
    throw error;
  }
}

export { db, sqlite, initializeDatabase, testConnection };
export default db;
