"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

const RECENTLY_VIEWED_KEY = "recently_viewed_products";

interface RecentProduct {
  id: string;
  name: string;
  price: string;
  image: string;
}

export function RecentlyViewed({ currentProductId }: { currentProductId: string }) {
  const [recentProducts, setRecentProducts] = useState<RecentProduct[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(RECENTLY_VIEWED_KEY);
    const recent: RecentProduct[] = saved ? JSON.parse(saved) : [];
    
    // Filter out current product and limit to 6
    const filtered = recent
      .filter(product => product.id !== currentProductId)
      .slice(0, 6);
    
    setRecentProducts(filtered);
  }, [currentProductId]);

  if (recentProducts.length === 0) {
    return null;
  }

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 pt-8 mt-8">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
        Recently Viewed
      </h2>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {recentProducts.map((product) => (
          <Link
            key={product.id}
            href={`/products/${product.id}`}
            className="flex-shrink-0 w-40 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div className="relative aspect-square w-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
              <Image
                src={product.image || "/placeholder-product.jpg"}
                alt={product.name}
                fill
                className="object-cover p-2"
                sizes="160px"
              />
            </div>
            <div className="p-2">
              <h3 className="font-medium text-xs text-gray-900 dark:text-gray-100 mb-1 line-clamp-2">
                {product.name}
              </h3>
              <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                {product.price}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

