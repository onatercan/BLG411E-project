"use client";

import { useState } from "react";
import { Product } from "@shared/products";
import Image from "next/image";
import Link from "next/link";
import { Star, ShoppingCart, Heart, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/cart-context";
import { useWishlist } from "@/contexts/wishlist-context";

interface ProductCardProps {
  product: Product;
  viewMode?: "grid" | "list";
  onQuickView?: (product: Product) => void;
}

export function ProductCard({ product, viewMode = "grid", onQuickView }: ProductCardProps) {
  const { addItem: addToCart } = useCart();
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlist();
  const [isAddingToCart, setIsAddingToCart] = useState(false);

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

  const inWishlist = isInWishlist(product.id);
  const stock = toNumber(product.stock);

  // Check if product is new (created within last 30 days)
  const isNew = product.createdAt ? (() => {
    try {
      const createdAt = new Date(product.createdAt);
      const daysSinceCreation = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceCreation <= 30;
    } catch {
      return false;
    }
  })() : false;

  // Check if product has limited stock (less than 10 items)
  const isLimitedStock = stock > 0 && stock < 10;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (stock === 0) return;
    
    setIsAddingToCart(true);
    const price = typeof product.price === 'string' ? parseFloat(product.price) : product.price;
    addToCart({
      productId: product.id,
      productName: product.name,
      price,
      image: product.images[0] || "",
    });
    setTimeout(() => setIsAddingToCart(false), 500);
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    const price = typeof product.price === 'number' ? product.price : parseFloat(String(product.price));
    const salePrice = product.salePrice ? (typeof product.salePrice === 'number' ? product.salePrice : parseFloat(String(product.salePrice))) : undefined;
    
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist({
        productId: product.id,
        productName: product.name,
        price: salePrice && salePrice < price ? salePrice : price,
        image: product.images[0] || "",
        originalPrice: salePrice && salePrice < price ? price : undefined,
        category: product.category || undefined,
        brand: product.seller?.name || undefined,
        stock: stock,
        onSale: hasDiscount || false,
      });
    }
  };

  if (viewMode === "list") {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow">
        <div className="flex flex-col md:flex-row gap-4 p-4">
          <Link
            href={`/products/${product.id}`}
            className="relative aspect-square w-full md:w-48 h-48 bg-gray-100 dark:bg-gray-700 overflow-hidden rounded-lg flex-shrink-0"
          >
            <Image
              src={product.images[0] || "/placeholder-product.jpg"}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 200px"
            />
            <div className="absolute top-2 left-2 flex flex-col gap-1">
              {hasDiscount && (
                <div className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                  -{discountPercent}%
                </div>
              )}
              {isNew && (
                <div className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded">
                  New
                </div>
              )}
              {isLimitedStock && (
                <div className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded">
                  Limited Stock
                </div>
              )}
            </div>
          </Link>
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <Link href={`/products/${product.id}`}>
                <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100 mb-2 hover:text-blue-600 dark:hover:text-blue-400">
                  {product.name}
                </h3>
              </Link>
              {product.shortDescription && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                  {product.shortDescription}
                </p>
              )}
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm text-gray-700 dark:text-gray-300 ml-1">
                    {toNumber(product.averageRating).toFixed(1)}
                  </span>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-500">
                  ({product.totalReviews} reviews)
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-2">
                {hasDiscount ? (
                  <>
                    <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                      ${toNumber(finalPrice).toFixed(2)}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-500 line-through">
                      ${toNumber(product.price).toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    ${toNumber(finalPrice).toFixed(2)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {toNumber(product.stock) > 0 ? (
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
            <div className="flex items-center gap-2 mt-2">
              <Button
                variant="default"
                size="sm"
                onClick={handleAddToCart}
                disabled={isAddingToCart || stock === 0}
                className="flex-1"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                {isAddingToCart ? "Adding..." : "Add to Cart"}
              </Button>
              <Button
                variant={inWishlist ? "default" : "outline"}
                size="sm"
                onClick={handleWishlistToggle}
                className={inWishlist ? "bg-red-500 hover:bg-red-600" : ""}
              >
                <Heart className={`w-4 h-4 ${inWishlist ? "fill-white" : ""}`} />
              </Button>
              {onQuickView && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    onQuickView(product);
                  }}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Quick View
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
      <Link
        href={`/products/${product.id}`}
        className="relative aspect-square w-full bg-gray-100 dark:bg-gray-700 overflow-hidden group"
      >
        <Image
          src={product.images[0] || "/placeholder-product.jpg"}
          alt={product.name}
          fill
          className="object-cover p-2 group-hover:scale-105 transition-transform"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {hasDiscount && (
            <div className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              -{discountPercent}%
            </div>
          )}
          {isNew && (
            <div className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded">
              New
            </div>
          )}
          {isLimitedStock && (
            <div className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded">
              Limited Stock
            </div>
          )}
        </div>
      </Link>
      <div className="p-4 flex-1 flex flex-col">
        <Link href={`/products/${product.id}`}>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2 line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center gap-2 mb-2">
          <div className="flex items-center">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm text-gray-700 dark:text-gray-300 ml-1">
              {toNumber(product.averageRating).toFixed(1)}
            </span>
          </div>
          <span className="text-sm text-gray-500 dark:text-gray-500">
            ({product.totalReviews})
          </span>
        </div>
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-2">
            {hasDiscount ? (
              <>
                <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  ${toNumber(finalPrice).toFixed(2)}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-500 line-through">
                  ${toNumber(product.price).toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                ${toNumber(finalPrice).toFixed(2)}
              </span>
            )}
          </div>
          {toNumber(product.stock) > 0 ? (
            <span className="text-xs text-green-600 dark:text-green-400">
              In Stock
            </span>
          ) : (
            <span className="text-xs text-red-600 dark:text-red-400">
              Out of Stock
            </span>
          )}
        </div>
        <div className="flex gap-2 mt-2">
          <Button
            variant="default"
            size="icon"
            onClick={handleAddToCart}
            disabled={isAddingToCart || stock === 0}
            className="relative group"
            title={isAddingToCart ? "Adding..." : "Add to Cart"}
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-900 dark:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
              {isAddingToCart ? "Adding..." : "Add to Cart"}
            </span>
          </Button>
          <Button
            variant={inWishlist ? "default" : "outline"}
            size="icon"
            onClick={handleWishlistToggle}
            className={`relative group ${inWishlist ? "bg-red-500 hover:bg-red-600" : ""}`}
            title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
          >
            <Heart className={`w-4 h-4 ${inWishlist ? "fill-white" : ""}`} />
            <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-900 dark:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
              {inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
            </span>
          </Button>
          {onQuickView && (
            <Button
              variant="outline"
              size="icon"
              onClick={(e) => {
                e.preventDefault();
                onQuickView(product);
              }}
              title="Quick View"
              className="relative group"
            >
              <Eye className="w-4 h-4" />
              <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-900 dark:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                Quick View
              </span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

