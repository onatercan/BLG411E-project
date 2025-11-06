"use client";

import { useState, useEffect } from "react";
import { useWishlist } from "@/contexts/wishlist-context";
import { useCart } from "@/contexts/cart-context";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { LoginDialog } from "@/components/auth/login-dialog";
import { api } from "@/lib/api";
import {
  Grid3x3,
  List,
  ShoppingCart,
  Heart,
  Share2,
  Gift,
  Trash2,
  Sparkles,
  TrendingDown,
  AlertCircle,
  MessageSquarePlus,
  Star,
  Facebook,
  Twitter,
  Copy,
  Check,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@shared/products";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

type ViewMode = "grid" | "list";
type SortOption = "recent" | "price-low" | "price-high" | "discount";
type FilterOption = "all" | "in-stock" | "out-of-stock" | "on-sale" | "low-stock";

interface ProductWithDetails extends Product {
  wishlistId?: string;
  addedAt?: string;
  originalPrice?: number;
  priority?: number;
  notes?: string;
}

export default function WishlistPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { items: wishlistItems, removeItem, updateItem } = useWishlist();
  const { addItem: addToCart } = useCart();
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [filterBy, setFilterBy] = useState<FilterOption>("all");
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [noteValue, setNoteValue] = useState("");
  const [editingPriority, setEditingPriority] = useState<string | null>(null);
  const [priorityValue, setPriorityValue] = useState(3);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showGiftDialog, setShowGiftDialog] = useState(false);
  const [shareMessage, setShareMessage] = useState("");

  // Fetch product details for wishlist items
  useEffect(() => {
    async function fetchProducts() {
      if (wishlistItems.length === 0) {
        setProducts([]);
        setIsLoading(false);
        return;
      }

      try {
        const productPromises = wishlistItems.map(async (item) => {
          try {
            const data = await api.products.getById(item.productId);
            return {
              ...data.product,
              addedAt: item.addedAt,
              originalPrice: item.originalPrice || item.price,
              priority: item.priority || 3,
              notes: item.notes,
            };
          } catch (error) {
            console.error(`Failed to fetch product ${item.productId}:`, error);
            return null;
          }
        });

        const fetchedProducts = (await Promise.all(productPromises)).filter(
          (p) => p !== null
        ) as ProductWithDetails[];
        
        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Failed to fetch wishlist products:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchProducts();
  }, [wishlistItems]);

  // Show login prompt if not authenticated
  if (!authLoading && !user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Heart className="w-24 h-24 mx-auto mb-6 text-gray-300 dark:text-gray-600" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Sign In to View Your Wishlist
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
            Create an account or sign in to save items you love and get personalized recommendations.
          </p>
          <LoginDialog>
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
              Sign In / Create Account
            </Button>
          </LoginDialog>
        </div>
      </div>
    );
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  // Sorting logic
  const sortedProducts = [...products].sort((a, b) => {
    switch (sortBy) {
      case "recent":
        return new Date(b.addedAt || 0).getTime() - new Date(a.addedAt || 0).getTime();
      case "price-low":
        return (a.salePrice || a.price) - (b.salePrice || b.price);
      case "price-high":
        return (b.salePrice || b.price) - (a.salePrice || a.price);
      case "discount":
        const aDiscount = a.salePrice ? (a.price - a.salePrice) / a.price : 0;
        const bDiscount = b.salePrice ? (b.price - b.salePrice) / b.price : 0;
        return bDiscount - aDiscount;
      default:
        return 0;
    }
  });

  // Filtering logic
  const filteredProducts = sortedProducts.filter((product) => {
    switch (filterBy) {
      case "in-stock":
        return product.stock > 0;
      case "out-of-stock":
        return product.stock === 0;
      case "on-sale":
        return !!product.salePrice;
      case "low-stock":
        return product.stock > 0 && product.stock <= 5;
      default:
        return true;
    }
  });

  const handleMoveToCart = (product: ProductWithDetails) => {
    const price = product.salePrice || product.price;
    addToCart({
      productId: product.id,
      productName: product.name,
      price: typeof price === 'number' ? price : parseFloat(price),
      image: product.images[0] || "",
    });
  };

  const handleAddAllToCart = () => {
    filteredProducts.forEach((product) => {
      if (product.stock > 0) {
        handleMoveToCart(product);
      }
    });
  };

  const handleSaveNote = (productId: string) => {
    updateItem(productId, { notes: noteValue });
    setEditingNote(null);
    setNoteValue("");
  };

  const handleSavePriority = (productId: string) => {
    updateItem(productId, { priority: priorityValue });
    setEditingPriority(null);
    setPriorityValue(3);
  };

  const isRecentlyAdded = (addedAt: string) => {
    const daysSinceAdded = (Date.now() - new Date(addedAt).getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceAdded <= 7;
  };

  const getPriceChange = (product: ProductWithDetails) => {
    const original = product.originalPrice || product.price;
    const current = product.salePrice || product.price;
    const change = ((current - original) / original) * 100;
    return {
      percentage: change,
      dropped: change < 0,
      increased: change > 0,
    };
  };

  const formatPrice = (price: number | string) => {
    const numPrice = typeof price === 'number' ? price : parseFloat(price);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(numPrice);
  };

  const toNumber = (value: number | string | null | undefined): number => {
    if (value === null || value === undefined) return 0;
    return typeof value === 'number' ? value : parseFloat(String(value)) || 0;
  };

  const handleShare = (platform: "facebook" | "twitter" | "copy") => {
    const wishlistUrl = typeof window !== "undefined" ? window.location.href : "";
    const shareText = user ? `${user.email}'s BrandBazaar Wishlist` : "Check out my BrandBazaar Wishlist!";
    
    switch (platform) {
      case "facebook":
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(wishlistUrl)}&quote=${encodeURIComponent(shareText)}`,
          "_blank"
        );
        break;
      case "twitter":
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(wishlistUrl)}`,
          "_blank"
        );
        break;
      case "copy":
        navigator.clipboard.writeText(wishlistUrl);
        alert("Wishlist link copied to clipboard!");
        break;
    }
  };

  if (products.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Heart className="w-24 h-24 mx-auto mb-6 text-gray-300 dark:text-gray-600" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Your Wishlist is Empty
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
            Start adding items you love to save them for later!
          </p>
          <Link href="/products">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
              Browse Products
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <Heart className="w-8 h-8 text-red-600" />
                My Wishlist
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {products.length} {products.length === 1 ? "item" : "items"} saved
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowGiftDialog(true)}>
                <Gift className="w-4 h-4 mr-2" />
                Gift Mode
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowShareDialog(true)}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          </div>

          {/* Filters and View Toggle */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm"
              >
                <option value="recent">Recently Added</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="discount">Most Discounted</option>
              </select>

              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value as FilterOption)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm"
              >
                <option value="all">All Items</option>
                <option value="in-stock">In Stock Only</option>
                <option value="out-of-stock">Out of Stock</option>
                <option value="on-sale">On Sale</option>
                <option value="low-stock">Low Stock Alert</option>
              </select>

              {filteredProducts.length > 0 && (
                <Button
                  onClick={handleAddAllToCart}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  size="sm"
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Add All to Cart
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2 border border-gray-300 dark:border-gray-600 rounded-lg p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded ${viewMode === "grid" ? "bg-blue-600 text-white" : "text-gray-600 dark:text-gray-400"}`}
              >
                <Grid3x3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded ${viewMode === "list" ? "bg-blue-600 text-white" : "text-gray-600 dark:text-gray-400"}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Smart Reminders and Alerts */}
        {(filteredProducts.some(p => toNumber(p.stock) > 0 && toNumber(p.stock) <= 5) || 
          filteredProducts.some(p => getPriceChange(p).dropped)) && (
          <div className="mb-6 space-y-3">
            {filteredProducts.filter(p => toNumber(p.stock) > 0 && toNumber(p.stock) <= 5).length > 0 && (
              <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-1">
                      Low Stock Alert
                    </h3>
                    <p className="text-sm text-orange-800 dark:text-orange-200">
                      {filteredProducts.filter(p => toNumber(p.stock) > 0 && toNumber(p.stock) <= 5).length}{" "}
                      {filteredProducts.filter(p => toNumber(p.stock) > 0 && toNumber(p.stock) <= 5).length === 1 ? "item" : "items"} in your wishlist have low stock! Don't miss out.
                    </p>
                  </div>
                </div>
              </div>
            )}
            {filteredProducts.filter(p => getPriceChange(p).dropped).length > 0 && (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <div className="flex items-start gap-3">
                  <TrendingDown className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-green-900 dark:text-green-100 mb-1">
                      Price Drop Alert!
                    </h3>
                    <p className="text-sm text-green-800 dark:text-green-200">
                      {filteredProducts.filter(p => getPriceChange(p).dropped).length}{" "}
                      {filteredProducts.filter(p => getPriceChange(p).dropped).length === 1 ? "item" : "items"} in your wishlist have dropped in price! Great time to buy.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Products Display */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              No items match your filters
            </p>
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                : "space-y-4"
            }
          >
            {filteredProducts.map((product) => {
              const priceChange = getPriceChange(product);
              const stock = toNumber(product.stock);
              const currentPrice = product.salePrice || product.price;
              const originalPrice = product.originalPrice || product.price;

              return (
                <div
                  key={product.id}
                  className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow ${
                    viewMode === "list" ? "flex" : ""
                  }`}
                >
                  {/* Image */}
                  <Link
                    href={`/products/${product.id}`}
                    className={`relative bg-gray-100 dark:bg-gray-700 overflow-hidden ${viewMode === "grid" ? "aspect-square w-full" : "w-48 h-48 flex-shrink-0"}`}
                  >
                    <Image
                      src={product.images[0] || "/placeholder-product.jpg"}
                      alt={product.name}
                      fill
                      className="object-cover p-2"
                      sizes={viewMode === "grid" ? "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw" : "192px"}
                    />
                    {isRecentlyAdded(product.addedAt!) && (
                      <div className="absolute top-2 left-2 bg-green-600 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Recently Added
                      </div>
                    )}
                    {product.salePrice && (
                      <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded-lg text-xs font-bold">
                        {Math.round(((toNumber(product.price) - toNumber(product.salePrice)) / toNumber(product.price)) * 100)}% OFF
                      </div>
                    )}
                  </Link>

                  {/* Details */}
                  <div className="p-4 flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <Link href={`/products/${product.id}`}>
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100 line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400">
                          {product.name}
                        </h3>
                      </Link>
                      {editingPriority === product.id ? (
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-4 h-4 cursor-pointer ${
                                star <= priorityValue
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-gray-300 dark:text-gray-600"
                              }`}
                              onClick={() => setPriorityValue(star)}
                            />
                          ))}
                          <button
                            onClick={() => handleSavePriority(product.id)}
                            className="ml-1 text-xs text-blue-600"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingPriority(product.id);
                            setPriorityValue(product.priority || 3);
                          }}
                          className="flex items-center gap-0.5 text-xs"
                        >
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < (product.priority || 3)
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-gray-300 dark:text-gray-600"
                              }`}
                            />
                          ))}
                        </button>
                      )}
                    </div>

                    {/* Price */}
                    <div className="mb-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                          {formatPrice(currentPrice)}
                        </span>
                        {product.salePrice && (
                          <span className="text-lg text-gray-500 dark:text-gray-400 line-through">
                            {formatPrice(product.price)}
                          </span>
                        )}
                      </div>
                      {priceChange.dropped && (
                        <div className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm font-medium">
                          <TrendingDown className="w-4 h-4" />
                          Price dropped {Math.abs(priceChange.percentage).toFixed(1)}%
                        </div>
                      )}
                    </div>

                    {/* Stock Status & Alerts */}
                    <div className="mb-3 space-y-1">
                      {stock === 0 ? (
                        <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-sm">
                          <AlertCircle className="w-4 h-4" />
                          Out of Stock
                        </div>
                      ) : stock <= 5 ? (
                        <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 text-sm font-medium bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded">
                          <AlertCircle className="w-4 h-4" />
                          Only {stock} left!
                        </div>
                      ) : (
                        <div className="text-sm text-green-600 dark:text-green-400">
                          In Stock
                        </div>
                      )}
                    </div>

                    {/* Notes */}
                    {editingNote === product.id ? (
                      <div className="mb-3">
                        <textarea
                          value={noteValue}
                          onChange={(e) => setNoteValue(e.target.value)}
                          placeholder="Add a note..."
                          rows={2}
                          className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                        />
                        <button
                          onClick={() => handleSaveNote(product.id)}
                          className="text-xs text-blue-600 mr-2"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setEditingNote(null);
                            setNoteValue("");
                          }}
                          className="text-xs text-gray-600 dark:text-gray-400"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="mb-3">
                        {product.notes ? (
                          <p className="text-xs text-gray-700 dark:text-gray-300 mb-1">
                            {product.notes}
                          </p>
                        ) : (
                          <button
                            onClick={() => setEditingNote(product.id)}
                            className="text-xs text-gray-600 dark:text-gray-400 hover:text-blue-600 flex items-center gap-1"
                          >
                            <MessageSquarePlus className="w-3 h-3" />
                            Add note
                          </button>
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleMoveToCart(product)}
                        disabled={stock === 0}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm"
                        size="sm"
                      >
                        <ShoppingCart className="w-4 h-4 mr-1" />
                        {stock === 0 ? "Out" : "Cart"}
                      </Button>
                      <Button
                        onClick={() => removeItem(product.id)}
                        variant="outline"
                        size="sm"
                        className="border-red-300 text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-900/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Your Wishlist</DialogTitle>
            <DialogDescription>
              Share your wishlist with friends and family
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Wishlist Link</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={typeof window !== "undefined" ? window.location.href : ""}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleShare("copy")}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Share on social media</label>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleShare("facebook")}
                >
                  <Facebook className="w-4 h-4 mr-2 text-blue-600" />
                  Facebook
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleShare("twitter")}
                >
                  <Twitter className="w-4 h-4 mr-2 text-blue-400" />
                  Twitter
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowShareDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Gift Mode Dialog */}
      <Dialog open={showGiftDialog} onOpenChange={setShowGiftDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gift Request Mode</DialogTitle>
            <DialogDescription>
              Add a personal message for gift givers
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Textarea
              placeholder="Add a personal message to your gift request (e.g., 'I'm saving up for my birthday next month!')"
              value={shareMessage}
              onChange={(e) => setShareMessage(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowGiftDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                alert("Gift mode activated! Your message will be visible when sharing your wishlist.");
                setShowGiftDialog(false);
              }}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Activate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

