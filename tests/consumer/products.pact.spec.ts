// Consumer test: describes what the Orders app expects from the Products API
// and writes it to pacts/OrdersApp-ProductsAPI.json (the contract).
import { test, expect } from '@playwright/test';
import { MatchersV3, PactV3 } from '@pact-foundation/pact';
import path from 'node:path';
import { ProductsClient } from '../../consumer/productsClient';

const { like, eachLike, integer, decimal, string, boolean } = MatchersV3;

const provider = new PactV3({
  consumer: 'OrdersApp',
  provider: 'ProductsAPI',
  dir: path.resolve('pacts'),
});

// The shape the consumer needs. Matchers check types, not exact values.
const productShape = {
  id: integer(1),
  name: string('Mechanical Keyboard'),
  price: decimal(99.9),
  inStock: boolean(true),
};

test.describe.configure({ mode: 'serial' });

test('get a product that exists', async () => {
  provider
    .given('product 1 exists')
    .uponReceiving('a request for product 1')
    .withRequest({ method: 'GET', path: '/products/1' })
    .willRespondWith({ status: 200, body: like(productShape) });

  await provider.executeTest(async (mockServer) => {
    const client = new ProductsClient(mockServer.url);

    const product = await client.getProduct(1);

    expect(product).toEqual({ id: 1, name: 'Mechanical Keyboard', price: 99.9, inStock: true });
  });
});

test('get a product that does not exist', async () => {
  provider
    .given('product 99 does not exist')
    .uponReceiving('a request for product 99')
    .withRequest({ method: 'GET', path: '/products/99' })
    .willRespondWith({ status: 404 });

  await provider.executeTest(async (mockServer) => {
    const client = new ProductsClient(mockServer.url);

    expect(await client.getProduct(99)).toBeNull();
    expect(await client.getPriceLabel(99)).toBe('Unavailable');
  });
});

test('list products', async () => {
  provider
    .given('products exist')
    .uponReceiving('a request for all products')
    .withRequest({ method: 'GET', path: '/products' })
    .willRespondWith({ status: 200, body: eachLike(productShape) });

  await provider.executeTest(async (mockServer) => {
    const client = new ProductsClient(mockServer.url);

    const products = await client.listProducts();

    expect(products.length).toBeGreaterThan(0);
    expect(products[0]).toHaveProperty('price');
  });
});
