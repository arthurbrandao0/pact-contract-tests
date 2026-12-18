// The other approach: validate the real API response against a schema.
// Useful when you do not own the consumer, or for quick API checks.
import { test, expect } from '@playwright/test';
import { z } from 'zod';

const ProductSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  price: z.number().positive(),
  inStock: z.boolean(),
});

test('GET /products returns a list that matches the schema', async ({ request }) => {
  const response = await request.get('/products');

  expect(response.status()).toBe(200);
  const result = z.array(ProductSchema).safeParse(await response.json());
  expect(result.success, JSON.stringify(result.error?.issues)).toBe(true);
});

test('GET /products/1 returns a product that matches the schema', async ({ request }) => {
  const response = await request.get('/products/1');

  expect(response.status()).toBe(200);
  const result = ProductSchema.safeParse(await response.json());
  expect(result.success, JSON.stringify(result.error?.issues)).toBe(true);
});

test('GET /products/99 returns 404 with a message', async ({ request }) => {
  const response = await request.get('/products/99');

  expect(response.status()).toBe(404);
  expect(await response.json()).toEqual({ message: 'Product not found' });
});
