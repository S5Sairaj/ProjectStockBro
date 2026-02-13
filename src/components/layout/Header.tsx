'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Briefcase, FileText, Star, BookOpen } from 'lucide-react';
import { useUser } from '@/firebase';
import { UserNav } from '@/components/auth/UserNav';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Skeleton } from '../ui/skeleton';

export function Header() {
  const { user, isUserLoading: loading } = useUser();
  const pathname = usePathname();

  const navItems = [
    { href: '/portfolio', label: 'Portfolio', icon: Briefcase },
    { href: '/strategies', label: 'Strategies', icon: FileText },
    { href: '/recommendations', label: 'Recommendations', icon: Star },
    { href: '/tutorial', label: 'Tutorial', icon: BookOpen },
  ];
  
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm transition-colors duration-300">
      <div className="container flex h-16 max-w-7xl items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <BarChart3 className="h-6 w-6 text-primary" />
          <span className="font-bold">StockBro</span>
        </Link>
        <nav className="hidden flex-1 items-center space-x-4 md:flex">
          {user && navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'text-sm font-medium transition-colors hover:text-primary',
                pathname === item.href ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="flex items-center space-x-2">
            {loading ? (
              <Skeleton className="h-8 w-8 rounded-full" />
            ) : user ? (
              <UserNav />
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild className="white-glow-active">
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
