"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Product } from "@shared/products";
import { BadgeCheck, Star } from "lucide-react";
import { SizeSelector } from "./size-selector";
import { VisitorCount } from "./visitor-count";
import { InstallmentsInfo } from "./installments-info";
import { Button } from "../ui/button";

interface ProductInfoTopProps {
  product: Product;
  onSizeSelectionChange?: (size: string | null, inStock: boolean) => void;
  onUnavailableSizesChange?: (sizes: { size: string; stock: number }[]) => void;
}

export function ProductInfoTop({ product, onSizeSelectionChange, onUnavailableSizesChange }: ProductInfoTopProps) {
  const [selectedSizeInStock, setSelectedSizeInStock] = useState(true);
  const [currentStock, setCurrentStock] = useState<number | null>(null);
  
  // Track unavailable sizes
  const [unavailableSizes, setUnavailableSizes] = useState<{ size: string; stock: number }[]>([]);
  
  // Update parent when unavailable sizes change
  useEffect(() => {
    onUnavailableSizesChange?.(unavailableSizes);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unavailableSizes]);
  // Helper to safely convert to number
  const toNumber = (value: number | string | null | undefined): number => {
    if (value === null || value === undefined) return 0;
    return typeof value === 'number' ? value : parseFloat(String(value)) || 0;
  };

  const formatPrice = (price: number | string) => {
    const numPrice = typeof price === 'number' ? price : parseFloat(price);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(numPrice);
  };

  const renderStars = (rating: number | string) => {
    const numRating = toNumber(rating);
    const fullStars = Math.floor(numRating);
    const hasHalfStar = numRating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: fullStars }).map((_, i) => (
          <Star
            key={`full-${i}`}
            className="w-5 h-5 fill-yellow-400 text-yellow-400"
          />
        ))}
        {hasHalfStar && (
          <Star className="w-5 h-5 fill-yellow-400/50 text-yellow-400" />
        )}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <Star
            key={`empty-${i}`}
            className="w-5 h-5 fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700"
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Title, rating, legit check */}
      <div className="space-y-3">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          {product.name}
        </h1>
        <div className="flex items-center gap-4">
          {(() => {
            const avgRating = toNumber(product.averageRating);
            const totalReviews = toNumber(product.totalReviews);
            
            return avgRating > 0 ? (
              <>
                {renderStars(avgRating)}
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {avgRating.toFixed(1)} ({totalReviews}{" "}
                  {totalReviews === 1 ? "review" : "reviews"})
                </span>
              </>
            ) : (
              <span className="text-sm text-gray-500 dark:text-gray-400">
                No reviews yet
              </span>
            );
          })()}
        </div>
        
        {/* Visitor Count */}
        <VisitorCount productId={product.id} />

        {/* Legit check status */}
        <div className="flex flex-wrap gap-3 items-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
            <BadgeCheck className="h-4 w-4" aria-hidden />
            Legit check ready
          </span>
          <Button asChild variant="outline" size="sm" className="text-sm">
            <Link href={`/legit-check/${product.id}`} prefetch={false}>
              View COA & checklist
            </Link>
          </Button>
        </div>
      </div>

      {/* Price */}
      <div className="space-y-2">
        <div className="flex items-baseline gap-2">
          {(() => {
            const price = typeof product.price === 'string' ? parseFloat(product.price) : product.price;
            const salePrice = product.salePrice ? (typeof product.salePrice === 'string' ? parseFloat(product.salePrice) : product.salePrice) : null;
            
            if (salePrice && salePrice < price) {
              return (
                <>
                  <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                    {formatPrice(salePrice)}
                  </span>
                  <span className="text-2xl text-gray-500 dark:text-gray-400 line-through">
                    {formatPrice(price)}
                  </span>
                  <span className="text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded">
                    {Math.round(((price - salePrice) / price) * 100)}% OFF
                  </span>
                </>
              );
            }
            return (
              <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                {formatPrice(price)}
              </span>
            );
          })()}
        </div>
        {/* Financing option - show installment payment */}
        {(() => {
          const finalPrice = product.salePrice && toNumber(product.salePrice) < toNumber(product.price) 
            ? toNumber(product.salePrice) 
            : toNumber(product.price);
          
          if (finalPrice > 50) {
            const monthlyPayment = Math.round(finalPrice / 4);
            return (
              <div className="text-sm">
                <InstallmentsInfo monthlyPayment={monthlyPayment} totalPrice={finalPrice} />
              </div>
            );
          }
          return null;
        })()}
      </div>

      {/* Size Selector */}
      {product.specifications?.Size && (
        <SizeSelector 
          sizes={product.specifications.Size} 
          onSizeChange={(size, inStock) => {
            setSelectedSizeInStock(inStock);
            onSizeSelectionChange?.(size, inStock);
          }}
          onStockChange={(stock) => {
            setCurrentStock(stock);
          }}
          onAllSizesChange={(allSizes) => {
            // Filter to only unavailable sizes
            const unavailable = allSizes.filter(s => s.stock === 0);
            setUnavailableSizes(unavailable);
          }}
        />
      )}

      {/* Stock status */}
      <div className="flex items-center gap-2">
        {(() => {
          const stock = currentStock !== null ? currentStock : toNumber(product.stock);
          if (stock > 0 && stock <= 5) {
            return (
              <span className="text-sm text-orange-600 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-lg border border-orange-200 dark:border-orange-800">
                ⚠️ Only {stock} left in stock!
              </span>
            );
          }
          if (stock > 5) {
            return (
              <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                In Stock ({stock} available)
              </span>
            );
          }
          return (
            <span className="text-sm text-red-600 dark:text-red-400 font-medium">
              Out of Stock
            </span>
          );
        })()}
      </div>

      {/* Shipping Info */}
      {(product.shippingInfo || product.estimatedDeliveryDays) && selectedSizeInStock && (
        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
            Shipping Information
          </div>
          {product.estimatedDeliveryDays && (() => {
            const days = toNumber(product.estimatedDeliveryDays);
            return (
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Estimated delivery: {days} {days === 1 ? "day" : "days"}
              </div>
            );
          })()}
          {product.shippingInfo && (
            <div className="text-sm text-gray-700 dark:text-gray-300 mt-1">
              {product.shippingInfo}
            </div>
          )}
        </div>
      )}
      
      {/* Return Policy */}
      {selectedSizeInStock && (
        <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-start gap-2">
            <span className="text-lg">✓</span>
            <div>
              <div className="text-sm font-medium text-green-900 dark:text-green-100">
                Easy Returns in 14 Days
              </div>
              <div className="text-xs text-green-700 dark:text-green-300 mt-1">
                Free return shipping. Full refund or exchange. No questions asked.
              </div>
            </div>
          </div>
        </div>
      )}
      {!selectedSizeInStock && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
          <div className="text-sm font-medium text-red-900 dark:text-red-100">
            ⚠️ Selected size is out of stock
          </div>
          <div className="text-xs text-red-700 dark:text-red-300 mt-1">
            Not shippable due to selected size not being in stock
          </div>
        </div>
      )}
    </div>
  );
}

