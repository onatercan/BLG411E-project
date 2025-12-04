"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";

interface FilterSidebarProps {
  filters: {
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
  };
  availableCategories: string[];
  availableBrands: string[];
  availableSellers: string[];
  availableSizes?: string[];
  availableColors?: string[];
  availableMaterials?: string[];
  onFilterChange: (filters: FilterSidebarProps['filters']) => void;
  onClearFilters: () => void;
  minPriceRange?: number;
  maxPriceRange?: number;
}

export function FilterSidebar({
  filters,
  availableCategories,
  availableBrands,
  availableSellers,
  availableSizes = [],
  availableColors = [],
  availableMaterials = [],
  minPriceRange = 0,
  maxPriceRange = 1000,
  onFilterChange,
  onClearFilters,
}: FilterSidebarProps) {
  const [localFilters, setLocalFilters] = useState(filters);
  const [tempMinPrice, setTempMinPrice] = useState(filters.minPrice || minPriceRange);
  const [tempMaxPrice, setTempMaxPrice] = useState(filters.maxPrice || maxPriceRange);

  useEffect(() => {
    // Clean up attributes: if empty object, set to undefined
    // Also clean up category and brand: if empty array, set to undefined
    let cleanedFilters = { ...filters };
    
    // Clean category
    if (Array.isArray(filters.category) && filters.category.length === 0) {
      cleanedFilters = { ...cleanedFilters, category: undefined };
    } else if (filters.category === undefined) {
      cleanedFilters = { ...cleanedFilters, category: undefined };
    }
    
    // Clean brand
    if (Array.isArray(filters.brand) && filters.brand.length === 0) {
      cleanedFilters = { ...cleanedFilters, brand: undefined };
    } else if (filters.brand === undefined) {
      cleanedFilters = { ...cleanedFilters, brand: undefined };
    }
    
    // Clean seller
    if (Array.isArray(filters.seller) && filters.seller.length === 0) {
      cleanedFilters = { ...cleanedFilters, seller: undefined };
    } else if (filters.seller === undefined) {
      cleanedFilters = { ...cleanedFilters, seller: undefined };
    }
    
    // Clean attributes
    if (filters.attributes) {
      const hasAttributes = 
        (filters.attributes.size && filters.attributes.size.length > 0) ||
        (filters.attributes.color && filters.attributes.color.length > 0) ||
        (filters.attributes.material && filters.attributes.material.length > 0);
      if (!hasAttributes) {
        cleanedFilters = { ...cleanedFilters, attributes: undefined };
      }
    }
    
    setLocalFilters(cleanedFilters);
    setTempMinPrice(filters.minPrice || minPriceRange);
    setTempMaxPrice(filters.maxPrice || maxPriceRange);
  }, [filters, minPriceRange, maxPriceRange]);

  // Debug: Log available attributes
  useEffect(() => {
    console.log('FilterSidebar - Available attributes:', {
      sizes: availableSizes,
      colors: availableColors,
      materials: availableMaterials,
      sizesLength: availableSizes?.length || 0,
      colorsLength: availableColors?.length || 0,
      materialsLength: availableMaterials?.length || 0
    });
  }, [availableSizes, availableColors, availableMaterials]);

  const updateFilter = (key: keyof typeof localFilters, value: any) => {
    let newFilters: typeof localFilters;
    
    if ((key === 'attributes' || key === 'category' || key === 'brand') && value === undefined) {
      // Remove key completely
      const { [key]: removed, ...rest } = localFilters;
      newFilters = rest;
    } else {
      newFilters = { ...localFilters, [key]: value };
    }
    
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };

  const hasActiveFilters = 
    (localFilters.category && (Array.isArray(localFilters.category) ? localFilters.category.length > 0 : true)) ||
    (localFilters.brand && (Array.isArray(localFilters.brand) ? localFilters.brand.length > 0 : true)) ||
    (localFilters.seller && (Array.isArray(localFilters.seller) ? localFilters.seller.length > 0 : true)) ||
    localFilters.minPrice !== undefined ||
    localFilters.maxPrice !== undefined ||
    localFilters.inStock ||
    localFilters.discountOnly ||
    localFilters.rating !== undefined ||
    localFilters.attributes?.size ||
    localFilters.attributes?.color ||
    localFilters.attributes?.material;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Filters</h2>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setLocalFilters({});
              onClearFilters();
            }}
            className="text-xs"
          >
            <X className="w-4 h-4 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Category Filter - Checkboxes */}
      {availableCategories.length > 0 && (
        <div>
          <Label className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2 block">
            Category
          </Label>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {availableCategories.map((cat) => {
              const currentCategories = Array.isArray(localFilters.category) 
                ? localFilters.category 
                : (localFilters.category ? [localFilters.category] : []);
              const isChecked = currentCategories.includes(cat);
              return (
                <label key={cat} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      const currentCats = Array.isArray(localFilters.category) 
                        ? localFilters.category 
                        : (localFilters.category ? [localFilters.category] : []);
                      const newCats = e.target.checked
                        ? [...currentCats, cat]
                        : currentCats.filter((c) => c !== cat);
                      updateFilter('category', newCats.length > 0 ? newCats : undefined);
                    }}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{cat}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Brand Filter - Checkboxes */}
      {availableBrands.length > 0 && (
        <div>
          <Label className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2 block">
            Brand
          </Label>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {availableBrands.map((br) => {
              const currentBrands = Array.isArray(localFilters.brand) 
                ? localFilters.brand 
                : (localFilters.brand ? [localFilters.brand] : []);
              const isChecked = currentBrands.includes(br);
              return (
                <label key={br} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      const currentBr = Array.isArray(localFilters.brand) 
                        ? localFilters.brand 
                        : (localFilters.brand ? [localFilters.brand] : []);
                      const newBrands = e.target.checked
                        ? [...currentBr, br]
                        : currentBr.filter((b) => b !== br);
                      updateFilter('brand', newBrands.length > 0 ? newBrands : undefined);
                    }}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{br}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Seller Filter - Checkboxes */}
      {availableSellers.length > 0 && (
        <div>
          <Label className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2 block">
            Seller
          </Label>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {availableSellers.map((sel) => {
              const currentSellers = Array.isArray(localFilters.seller) 
                ? localFilters.seller 
                : (localFilters.seller ? [localFilters.seller] : []);
              const isChecked = currentSellers.includes(sel);
              return (
                <label key={sel} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      const currentSel = Array.isArray(localFilters.seller) 
                        ? localFilters.seller 
                        : (localFilters.seller ? [localFilters.seller] : []);
                      const newSellers = e.target.checked
                        ? [...currentSel, sel]
                        : currentSel.filter((s) => s !== sel);
                      updateFilter('seller', newSellers.length > 0 ? newSellers : undefined);
                    }}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{sel}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Range - Sliders */}
      <div>
        <Label className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2 block">
          Price Range
        </Label>
        <div className="space-y-4">
          {/* Min Price Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="minPrice" className="text-xs text-gray-600 dark:text-gray-400">
                Min Price: ${tempMinPrice}
              </Label>
            </div>
            <input
              id="minPrice"
              type="range"
              min={minPriceRange}
              max={maxPriceRange}
              step="10"
              value={tempMinPrice}
              onChange={(e) => {
                setTempMinPrice(parseInt(e.target.value));
              }}
              onMouseUp={(e) => {
                const value = parseInt((e.target as HTMLInputElement).value);
                updateFilter('minPrice', value > minPriceRange ? value : undefined);
              }}
              onTouchEnd={(e) => {
                const value = parseInt((e.target as HTMLInputElement).value);
                updateFilter('minPrice', value > minPriceRange ? value : undefined);
              }}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((tempMinPrice - minPriceRange) / (maxPriceRange - minPriceRange)) * 100}%, #e5e7eb ${((tempMinPrice - minPriceRange) / (maxPriceRange - minPriceRange)) * 100}%, #e5e7eb 100%)`
              }}
            />
          </div>

          {/* Max Price Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="maxPrice" className="text-xs text-gray-600 dark:text-gray-400">
                Max Price: ${tempMaxPrice}
              </Label>
            </div>
            <input
              id="maxPrice"
              type="range"
              min={minPriceRange}
              max={maxPriceRange}
              step="10"
              value={tempMaxPrice}
              onChange={(e) => {
                setTempMaxPrice(parseInt(e.target.value));
              }}
              onMouseUp={(e) => {
                const value = parseInt((e.target as HTMLInputElement).value);
                updateFilter('maxPrice', value < maxPriceRange ? value : undefined);
              }}
              onTouchEnd={(e) => {
                const value = parseInt((e.target as HTMLInputElement).value);
                updateFilter('maxPrice', value < maxPriceRange ? value : undefined);
              }}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((tempMaxPrice - minPriceRange) / (maxPriceRange - minPriceRange)) * 100}%, #e5e7eb ${((tempMaxPrice - minPriceRange) / (maxPriceRange - minPriceRange)) * 100}%, #e5e7eb 100%)`
              }}
            />
          </div>

          {/* Price Display */}
          <div className="flex items-center justify-between text-sm text-gray-700 dark:text-gray-300 pt-2 border-t border-gray-200 dark:border-gray-700">
            <span>${tempMinPrice}</span>
            <span className="text-gray-400">-</span>
            <span>${tempMaxPrice}</span>
          </div>
        </div>
      </div>

      {/* Stock Filter */}
      <div>
        <Label className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2 block">
          Availability
        </Label>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={localFilters.inStock === true}
            onChange={(e) => {
              // Toggle: eğer checked ise true, değilse undefined
              const newValue = e.target.checked ? true : undefined;
              updateFilter('inStock', newValue);
            }}
            className="w-4 h-4 text-blue-600"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">In Stock Only</span>
        </label>
      </div>

      {/* Discount Filter */}
      <div>
        <Label className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2 block">
          Special Offers
        </Label>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={localFilters.discountOnly === true}
            onChange={(e) => {
              // Toggle: eğer checked ise true, değilse undefined
              const newValue = e.target.checked ? true : undefined;
              updateFilter('discountOnly', newValue);
            }}
            className="w-4 h-4 text-blue-600"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">On Sale Only</span>
        </label>
      </div>

      {/* Rating Filter */}
      <div>
        <Label className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2 block">
          Minimum Rating
        </Label>
        <div className="space-y-2">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="radio"
              name="rating"
              checked={localFilters.rating === undefined}
              onChange={() => updateFilter('rating', undefined)}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">Any Rating</span>
          </label>
          {[4, 3, 2, 1].map((rating) => (
            <label key={rating} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="rating"
                value={rating}
                checked={localFilters.rating === rating}
                onChange={() => updateFilter('rating', rating)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {rating}+ Stars
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Attributes Filter */}
      {((availableSizes && availableSizes.length > 0) || (availableColors && availableColors.length > 0) || (availableMaterials && availableMaterials.length > 0)) && (
        <div>
          <div className="space-y-4">
            {/* Size Filter - Checkboxes */}
            {availableSizes.length > 0 && (
              <div>
                <Label className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2 block">
                  Size
                </Label>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {availableSizes.map((size) => {
                    const isChecked = localFilters.attributes?.size?.includes(size) || false;
                    return (
                      <label key={size} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const currentSizes = localFilters.attributes?.size || [];
                            const newSizes = e.target.checked
                              ? [...currentSizes, size]
                              : currentSizes.filter((s) => s !== size);
                            const newAttributes = {
                              ...localFilters.attributes,
                              size: newSizes.length > 0 ? newSizes : undefined,
                            };
                            const cleanedAttributes = Object.fromEntries(
                              Object.entries(newAttributes).filter(([_, v]) => v !== undefined && (Array.isArray(v) ? v.length > 0 : true))
                            );
                            updateFilter('attributes', Object.keys(cleanedAttributes).length > 0 ? cleanedAttributes : undefined);
                          }}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {size}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Color Filter - Checkboxes */}
            {availableColors.length > 0 && (
              <div>
                <Label className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2 block">
                  Color
                </Label>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {availableColors.map((color) => {
                    const isChecked = localFilters.attributes?.color?.includes(color) || false;
                    return (
                      <label key={color} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const currentColors = localFilters.attributes?.color || [];
                            const newColors = e.target.checked
                              ? [...currentColors, color]
                              : currentColors.filter((c) => c !== color);
                            const newAttributes = {
                              ...localFilters.attributes,
                              color: newColors.length > 0 ? newColors : undefined,
                            };
                            const cleanedAttributes = Object.fromEntries(
                              Object.entries(newAttributes).filter(([_, v]) => v !== undefined && (Array.isArray(v) ? v.length > 0 : true))
                            );
                            updateFilter('attributes', Object.keys(cleanedAttributes).length > 0 ? cleanedAttributes : undefined);
                          }}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {color}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Material Filter - Checkboxes */}
            {availableMaterials.length > 0 && (
              <div>
                <Label className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2 block">
                  Material
                </Label>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {availableMaterials.map((material) => {
                    const isChecked = localFilters.attributes?.material?.includes(material) || false;
                    return (
                      <label key={material} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const currentMaterials = localFilters.attributes?.material || [];
                            const newMaterials = e.target.checked
                              ? [...currentMaterials, material]
                              : currentMaterials.filter((m) => m !== material);
                            const newAttributes = {
                              ...localFilters.attributes,
                              material: newMaterials.length > 0 ? newMaterials : undefined,
                            };
                            const cleanedAttributes = Object.fromEntries(
                              Object.entries(newAttributes).filter(([_, v]) => v !== undefined && (Array.isArray(v) ? v.length > 0 : true))
                            );
                            updateFilter('attributes', Object.keys(cleanedAttributes).length > 0 ? cleanedAttributes : undefined);
                          }}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {material}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

