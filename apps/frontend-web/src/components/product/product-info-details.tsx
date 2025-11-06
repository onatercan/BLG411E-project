"use client";

import { Product } from "@shared/products";
import { EcoInfo } from "./eco-info";

interface ProductInfoDetailsProps {
  product: Product;
}

export function ProductInfoDetails({ product }: ProductInfoDetailsProps) {
  const toNumber = (value: number | string | null | undefined): number => {
    if (value === null || value === undefined) return 0;
    return typeof value === 'number' ? value : parseFloat(String(value)) || 0;
  };

  return (
    <div className="space-y-6">
      {/* Short Description */}
      {product.shortDescription && (
        <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>
      )}

      {/* Tags */}
      {product.tags && product.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {product.tags.map((tag, index) => (
            <span
              key={index}
              className="px-3 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full border border-gray-200 dark:border-gray-700"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Category */}
      {product.category && (
        <div>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Category:{" "}
          </span>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {product.category}
          </span>
        </div>
      )}

      {/* Specifications */}
      {product.specifications && Object.keys(product.specifications).length > 0 && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Specifications
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(product.specifications).map(([key, value]) => (
              <div
                key={key}
                className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700"
              >
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400 capitalize">
                  {key}:
                </span>
                <span className="text-sm text-gray-900 dark:text-gray-100 text-right">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Description */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Description
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
          {product.description}
        </p>
      </div>

      {/* Eco Info */}
      <EcoInfo product={product} />
    </div>
  );
}

