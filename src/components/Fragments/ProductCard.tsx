"use client";

import { Product } from "@/types/type";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

const ProductCard = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/products");
        if (!response.ok) {
          throw new Error("Gagal mengambil data produk");
        }
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal mengambil data produk");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="font-lato grid grid-cols-1 md:grid-cols-3 gap-8 animate-pulse">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="rounded-lg overflow-hidden shadow-lg flex flex-col h-full bg-white"
          >
            <div className="bg-gray-200 h-48 w-full" />
            <div className="p-4 flex-grow flex items-center">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-10">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-gray-500">No products found.</p>
      </div>
    );
  }

  return (
    <div className="font-lato grid grid-cols-1 md:grid-cols-3 gap-8">
      {products.map((product, index) => (
        <Link
          key={product.id}
          href={`/productservices/${product.id}`}
          className="group rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 flex flex-col h-full bg-white hover:scale-[1.02] transform"
        >
          <div className="relative w-full h-48">
            <Image
              src={
                product.image_512
                  ? `data:image/png;base64,${product.image_512}`
                  : "/assets/placeholder.png"
              }
              alt={product.name}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
              priority={index < 4}
            />
          </div>
          <div className="p-5 flex-grow flex flex-col justify-center">
            <h3 className="text-lg font-bold text-primary group-hover:text-gray-800 transition-colors duration-300 line-clamp-2 leading-tight">
              {product.name}
            </h3>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default ProductCard;
