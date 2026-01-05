"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { getStrategies, deleteStrategy, type Strategy } from "@/lib/firestore-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, FileText, Pencil, Trash2 } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { StrategyDialog } from "./StrategyDialog";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


export default function StrategiesView() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingStrategy, setEditingStrategy] = useState<Strategy | null>(null);
  const [isNewDialogOpen, setIsNewDialogOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      const fetchStrategies = async () => {
        setLoading(true);
        const items = await getStrategies(user.uid);
        setStrategies(items.sort((a,b) => b.createdAt.toMillis() - a.createdAt.toMillis()));
        setLoading(false);
      };
      fetchStrategies();
    }
  }, [user]);

  const handleDelete = async (id: string) => {
    await deleteStrategy(id);
    setStrategies(strategies.filter(s => s.id !== id));
  };
  
  if (authLoading) {
    return <Skeleton className="h-48 w-full" />;
  }
  
  if (!user) {
    return null;
  }
  
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Investment Strategies</h1>
            <p className="text-muted-foreground">Document and refine your investment plans.</p>
        </div>
        <Button onClick={() => setIsNewDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> New Strategy
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
        </div>
      ) : strategies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {strategies.map((strategy) => (
            <Card key={strategy.id} className="flex flex-col">
              <CardHeader>
                <CardTitle>{strategy.title}</CardTitle>
                <CardDescription>Created on {strategy.createdAt.toDate().toLocaleDateString()}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground line-clamp-3">{strategy.description}</p>
              </CardContent>
              <CardFooter className="flex justify-end gap-2">
                <Button variant="ghost" size="icon" onClick={() => setEditingStrategy(strategy)}>
                    <Pencil className="h-4 w-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-500">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete your strategy titled "{strategy.title}".
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(strategy.id!)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Alert>
          <FileText className="h-4 w-4" />
          <AlertTitle>No Strategies Yet</AlertTitle>
          <AlertDescription>
            Click "New Strategy" to document your first investment plan.
          </AlertDescription>
        </Alert>
      )}

      <StrategyDialog
        isOpen={isNewDialogOpen}
        setIsOpen={setIsNewDialogOpen}
        onSuccess={(newStrategy) => setStrategies([newStrategy, ...strategies])}
      />
      {editingStrategy && (
        <StrategyDialog
            isOpen={!!editingStrategy}
            setIsOpen={() => setEditingStrategy(null)}
            strategy={editingStrategy}
            onSuccess={(updatedStrategy) => setStrategies(strategies.map(s => s.id === updatedStrategy.id ? updatedStrategy : s))}
        />
      )}
    </>
  );
}
