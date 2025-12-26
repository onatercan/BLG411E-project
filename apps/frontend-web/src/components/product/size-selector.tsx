"use client";

import { useState, useEffect, useMemo } from "react";
import { SizeGuide } from "./size-guide";
import { ProductVariant } from "@shared/products";

interface SizeSelectorProps {
  sizes?: string; // e.g., "US 7-15" (fallback if no variants)
  variants?: ProductVariant[]; // Actual variants from database
  onSizeChange?: (size: string, inStock: boolean) => void;
  onStockChange?: (stock: number) => void;
  onAllSizesChange?: (allSizes: { size: string; stock: number }[]) => void;
}

export function SizeSelector({ sizes, variants, onSizeChange, onStockChange, onAllSizesChange }: SizeSelectorProps) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const sizeData = useMemo(() => {
    if (variants && variants.length > 0) {
      const sizeMap = new Map<string, number>();
      
      variants.forEach((variant) => {
        const currentStock = sizeMap.get(variant.size) || 0;
        sizeMap.set(variant.size, currentStock + variant.stockQuantity);
      });

      const sizesArray = Array.from(sizeMap.entries())
        .map(([size, stock]) => ({ size, stock }))
        .sort((a, b) => {
          const aNum = parseFloat(a.size);
          const bNum = parseFloat(b.size);
          if (!isNaN(aNum) && !isNaN(bNum)) {
            return aNum - bNum;
          }
          return a.size.localeCompare(b.size);
        });

      return {
        sizes: sizesArray.map((s) => s.size),
        stock: Object.fromEntries(sizeMap),
        availability: Object.fromEntries(
          sizesArray.map((s) => [s.size, s.stock > 0])
        ),
      };
    }

    const parseSizes = (sizeString?: string): string[] => {
      if (!sizeString) return [];
      
      const match = sizeString.match(/US\s*(\d+)-(\d+)/i);
      if (match) {
        const start = parseInt(match[1], 10);
        const end = parseInt(match[2], 10);
        const sizesArray: string[] = [];
        
        for (let i = start; i <= end; i++) {
          sizesArray.push(`${i}`);
        }
        return sizesArray;
      }
      
      const singleMatch = sizeString.match(/US\s*(\d+)/i);
      if (singleMatch) {
        return [singleMatch[1]];
      }
      
      return [];
    };

    const availableSizes = parseSizes(sizes);
    return {
      sizes: availableSizes,
      stock: {} as Record<string, number>,
      availability: {} as Record<string, boolean>,
    };
  }, [variants, sizes]);

  useEffect(() => {
    const allSizes = sizeData.sizes.map((size) => ({
      size,
      stock: sizeData.stock[size] ?? 0,
    }));
    onAllSizesChange?.(allSizes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sizeData]);

  const handleSizeClick = (size: string) => {
    setSelectedSize(size);
    const isAvailable = sizeData.availability[size] ?? false;
    const stockCount = sizeData.stock[size] ?? 0;
    onSizeChange?.(size, isAvailable);
    onStockChange?.(isAvailable ? stockCount : 0);
  };

  if (sizeData.sizes.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-baseline">
         <h3 className="text-sm font-bold uppercase tracking-widest">
           Select Size (US)
         </h3>
         <SizeGuide />
      </div>
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
        {sizeData.sizes.map((size) => {
          const isAvailable = sizeData.availability[size] ?? false;
          return (
            <button
              key={size}
              onClick={() => handleSizeClick(size)}
              disabled={!isAvailable}
              className={`h-12 w-full border text-sm font-medium transition-all ${
                !isAvailable
                  ? "border-border bg-secondary/20 text-muted-foreground cursor-not-allowed diagonal-strike"
                  : selectedSize === size
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:border-foreground"
              }`}
            >
              {size}
            </button>
          );
        })}
      </div>
      {!variants || variants.length === 0 ? (
        sizes && (
          <p className="text-xs font-mono text-muted-foreground">
            Range: {sizes}
          </p>
        )
      ) : null}
    </div>
  );
}
