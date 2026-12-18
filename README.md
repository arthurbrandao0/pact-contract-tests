# Pact Contract Tests

[![Contract tests](https://github.com/arthurbrandao0/pact-contract-tests/actions/workflows/tests.yml/badge.svg)](https://github.com/arthurbrandao0/pact-contract-tests/actions/workflows/tests.yml)

Consumer-driven **contract testing with [Pact](https://docs.pact.io) and TypeScript**, plus a schema validation example with **Zod and Playwright**.

Two tiny services show the idea:

| Service | Role | Code |
|---------|------|------|
| **OrdersApp** | Consumer: calls the Products API to show products and prices | [`consumer/productsClient.ts`](consumer/productsClient.ts) |
| **ProductsAPI** | Provider: `GET /products` and `GET /products/:id` | [`provider/app.ts`](provider/app.ts) |

## How it works

```
1. Consumer test                    2. Contract                      3. Provider test
OrdersApp + Pact mock server  --->  pacts/OrdersApp-ProductsAPI.json  --->  real ProductsAPI
"I need GET /products/1 to                                            replays each request and
 return id, name, price, inStock"                                     checks the real responses
```

1. **Consumer test** ([`tests/consumer`](tests/consumer/products.pact.spec.ts)): the Orders client calls a Pact mock server. Pact records what the consumer sends and what it expects back, and writes the **contract** (a JSON pact file).
2. **Provider test** ([`tests/provider`](tests/provider/products.verify.spec.ts)): starts the real Products API and replays every interaction from the contract. *Provider states* (`given('product 1 exists')`) prepare the data for each one.
3. If the provider changes something the consumer relies on (renames a field, changes a status code), the provider test fails **before** anything is deployed.

## Seeing a broken contract

The CI has a second job, `broken-contract-demo`. It runs the provider with `BREAK_CONTRACT=true`, which renames `price` to `cost`, and the job only passes if Pact **catches the break**. The job log shows which interactions failed and that the `price` field the consumer needs is missing.

Try it locally:

```bash
npm run test:consumer          # generate the contract
npm run demo:broken-contract   # provider verification fails, as expected
```

## Contract tests vs other tests

| | Contract test | Schema validation | E2E test |
|---|---|---|---|
| **Answers** | Does the provider still give each consumer what it uses? | Does the response have the right shape? | Does the whole flow work for the user? |
| **Needs** | Both sides in your control (or a shared broker) | Only the API | Everything deployed |
| **Speed** | Seconds, no environment | Seconds | Minutes, needs an environment |
| **Catches** | Breaking changes between services | Wrong types, missing fields | Integration and UI problems |
| **Best for** | Microservices owned by different teams | Third-party or public APIs | A few critical user journeys |

Contract tests do not replace E2E tests. They let you keep **fewer** E2E tests, because the integration between services is already checked on every build.

## Bonus: schema validation

[`tests/schema`](tests/schema/products.schema.spec.ts) calls the running API with Playwright's `request` fixture and validates the response with a **Zod** schema. This is useful when you do not control the consumer, or for a quick check of a public API.

## Project structure

```
.
├── consumer/productsClient.ts     # OrdersApp code that calls the API
├── provider/
│   ├── app.ts                     # ProductsAPI (Express)
│   ├── data.ts                    # in-memory data + reset helpers for provider states
│   └── server.ts                  # starts the API on port 3001
├── tests/
│   ├── consumer/                  # Pact consumer tests (write the contract)
│   ├── provider/                  # Pact provider verification
│   └── schema/                    # Zod schema tests with Playwright
├── playwright.config.ts           # projects: consumer -> provider, schema
└── .github/workflows/tests.yml    # tests + broken-contract demo
```

## How to run

Requirements: Node.js 20+.

```bash
npm install

npm test                 # consumer, then provider, then schema tests
npm run test:consumer
npm run test:provider
npm run test:schema
npm run start:provider   # run the API on http://localhost:3001
```

The contract is written to `pacts/` and uploaded as a CI artifact. In a real setup it would be published to a **Pact Broker** (or PactFlow) so each team verifies against the latest contracts, and `can-i-deploy` blocks a release that would break a consumer.
