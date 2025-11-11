"use client";

import { useMemo } from "react";
import { useWishlist } from "../../contexts/WishlistContext";

export default function WishlistButton({ productId }: { productId: string }) {
  const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const inList = useMemo(() => wishlist.includes(productId), [wishlist, productId]);

  return (
    <button
      aria-label={inList ? "Remove from wishlist" : "Add to wishlist"}
      onClick={() => (inList ? removeFromWishlist(productId) : addToWishlist(productId))}
      className={`rounded px-3 py-2 text-sm border transition
        ${inList ? "bg-red-500 text-white border-red-500" : "bg-white text-gray-800 hover:bg-gray-50"}`}
    >
      {inList ? "Remove from Wishlist" : "Add to Wishlist"}
    </button>
  );
}
