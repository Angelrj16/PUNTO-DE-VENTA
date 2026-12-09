import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}


const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

beforeEach(async () => {
  await pool.query('TRUNCATE products RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await pool.end();
});

describe('API /api/products', () => {
  it('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('crea un producto y lo devuelve en la lista', async () => {
    const created = await request(app).post('/api/products').send({
      barcode: '75010001',
      name: 'Coca Cola 600ml',
      price: 1.5,
      stock: 50,
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      id: 1,
      barcode: '75010001',
      name: 'Coca Cola 600ml',
      price: 1.5,
      stock: 50,
    });

    const list = await request(app).get('/api/products');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it('rechaza un producto con precio inválido con 400', async () => {
    const res = await request(app).post('/api/products').send({
      barcode: '75010002',
      name: 'Agua',
      price: -5,
      stock: 10,
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos no válidos');
  });

  it('edita un producto existente', async () => {
    await request(app).post('/api/products').send({
      barcode: '75010003',
      name: 'Galletas',
      price: 2.0,
      stock: 20,
    });
    const res = await request(app).put('/api/products/1').send({
      barcode: '75010003',
      name: 'Galletas Oreo',
      price: 2.5,
      stock: 25,
    });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'Galletas Oreo', price: 2.5, stock: 25 });
  });

  it('elimina un producto y luego responde 404', async () => {
    await request(app).post('/api/products').send({
      barcode: '75010004',
      name: 'Temporal',
      price: 1.0,
      stock: 5,
    });
    expect((await request(app).delete('/api/products/1')).status).toBe(204);
    expect((await request(app).get('/api/products/1')).status).toBe(404);
  });

  it('no permite inyección SQL en el nombre: se guarda como texto', async () => {
    const malicious = "Coca'); DROP TABLE products; --";
    const res = await request(app).post('/api/products').send({
      barcode: '75010005',
      name: malicious,
      price: 1.5,
      stock: 10,
    });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe(malicious);
    expect((await request(app).get('/api/products')).body).toHaveLength(1);
  });
});
