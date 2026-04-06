"use client";

import { useState, useMemo, useEffect, useRef } from 'react';
import type { Stock } from '@/lib/mock-data';
import { mockStocks, mockIndianStocks } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { ArrowRight, TrendingUp, TrendingDown, Clock, Activity, Wallet, Newspaper, Zap, Star, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { PriceChart } from './PriceChart';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Skeleton } from '../ui/skeleton';
import { AddStockDialog } from '../portfolio/AddStockDialog';
import { Input } from '@/components/ui/input';

const ALL_STOCKS = [...mockStocks, ...mockIndianStocks];

// ------------- LOCAL COMPONENTS ------------- //

function TickerItem({ symbol, price, change, onClick }: { symbol: string, price: number, change: number, onClick?: () => void }) {
  const isPositive = change >= 0;
  return (
    <div
      className="flex items-center space-x-2 px-6 py-2 border-r border-black/5 dark:border-white/5 whitespace-nowrap cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
      onClick={onClick}
    >
      <span className="font-semibold text-foreground/90">{symbol}</span>
      <span className="text-foreground">${price.toFixed(2)}</span>
      <span className={cn("text-xs font-bold", isPositive ? "text-neon-green" : "text-neon-red")}>
        {isPositive ? "+" : ""}{change.toFixed(2)}%
      </span>
    </div>
  );
}

function LiveTicker({ onSelectStock }: { onSelectStock: (symbol: string) => void }) {
  const tickers = [
    { symbol: "AAPL", price: 173.50, change: 1.2 },
    { symbol: "TSLA", price: 202.10, change: -2.4 },
    { symbol: "NVDA", price: 852.00, change: 3.5 },
    { symbol: "MSFT", price: 415.20, change: 0.8 },
    { symbol: "AMZN", price: 175.30, change: -0.5 },
    { symbol: "GOOGL", price: 147.80, change: 1.1 },
    { symbol: "META", price: 485.50, change: 2.1 },
    { symbol: "BRK.B", price: 405.00, change: 0.3 },
  ];

  return (
    <div className="w-full overflow-hidden bg-black/5 dark:bg-black/40 border-y border-black/5 dark:border-white/5 backdrop-blur-xl flex h-12">
      <div className="flex animate-ticker hover:[animation-play-state:paused] w-[200%]">
        {[...tickers, ...tickers, ...tickers].map((t, i) => (
          <TickerItem key={i} {...t} onClick={() => onSelectStock(t.symbol)} />
        ))}
      </div>
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 flex flex-col items-center text-center overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 dark:bg-primary/20 rounded-full blur-[120px] -z-10 animate-float opacity-20 dark:opacity-50 hidden md:block" />
      <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-neon-purple/10 dark:bg-neon-purple/20 rounded-full blur-[100px] -z-10 opacity-20 dark:opacity-30 hidden md:block" />
      
      <div className="container px-4 z-10">
        <div className="inline-flex items-center space-x-2 px-3 py-1 mb-8 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 backdrop-blur-md">
          <span className="flex h-2 w-2 rounded-full bg-neon-green shadow-[0_0_8px_rgba(var(--neon-green),0.8)] animate-pulse" />
          <span className="text-xs font-medium text-foreground/80 tracking-wide">SYSTEMS OPERATIONAL</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 bg-gradient-to-br from-black via-black/80 to-black/40 dark:from-white dark:via-white/90 dark:to-white/40 bg-clip-text text-transparent max-w-4xl mx-auto">
          Track, Analyze, and <br/>
          <span className="text-primary drop-shadow-sm dark:text-glow-primary">Grow Your Investments</span> 
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          Experience the future of trading. Ultra-low latency data, AI-powered execution, and pro-level charting in one seamless platform.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <Button size="lg" asChild className="h-14 px-8 rounded-full bg-primary text-primary-foreground text-lg font-semibold hover:bg-primary/90 shadow-[0_0_20px_rgba(var(--primary),0.4)] hover:shadow-[0_0_40px_rgba(var(--primary),0.6)] transition-all duration-300 border-none group cursor-pointer">
            <Link href="#trading-dashboard">
              Start Trading 
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="h-14 px-8 rounded-full border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 backdrop-blur-md text-foreground text-lg font-semibold">
            <Link href="/markets">Explore Markets</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

// Inline stock search for the chart section
function ChartStockSearch({ onSelect, currentSymbol }: { onSelect: (stock: Stock) => void, currentSymbol: string }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return ALL_STOCKS
      .filter(s => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q))
      .filter(s => s.symbol !== currentSymbol)
      .slice(0, 5);
  }, [query, currentSymbol]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <div className={cn(
        "flex items-center rounded-lg bg-black/5 dark:bg-black/30 border border-black/5 dark:border-white/5 transition-all",
        isOpen && "ring-1 ring-primary/50"
      )}>
        <Search className="h-3.5 w-3.5 ml-2.5 text-muted-foreground flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setIsOpen(true); }}
          onFocus={() => { if (query.trim()) setIsOpen(true); }}
          placeholder="Switch stock..."
          className="w-28 h-8 bg-transparent border-none outline-none text-xs px-2 text-foreground placeholder:text-muted-foreground"
        />
        {query && (
          <button onClick={() => { setQuery(''); setIsOpen(false); }} className="mr-2 text-muted-foreground hover:text-foreground">
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {isOpen && query.trim() && (
        <div className="absolute top-full mt-1 w-64 left-0 rounded-xl border border-black/10 dark:border-white/10 bg-background/95 backdrop-blur-xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150">
          {results.length > 0 ? (
            <div className="py-1">
              {results.map((stock) => {
                const isPos = stock.changePercent >= 0;
                return (
                  <button
                    key={stock.symbol}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onSelect(stock);
                      setQuery('');
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-[10px]">
                        {stock.symbol[0]}
                      </div>
                      <div className="text-left">
                        <div className="font-semibold text-xs group-hover:text-primary transition-colors">{stock.symbol}</div>
                        <div className="text-[10px] text-muted-foreground truncate max-w-[100px]">{stock.name}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-semibold">${stock.price.toFixed(2)}</div>
                      <div className={cn("text-[10px] font-bold", isPos ? "text-neon-green" : "text-neon-red")}>
                        {isPos ? '+' : ''}{stock.changePercent.toFixed(2)}%
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-4 text-center">
              <p className="text-xs text-muted-foreground">No stocks found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}



function MainDashboard({ selectedStock }: { selectedStock: Stock }) {
  const timeFilters = ['1D', '1W', '1M', '3M', '1Y', 'ALL'];
  const [activeTime, setActiveTime] = useState('1M');
  const [isAddStockOpen, setIsAddStockOpen] = useState(false);
  const router = useRouter();

  const isPositive = selectedStock.changePercent >= 0;

  function handleStockSwitch(stock: Stock) {
    router.push(`/?symbol=${stock.symbol}`, { scroll: false });
  }

  return (
    <div className="container max-w-7xl mx-auto px-4 pb-24 space-y-6 relative z-10">
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: Chart */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl overflow-hidden shadow-2xl relative">
            {/* Header */}
            <div className="p-6 border-b border-black/5 dark:border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-black/[0.02] dark:bg-white/[0.02]">
              <div className="flex items-start gap-4 w-full sm:w-auto">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h2 className="text-3xl font-bold tracking-tight">{selectedStock.symbol}</h2>
                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-black/5 dark:bg-white/10 text-muted-foreground">{selectedStock.exchange}</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 mb-1">{selectedStock.name}</div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-foreground">{selectedStock.price.toFixed(2)}</span>
                    <span className={cn("text-sm font-semibold flex items-center", isPositive ? "text-neon-green" : "text-neon-red")}>
                      {isPositive ? <TrendingUp className="h-4 w-4 mr-1"/> : <TrendingDown className="h-4 w-4 mr-1"/>}
                      {isPositive ? '+' : ''}{selectedStock.change.toFixed(2)} ({isPositive ? '+' : ''}{selectedStock.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
                {/* Inline search */}
                <ChartStockSearch onSelect={handleStockSwitch} currentSymbol={selectedStock.symbol} />
              </div>

              <div className="flex bg-black/5 dark:bg-black/40 p-1 rounded-xl">
                {timeFilters.map(tf => (
                  <button 
                    key={tf}
                    onClick={() => setActiveTime(tf)}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                      activeTime === tf ? "bg-primary text-primary-foreground shadow-[0_0_10px_rgba(var(--primary),0.5)]" : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
                    )}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {/* Chart Area */}
            <div className="p-6 relative">
              <PriceChart />
            </div>

            {/* Action Buttons */}
            <div className="p-6 border-t border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.01] flex gap-4">
              <Button onClick={() => setIsAddStockOpen(true)} className="flex-1 h-12 bg-neon-green/20 hover:bg-neon-green/30 text-neon-green border border-neon-green/50 shadow-[0_0_15px_rgba(var(--neon-green),0.2)] hover:shadow-[0_0_25px_rgba(var(--neon-green),0.4)] transition-all flex items-center justify-center font-bold text-lg rounded-xl">
                BUY
              </Button>
              <Button onClick={() => setIsAddStockOpen(true)} className="flex-1 h-12 bg-neon-red/20 hover:bg-neon-red/30 text-neon-red border border-neon-red/50 shadow-[0_0_15px_rgba(var(--neon-red),0.2)] hover:shadow-[0_0_25px_rgba(var(--neon-red),0.4)] transition-all flex items-center justify-center font-bold text-lg rounded-xl">
                SELL
              </Button>
            </div>
            
            <AddStockDialog
              stock={selectedStock}
              isOpen={isAddStockOpen}
              setIsOpen={setIsAddStockOpen}
            />
          </div>

          {/* BELOW CHART: Stock Details */}
          <div className="grid sm:grid-cols-4 gap-3">
            {[
              { label: 'Market Cap', value: selectedStock.marketCap },
              { label: 'P/E Ratio', value: selectedStock.peRatio?.toFixed(1) ?? 'N/A' },
              { label: 'Dividend Yield', value: selectedStock.dividendYield ? `${selectedStock.dividendYield}%` : 'N/A' },
              { label: 'Analyst Rating', value: selectedStock.analystConsensus },
            ].map(item => (
              <div key={item.label} className="glass-card p-4 rounded-xl">
                <div className="text-xs text-muted-foreground mb-1">{item.label}</div>
                <div className={cn(
                  "text-lg font-bold",
                  item.label === 'Analyst Rating' && item.value === 'Buy' && "text-neon-green",
                  item.label === 'Analyst Rating' && item.value === 'Sell' && "text-neon-red",
                  item.label === 'Analyst Rating' && item.value === 'Hold' && "text-yellow-400",
                )}>{item.value}</div>
              </div>
            ))}
          </div>

          {/* News Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold flex items-center gap-2"><Newspaper className="h-5 w-5 text-primary"/> Latest News</h3>
              <Link href="/news" className="text-sm text-primary hover:underline">View All</Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
               {[1, 2].map(i => (
                 <div key={i} className="glass-card p-5 rounded-2xl hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors cursor-pointer group">
                   <div className="flex justify-between items-start mb-3">
                     <span className="text-xs font-medium text-muted-foreground bg-black/5 dark:bg-black/40 px-2 py-0.5 rounded">Yahoo Finance</span>
                     <span className="text-xs text-muted-foreground flex items-center"><Clock className="h-3 w-3 mr-1"/> 2h ago</span>
                   </div>
                   <h4 className="font-bold text-foreground/90 group-hover:text-primary transition-colors leading-tight mb-2">
                     {i === 1 ? "Tech stocks rally as AI enthusiasm continues to drive momentum." : "Federal Reserve indicates potential rate cuts later this year."}
                   </h4>
                   <p className="text-sm text-muted-foreground line-clamp-2">
                     Markets digested the latest economic data which showed cooling inflation, leading to a broad rally across major tech indices.
                   </p>
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">
          
          {/* Portfolio Mini */}
          <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-[40px] -mr-10 -mt-10 group-hover:bg-primary/20 transition-colors" />
            <h3 className="text-sm font-medium text-muted-foreground mb-1 flex items-center"><Wallet className="h-4 w-4 mr-2"/> Total Balance</h3>
            <div className="text-4xl font-bold tracking-tight mb-2">$124,562.00</div>
            <div className="text-sm font-semibold text-neon-green flex items-center mb-4">
              <TrendingUp className="h-4 w-4 mr-1"/> +$3,240.50 (2.6%) Today
            </div>
            
            {/* Tiny Portfolio Graph */}
            <div className="h-12 w-full mb-6 relative">
               <svg viewBox="0 0 100 30" className="w-full h-full preserve-3d" preserveAspectRatio="none">
                 <defs>
                   <linearGradient id="portGrad" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="0%" stopColor="hsl(var(--neon-green))" stopOpacity={0.4} />
                     <stop offset="100%" stopColor="hsl(var(--neon-green))" stopOpacity={0} />
                   </linearGradient>
                 </defs>
                 <path d="M0,30 L0,20 Q10,25 20,15 T40,18 T60,5 T80,10 T100,5 L100,30 Z" fill="url(#portGrad)" />
                 <path d="M0,20 Q10,25 20,15 T40,18 T60,5 T80,10 T100,5" fill="none" stroke="hsl(var(--neon-green))" strokeWidth="2" />
               </svg>
            </div>

            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Recent Transactions</h4>
            <div className="space-y-3">
              {[
                { type: "BUY", sym: "NVDA", shares: 10, amount: 8520, date: "Today" },
                { type: "SELL", sym: "TSLA", shares: 25, amount: 5052.5, date: "Yesterday" }
              ].map((tx, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm p-2 rounded-lg bg-black/5 dark:bg-black/20 hover:bg-black/10 dark:hover:bg-black/40 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={cn("px-2 py-1 rounded text-[10px] font-bold", tx.type === 'BUY' ? "bg-neon-green/20 text-neon-green" : "bg-neon-red/20 text-neon-red")}>
                      {tx.type}
                    </div>
                    <div>
                      <div className="font-bold">{tx.sym}</div>
                      <div className="text-xs text-muted-foreground">{tx.date}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">${tx.amount.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">{tx.shares} shares</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Watchlist */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold flex items-center"><Star className="h-4 w-4 mr-2 text-primary"/> Watchlist</h3>
              <Button variant="ghost" size="icon" className="h-6 w-6 rounded hover:bg-black/10 dark:hover:bg-white/10">+</Button>
            </div>
            <div className="space-y-2">
              {[
                { sym: "MSFT", price: 415.20, change: 0.8 },
                { sym: "AMZN", price: 175.30, change: -0.5 },
                { sym: "GOOGL", price: 147.80, change: 1.1 },
                { sym: "META", price: 485.50, change: 2.1 },
              ].map(w => {
                 const isPos = w.change >= 0;
                 return (
                  <WatchlistItem key={w.sym} sym={w.sym} price={w.price} change={w.change} />
                 )
              })}
            </div>
          </div>

          {/* Market Overview Mini */}
          <div className="glass-card rounded-2xl p-6">
             <h3 className="text-base font-bold flex items-center mb-4"><Activity className="h-4 w-4 mr-2 text-neon-purple"/> Top Movers</h3>
             <div className="grid grid-cols-2 gap-4">
               <div className="bg-neon-green/10 border border-neon-green/20 rounded-xl p-3">
                 <div className="text-xs text-muted-foreground mb-1">Top Gainer</div>
                 <div className="font-bold text-lg">SMCI</div>
                 <div className="text-neon-green text-sm font-semibold">+14.2%</div>
               </div>
               <div className="bg-neon-red/10 border border-neon-red/20 rounded-xl p-3">
                 <div className="text-xs text-muted-foreground mb-1">Top Loser</div>
                 <div className="font-bold text-lg">SNOW</div>
                 <div className="text-neon-red text-sm font-semibold">-8.5%</div>
               </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  )
}

function WatchlistItem({ sym, price, change }: { sym: string, price: number, change: number }) {
  const router = useRouter();
  const isPos = change >= 0;

  return (
    <div
      onClick={() => router.push(`/?symbol=${sym}`, { scroll: false })}
      className="flex justify-between items-center p-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors border border-transparent hover:border-black/10 dark:hover:border-white/10 group"
    >
      <div className="font-semibold">{sym}</div>
      <div className="flex-1 px-4 max-w-[80px] hidden sm:block">
         <svg viewBox="0 0 50 20" className="w-full h-full" preserveAspectRatio="none">
           <path 
             d={isPos ? "M0,15 Q10,18 20,10 T35,5 T50,2" : "M0,5 Q10,2 20,10 T35,15 T50,18"} 
             fill="none" 
             stroke={isPos ? "hsl(var(--neon-green))" : "hsl(var(--neon-red))"} 
             strokeWidth="1.5" 
           />
         </svg>
      </div>
      <div className="text-right">
        <div className="font-bold group-hover:text-primary transition-colors">${price.toFixed(2)}</div>
        <div className={cn("text-xs font-semibold", isPos ? "text-neon-green" : "text-neon-red")}>
          {isPos ? "+" : ""}{change}%
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [isMounted, setIsMounted] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Determine selected stock from URL param
  const selectedStock = useMemo(() => {
    const symbol = searchParams.get('symbol');
    if (symbol) {
      const found = ALL_STOCKS.find(s => s.symbol.toUpperCase() === symbol.toUpperCase());
      if (found) return found;
    }
    return mockStocks[0]; // Default to AAPL
  }, [searchParams]);

  function handleTickerSelect(symbol: string) {
    router.push(`/?symbol=${symbol}`, { scroll: false });
  }

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
         <Skeleton className="h-24 w-24 rounded-full mb-8 animate-pulse" />
         <Skeleton className="h-8 w-64 rounded-md" />
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-background relative selection:bg-primary/30 selection:text-primary">
      <HeroSection />
      <LiveTicker onSelectStock={handleTickerSelect} />
      <div id="trading-dashboard" className="py-12 relative scroll-mt-16">
         <div className="absolute top-0 left-0 w-full h-[800px] bg-gradient-to-b from-primary/5 via-transparent to-transparent -z-10" />
         <MainDashboard selectedStock={selectedStock} />
      </div>
    </div>
  );
}
