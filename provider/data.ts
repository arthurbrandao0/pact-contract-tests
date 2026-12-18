// In-memory data for the Products API. Tests reset it through "provider states".
export type Product = { id: number; name: string; price: number; inStock: boolean };

const initialProducts: Product[] = [
  { id: 1, name: 'Mechanical Keyboard', price: 99.9, inStock: true },
  { id: 2, name: 'Wireless Mouse', price: 49.5, inStock: false },
];

export let products: Product[] = structuredClone(initialProducts);

export function resetProducts() {
  products = structuredClone(initialProducts);
}

export function removeAllProducts() {
  products = [];
}
