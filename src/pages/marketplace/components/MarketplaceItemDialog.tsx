
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";

interface MarketplaceItem {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  status: string | null;
  created_at: string | null;
  image_url?: string | null;
}

interface MarketplaceItemDialogProps {
  item: MarketplaceItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const MarketplaceItemDialog = ({
  item,
  isOpen,
  onClose,
}: MarketplaceItemDialogProps) => {
  if (!item) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{item.name}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6">
          {item.image_url && (
            <div className="relative aspect-video">
              <img
                src={item.image_url}
                alt={item.name}
                className="rounded-lg object-cover w-full h-full"
              />
            </div>
          )}
          <div className="space-y-4">
            <p className="text-gray-600">{item.description}</p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">${item.price?.toFixed(2)}</p>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  item.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {item.status}
                </span>
              </div>
              <Button>
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
