"use client";

import { useState } from 'react';
import type { Stock } from '@/lib/mock-data';
import { mockStocks } from '@/lib/mock-data';
import { StockSearch } from '@/components/stocks/StockSearch';
import { StockDetails } from '@/components/stocks/StockDetails';
import { Button } from '@/components/ui/button';
import { ArrowRight, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function Dashboard() {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);

  const handleStockSelect = (stock: Stock) => {
    setSelectedStock(stock);
    const detailsElement = document.getElementById('content-section');
    if (detailsElement) {
      detailsElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex flex-col bg-background">
      <main className="flex-1">
        <section className="relative pt-24 pb-12 md:pt-40 md:pb-20 text-center">
          <div 
            className="absolute inset-0 -z-10" 
            style={{
              backgroundImage: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(120, 119, 198, 0.2), transparent)'
            }}
          ></div>

          <div className="container mx-auto max-w-4xl px-4 relative z-10">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight bg-gradient-to-b from-foreground to-foreground/70 text-transparent bg-clip-text">
              StockBro
            </h1>
            <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              AI-Powered Stock Analysis and Portfolio Management
            </p>
            <div className="mt-8 max-w-xl mx-auto">
              <StockSearch stocks={mockStocks} onStockSelect={handleStockSelect} selectedStock={selectedStock} />
            </div>
            <div className="mt-8">
                <Button size="lg" asChild>
                    <Link href="/signup">
                        Get Started Free
                        <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="content-section" className="py-12 md:py-20">
          <div className="container mx-auto max-w-7xl px-4">
            {selectedStock ? (
              <StockDetails stock={selectedStock} />
            ) : (
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-center mb-10">Popular Stocks</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {mockStocks.slice(0, 8).map((stock) => (
                    <Card key={stock.symbol} className="hover:border-primary transition-colors cursor-pointer bg-card/50" onClick={() => handleStockSelect(stock)}>
                      <CardHeader className="flex flex-row items-start justify-between pb-2">
                        <div>
                            <CardTitle className="text-lg font-medium">{stock.symbol}</CardTitle>
                            <p className="text-sm text-muted-foreground truncate pt-1">{stock.name}</p>
                        </div>
                        <div className={`text-base font-bold ${stock.analystConsensus === 'Buy' ? 'text-green-500' : stock.analystConsensus === 'Sell' ? 'text-red-500' : 'text-yellow-500'}`}>
                            {stock.analystConsensus === 'Buy' ? '▲' : stock.analystConsensus === 'Sell' ? '▼' : '▬'}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold mt-2">$175.24</div>
                        <p className="text-xs text-green-500">+1.25 (0.72%)</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
