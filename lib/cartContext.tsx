"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CHANNA_PELLET_DETAILS } from "@/lib/product-details";
import { PRIMARY_PRODUCT_SLUG } from "@/lib/constants";
import {
  FREE_SHIPPING_THRESHOLD,
  MAX_QTY_PER_ITEM,
  calculateTotals,
} from "@/lib/pricing";
import { getProductImageSrc } from "@/lib/product-images";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  weight: string;
  quantity: number;
  stock?: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: any, quantity?: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  subtotal: number;
  shipping: number;
  total: number;
  totalCount: number;
  freeShippingThreshold: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "channa_pellet_cart_v2";
const DEFAULT_PRICE = 299;

function maxAllowedQuantity(stock?: number): number {
  if (typeof stock === "number" && Number.isFinite(stock) && stock >= 0) {
    return Math.max(0, Math.min(MAX_QTY_PER_ITEM, Math.floor(stock)));
  }
  return MAX_QTY_PER_ITEM;
}

/** Upgrade carts saved by older versions of the storefront. */
function normalizeSavedCartItem(raw: any): CartItem | null {
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw.id || "").trim();
  if (!id) return null;

  const isPrimary =
    raw.slug === PRIMARY_PRODUCT_SLUG ||
    raw.name === CHANNA_PELLET_DETAILS.name ||
    id === "prod-channa-pellet-250g";

  const price = Number(raw.price);
  const quantity = Math.max(1, Math.floor(Number(raw.quantity) || 1));
  const stock =
    raw.stock === undefined || raw.stock === null ? undefined : Math.max(0, Number(raw.stock) || 0);

  return {
    id,
    name: isPrimary ? CHANNA_PELLET_DETAILS.name : String(raw.name || "Channa Pellet"),
    price: Number.isFinite(price) && price > 0 ? price : DEFAULT_PRICE,
    originalPrice: Number.isFinite(Number(raw.originalPrice))
      ? Number(raw.originalPrice)
      : undefined,
    image: getProductImageSrc(raw.image),
    weight: isPrimary ? CHANNA_PELLET_DETAILS.weight : String(raw.weight || "250g"),
    quantity: Math.min(quantity, Math.max(1, maxAllowedQuantity(stock))),
    stock,
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const normalized = parsed
            .map(normalizeSavedCartItem)
            .filter((item: CartItem | null): item is CartItem => item !== null);
          setItems(normalized);
        }
      }
      // Remove the legacy key so outdated 100g images / pricing cannot return.
      localStorage.removeItem("channa_pellet_cart_v1");
    } catch (e) {
      console.warn("Failed to load cart from storage", e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Save to localStorage when items change
  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn("Failed to save cart to storage", e);
    }
  }, [items, isInitialized]);

  const addToCart = (product: any, quantity = 1) => {
    const id = String(product?._id || product?.id || product?.slug || "").trim();
    if (!id) return;

    const stock =
      product?.stock === undefined || product?.stock === null
        ? undefined
        : Math.max(0, Number(product.stock) || 0);
    const limit = maxAllowedQuantity(stock);
    if (limit <= 0) return;

    const qtyToAdd = Math.max(1, Math.min(Math.floor(quantity) || 1, limit));

    setItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === id);
      if (existingIndex > -1) {
        const updated = [...prev];
        const existing = updated[existingIndex];
        const nextStock = stock ?? existing.stock;
        const nextLimit = maxAllowedQuantity(nextStock);
        updated[existingIndex] = {
          ...existing,
          quantity: Math.min(existing.quantity + qtyToAdd, nextLimit),
          price: Number(product.price) > 0 ? Number(product.price) : existing.price,
          weight: product.weight || existing.weight,
          stock: nextStock,
        };
        return updated;
      }

      const newItem: CartItem = {
        id,
        name: product.name || "Channa Pellet",
        price: Number(product.price) > 0 ? Number(product.price) : DEFAULT_PRICE,
        originalPrice:
          Number(product.originalPrice) > 0 ? Number(product.originalPrice) : undefined,
        image: getProductImageSrc(product.image),
        weight:
          product.slug === PRIMARY_PRODUCT_SLUG
            ? CHANNA_PELLET_DETAILS.weight
            : product.weight || "250g",
        quantity: qtyToAdd,
        stock,
      };
      return [...prev, newItem];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    const cleanQty = Math.floor(quantity);
    if (cleanQty <= 0) {
      removeFromCart(id);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.min(cleanQty, Math.max(1, maxAllowedQuantity(item.stock))) }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const toggleCart = () => setIsCartOpen((prev) => !prev);

  // Totals come from the shared pricing module so the cart preview always
  // matches the server's authoritative calculation (₹60 shipping, free ≥ ₹500).
  const totals = useMemo(
    () => calculateTotals(items.map((item) => ({ price: item.price, quantity: item.quantity }))),
    [items]
  );
  const totalCount = totals.itemCount;

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        openCart,
        closeCart,
        toggleCart,
        subtotal: totals.subtotal,
        shipping: totals.shipping,
        total: totals.total,
        totalCount,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
