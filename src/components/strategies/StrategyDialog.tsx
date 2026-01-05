"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { addStrategy, updateStrategy, type Strategy } from "@/lib/firestore-actions";
import { useAuth } from "@/lib/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Timestamp } from "firebase/firestore";

const formSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters." }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }),
});

interface StrategyDialogProps {
  strategy?: Strategy;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onSuccess: (strategy: Strategy) => void;
}

export function StrategyDialog({ strategy, isOpen, setIsOpen, onSuccess }: StrategyDialogProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: strategy?.title || "",
      description: strategy?.description || "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: "destructive", title: "Not authenticated" });
      return;
    }
    setIsLoading(true);
    try {
      if (strategy) {
        await updateStrategy(strategy.id!, values.title, values.description);
        onSuccess({ ...strategy, ...values });
        toast({ title: "Success", description: "Your strategy has been updated." });
      } else {
        await addStrategy({
          userId: user.uid,
          title: values.title,
          description: values.description,
        });
        // We can't know the ID here, so we pass back a temporary object. The view will refetch.
        onSuccess({ ...values, userId: user.uid, id: 'temp-id', createdAt: Timestamp.now() });
        toast({ title: "Success", description: "Your new strategy has been created." });
      }
      form.reset({ title: '', description: '' });
      setIsOpen(false);
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Something went wrong." });
    } finally {
      setIsLoading(false);
    }
  }

  const title = strategy ? "Edit Strategy" : "Create New Strategy";
  const description = strategy ? "Make changes to your existing strategy." : "Define a new investment strategy.";

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Long-term Growth" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe your strategy, goals, and risk tolerance..."
                      className="min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {strategy ? 'Save Changes' : 'Create Strategy'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
