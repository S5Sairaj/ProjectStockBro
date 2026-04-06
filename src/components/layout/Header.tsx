'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BarChart3, Briefcase, FileText, Star, BookOpen, Globe, Search, Bell, Zap, X, Check, TrendingUp, TrendingDown, AlertTriangle, Newspaper } from 'lucide-react';
import { useUser } from '@/firebase';
import { UserNav } from '@/components/auth/UserNav';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Skeleton } from '../ui/skeleton';
import { useState, useRef, useEffect, useMemo } from 'react';
import { mockStocks, mockIndianStocks, type Stock } from '@/lib/mock-data';

const ALL_STOCKS = [...mockStocks, ...mockIndianStocks];

type Notification = {
  id: string;
  icon: 'trending-up' | 'trending-down' | 'alert' | 'news';
  title: string;
  description: string;
  time: string;
  read: boolean;
};

const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: '1', icon: 'trending-up', title: 'NVDA hit all-time high', description: 'NVIDIA surged 2.67% to $877.35, reaching a new 52-week high.', time: '5 min ago', read: false },
  { id: '2', icon: 'alert', title: 'Portfolio alert', description: 'Your TSLA position is up 1.78% today. Consider reviewing your target.', time: '12 min ago', read: false },
  { id: '3', icon: 'news', title: 'Earnings report incoming', description: 'Apple Inc. is scheduled to report Q2 earnings after market close.', time: '1 hr ago', read: false },
  { id: '4', icon: 'trending-down', title: 'JPM dipped below support', description: 'JPMorgan dropped 1.01%. It may test the $195 support level.', time: '2 hr ago', read: true },
  { id: '5', icon: 'news', title: 'Fed rate decision tomorrow', description: 'Markets are pricing in a 75% chance of a rate hold at tomorrow\'s FOMC meeting.', time: '3 hr ago', read: true },
];

function NotificationIcon({ type }: { type: Notification['icon'] }) {
  const base = "h-4 w-4";
  switch (type) {
    case 'trending-up': return <TrendingUp className={cn(base, "text-neon-green")} />;
    case 'trending-down': return <TrendingDown className={cn(base, "text-neon-red")} />;
    case 'alert': return <AlertTriangle className={cn(base, "text-yellow-400")} />;
    case 'news': return <Newspaper className={cn(base, "text-primary")} />;
  }
}

export function Header() {
  const { user, isUserLoading: loading } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Notification state
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  const navItems = [
    { href: '/', label: 'Dashboard' },
    { href: '/markets', label: 'Markets' },
    { href: '/portfolio', label: 'Portfolio' },
    { href: '/news', label: 'News' },
    { href: '/strategies', label: 'Analytics' },
    { href: '/tutorial', label: 'Tutorial' },
  ];

  // Filter stocks based on search query
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return ALL_STOCKS
      .filter(s => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [searchQuery]);

  // Click outside handlers
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleStockSelect(stock: Stock) {
    setSearchQuery('');
    setShowSearchResults(false);
    // Navigate to dashboard with selected stock
    router.push(`/?symbol=${stock.symbol}`);
  }

  function markAsRead(id: string) {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }

  function markAllAsRead() {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }

  function dismissNotification(id: string) {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }
  
  return (
    <header className="sticky top-0 z-50 w-full border-b border-black/5 dark:border-white/5 bg-background/60 backdrop-blur-2xl transition-all duration-300">
      <div className="container flex h-16 max-w-7xl items-center">
        {/* LOGO */}
        <Link href="/" className="mr-8 flex items-center space-x-2 group">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 group-hover:bg-primary/30 transition-colors">
            <Zap className="h-5 w-5 text-primary text-glow-primary" />
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">StockBro</span>
        </Link>

        {/* NAV LINKS */}
        <nav className="hidden flex-1 items-center space-x-1 lg:flex">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative px-4 py-2 text-sm font-medium transition-all duration-300 rounded-full',
                  isActive 
                    ? 'text-primary bg-primary/10' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5'
                )}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 h-[2px] w-1/2 -translate-x-1/2 rounded-t-full bg-primary shadow-[0_-2px_10px_rgba(var(--primary),0.5)]" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="flex flex-1 items-center justify-end space-x-4">
          
          {/* SEARCH BAR */}
          <div ref={searchRef} className="hidden md:block relative">
            <div className={cn(
              "flex relative items-center transition-all duration-300 rounded-full bg-black/5 dark:bg-black/20 border border-black/5 dark:border-white/5",
              isSearchFocused ? "ring-1 ring-primary/50 w-64 bg-black/10 dark:bg-black/40" : "w-48 hover:bg-black/10 dark:hover:bg-black/30"
            )}>
              <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
              <Input 
                type="text"
                placeholder="Search AAPL, TSLA..." 
                className="pl-9 h-9 w-full bg-transparent border-none outline-none focus-visible:ring-0 shadow-none text-sm"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(true);
                }}
                onFocus={() => {
                  setIsSearchFocused(true);
                  if (searchQuery.trim()) setShowSearchResults(true);
                }}
                onBlur={() => setIsSearchFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setShowSearchResults(false);
                    setSearchQuery('');
                  }
                  if (e.key === 'Enter' && searchResults.length > 0) {
                    handleStockSelect(searchResults[0]);
                  }
                }}
              />
              <div className="absolute right-2 px-1.5 py-0.5 rounded text-[10px] font-medium text-muted-foreground bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
                /
              </div>
            </div>

            {/* Search Results Dropdown */}
            {showSearchResults && searchQuery.trim() && (
              <div className="absolute top-full mt-2 w-80 right-0 rounded-xl border border-black/10 dark:border-white/10 bg-background/95 backdrop-blur-xl shadow-2xl overflow-hidden z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
                {searchResults.length > 0 ? (
                  <div className="py-2">
                    <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                      Stocks
                    </div>
                    {searchResults.map((stock) => {
                      const isPos = stock.changePercent >= 0;
                      return (
                        <button
                          key={stock.symbol}
                          onMouseDown={(e) => e.preventDefault()} // prevent blur
                          onClick={() => handleStockSelect(stock)}
                          className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-xs group-hover:scale-110 transition-transform">
                              {stock.symbol[0]}
                            </div>
                            <div className="text-left">
                              <div className="font-semibold text-sm group-hover:text-primary transition-colors">{stock.symbol}</div>
                              <div className="text-xs text-muted-foreground truncate max-w-[140px]">{stock.name}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-semibold">${stock.price.toFixed(2)}</div>
                            <div className={cn("text-xs font-bold", isPos ? "text-neon-green" : "text-neon-red")}>
                              {isPos ? '+' : ''}{stock.changePercent.toFixed(2)}%
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-6 text-center">
                    <Search className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
                    <p className="text-sm text-muted-foreground">No stocks found for &quot;{searchQuery}&quot;</p>
                    <p className="text-xs text-muted-foreground/70 mt-1">Try searching by symbol or company name</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <nav className="flex items-center space-x-3">
            {/* NOTIFICATION BELL */}
            <div ref={notifRef} className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="relative rounded-full hover:bg-black/5 dark:hover:bg-white/5"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell className={cn("h-5 w-5 transition-colors", showNotifications ? "text-primary" : "text-muted-foreground hover:text-foreground")} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-neon-red shadow-[0_0_8px_rgba(255,0,0,0.8)] flex items-center justify-center text-[9px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="absolute top-full mt-2 right-0 w-96 rounded-xl border border-black/10 dark:border-white/10 bg-background/95 backdrop-blur-xl shadow-2xl overflow-hidden z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
                  {/* Header */}
                  <div className="flex items-center justify-between p-4 border-b border-black/5 dark:border-white/5">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm">Notifications</h3>
                      {unreadCount > 0 && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-primary/20 text-primary">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-xs text-primary hover:underline font-medium cursor-pointer"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>

                  {/* Notifications List */}
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={cn(
                            "flex gap-3 p-4 border-b border-black/5 dark:border-white/5 hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors group relative",
                            !notif.read && "bg-primary/[0.03]"
                          )}
                        >
                          {/* Unread dot */}
                          {!notif.read && (
                            <div className="absolute left-1.5 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-primary" />
                          )}
                          
                          <div className="h-8 w-8 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <NotificationIcon type={notif.icon} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm text-foreground/90 leading-tight">{notif.title}</div>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notif.description}</p>
                            <span className="text-[10px] text-muted-foreground/60 mt-1 block">{notif.time}</span>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                            {!notif.read && (
                              <button
                                onClick={() => markAsRead(notif.id)}
                                className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-muted-foreground hover:text-primary transition-colors"
                                title="Mark as read"
                              >
                                <Check className="h-3 w-3" />
                              </button>
                            )}
                            <button
                              onClick={() => dismissNotification(notif.id)}
                              className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-muted-foreground hover:text-neon-red transition-colors"
                              title="Dismiss"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center">
                        <Bell className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
                        <p className="text-sm text-muted-foreground">All caught up!</p>
                        <p className="text-xs text-muted-foreground/60 mt-0.5">No notifications at the moment</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <ThemeToggle />
            
            {loading ? (
              <Skeleton className="h-8 w-8 rounded-full" />
            ) : user ? (
              <UserNav />
            ) : (
              <>
                <Button variant="ghost" asChild className="rounded-full hidden sm:flex hover:bg-black/5 dark:hover:bg-white/5">
                  <Link href="/login">Log in</Link>
                </Button>
                <Button asChild className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(var(--primary),0.3)] hover:shadow-[0_0_25px_rgba(var(--primary),0.5)] transition-all duration-300 border-none">
                  <Link href="/signup">Sign Up</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
