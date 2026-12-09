import { request } from '../shared/http-client.ts';
import type { Product, ProductInput } from './product.model.ts';

export const productApi = {
  async list(): Promise<Product[]> {
    return request<Product[]>('/products');
  },
  async getById(id: number): Promise<Product> {
    return request<Product>(`/products/${id}`);
  },
  async create(input: ProductInput): Promise<Product> {
    return request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  async update(id: number, input: ProductInput): Promise<Product> {
    return request<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  },
  async remove(id: number): Promise<void> {
    await request<void>(`/products/${id}`, {
      method: 'DELETE',
    });
  },
};

