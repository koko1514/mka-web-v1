"use client";

import { ProductLatest } from "@/types/type";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

interface LatestProductProps {
  title?: string;
}

const LatestProduct = ({ title = "Our Latest Projects" }: LatestProductProps) => {
  const [latestProducts, setLatestProducts] = useState<ProductLatest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLatestProducts = async () => {
      try {
        const response = await fetch("/api/products/latest");
        if (!response.ok) {
          throw new Error("Gagal mengambil data project terbaru");
        }
        const data = await response.json();
        setLatestProducts(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      } finally {
        setLoading(false);
      }
    };

    fetchLatestProducts();
  }, []);

  if (loading) {
    return (
      <section className="font-lato py-20 bg-bgsec">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            {title}
          </h2>
          <div className="flex flex-wrap justify-center gap-8 animate-pulse">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-lg w-full max-w-sm flex flex-col h-full overflow-hidden">
                <div className="bg-gray-200 h-48 w-full" />
                <div className="p-6 flex-grow flex flex-col gap-3">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-5/6" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error || (!loading && latestProducts.length === 0)) {
    return null;
  }

  return (
    <section className="font-lato py-12 md:py-20 bg-bgsec">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
          {title}
        </h2>
        <div className="flex flex-wrap justify-center gap-8">
          {latestProducts.map((product) => (
            <Link
              key={product.id}
              href={`/productservices/${product.id}`}
              className="bg-white rounded-lg shadow-lg hover:shadow-xl transition duration-300 overflow-hidden w-full max-w-sm flex flex-col h-full"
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
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
              <div className="p-6 flex-grow">
                <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
                <p className="text-sm text-gray-600 line-clamp-3">
                  {typeof product.description_sale === "string" 
                      ? product.description_sale 
                      : ""}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LatestProduct;
