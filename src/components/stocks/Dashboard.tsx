"use client";

import { useState, useMemo, useEffect } from 'react';
import type { Stock } from '@/lib/mock-data';
import { mockStocks, mockIndianStocks } from '@/lib/mock-data';
import { StockSearch } from '@/components/stocks/StockSearch';
import { StockDetails } from '@/components/stocks/StockDetails';
import { Button } from '@/components/ui/button';
import { ArrowRight, BarChart, FlaskConical } from 'lucide-react';
import Link from 'next/link';
import { CompareStocksDialog } from './CompareStocksDialog';
import { StockCard } from './StockCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '../ui/skeleton';

export default function Dashboard() {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [stocksToCompare, setStocksToCompare] = useState<Stock[]>([]);
  const [isCompareDialogOpen, setIsCompareDialogOpen] = useState(false);
  const allStocks = useMemo(() => [...mockStocks, ...mockIndianStocks], []);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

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

  if (!isMounted) {
    return (
      <div className="flex flex-col bg-background">
        <main className="flex-1">
          <section className="relative pt-24 pb-12 md:pt-40 md:pb-20 text-center">
            <div className="container mx-auto max-w-4xl px-4 relative z-10">
              <Skeleton className="h-12 md:h-16 w-1/2 mx-auto" />
              <Skeleton className="h-6 md:h-7 w-3/4 mx-auto mt-4" />
              <div className="mt-8 max-w-xl mx-auto">
                <Skeleton className="h-12 w-full" />
              </div>
              <div className="mt-8">
                <Skeleton className="h-12 w-40 mx-auto" />
              </div>
            </div>
          </section>
          <section id="content-section" className="py-12 md:py-20">
            <div className="container mx-auto max-w-7xl px-4">
                <div className="text-center mb-10">
                    <Skeleton className="h-9 w-48 mx-auto" />
                    <Skeleton className="h-10 w-64 mx-auto mt-4" />
                    <div className="flex justify-center gap-2 mt-4">
                        <Skeleton className="h-10 w-48" />
                        <Skeleton className="h-10 w-32" />
                    </div>
                </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-36 w-full" />)}
                  </div>
            </div>
          </section>
        </main>
      </div>
    )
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
              <StockSearch stocks={allStocks} onStockSelect={handleStockSelect} selectedStock={selectedStock} />
            </div>
            <div className="mt-8">
                <Button size="lg" asChild className="white-glow-active">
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
              <Tabs defaultValue="popular">
                <div className="text-center mb-10">
                    <h2 className="text-3xl font-bold tracking-tight">Browse Stocks</h2>
                    <TabsList className="mt-4">
                      <TabsTrigger value="popular">Popular Stocks</TabsTrigger>
                      <TabsTrigger value="indian">Indian Stocks</TabsTrigger>
                    </TabsList>
                    <div className="flex justify-center gap-2 mt-4">
                        <Button variant="outline" disabled={stocksToCompare.length < 2} onClick={() => setIsCompareDialogOpen(true)}>
                            <BarChart className="mr-2 h-4 w-4"/>
                            Compare Selected ({stocksToCompare.length})
                        </Button>
                        <Button variant="outline">
                            <FlaskConical className="mr-2 h-4 w-4"/>
                            Analysis
                        </Button>
                    </div>
                </div>
                <TabsContent value="popular">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {mockStocks.slice(0, 8).map((stock) => (
                      <StockCard 
                        key={stock.symbol}
                        stock={stock}
                        handleStockSelect={handleStockSelect}
                        handleCompareSelect={handleCompareSelect}
                        isSelectedForCompare={stocksToCompare.some(s => s.symbol === stock.symbol)}
                      />
                    ))}
                  </div>
                </TabsContent>
                <TabsContent value="indian">
                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {mockIndianStocks.map((stock) => (
                      <StockCard 
                        key={stock.symbol}
                        stock={stock}
                        handleStockSelect={handleStockSelect}
                        handleCompareSelect={handleCompareSelect}
                        isSelectedForCompare={stocksToCompare.some(s => s.symbol === stock.symbol)}
                      />
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </div>
        </section>
      </main>
      <CompareStocksDialog isOpen={isCompareDialogOpen} setIsOpen={setIsCompareDialogOpen} stocks={stocksToCompare} />
    </div>
  );
}
