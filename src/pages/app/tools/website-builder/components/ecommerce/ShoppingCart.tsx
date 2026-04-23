import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, Plus, Minus, Trash2, CreditCard } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Cart, CartItem, Product } from '../../types/ecommerce';

interface ShoppingCartProps {
  websiteId: string;
  sessionId?: string;
  onCheckout?: (items: any[], paymentGateway?: 'paystack' | 'flutterwave') => void;
}

const ShoppingCartComponent: React.FC<ShoppingCartProps> = ({ 
  websiteId, 
  sessionId,
  onCheckout 
}) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    loadCart();
  }, [websiteId, sessionId]);

  const loadCart = async () => {
    try {
      const { data, error } = await supabase
        .from('ecommerce_carts')
        .select('*')
        .eq('website_id', websiteId)
        .eq('session_id', sessionId || '')
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;
      
      setCart(data as unknown as Cart);
    } catch (error) {
      console.error('Error loading cart:', error);
      toast.error('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product: Product, quantity: number = 1) => {
    try {
      setUpdating(product.id);
      
      let cartData = cart;
      
      if (!cartData) {
        // Create new cart
        const { data: newCart, error } = await supabase
          .from('ecommerce_carts')
          .insert({
            website_id: websiteId,
            session_id: sessionId,
            items: [],
            subtotal: 0,
            tax_amount: 0,
            shipping_amount: 0,
            total: 0,
            currency: 'USD'
          })
          .select()
          .single();

        if (error) throw error;
        cartData = newCart as unknown as Cart;
      }

      // Add or update item in cart
      const existingItems = cartData.items as CartItem[];
      const existingItemIndex = existingItems.findIndex(item => item.product_id === product.id);
      
      let updatedItems: CartItem[];
      if (existingItemIndex >= 0) {
        updatedItems = [...existingItems];
        updatedItems[existingItemIndex].quantity += quantity;
      } else {
        const newItem: CartItem = {
          id: crypto.randomUUID(),
          product_id: product.id,
          quantity,
          price: product.price,
          title: product.name,
          image: product.images[0] || undefined
        };
        updatedItems = [...existingItems, newItem];
      }

      // Calculate totals
      const subtotal = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const taxAmount = subtotal * 0.1; // 10% tax
      const total = subtotal + taxAmount;

      // Update cart
      const { data: updatedCart, error } = await supabase
        .from('ecommerce_carts')
        .update({
          items: updatedItems as any,
          subtotal,
          tax_amount: taxAmount,
          total
        })
        .eq('id', cartData.id)
        .select()
        .single();

      if (error) throw error;

      setCart(updatedCart as unknown as Cart);
      toast.success('Added to cart');
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add to cart');
    } finally {
      setUpdating(null);
    }
  };

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (!cart) return;

    try {
      setUpdating(itemId);

      const items = cart.items as CartItem[];
      const updatedItems = items.map(item => 
        item.id === itemId ? { ...item, quantity: Math.max(0, newQuantity) } : item
      ).filter(item => item.quantity > 0);

      const subtotal = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const taxAmount = subtotal * 0.1;
      const total = subtotal + taxAmount;

      const { data: updatedCart, error } = await supabase
        .from('ecommerce_carts')
        .update({
          items: updatedItems as any,
          subtotal,
          tax_amount: taxAmount,
          total
        })
        .eq('id', cart.id)
        .select()
        .single();

      if (error) throw error;

      setCart(updatedCart as unknown as Cart);
    } catch (error) {
      console.error('Error updating quantity:', error);
      toast.error('Failed to update quantity');
    } finally {
      setUpdating(null);
    }
  };

  const removeItem = (itemId: string) => {
    updateQuantity(itemId, 0);
  };

  const handleCheckout = () => {
    if (cart && onCheckout) {
      const items = (cart.items as CartItem[]).map(item => ({
        id: item.product_id,
        name: item.title,
        price: item.price,
        quantity: item.quantity,
        image: item.image
      }));
      onCheckout(items, 'paystack'); // Default to Paystack
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="text-muted-foreground">Loading cart...</div>
      </div>
    );
  }

  const items = (cart?.items as CartItem[]) || [];
  const isEmpty = items.length === 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5" />
          Shopping Cart ({items.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <div className="text-center py-8">
            <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Your cart is empty</h3>
            <p className="text-muted-foreground">
              Add some products to get started
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Cart Items */}
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-3 border rounded-lg">
                  {item.image && (
                    <img 
                      src={item.image} 
                      alt={item.title}
                      className="w-16 h-16 object-cover rounded"
                    />
                  )}
                  
                  <div className="flex-1">
                    <h4 className="font-medium">{item.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      ${item.price.toFixed(2)} each
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={updating === item.id}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    
                    <Input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 0)}
                      className="w-16 text-center"
                      min="0"
                      disabled={updating === item.id}
                    />
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={updating === item.id}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>

                  <div className="text-right">
                    <div className="font-medium">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(item.id)}
                      className="text-destructive hover:text-destructive"
                      disabled={updating === item.id}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            {/* Cart Summary */}
            {cart && (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${cart.subtotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Tax:</span>
                  <span>${cart.tax_amount.toFixed(2)}</span>
                </div>
                
                {cart.shipping_amount > 0 && (
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>${cart.shipping_amount.toFixed(2)}</span>
                  </div>
                )}
                
                <Separator />
                
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total:</span>
                  <span>${cart.total.toFixed(2)}</span>
                </div>
              </div>
            )}

            {/* Checkout Button */}
            <Button 
              onClick={handleCheckout} 
              className="w-full gap-2"
              size="lg"
            >
              <CreditCard className="h-4 w-4" />
              Proceed to Checkout
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ShoppingCartComponent;