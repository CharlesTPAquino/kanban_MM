#!/usr/bin/env node
import { initializeDatabase } from '../src/lib/db';

async function main() {
  try {
    console.log('Inicializando banco de dados...');
    await initializeDatabase();
    console.log('✅ Banco de dados inicializado com sucesso!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao inicializar o banco de dados:', error);
    process.exit(1);
  }
}

main();
