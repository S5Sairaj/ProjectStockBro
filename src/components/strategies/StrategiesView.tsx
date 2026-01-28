"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase, deleteDocumentNonBlocking } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, FileText, Pencil, Trash2 } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { StrategyDialog, type Strategy } from "./StrategyDialog";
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
import { collection, doc } from "firebase/firestore";


export default function StrategiesView() {
  const { user, isUserLoading: authLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const [editingStrategy, setEditingStrategy] = useState<Strategy | null>(null);
  const [isNewDialogOpen, setIsNewDialogOpen] = useState(false);

  const strategiesQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/strategies`);
  }, [firestore, user]);

  const { data: strategies, isLoading: strategiesLoading } = useCollection<Strategy>(strategiesQuery);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const handleDelete = async (id: string) => {
    if (!user) return;
    const strategyRef = doc(firestore, `users/${user.uid}/strategies`, id);
    deleteDocumentNonBlocking(strategyRef);
  };
  
  if (authLoading || strategiesLoading) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
        </div>
    );
  }
  
  if (!user) {
    return null;
  }

  const sortedStrategies = strategies ? [...strategies].sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis()) : [];
  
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

      {sortedStrategies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedStrategies.map((strategy) => (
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
        onSuccess={() => { /* No-op, useCollection handles updates */ }}
      />
      {editingStrategy && (
        <StrategyDialog
            isOpen={!!editingStrategy}
            setIsOpen={() => setEditingStrategy(null)}
            strategy={editingStrategy}
            onSuccess={() => { /* No-op, useCollection handles updates */ }}
        />
      )}
    </>
  );
}
