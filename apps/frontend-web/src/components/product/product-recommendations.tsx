"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { api } from "@/lib/api";
import { Product } from "@shared/products";

interface ProductRecommendationsProps {
  productId: string;
}

export function ProductRecommendations({ productId }: ProductRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        const response = await api.products.getRecommendations(productId, 4);
        setRecommendations(response.products);
      } catch (error) {
        console.error("Failed to load recommendations:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchRecommendations();
  }, [productId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <div>
      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
        You May Also Like
      </h3>
      <div className="space-y-4">
        {recommendations.map((product) => (
          <Link
            key={product.id}
            href={`/products/${product.id}`}
            className="block bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div className="flex gap-3 p-3">
              <div className="relative w-20 h-20 bg-gray-100 dark:bg-gray-700 overflow-hidden rounded-md flex-shrink-0">
                <Image
                  src={product.images[0] || "/placeholder-product.jpg"}
                  alt={product.name}
                  fill
                  className="object-cover p-1"
                  sizes="80px"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm text-gray-900 dark:text-gray-100 line-clamp-2 mb-1">
                  {product.name}
                </h4>
                <div className="flex items-center gap-1 mb-1">
                  <span className="text-xs text-yellow-600 dark:text-yellow-400">
                    {(typeof product.averageRating === 'number' ? product.averageRating : parseFloat(String(product.averageRating))).toFixed(1)}
                  </span>
                  <span className="text-xs">⭐</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                    ${typeof product.price === 'number' ? product.price.toFixed(2) : parseFloat(String(product.price)).toFixed(2)}
                  </span>
                  {(typeof product.stock === 'number' ? product.stock : parseFloat(String(product.stock)) || 0) > 0 ? (
                    <span className="text-xs text-green-600 dark:text-green-400">
                      In Stock
                    </span>
                  ) : (
                    <span className="text-xs text-red-600 dark:text-red-400">
                      Out of Stock
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

