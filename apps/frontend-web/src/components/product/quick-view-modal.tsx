"use client";

import { Product } from "@shared/products";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function QuickViewModal({ product, isOpen, onClose }: QuickViewModalProps) {
  if (!product) return null;

  const toNumber = (value: number | string | null | undefined): number => {
    if (value === null || value === undefined) return 0;
    return typeof value === 'number' ? value : parseFloat(String(value)) || 0;
  };

  const finalPrice = product.salePrice && toNumber(product.salePrice) < toNumber(product.price) 
    ? product.salePrice 
    : product.price;
  
  const hasDiscount = product.salePrice && toNumber(product.salePrice) < toNumber(product.price);
  const discountPercent = hasDiscount 
    ? Math.round(((toNumber(product.price) - toNumber(product.salePrice!)) / toNumber(product.price)) * 100)
    : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div className="relative aspect-square w-full bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
            <Image
              src={product.images[0] || "/placeholder-product.jpg"}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            {hasDiscount && (
              <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                -{discountPercent}%
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                {product.name}
              </h3>
              {product.shortDescription && (
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {product.shortDescription}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center">
                <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                <span className="text-lg text-gray-700 dark:text-gray-300 ml-1">
                  {toNumber(product.averageRating).toFixed(1)}
                </span>
              </div>
              <span className="text-gray-500 dark:text-gray-500">
                ({product.totalReviews} reviews)
              </span>
            </div>

            <div className="flex items-center gap-3">
              {hasDiscount ? (
                <>
                  <span className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    ${toNumber(finalPrice).toFixed(2)}
                  </span>
                  <span className="text-lg text-gray-500 dark:text-gray-500 line-through">
                    ${toNumber(product.price).toFixed(2)}
                  </span>
                </>
              ) : (
                <span className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  ${toNumber(finalPrice).toFixed(2)}
                </span>
              )}
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              {toNumber(product.stock) > 0 ? (
                <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                  ✓ In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="text-sm text-red-600 dark:text-red-400 font-medium">
                  Out of Stock
                </span>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <Link href={`/products/${product.id}`} className="flex-1">
                <Button className="w-full">View Full Details</Button>
              </Link>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

