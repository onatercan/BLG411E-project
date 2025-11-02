"use client";

import { useWishlist } from "../../contexts/WishlistContext";
import WishlistButton from "../../components/wishlist/WishlistButton";

export default function WishlistPage() {
  const { wishlist } = useWishlist();

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Wishlist ❤️</h1>
      </div>

      {wishlist.length === 0 ? (
        <div className="border rounded-lg p-10 text-center text-gray-600">
          <p className="mb-2">Your wishlist is empty.</p>
          <a href="/" className="inline-block rounded bg-black px-4 py-2 text-white">
            Go shopping
          </a>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wishlist.map((productId) => (
            <li key={productId} className="rounded-lg border p-4 flex items-center justify-between">
              <div>
                <div className="font-medium">Product ID: {productId}</div>
                <div className="text-sm opacity-70">Added to wishlist</div>
              </div>
              <WishlistButton productId={productId} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
