import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Product {
  id: string;
  name: string;
  description?: string;
  price?: number;
  category: string;
  is_active: boolean;
  status?: 'active' | 'inactive';
  whatsapp_enabled?: boolean;
  created_at: string;
  updated_at: string;
}

interface CreateProductData {
  name: string;
  description?: string;
  price?: number;
  category: string;
  status: 'active' | 'inactive';
  whatsapp_enabled: boolean;
}

export const useProductCatalog = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch products');
    }
  }, []);

  const createProduct = useCallback(async (productData: CreateProductData) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .insert([productData])
        .select()
        .single();

      if (error) throw error;

      setProducts(prev => [data, ...prev]);
      return data;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  }, []);

  const updateProduct = useCallback(async (productId: string, updates: Partial<CreateProductData>) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', productId)
        .select()
        .single();

      if (error) throw error;

      setProducts(prev => 
        prev.map(product => 
          product.id === productId ? { ...product, ...data } : product
        )
      );
      return data;
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  }, []);

  const deleteProduct = useCallback(async (productId: string) => {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) throw error;

      setProducts(prev => prev.filter(product => product.id !== productId));
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  }, []);

  const toggleWhatsAppEnabled = useCallback(async (productId: string, enabled: boolean) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ 
          whatsapp_enabled: enabled,
          updated_at: new Date().toISOString()
        })
        .eq('id', productId);

      if (error) throw error;

      setProducts(prev => 
        prev.map(product => 
          product.id === productId 
            ? { ...product, whatsapp_enabled: enabled }
            : product
        )
      );

      toast.success(`Product ${enabled ? 'enabled' : 'disabled'} for WhatsApp`);
    } catch (error) {
      console.error('Error toggling WhatsApp status:', error);
      toast.error('Failed to update WhatsApp status');
    }
  }, []);

  const getActiveProducts = useCallback(() => {
    return products.filter(product => 
      (product.status === 'active' || product.is_active) && product.whatsapp_enabled
    );
  }, [products]);

  const getProductsByCategory = useCallback((category: string) => {
    return products.filter(product => 
      product.category === category && 
      (product.status === 'active' || product.is_active) && 
      product.whatsapp_enabled
    );
  }, [products]);

  useEffect(() => {
    const loadProducts = async () => {
      setIsLoading(true);
      await fetchProducts();
      setIsLoading(false);
    };

    loadProducts();

    // Set up real-time subscription
    const subscription = supabase
      .channel('products_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'products'
      }, () => {
        fetchProducts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [fetchProducts]);

  return {
    products,
    isLoading,
    error,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleWhatsAppEnabled,
    getActiveProducts,
    getProductsByCategory,
    refreshProducts: fetchProducts
  };
};