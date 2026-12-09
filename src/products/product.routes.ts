import { Router } from 'express';
import { z } from 'zod';
import { ProductInput } from './product.model.ts';
import type { ProductRepository } from './product.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createProductRouter(products: ProductRepository): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await products.list());
  });

  router.get('/:id', async (req, res) => {
    const product = await products.findById(IdParam.parse(req.params.id));
    if (!product) {
      res.status(404).json({ error: 'Producto no encontrado' });
      return;
    }
    res.json(product);
  });

  router.post('/', async (req, res) => {
    const input = ProductInput.parse(req.body);
    const existing = await products.findByBarcode(input.barcode);
    if (existing) {
      res.status(400).json({ error: 'Ya existe un producto con este código de barras' });
      return;
    }
    res.status(201).json(await products.create(input));
  });

  router.put('/:id', async (req, res) => {
    const id = IdParam.parse(req.params.id);
    const input = ProductInput.parse(req.body);
    const product = await products.update(id, input);
    if (!product) {
      res.status(404).json({ error: 'Producto no encontrado' });
      return;
    }
    res.json(product);
  });

  router.delete('/:id', async (req, res) => {
    const removed = await products.remove(IdParam.parse(req.params.id));
    res.status(removed ? 204 : 404).end();
  });

  return router;
}
