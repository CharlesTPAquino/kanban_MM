declare module 'better-sqlite3' {
  class Database {
    constructor(filename: string | Buffer | Uint8Array | null, options?: Options);
    prepare(statement: string): Statement;
    exec(sql: string): this;
    pragma(sql: string, simplify?: boolean): any;
    checkpoint(databaseName?: string): this;
    register(fn: (...params: any[]) => any, options?: { name?: string; varargs?: boolean; }): this;
    loadExtension(path: string): this;
    close(): this;
    defaultSafeIntegers(toggleState?: boolean): this;
    unsafeMode(toggleState?: boolean): this;
    memory: boolean;
    readonly: boolean;
    name: string;
    open: boolean;
    inTransaction: boolean;
  }

  interface Statement {
    run(...params: any[]): RunResult;
    get(...params: any[]): any;
    all(...params: any[]): any[];
    iterate(...params: any[]): IterableIterator<any>;
    pluck(toggleState?: boolean): this;
    bind(...params: any[]): this;
    safeIntegers(toggleState?: boolean): this;
    expand(toggleState?: boolean): this;
    raw(toggleState?: boolean): this;
    columns(): ColumnDefinition[];
    readonly source: string;
    readonly returnsData: boolean;
    readonly database: Database;
  }

  interface RunResult {
    changes: number;
    lastInsertRowid: number | bigint | null;
  }

  interface ColumnDefinition {
    name: string;
    column: string | null;
    table: string | null;
    database: string | null;
    type: string | null;
  }

  interface Options {
    memory?: boolean;
    readonly?: boolean;
    fileMustExist?: boolean;
    timeout?: number;
    verbose?: ((message: any, ...args: any[]) => void) | null;
  }

  export default Database;
  export { Statement, RunResult, ColumnDefinition, Options };
}
