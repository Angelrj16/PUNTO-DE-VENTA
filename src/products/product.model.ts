import { z } from 'zod';

export const ProductInput = z.object({
  barcode: z.string().trim().min(4, 'Mínimo 4 caracteres').max(64),
  name: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  price: z.coerce.number().positive('El precio debe ser mayor a cero'),
  stock: z.coerce.number().int().nonnegative('El stock no puede ser negativo').default(0),
  details: z.string().trim().max(300).default(''),
  imageUrl: z.string().trim().default(''),
});

export type ProductInput = z.infer<typeof ProductInput>;

export type Product = {
  id: number;
  barcode: string;
  name: string;
  price: number;
  stock: number;
  details: string;
  imageUrl: string;
  createdAt: string;
};

