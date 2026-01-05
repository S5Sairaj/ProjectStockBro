"use client";

import { useState } from 'react';
import type { Stock } from '@/lib/mock-data';
import { mockStocks } from '@/lib/mock-data';
import { StockSearch } from '@/components/stocks/StockSearch';
import { StockDetails } from '@/components/stocks/StockDetails';
import { Search } from 'lucide-react';

export default function Dashboard() {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(mockStocks[0]);

  return (
    <div className="container mx-auto max-w-7xl p-4 md:p-8">
      <div className="flex flex-col gap-8">
        <StockSearch
          stocks={mockStocks}
          onStockSelect={setSelectedStock}
          selectedStock={selectedStock}
        />

        {selectedStock ? (
          <StockDetails stock={selectedStock} />
        ) : (
          <div className="flex h-96 flex-col items-center justify-center rounded-lg border border-dashed bg-card text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Search className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-semibold tracking-tight">Search for a stock</h2>
            <p className="text-muted-foreground">
              Use the search bar above to find and analyze stocks.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
