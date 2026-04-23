
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import TransactionList, { Transaction } from '../components/TransactionList';
import { 
  Filter, 
  Download, 
  Plus, 
  Search, 
  FileText,
  ArrowUpDown
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const TransactionsTab: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Sample transactions data
  const allTransactions: Transaction[] = [
    { 
      id: '1', 
      date: 'Jun 28, 2023', 
      description: 'Client Payment - XYZ Corp', 
      category: 'Sales', 
      amount: 3500,
      type: 'income',
      status: 'completed'
    },
    { 
      id: '2', 
      date: 'Jun 26, 2023', 
      description: 'Office Rent Payment', 
      category: 'Rent', 
      amount: -2500,
      type: 'expense',
      status: 'completed'
    },
    { 
      id: '3', 
      date: 'Jun 25, 2023', 
      description: 'Utility Bills', 
      category: 'Utilities', 
      amount: -350,
      type: 'expense',
      status: 'completed'
    },
    { 
      id: '4', 
      date: 'Jun 24, 2023', 
      description: 'Client Payment - ABC Inc', 
      category: 'Sales', 
      amount: 2800,
      type: 'income',
      status: 'pending'
    },
    { 
      id: '5', 
      date: 'Jun 22, 2023', 
      description: 'Software Subscription', 
      category: 'Software', 
      amount: -89.99,
      type: 'expense',
      status: 'completed'
    },
    { 
      id: '6', 
      date: 'Jun 20, 2023', 
      description: 'Office Supplies', 
      category: 'Supplies', 
      amount: -125.50,
      type: 'expense',
      status: 'completed'
    },
    { 
      id: '7', 
      date: 'Jun 18, 2023', 
      description: 'Client Payment - LMN Ltd', 
      category: 'Sales', 
      amount: 1750,
      type: 'income',
      status: 'completed'
    },
    { 
      id: '8', 
      date: 'Jun 15, 2023', 
      description: 'Marketing Campaign', 
      category: 'Marketing', 
      amount: -500,
      type: 'expense',
      status: 'completed'
    },
    { 
      id: '9', 
      date: 'Jun 12, 2023', 
      description: 'Employee Salaries', 
      category: 'Salaries', 
      amount: -9500,
      type: 'expense',
      status: 'completed'
    },
    { 
      id: '10', 
      date: 'Jun 10, 2023', 
      description: 'Client Payment - PQR Services', 
      category: 'Sales', 
      amount: 4200,
      type: 'income',
      status: 'failed'
    },
  ];

  const filterTransactions = () => {
    let filtered = [...allTransactions];
    
    // Filter by tab
    if (activeTab === 'income') {
      filtered = filtered.filter(t => t.type === 'income');
    } else if (activeTab === 'expenses') {
      filtered = filtered.filter(t => t.type === 'expense');
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        t.description.toLowerCase().includes(query) || 
        t.category.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  };

  const handleExportTransactions = () => {
    // In a real app, this would export transactions to CSV/Excel
    alert('Exporting transactions...');
  };

  const handleAddTransaction = () => {
    // In a real app, this would open a transaction form modal
    alert('Adding new transaction...');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search transactions..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportTransactions}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={handleAddTransaction}>
            <Plus className="h-4 w-4 mr-2" />
            Add Transaction
          </Button>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList>
            <TabsTrigger value="all">All Transactions</TabsTrigger>
            <TabsTrigger value="income">Income</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
          </TabsList>
        </Tabs>
        
        <div className="hidden md:flex items-center gap-2">
          <Select defaultValue="this-month">
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Time period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="last-3-months">Last 3 Months</SelectItem>
              <SelectItem value="year-to-date">Year to Date</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <TransactionList transactions={filterTransactions()} />
        </CardContent>
      </Card>
    </div>
  );
};

export default TransactionsTab;
