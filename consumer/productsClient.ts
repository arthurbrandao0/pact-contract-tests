// Consumer: the code an Orders front end uses to call the Products API.
export type Product = { id: number; name: string; price: number; inStock: boolean };

export class ProductsClient {
  constructor(private baseUrl: string) {}

  async getProduct(id: number): Promise<Product | null> {
    const response = await fetch(`${this.baseUrl}/products/${id}`);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Unexpected status ${response.status}`);
    return response.json();
  }

  async listProducts(): Promise<Product[]> {
    const response = await fetch(`${this.baseUrl}/products`);
    if (!response.ok) throw new Error(`Unexpected status ${response.status}`);
    return response.json();
  }

  // Business rule on the consumer side: price shown to the customer.
  async getPriceLabel(id: number): Promise<string> {
    const product = await this.getProduct(id);
    if (!product) return 'Unavailable';
    return `$${product.price.toFixed(2)}`;
  }
}
