"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useProduct } from "@/hooks/use-product";
import { ProductImageGallery } from "@/components/product/product-image-gallery";
import { ProductInfoTop } from "@/components/product/product-info-top";
import { ProductInfoDetails } from "@/components/product/product-info-details";
import { ProductActions } from "@/components/product/product-actions";
import { SellerInfo } from "@/components/product/seller-info";
import { ReviewList } from "@/components/product/review-list";
import { ReviewForm } from "@/components/product/review-form";
import { ProductRecommendations } from "@/components/product/product-recommendations";
import { ProductQA } from "@/components/product/product-qa";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { RecentlyViewed } from "@/components/product/recently-viewed";

const RECENTLY_VIEWED_KEY = "recently_viewed_products";

export default function ProductDetailPage() {
  const params = useParams();
  const productId = params.id as string;
  const { data: product, isLoading, error } = useProduct(productId);
  const [isSelectedSizeInStock, setIsSelectedSizeInStock] = useState(true);
  const [unavailableSizes, setUnavailableSizes] = useState<{ size: string; stock: number }[]>([]);

  // Track recently viewed
  useEffect(() => {
    if (product) {
      const saved = localStorage.getItem(RECENTLY_VIEWED_KEY);
      let recent: any[] = saved ? JSON.parse(saved) : [];
      
      // Remove current product if exists
      recent = recent.filter(item => item.id !== productId);
      
      // Add current product to the beginning
      const toNumber = (value: number | string | null | undefined): number => {
        if (value === null || value === undefined) return 0;
        return typeof value === 'number' ? value : parseFloat(String(value)) || 0;
      };
      
      const finalPrice = product.salePrice && toNumber(product.salePrice) < toNumber(product.price) 
        ? product.salePrice 
        : product.price;
      
      recent.unshift({
        id: product.id,
        name: product.name,
        price: new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(toNumber(finalPrice)),
        image: product.images[0] || "",
      });
      
      // Keep only last 10
      recent = recent.slice(0, 10);
      
      localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(recent));
    }
  }, [product, productId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">Loading product...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Product Not Found
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            The product you're looking for doesn't exist or has been removed.
          </p>
          <Link href="/">
            <Button>Go Back Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm">
          <ol className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
            <li>
              <Link href="/" className="hover:text-gray-900 dark:hover:text-gray-100">
                Home
              </Link>
            </li>
            <li>/</li>
            <li>
              <Link href="/products" className="hover:text-gray-900 dark:hover:text-gray-100">
                Products
              </Link>
            </li>
            <li>/</li>
            <li className="text-gray-900 dark:text-gray-100">{product.name}</li>
          </ol>
        </nav>

        {/* Main Product Section - 2 Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Left Column - Images */}
          <div>
            <ProductImageGallery
              images={product.images}
              productName={product.name}
            />
          </div>

          {/* Right Column - Top Info & Actions */}
          <div className="space-y-6">
            <ProductInfoTop 
              product={product} 
              onSizeSelectionChange={(size, inStock) => {
                setIsSelectedSizeInStock(inStock);
              }}
              onUnavailableSizesChange={(sizes) => {
                setUnavailableSizes(sizes);
              }}
            />
            <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
              <ProductActions product={product} isSizeInStock={isSelectedSizeInStock} unavailableSizes={unavailableSizes} />
            </div>
            <SellerInfo seller={product.seller} />
          </div>
        </div>

        {/* Details Section - Below main product info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Left + Middle columns - Product Details */}
          <div className="lg:col-span-2">
            <ProductInfoDetails product={product} />
          </div>

          {/* Right Column - Recommendations */}
          <div className="lg:col-span-1">
            <ProductRecommendations productId={product.id} />
          </div>
        </div>

        {/* Q&A Section */}
        <ProductQA productId={product.id} productName={product.name} />

        {/* Reviews Section */}
        <div className="mt-12 space-y-8">
          <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
              Customer Reviews
            </h2>
            {product.reviews && product.reviews.length > 0 ? (
              <ReviewList reviews={product.reviews} />
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No reviews yet. Be the first to review this product!
              </p>
            )}
          </div>

          {/* Review Form */}
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Write a Review
            </h3>
            <ReviewForm productId={product.id} reviews={product.reviews} />
          </div>
        </div>

        {/* Recently Viewed */}
        <RecentlyViewed currentProductId={product.id} />
      </div>
    </div>
  );
}

