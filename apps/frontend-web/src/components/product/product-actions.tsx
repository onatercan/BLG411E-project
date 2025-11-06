"use client";

import { Product } from "@shared/products";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/cart-context";
import { useWishlist } from "@/contexts/wishlist-context";
import { useAuth } from "@/contexts/auth-context";
import { ShoppingCart, Heart, Share2, Facebook, Twitter } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { NotifyMe } from "./notify-me";
import { LoginDialog } from "@/components/auth/login-dialog";

interface ProductActionsProps {
  product: Product;
  isSizeInStock?: boolean;
  unavailableSizes?: { size: string; stock: number }[];
}

export function ProductActions({ product, isSizeInStock = true, unavailableSizes = [] }: ProductActionsProps) {
  // Helper to safely convert to number
  const toNumber = (value: number | string | null | undefined): number => {
    if (value === null || value === undefined) return 0;
    return typeof value === 'number' ? value : parseFloat(String(value)) || 0;
  };

  const { addItem: addToCart } = useCart();
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const pathname = usePathname();
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  const inWishlist = isInWishlist(product.id);
  const stock = toNumber(product.stock);

  const handleAddToCart = () => {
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

  const handleBuyNow = () => {
    if (stock === 0) return;
    
    // Add to cart and redirect to checkout (for now, just add to cart)
    // In a full implementation, this would redirect to checkout page
    handleAddToCart();
    // Navigate to cart/checkout would go here
  };

  const handleWishlistToggle = () => {
    // Check if user is logged in
    if (!user) {
      setShowLoginDialog(true);
      return;
    }
    
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      const price = typeof product.price === 'string' ? parseFloat(product.price) : product.price;
      addToWishlist({
        productId: product.id,
        productName: product.name,
        price,
        image: product.images[0] || "",
        originalPrice: price,
        category: product.category || undefined,
        stock: typeof product.stock === 'number' ? product.stock : parseFloat(String(product.stock)),
        onSale: !!product.salePrice,
      });
    }
  };

  const handleShare = (platform: "facebook" | "twitter" | "copy") => {
    const shareText = `Check out ${product.name} on BrandBazaar!`;
    const shareUrl = currentUrl || `https://example.com${pathname}`;

    switch (platform) {
      case "facebook":
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
          "_blank"
        );
        break;
      case "twitter":
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
          "_blank"
        );
        break;
      case "copy":
        navigator.clipboard.writeText(shareUrl);
        // You could show a toast notification here
        break;
    }
  };

  // Hide Add to Cart and Buy Now if size is not in stock
  if (!isSizeInStock && stock > 0) {
    return (
      <div className="space-y-4">
        {/* Only show wishlist button if size is out of stock */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={handleWishlistToggle}
            variant="outline"
            className={`flex items-center justify-center gap-2 ${
              inWishlist
                ? "border-red-500 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                : ""
            }`}
            size="lg"
            aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart
              className={`w-5 h-5 ${inWishlist ? "fill-current" : ""}`}
            />
            <span className="hidden sm:inline">
              {inWishlist ? "In Wishlist" : "Add to Wishlist"}
            </span>
          </Button>
        </div>
        {/* Login Dialog */}
        <LoginDialog open={showLoginDialog} onOpenChange={setShowLoginDialog} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main action buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={handleAddToCart}
          disabled={stock === 0 || isAddingToCart}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          size="lg"
        >
          <ShoppingCart className="w-5 h-5 mr-2" />
          {isAddingToCart
            ? "Adding..."
            : stock === 0
            ? "Out of Stock"
            : "Add to Cart"}
        </Button>

        <Button
          onClick={handleBuyNow}
          disabled={stock === 0}
          className="flex-1 bg-orange-600 hover:bg-orange-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          size="lg"
        >
          Buy Now
        </Button>

        <Button
          onClick={handleWishlistToggle}
          variant="outline"
          className={`flex items-center justify-center gap-2 ${
            inWishlist
              ? "border-red-500 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
              : ""
          }`}
          size="lg"
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            className={`w-5 h-5 ${inWishlist ? "fill-current" : ""}`}
          />
          <span className="hidden sm:inline">
            {inWishlist ? "In Wishlist" : "Add to Wishlist"}
          </span>
        </Button>
      </div>

      {/* Notify Me */}
      <NotifyMe 
        productId={product.id} 
        productName={product.name}
        isOutOfStock={stock === 0}
        hasSalePrice={!!product.salePrice}
        unavailableSizes={unavailableSizes}
      />

      {/* Social share buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
        <span className="text-sm text-gray-600 dark:text-gray-400 mr-2">Share:</span>
        <Button
          onClick={() => handleShare("facebook")}
          variant="ghost"
          size="sm"
          className="p-2"
          aria-label="Share on Facebook"
        >
          <Facebook className="w-5 h-5 text-blue-600" />
        </Button>
        <Button
          onClick={() => handleShare("twitter")}
          variant="ghost"
          size="sm"
          className="p-2"
          aria-label="Share on Twitter"
        >
          <Twitter className="w-5 h-5 text-blue-400" />
        </Button>
        <Button
          onClick={() => handleShare("copy")}
          variant="ghost"
          size="sm"
          className="p-2"
          aria-label="Copy link"
        >
          <Share2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </Button>
      </div>
      
      {/* Login Dialog */}
      <LoginDialog open={showLoginDialog} onOpenChange={setShowLoginDialog} />
    </div>
  );
}

