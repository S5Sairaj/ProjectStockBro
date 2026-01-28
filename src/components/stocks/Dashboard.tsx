"use client";

import { useState } from 'react';
import type { Stock } from '@/lib/mock-data';
import { mockStocks } from '@/lib/mock-data';
import { StockSearch } from '@/components/stocks/StockSearch';
import { StockDetails } from '@/components/stocks/StockDetails';
import { Button } from '@/components/ui/button';
import { ArrowRight, BarChart, FileText, FlaskConical } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Checkbox } from '../ui/checkbox';
import { CompareStocksDialog } from './CompareStocksDialog';

export default function Dashboard() {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [stocksToCompare, setStocksToCompare] = useState<Stock[]>([]);
  const [isCompareDialogOpen, setIsCompareDialogOpen] = useState(false);

  const handleStockSelect = (stock: Stock) => {
    setSelectedStock(stock);
    const detailsElement = document.getElementById('content-section');
    if (detailsElement) {
      detailsElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCompareSelect = (stock: Stock, isSelected: boolean) => {
    if (isSelected) {
      setStocksToCompare([...stocksToCompare, stock]);
    } else {
      setStocksToCompare(stocksToCompare.filter(s => s.symbol !== stock.symbol));
    }
  }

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
                <Button size="lg" asChild className="rainbow-glow-active">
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
                <div className="text-center mb-10">
                    <h2 className="text-3xl font-bold tracking-tight">Popular Stocks</h2>
                    <div className="flex justify-center gap-2 mt-4">
                        <Button variant="outline" disabled={stocksToCompare.length < 2} onClick={() => setIsCompareDialogOpen(true)}>
                            <BarChart className="mr-2 h-4 w-4"/>
                            Compare Stocks ({stocksToCompare.length})
                        </Button>
                        <Button variant="outline">
                            <FlaskConical className="mr-2 h-4 w-4"/>
                            Analysis
                        </Button>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {mockStocks.slice(0, 8).map((stock) => (
                    <div key={stock.symbol} className="relative">
                       <div className="absolute top-2 right-2 z-10">
                         <Checkbox 
                            id={`compare-${stock.symbol}`}
                            checked={stocksToCompare.some(s => s.symbol === stock.symbol)}
                            onCheckedChange={(checked) => handleCompareSelect(stock, !!checked)}
                         />
                       </div>
                      <Card className="hover:border-primary transition-colors cursor-pointer bg-card/50 h-full" onClick={() => handleStockSelect(stock)}>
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
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <CompareStocksDialog isOpen={isCompareDialogOpen} setIsOpen={setIsCompareDialogOpen} stocks={stocksToCompare} />
    </div>
  );
}
