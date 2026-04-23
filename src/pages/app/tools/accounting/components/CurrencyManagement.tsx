import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, RefreshCw, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { CurrencyConverter } from '@/components/finance/CurrencyConverter';
import { getCurrencies, updateExchangeRates, formatCurrency, type Currency, type ExchangeRate } from '@/utils/currency';
import { useToast } from '@/hooks/use-toast';

export function CurrencyManagement() {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isRateDialogOpen, setIsRateDialogOpen] = useState(false);
  const { toast } = useToast();

  const [newCurrency, setNewCurrency] = useState({
    code: '',
    name: '',
    symbol: '',
    decimal_places: 2,
  });

  const [newRate, setNewRate] = useState({
    from_currency: 'USD',
    to_currency: 'EUR',
    rate: 0.85,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch currencies
      const currencyData = await getCurrencies();
      setCurrencies(currencyData);

      // Fetch exchange rates
      const { data: ratesData, error: ratesError } = await supabase
        .from('exchange_rates')
        .select('*')
        .order('from_currency')
        .order('to_currency');

      if (ratesError) throw ratesError;
      setExchangeRates(ratesData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load currency data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddCurrency = async () => {
    try {
      const { error } = await supabase
        .from('currencies')
        .insert([newCurrency]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Currency added successfully",
      });

      setIsAddDialogOpen(false);
      setNewCurrency({ code: '', name: '', symbol: '', decimal_places: 2 });
      fetchData();
    } catch (error) {
      console.error('Error adding currency:', error);
      toast({
        title: "Error",
        description: "Failed to add currency",
        variant: "destructive",
      });
    }
  };

  const handleToggleCurrency = async (currencyId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('currencies')
        .update({ is_active: isActive })
        .eq('id', currencyId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Currency ${isActive ? 'activated' : 'deactivated'}`,
      });

      fetchData();
    } catch (error) {
      console.error('Error updating currency:', error);
      toast({
        title: "Error",
        description: "Failed to update currency",
        variant: "destructive",
      });
    }
  };

  const handleUpdateRates = async () => {
    try {
      // In production, this would fetch from an external API
      // For now, we'll simulate updating rates
      await updateExchangeRates([
        { from_currency: 'USD', to_currency: 'EUR', rate: 0.85, source: 'api' },
        { from_currency: 'USD', to_currency: 'GBP', rate: 0.75, source: 'api' },
        { from_currency: 'USD', to_currency: 'NGN', rate: 750.00, source: 'api' },
        { from_currency: 'EUR', to_currency: 'USD', rate: 1.18, source: 'api' },
        { from_currency: 'GBP', to_currency: 'USD', rate: 1.33, source: 'api' },
      ]);

      toast({
        title: "Success",
        description: "Exchange rates updated successfully",
      });

      fetchData();
    } catch (error) {
      console.error('Error updating rates:', error);
      toast({
        title: "Error",
        description: "Failed to update exchange rates",
        variant: "destructive",
      });
    }
  };

  const handleAddRate = async () => {
    try {
      await updateExchangeRates([{
        ...newRate,
        source: 'manual'
      }]);

      toast({
        title: "Success",
        description: "Exchange rate added successfully",
      });

      setIsRateDialogOpen(false);
      setNewRate({ from_currency: 'USD', to_currency: 'EUR', rate: 0.85 });
      fetchData();
    } catch (error) {
      console.error('Error adding rate:', error);
      toast({
        title: "Error",
        description: "Failed to add exchange rate",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <div className="p-6 text-center">Loading currency management...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Currency Management</h2>
          <p className="text-muted-foreground">Manage currencies and exchange rates for multi-currency support</p>
        </div>
        <Button onClick={handleUpdateRates} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Update Rates
        </Button>
      </div>

      <Tabs defaultValue="currencies" className="space-y-4">
        <TabsList>
          <TabsTrigger value="currencies">Currencies</TabsTrigger>
          <TabsTrigger value="rates">Exchange Rates</TabsTrigger>
          <TabsTrigger value="converter">Currency Converter</TabsTrigger>
        </TabsList>

        <TabsContent value="currencies" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Supported Currencies</CardTitle>
                  <CardDescription>Manage currencies available in your system</CardDescription>
                </div>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Currency
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Currency</DialogTitle>
                      <DialogDescription>Add a new currency to your system</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="code">Currency Code</Label>
                        <Input
                          id="code"
                          placeholder="USD"
                          value={newCurrency.code}
                          onChange={(e) => setNewCurrency({ ...newCurrency, code: e.target.value.toUpperCase() })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="name">Currency Name</Label>
                        <Input
                          id="name"
                          placeholder="US Dollar"
                          value={newCurrency.name}
                          onChange={(e) => setNewCurrency({ ...newCurrency, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="symbol">Symbol</Label>
                        <Input
                          id="symbol"
                          placeholder="$"
                          value={newCurrency.symbol}
                          onChange={(e) => setNewCurrency({ ...newCurrency, symbol: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="decimal_places">Decimal Places</Label>
                        <Input
                          id="decimal_places"
                          type="number"
                          min="0"
                          max="8"
                          value={newCurrency.decimal_places}
                          onChange={(e) => setNewCurrency({ ...newCurrency, decimal_places: parseInt(e.target.value) })}
                        />
                      </div>
                      <Button onClick={handleAddCurrency} className="w-full">
                        Add Currency
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Symbol</TableHead>
                    <TableHead>Decimals</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currencies.map((currency) => (
                    <TableRow key={currency.id}>
                      <TableCell className="font-medium">{currency.code}</TableCell>
                      <TableCell>{currency.name}</TableCell>
                      <TableCell>{currency.symbol}</TableCell>
                      <TableCell>{currency.decimal_places}</TableCell>
                      <TableCell>
                        <Badge variant={currency.is_active ? "default" : "secondary"}>
                          {currency.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={currency.is_active}
                          onCheckedChange={(checked) => handleToggleCurrency(currency.id, checked)}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rates" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Exchange Rates</CardTitle>
                  <CardDescription>Current exchange rates for currency conversion</CardDescription>
                </div>
                <Dialog open={isRateDialogOpen} onOpenChange={setIsRateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Rate
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Exchange Rate</DialogTitle>
                      <DialogDescription>Add a new exchange rate</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="from_currency">From Currency</Label>
                        <Input
                          id="from_currency"
                          placeholder="USD"
                          value={newRate.from_currency}
                          onChange={(e) => setNewRate({ ...newRate, from_currency: e.target.value.toUpperCase() })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="to_currency">To Currency</Label>
                        <Input
                          id="to_currency"
                          placeholder="EUR"
                          value={newRate.to_currency}
                          onChange={(e) => setNewRate({ ...newRate, to_currency: e.target.value.toUpperCase() })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="rate">Exchange Rate</Label>
                        <Input
                          id="rate"
                          type="number"
                          step="0.00000001"
                          min="0"
                          value={newRate.rate}
                          onChange={(e) => setNewRate({ ...newRate, rate: parseFloat(e.target.value) })}
                        />
                      </div>
                      <Button onClick={handleAddRate} className="w-full">
                        Add Rate
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>From</TableHead>
                    <TableHead>To</TableHead>
                    <TableHead>Rate</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Source</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exchangeRates.map((rate) => (
                    <TableRow key={rate.id}>
                      <TableCell className="font-medium">{rate.from_currency}</TableCell>
                      <TableCell>{rate.to_currency}</TableCell>
                      <TableCell>{rate.rate.toFixed(8)}</TableCell>
                      <TableCell>{new Date(rate.rate_date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={rate.source === 'api' ? "default" : "secondary"}>
                          {rate.source}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="converter">
          <CurrencyConverter />
        </TabsContent>
      </Tabs>
    </div>
  );
}