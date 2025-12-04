"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { Product } from "@shared/products";
import { ProductGrid } from "@/components/product/product-grid";
import { ProductList } from "@/components/product/product-list";
import { FilterSidebar } from "@/components/product/filter-sidebar";
import { SortDropdown, SortOption } from "@/components/product/sort-dropdown";
import { SearchBar } from "@/components/product/search-bar";
import { Pagination } from "@/components/product/pagination";
import { QuickViewModal } from "@/components/product/quick-view-modal";
import { Button } from "@/components/ui/button";
import { Grid3x3, List } from "lucide-react";
import { Label } from "@/components/ui/label";

type ViewMode = "grid" | "list";

function ProductsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  // Filter states
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState<string[]>(() => {
    const catParam = searchParams.get("category");
    if (catParam) {
      // Support both comma-separated and single value
      return catParam.includes(",") ? catParam.split(",") : [catParam];
    }
    return [];
  });
  const [brand, setBrand] = useState<string[]>(() => {
    const brandParam = searchParams.get("brand");
    if (brandParam) {
      // Support both comma-separated and single value
      return brandParam.includes(",") ? brandParam.split(",") : [brandParam];
    }
    return [];
  });
  const [seller, setSeller] = useState<string[]>(() => {
    const sellerParam = searchParams.get("seller");
    if (sellerParam) {
      // Support both comma-separated and single value
      return sellerParam.includes(",") ? sellerParam.split(",") : [sellerParam];
    }
    return [];
  });
  const [minPrice, setMinPrice] = useState<number | undefined>(
    searchParams.get("minPrice") ? parseFloat(searchParams.get("minPrice")!) : undefined
  );
  const [maxPrice, setMaxPrice] = useState<number | undefined>(
    searchParams.get("maxPrice") ? parseFloat(searchParams.get("maxPrice")!) : undefined
  );
  const [inStock, setInStock] = useState<boolean | undefined>(
    searchParams.get("inStock") === "true" ? true : undefined
  );
  const [discountOnly, setDiscountOnly] = useState<boolean | undefined>(
    searchParams.get("discountOnly") === "true" ? true : undefined
  );
  const [rating, setRating] = useState<number | undefined>(
    searchParams.get("rating") ? parseFloat(searchParams.get("rating")!) : undefined
  );
  const [sort, setSort] = useState<SortOption | undefined>(
    (searchParams.get("sort") as SortOption) || undefined
  );
  const [attributes, setAttributes] = useState<{
    size?: string[];
    color?: string[];
    material?: string[];
  } | undefined>(() => {
    const attrsParam = searchParams.get("attributes");
    if (attrsParam) {
      try {
        const parsed = JSON.parse(attrsParam);
        // Convert single values to arrays for backward compatibility
        return {
          size: parsed.size ? (Array.isArray(parsed.size) ? parsed.size : [parsed.size]) : undefined,
          color: parsed.color ? (Array.isArray(parsed.color) ? parsed.color : [parsed.color]) : undefined,
          material: parsed.material ? (Array.isArray(parsed.material) ? parsed.material : [parsed.material]) : undefined,
        };
      } catch {
        return undefined;
      }
    }
    return undefined;
  });

  // Available options for filters - TÜM kategorileri, markaları ve seller'ları saklamak için
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  const [availableSellers, setAvailableSellers] = useState<string[]>([]);
  const [allCategories, setAllCategories] = useState<string[]>([]); // TÜM kategoriler
  const [allBrands, setAllBrands] = useState<string[]>([]); // TÜM markalar (from specifications.Brand)
  const [allSellers, setAllSellers] = useState<string[]>([]); // TÜM seller'lar (from seller.name)
  const [availableSizes, setAvailableSizes] = useState<string[]>([]);
  const [availableColors, setAvailableColors] = useState<string[]>([]);
  const [availableMaterials, setAvailableMaterials] = useState<string[]>([]);
  const [minPriceRange, setMinPriceRange] = useState(0);
  const [maxPriceRange, setMaxPriceRange] = useState(1000);

  // Update URL query params
  const updateQueryParams = useCallback((updates: Record<string, string | number | boolean | undefined>) => {
    const params = new URLSearchParams();
    // Copy existing params
    searchParams.forEach((value, key) => {
      params.set(key, value);
    });
    
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === "" || value === false) {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });
    
    // Reset to page 1 when filters change
    if (!updates.page) {
      params.set("page", "1");
    }
    
    router.push(`/products?${params.toString()}`, { scroll: false });
  }, [router, searchParams]);

  // TÜM kategorileri, markaları ve attributes'leri AYRI bir useEffect ile al (sadece bir kez)
  useEffect(() => {
    async function fetchAllCategoriesAndBrands() {
      try {
        const allProductsResponse = await api.products.getAll({
          page: 1,
          limit: 100, // Backend max limit is 100
        });
        
        const allCats = new Set<string>();
        const allBr = new Set<string>(); // Brands from specifications.Brand
        const allSell = new Set<string>(); // Sellers from seller.name
        const allSizes = new Set<string>();
        const allColors = new Set<string>();
        const allMaterials = new Set<string>();
        
        allProductsResponse.products.forEach((product) => {
          if (product.category) allCats.add(product.category);
          if (product.seller?.name) allSell.add(product.seller.name);
          
          // Extract attributes from specifications (case-insensitive)
          if (product.specifications) {
            // Check both lowercase and capitalized keys
            const specs = product.specifications;
            const brand = specs.brand || specs.Brand || specs.BRAND;
            const size = specs.size || specs.Size || specs.SIZE;
            const color = specs.color || specs.Color || specs.COLOR;
            const material = specs.material || specs.Material || specs.MATERIAL;
            
            // Extract brand from specifications
            if (brand) allBr.add(String(brand));
            
            // Parse size ranges (e.g., "US 8-12" -> ["8", "9", "10", "11", "12"])
            if (size) {
              const sizeStr = String(size);
              // Check for range pattern like "US 8-12" or "8-12"
              const rangeMatch = sizeStr.match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/i);
              if (rangeMatch) {
                const start = parseFloat(rangeMatch[1]);
                const end = parseFloat(rangeMatch[2]);
                // Add all sizes in range (including half sizes)
                for (let s = Math.floor(start); s <= Math.ceil(end); s++) {
                  allSizes.add(String(s));
                  // Also add half sizes if range includes them
                  if (start % 1 !== 0 || end % 1 !== 0) {
                    allSizes.add(String(s) + '.5');
                  }
                }
              } else {
                // Single size or other format, add as is
                allSizes.add(sizeStr);
              }
            }
            
            if (color) allColors.add(String(color));
            if (material) allMaterials.add(String(material));
          }
        });
        
        setAllCategories(Array.from(allCats).sort());
        setAllBrands(Array.from(allBr).sort());
        setAllSellers(Array.from(allSell).sort());
        
        // Sort sizes numerically (handle both integer and half sizes like "8", "8.5", "10", "10.5")
        const sortedSizes = Array.from(allSizes).sort((a, b) => {
          const numA = parseFloat(a);
          const numB = parseFloat(b);
          if (!isNaN(numA) && !isNaN(numB)) {
            return numA - numB;
          }
          // Fallback to string sort for non-numeric sizes
          return a.localeCompare(b);
        });
        
        const sortedColors = Array.from(allColors).sort();
        const sortedMaterials = Array.from(allMaterials).sort();
        setAvailableSizes(sortedSizes);
        setAvailableColors(sortedColors);
        setAvailableMaterials(sortedMaterials);
        
        // Debug: Log extracted attributes
        console.log('Extracted attributes:', {
          sizes: sortedSizes,
          colors: sortedColors,
          materials: sortedMaterials,
          totalProducts: allProductsResponse.products.length
        });
      } catch (err) {
        console.error("Failed to fetch all categories and brands:", err);
      }
    }

    // Sadece bir kez çalıştır
    fetchAllCategoriesAndBrands();
  }, []); // Boş dependency array - sadece mount'ta çalışır

  // Fetch products
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const page = parseInt(searchParams.get("page") || "1", 10);
      setCurrentPage(page);

      const response = await api.products.getAll({
        page,
        limit: 20,
        search: search || undefined,
        category: category.length > 0 ? category.join(",") : undefined,
        brand: brand.length > 0 ? brand.join(",") : undefined,
        seller: seller.length > 0 ? seller.join(",") : undefined,
        minPrice,
        maxPrice,
        inStock,
        discountOnly,
        rating,
        sort: sort || undefined,
        attributes: attributes ? JSON.stringify(attributes) : undefined,
      });

      setProducts(response.products);
      setTotal(response.total);
      setTotalPages(response.totalPages);
      setCurrentPage(response.page);

      // Filtrelenmiş sonuçlardan kategorileri, markaları ve seller'ları al (sadece bilgi amaçlı)
      const categories = new Set<string>();
      const brands = new Set<string>();
      const sellers = new Set<string>();
      
      response.products.forEach((product) => {
        if (product.category) categories.add(product.category);
        if (product.specifications) {
          const specs = product.specifications;
          const brand = specs.brand || specs.Brand || specs.BRAND;
          if (brand) brands.add(String(brand));
        }
        if (product.seller?.name) sellers.add(product.seller.name);
      });
      
      setAvailableCategories(Array.from(categories).sort());
      setAvailableBrands(Array.from(brands).sort());
      setAvailableSellers(Array.from(sellers).sort());

      // NOT: allCategories ve allBrands artık yukarıdaki useEffect'te alınıyor
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setIsLoading(false);
    }
  }, [search, category, brand, seller, minPrice, maxPrice, inStock, discountOnly, rating, sort, attributes, searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Handle filter changes
  const handleFilterChange = useCallback((filters: {
    category?: string | string[];
    brand?: string | string[];
    seller?: string | string[];
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    discountOnly?: boolean;
    rating?: number;
    attributes?: {
      size?: string[];
      color?: string[];
      material?: string[];
    };
  }) => {
    // Her zaman state'i güncelle, undefined olsa bile
    if (filters.category === undefined) {
      setCategory([]);
    } else if (Array.isArray(filters.category)) {
      setCategory(filters.category);
    } else {
      setCategory([filters.category]);
    }
    
    if (filters.brand === undefined) {
      setBrand([]);
    } else if (Array.isArray(filters.brand)) {
      setBrand(filters.brand);
    } else {
      setBrand([filters.brand]);
    }
    
    if (filters.seller === undefined) {
      setSeller([]);
    } else if (Array.isArray(filters.seller)) {
      setSeller(filters.seller);
    } else {
      setSeller([filters.seller]);
    }
    setMinPrice(filters.minPrice);
    setMaxPrice(filters.maxPrice);
    setInStock(filters.inStock);
    setDiscountOnly(filters.discountOnly);
    setRating(filters.rating);
    
    // Handle attributes: if undefined or empty object, set to undefined
    if (filters.attributes === undefined) {
      setAttributes(undefined);
    } else {
      // Check if attributes object has any non-empty arrays
      const hasAttributes = 
        (filters.attributes.size && filters.attributes.size.length > 0) ||
        (filters.attributes.color && filters.attributes.color.length > 0) ||
        (filters.attributes.material && filters.attributes.material.length > 0);
      setAttributes(hasAttributes ? filters.attributes : undefined);
    }

    const updates: Record<string, string | number | boolean | undefined> = {
      category: Array.isArray(filters.category) 
        ? (filters.category.length > 0 ? filters.category.join(",") : undefined)
        : (filters.category || undefined),
      brand: Array.isArray(filters.brand)
        ? (filters.brand.length > 0 ? filters.brand.join(",") : undefined)
        : (filters.brand || undefined),
      seller: Array.isArray(filters.seller)
        ? (filters.seller.length > 0 ? filters.seller.join(",") : undefined)
        : (filters.seller || undefined),
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      inStock: filters.inStock,
      discountOnly: filters.discountOnly,
      rating: filters.rating,
    };

    // Only add attributes to URL if it has values
    if (filters.attributes) {
      const hasAttributes = 
        (filters.attributes.size && filters.attributes.size.length > 0) ||
        (filters.attributes.color && filters.attributes.color.length > 0) ||
        (filters.attributes.material && filters.attributes.material.length > 0);
      if (hasAttributes) {
        updates.attributes = JSON.stringify(filters.attributes);
      } else {
        updates.attributes = undefined; // Remove from URL
      }
    } else {
      updates.attributes = undefined; // Remove from URL
    }

    updateQueryParams(updates);
  }, [updateQueryParams]);

  const handleClearFilters = useCallback(() => {
    setCategory([]);
    setBrand([]);
    setSeller([]);
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setInStock(undefined);
    setDiscountOnly(undefined);
    setRating(undefined);
    setAttributes(undefined);
    updateQueryParams({
      category: undefined,
      brand: undefined,
      seller: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      inStock: undefined,
      discountOnly: undefined,
      rating: undefined,
      attributes: undefined,
    });
  }, [updateQueryParams]);

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    updateQueryParams({ search: value || undefined });
  }, [updateQueryParams]);

  const handleSortChange = useCallback((value: SortOption | undefined) => {
    setSort(value);
    updateQueryParams({ sort: value || undefined });
  }, [updateQueryParams]);

  const handlePageChange = useCallback((page: number) => {
    updateQueryParams({ page });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [updateQueryParams]);

  const handleQuickView = useCallback((product: Product) => {
    setQuickViewProduct(product);
    setIsQuickViewOpen(true);
  }, []);

  if (isLoading && products.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading products...</p>
        </div>
      </div>
    );
  }

  if (error && products.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Error Loading Products
          </h1>
          <p className="text-gray-600 dark:text-gray-400">{error}</p>
          <Link href="/" className="text-blue-600 hover:underline">
            Go Back Home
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            All Products
          </h1>
          <Link
            href="/"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            ← Back to Home
          </Link>
        </div>

        {/* Search and Controls */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <SearchBar value={search} onChange={handleSearchChange} />
            </div>
            <div className="flex gap-2">
              <SortDropdown value={sort} onChange={handleSortChange} />
              <div className="flex border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-none"
                >
                  <Grid3x3 className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-none"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <aside className="lg:w-64 flex-shrink-0">
            <FilterSidebar
              filters={{
                category,
                brand,
                seller,
                minPrice,
                maxPrice,
                inStock,
                discountOnly,
                rating,
                attributes,
              }}
              availableCategories={allCategories.length > 0 ? allCategories : availableCategories}
              availableBrands={allBrands.length > 0 ? allBrands : availableBrands}
              availableSellers={allSellers.length > 0 ? allSellers : availableSellers}
              availableSizes={availableSizes}
              availableColors={availableColors}
              availableMaterials={availableMaterials}
              minPriceRange={minPriceRange}
              maxPriceRange={maxPriceRange}
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
            />
          </aside>

          {/* Products */}
          <main className="flex-1">
            {total > 0 && (
              <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                Showing {products.length} of {total} products
              </div>
            )}
            
            {!isLoading && products.length === 0 ? (
              <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  No products found
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {search || category || brand || minPrice || maxPrice || inStock || discountOnly || rating
                    ? "Try adjusting your filters or search terms to find what you're looking for."
                    : "There are no products available at the moment."}
                </p>
                {(search || category || brand || minPrice || maxPrice || inStock || discountOnly || rating) && (
                  <Button
                    variant="outline"
                    onClick={handleClearFilters}
                    className="mt-4"
                  >
                    Clear All Filters
                  </Button>
                )}
              </div>
            ) : (
              <>
                {viewMode === "grid" ? (
                  <ProductGrid products={products} onQuickView={handleQuickView} />
                ) : (
                  <ProductList products={products} onQuickView={handleQuickView} />
                )}

                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={isQuickViewOpen}
        onClose={() => {
          setIsQuickViewOpen(false);
          setQuickViewProduct(null);
        }}
      />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    }>
      <ProductsPageContent />
    </Suspense>
  );
}

