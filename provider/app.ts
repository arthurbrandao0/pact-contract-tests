// Provider: a tiny Products API.
import express from 'express';
import { products } from './data';

// Set BREAK_CONTRACT=true to rename "price" to "cost" and see the contract test fail.
const breakContract = process.env.BREAK_CONTRACT === 'true';

function toResponse(product: (typeof products)[number]) {
  if (breakContract) {
    const { price, ...rest } = product;
    return { ...rest, cost: price };
  }
  return product;
}

export const app = express();

app.get('/products', (_req, res) => {
  res.json(products.map(toResponse));
});

app.get('/products/:id', (req, res) => {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) {
    res.status(404).json({ message: 'Product not found' });
    return;
  }
  res.json(toResponse(product));
});
