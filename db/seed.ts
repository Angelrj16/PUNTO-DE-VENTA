import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL = 10_000;
const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');
  await client.query(
    'TRUNCATE inventory_logs, sale_items, sales, products, customers, tasks RESTART IDENTITY CASCADE',
  );
  await client.query(
    `INSERT INTO customers (name, phone, document)
     SELECT 'Cliente ' || n,
            '0414-' || lpad(n::text, 7, '0'),
            'V-' || (10000000 + n)
     FROM generate_series(1, 50) AS n`,
  );
  await client.query(
    `INSERT INTO products (barcode, name, price, stock, details, image_url, created_at)
     SELECT 'RF-' || lpad(to_hex(n), 6, '0'),
            'Producto RAFA #' || n,
            round(((n % 50) + 1.50)::numeric, 2),
            (n % 100) + 1,
            'Detalle del producto de prueba ' || n,
            '',
            now() - (n || ' minutes')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL],
  );
  await client.query(
    `INSERT INTO tasks (title, done, created_at)
     SELECT 'Tarea de prueba ' || n,
            n % 3 = 0,
            now() - (n || ' minutes')::interval
     FROM generate_series(1, 20) AS n`,
  );
  await client.query('COMMIT');
  console.log(`Listo: ${TOTAL.toLocaleString('es-VE')} productos de prueba insertados.`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
