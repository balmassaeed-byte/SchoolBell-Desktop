declare module 'sql.js/dist/sql-wasm-inline.js' {
  import type { SqlJsStatic, Config } from 'sql.js';
  const initSqlJs: (config?: Config) => Promise<SqlJsStatic>;
  export default initSqlJs;
}
