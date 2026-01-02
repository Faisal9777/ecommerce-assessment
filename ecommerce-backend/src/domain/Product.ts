export class Product {
  constructor(
    public readonly id: string,
    public readonly sku: string,
    public name: string,
    public description: string | null,
    public price: number, // cents
    public stock: number,
    public status: 'ACTIVE' | 'INACTIVE',
    public categoryId?: string | null,
  ) {}
}
