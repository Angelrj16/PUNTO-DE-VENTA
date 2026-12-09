import type { Pool } from '../shared/db.ts';
import type { Product, ProductInput } from './product.model.ts';

type ProductRow = {
  id: number;
  barcode: string;
  name: string;
  price: string | number;
  stock: number;
  details: string;
  image_url: string;
  created_at: Date;
};

const COLUMNS = 'id, barcode, name, price, stock, details, image_url, created_at';

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    barcode: row.barcode,
    name: row.name,
    price: Number(row.price),
    stock: row.stock,
    details: row.details,
    imageUrl: row.image_url,
    createdAt: row.created_at.toISOString(),
  };
}

export function createProductRepository(pool: Pool) {
  return {
    async list(): Promise<Product[]> {
      const { rows } = await pool.query<ProductRow>(
        `SELECT ${COLUMNS} FROM products ORDER BY id DESC LIMIT 500`,
      );
      return rows.map(toProduct);
    },

    async findById(id: number): Promise<Product | null> {
      const { rows } = await pool.query<ProductRow>(
        `SELECT ${COLUMNS} FROM products WHERE id = $1`,
        [id],
      );
      const row = rows[0];
      return row ? toProduct(row) : null;
    },

    async findByBarcode(barcode: string): Promise<Product | null> {
      const { rows } = await pool.query<ProductRow>(
        `SELECT ${COLUMNS} FROM products WHERE barcode = $1`,
        [barcode],
      );
      const row = rows[0];
      return row ? toProduct(row) : null;
    },

    async create(input: ProductInput): Promise<Product> {
      const { rows } = await pool.query<ProductRow>(
        `INSERT INTO products (barcode, name, price, stock, details, image_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNS}`,
        [input.barcode, input.name, input.price, input.stock, input.details, input.imageUrl],
      );
      return toProduct(rows[0]!);
    },

    async update(id: number, input: ProductInput): Promise<Product | null> {
      const { rows } = await pool.query<ProductRow>(
        `UPDATE products SET barcode = $2, name = $3, price = $4, stock = $5, details = $6, image_url = $7 WHERE id = $1 RETURNING ${COLUMNS}`,
        [id, input.barcode, input.name, input.price, input.stock, input.details, input.imageUrl],
      );
      const row = rows[0];
      return row ? toProduct(row) : null;
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM products WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export type ProductRepository = ReturnType<typeof createProductRepository>;

