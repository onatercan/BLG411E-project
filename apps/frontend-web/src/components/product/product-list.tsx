"use client";

import { Product } from "@shared/products";
import { ProductCard } from "./product-card";

interface ProductListProps {
  products: Product[];
  onQuickView?: (product: Product) => void;
}

export function ProductList({ products, onQuickView }: ProductListProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-400">
          No products found. Try adjusting your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          viewMode="list"
          onQuickView={onQuickView}
        />
      ))}
    </div>
  );
}

