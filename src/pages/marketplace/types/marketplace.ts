
export interface MarketplaceItem {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  status: string | null;
  created_at: string | null;
  image_url?: string | null;
}
