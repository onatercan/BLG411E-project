"use client";

import React from "react";
import { useWishlist } from "../../contexts/WishlistContext";

const WishlistPage: React.FC = () => {
  const { wishlist, removeFromWishlist } = useWishlist();

  return (
    <div style={{ padding: "2rem" }}>
      <h1>My Wishlist</h1>
      {wishlist.length === 0 ? (
        <p>Your wishlist is empty.</p>
      ) : (
        <ul>
          {wishlist.map((productId) => (
            <li key={productId} style={{ marginBottom: "1rem" }}>
              <span>Product ID: {productId}</span>
              <button
                style={{
                  marginLeft: "1rem",
                  backgroundColor: "#f87171",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  padding: "0.5rem 1rem",
                  cursor: "pointer",
                }}
                onClick={() => removeFromWishlist(productId)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default WishlistPage;
