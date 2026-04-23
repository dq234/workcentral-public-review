import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import MarketplaceForm from "./MarketplaceForm";
import { toast } from "sonner";

interface MarketplaceItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  created_at: string;
}

export interface MarketplaceFormProps {
  isOpen: boolean;
  onClose: () => void;
  itemId?: string;
}

const MarketplaceList = () => {
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | undefined>(
    undefined
  );
  const navigate = useNavigate();

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    const { data, error } = await supabase
      .from("marketplace_items")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Error fetching marketplace items");
      return;
    }

    setItems(data || []);
  };

  const handleOpenForm = () => {
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedItemId(undefined);
    fetchItems();
  };

  const handleEditItem = (id: string) => {
    setSelectedItemId(id);
    setIsFormOpen(true);
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Marketplace</h1>
        <Button onClick={handleOpenForm}>
          <Plus className="h-4 w-4 mr-2" />
          Add Item
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-card rounded-lg shadow p-4 relative"
          >
            <img
              src={item.image_url || "https://via.placeholder.com/150"}
              alt={item.name}
              className="w-full h-32 object-cover rounded-md mb-2"
            />
            <h2 className="text-lg font-semibold">{item.name}</h2>
            <p className="text-muted-foreground text-sm">{item.description}</p>
            <div className="mt-2">
              <span className="text-black font-medium">${item.price}</span>
            </div>
            <Button
              variant="outline"
              className="absolute top-2 right-2"
              onClick={() => handleEditItem(item.id)}
            >
              Edit
            </Button>
          </div>
        ))}
      </div>

      <MarketplaceForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        itemId={selectedItemId}
      />
    </div>
  );
};

export default MarketplaceList;
