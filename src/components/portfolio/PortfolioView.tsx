"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { getPortfolio, updatePortfolioItem, deletePortfolioItem, type PortfolioItem } from "@/lib/firestore-actions";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { AddStockDialog } from "./AddStockDialog";
import { mockStocks } from "@/lib/mock-data";

export default function PortfolioView() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      const fetchPortfolio = async () => {
        setLoading(true);
        const items = await getPortfolio(user.uid);
        setPortfolio(items);
        setLoading(false);
      };
      fetchPortfolio();
    }
  }, [user]);

  const handleDelete = async (id: string) => {
    await deletePortfolioItem(id);
    setPortfolio(portfolio.filter(item => item.id !== id));
  };
  
  const handleUpdate = async (values: { shares: number; purchasePrice: number }) => {
    if (!editingItem?.id) return;
    await updatePortfolioItem(editingItem.id, values.shares, values.purchasePrice);
    setPortfolio(portfolio.map(item => item.id === editingItem.id ? { ...item, ...values } : item));
    setEditingItem(null);
  };
  
  // A real implementation would fetch current prices from an API
  const currentPrice = 180.50;
  const totalMarketValue = portfolio.reduce((acc, item) => acc + (item.shares * currentPrice), 0);
  const totalCostBasis = portfolio.reduce((acc, item) => acc + (item.shares * item.purchasePrice), 0);
  const totalGainLoss = totalMarketValue - totalCostBasis;
  
  if (authLoading || loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  if (!user) {
    return null; // or a login prompt
  }

  return (
    <>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Stock</TableHead>
              <TableHead className="text-right">Shares</TableHead>
              <TableHead className="text-right">Purchase Price</TableHead>
              <TableHead className="text-right">Current Price</TableHead>
              <TableHead className="text-right">Market Value</TableHead>
              <TableHead className="text-right">Total Gain/Loss</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {portfolio.length > 0 ? (
              portfolio.map((item) => {
                const marketValue = item.shares * currentPrice;
                const gainLoss = marketValue - (item.shares * item.purchasePrice);
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium">{item.symbol}</div>
                      <div className="text-sm text-muted-foreground">{item.name}</div>
                    </TableCell>
                    <TableCell className="text-right">{item.shares}</TableCell>
                    <TableCell className="text-right">${item.purchasePrice.toFixed(2)}</TableCell>
                    <TableCell className="text-right">${currentPrice.toFixed(2)}</TableCell>
                    <TableCell className="text-right">${marketValue.toFixed(2)}</TableCell>
                    <TableCell className={`text-right font-medium ${gainLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {gainLoss.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditingItem(item)}>
                            <Pencil className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(item.id!)} className="text-red-500">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  Your portfolio is empty.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={4} className="font-bold">Totals</TableCell>
              <TableCell className="text-right font-bold">${totalMarketValue.toFixed(2)}</TableCell>
              <TableCell className={`text-right font-bold ${totalGainLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>${totalGainLoss.toFixed(2)}</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>

      {editingItem && (
        <AddStockDialog
            isOpen={!!editingItem}
            setIsOpen={() => setEditingItem(null)}
            stock={mockStocks.find(s => s.symbol === editingItem.symbol)!}
            portfolioItem={editingItem}
            onSave={handleUpdate}
        />
      )}
    </>
  );
}
