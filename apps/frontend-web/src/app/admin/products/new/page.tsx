"use client";

import { ProductForm } from "@/components/admin/product-form";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NewProductPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await api.admin.products.create(data);
      router.push("/admin/products");
    } catch (error) {
      console.error("Failed to create product", error);
      alert("Failed to create product. Ensure Seller ID is valid.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight uppercase">Add New Product</h1>
        <p className="text-muted-foreground">
          Create a new product with variants.
        </p>
      </div>
      
      <div className="bg-background border p-6 shadow-sm">
        <ProductForm onSubmit={handleSubmit} isLoading={isLoading} />
      </div>
    </div>
  );
}

