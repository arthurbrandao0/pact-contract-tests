// Provider test: starts the real Products API and replays every interaction
// from the contract against it. If the API changes in a way the consumer
// does not expect, this test fails.
import { test } from '@playwright/test';
import { Verifier } from '@pact-foundation/pact';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { app } from '../../provider/app';
import { removeAllProducts, resetProducts } from '../../provider/data';

let server: Server;
let baseUrl: string;

test.beforeAll(async () => {
  server = app.listen(0); // any free port
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`;
});

test.afterAll(() => {
  server.close();
});

test('Products API honours the OrdersApp contract', async () => {
  test.setTimeout(60_000);

  await new Verifier({
    provider: 'ProductsAPI',
    providerBaseUrl: baseUrl,
    pactUrls: [path.resolve('pacts/OrdersApp-ProductsAPI.json')],
    // Each "given(...)" in the consumer test maps to one of these setups.
    stateHandlers: {
      'product 1 exists': async () => resetProducts(),
      'products exist': async () => resetProducts(),
      'product 99 does not exist': async () => resetProducts(),
      'no products exist': async () => removeAllProducts(),
    },
  }).verifyProvider();
});
