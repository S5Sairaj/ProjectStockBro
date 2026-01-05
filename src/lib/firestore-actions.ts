"use server";

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  deleteDoc,
  Timestamp,
} from "firebase/firestore";
import { revalidatePath } from "next/cache";
import { db } from "./firebase";

// Portfolio Actions
export type PortfolioItem = {
  id?: string;
  userId: string;
  symbol: string;
  name: string;
  shares: number;
  purchasePrice: number;
  purchaseDate: Timestamp;
};

export async function addStockToPortfolio(item: Omit<PortfolioItem, "id" | "purchaseDate">) {
  await addDoc(collection(db, "portfolio"), { ...item, purchaseDate: Timestamp.now() });
  revalidatePath("/portfolio");
}

export async function getPortfolio(userId: string): Promise<PortfolioItem[]> {
  const q = query(collection(db, "portfolio"), where("userId", "==", userId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PortfolioItem));
}

export async function updatePortfolioItem(id: string, shares: number, purchasePrice: number) {
  const itemRef = doc(db, "portfolio", id);
  await updateDoc(itemRef, { shares, purchasePrice });
  revalidatePath("/portfolio");
}

export async function deletePortfolioItem(id: string) {
  await deleteDoc(doc(db, "portfolio", id));
  revalidatePath("/portfolio");
}

// Strategy Actions
export type Strategy = {
  id?: string;
  userId: string;
  title: string;
  description: string;
  createdAt: Timestamp;
};

export async function addStrategy(item: Omit<Strategy, "id" | "createdAt">) {
  await addDoc(collection(db, "strategies"), { ...item, createdAt: Timestamp.now() });
  revalidatePath("/strategies");
}

export async function getStrategies(userId: string): Promise<Strategy[]> {
  const q = query(collection(db, "strategies"), where("userId", "==", userId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Strategy));
}

export async function updateStrategy(id: string, title: string, description: string) {
  const itemRef = doc(db, "strategies", id);
  await updateDoc(itemRef, { title, description });
  revalidatePath("/strategies");
}

export async function deleteStrategy(id: string) {
  await deleteDoc(doc(db, "strategies", id));
  revalidatePath("/strategies");
}
