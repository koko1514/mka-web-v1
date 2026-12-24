"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MessageCircle, FileText, Loader2, X, Maximize2, ShieldCheck, Zap, Construction, Award } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import GSAPWrapper from "@/components/Fragments/GSAPWrapper";
import { Product } from "@/types/type";

interface ProductDetail {
  id: number;
  name: string;
  image_1920: string | false;
  image_1024: string | false;
  list_price: number;
  description_sale: string | false;
}

const ProductDetail = () => {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        // Fetch current product
        const detailRes = await fetch(`/api/products/${id}`);
        if (!detailRes.ok) throw new Error("Produk tidak ditemukan");
        const detailData = await detailRes.json();
        setProduct(detailData);

        // Fetch all products for relative suggestions
        const allRes = await fetch("/api/products");
        if (allRes.ok) {
          const allData: Product[] = await allRes.json();
          // Filter current product and slice
          const filtered = allData
            .filter((p) => p.id !== Number(id))
            .sort(() => 0.5 - Math.random()) // Randomize
            .slice(0, 2);
          setRelatedProducts(filtered);
        }

      } catch (err) {
        setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAllData();
    }
  }, [id]);

  // Lock scroll when modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isModalOpen]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">{error || "Produk tidak ditemukan"}</h2>
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-primary font-semibold hover:underline"
        >
          <ArrowLeft size={20} /> Kembali ke Galeri
        </button>
      </div>
    );
  }

  const productImage = product.image_1920 || product.image_1024;

  return (
    <GSAPWrapper>
      <main className="min-h-screen bg-bgsec font-lato pt-24 pb-0 flex flex-col">
        <div className="container mx-auto px-6 flex-grow pb-20">
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-8"
          >
            <button
              onClick={() => router.back()}
              className="group flex items-center gap-2 text-gray-600 hover:text-primary transition-colors font-medium text-lg"
            >
              <div className="p-2 rounded-full bg-white shadow-sm group-hover:bg-primary group-hover:text-white transition-all">
                <ArrowLeft size={20} />
              </div>
              Back to Products
            </button>
          </motion.div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Left Column: Image & Highlights */}
            <div className="flex flex-col gap-8">
              {/* Product Image */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                onClick={() => setIsModalOpen(true)}
                className="group relative aspect-square md:aspect-[4/3] lg:aspect-square bg-white rounded-3xl overflow-hidden shadow-xl border border-white/50 cursor-zoom-in"
              >
                <Image
                  src={
                    productImage
                      ? `data:image/png;base64,${productImage}`
                      : "/assets/placeholder.png"
                  }
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  priority
                />
                <div className="absolute top-4 left-4 bg-primary text-admin px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg z-10">
                  Verified Unit
                </div>
                
                {/* Overlay Hint */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="bg-white/80 backdrop-blur-md p-3 rounded-full text-admin shadow-lg transform scale-90 group-hover:scale-100 transition-all">
                    <Maximize2 size={24} />
                  </div>
                </div>
              </motion.div>

              {/* Feature Highlights Grid */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="grid grid-cols-2 gap-4"
              >
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-primary/5 flex items-start gap-4 group hover:shadow-md transition-shadow">
                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <Zap size={22} />
                  </div>
                  <div>
                    <h4 className="font-bold text-admin text-sm mb-1 leading-tight">High-Grade Steel</h4>
                    <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Reinforced Structure</p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-primary/5 flex items-start gap-4 group hover:shadow-md transition-shadow">
                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <h4 className="font-bold text-admin text-sm mb-1 leading-tight">Anti-Rust Coating</h4>
                    <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Industrial Finish</p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-primary/5 flex items-start gap-4 group hover:shadow-md transition-shadow">
                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <Construction size={22} />
                  </div>
                  <div>
                    <h4 className="font-bold text-admin text-sm mb-1 leading-tight">Precision Weld</h4>
                    <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Excellence Build</p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-primary/5 flex items-start gap-4 group hover:shadow-md transition-shadow">
                  <div className="p-2.5 bg-primary/10 rounded-xl text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <Award size={22} />
                  </div>
                  <div>
                    <h4 className="font-bold text-admin text-sm mb-1 leading-tight">MKA Warranty</h4>
                    <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Full Construction</p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right: Product Details */}
            <div className="flex flex-col">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="mb-4 inline-block px-3 py-1 bg-primary/20 text-secondary rounded-lg text-xs font-black uppercase tracking-widest">
                  MKA Manufacture
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-admin mb-6 leading-tight">
                  {product.name}
                </h1>

                <div className="flex items-center gap-6 mb-8">
                  <div className="px-4 py-1.5 rounded-full bg-white text-admin text-sm font-bold shadow-sm border border-primary/10">
                    Ready to Order
                  </div>
                </div>

                <div className="h-[3px] w-16 bg-primary rounded-full mb-10"></div>

                <div className="prose prose-lg max-w-none text-gray-700 mb-10">
                  <h3 className="text-xl font-black text-admin mb-4 border-l-4 border-primary pl-4">
                    Product Description
                  </h3>
                  <div className="whitespace-pre-line leading-relaxed text-lg">
                    {typeof product.description_sale === "string" &&
                    product.description_sale
                      ? product.description_sale
                      : "No description available for this product. Please contact us for more details and technical specifications regarding this unit."}
                  </div>
                </div>

                {/* Call to Action */}
                <div className="flex flex-col sm:flex-row gap-5">
                  <a
                    href={`https://wa.me/6285156864028?text=Halo MKA, saya tertarik dengan produk ${product.name}. Bisakah saya mendapatkan info lebih lanjut?`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-[1.5] bg-primary text-admin px-8 py-5 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-primary/20 hover:bg-white hover:text-primary transition-all transform hover:-translate-y-1 active:scale-95 border-2 border-transparent hover:border-primary"
                  >
                    <MessageCircle size={24} />
                    INQUIRE VIA WHATSAPP
                  </a>
                  <Link
                    href={`/contactus?subject=Tanya produk: ${product.name}&question=Halo MKA, saya tertarik dengan produk ${product.name}. Bisakah saya mendapatkan info lebih lanjut?`}
                    className="flex-1 bg-admin text-white px-8 py-5 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-admin/20 hover:bg-secondary transition-all transform hover:-translate-y-1 active:scale-95"
                  >
                    <FileText size={24} />
                    GET A QUOTE
                  </Link>
                </div>

                {/* Trust Badges */}
                <div className="mt-14 grid grid-cols-3 gap-6 border-t border-primary/20 pt-8 mb-12">
                  <div className="text-center group">
                    <div className="text-secondary font-black text-base transition-colors group-hover:text-primary">
                      High Quality
                    </div>
                    <div className="text-gray-400 text-[10px] font-bold uppercase tracking-tighter">
                      Standard Unit
                    </div>
                  </div>
                  <div className="text-center border-x border-primary/20 group">
                    <div className="text-secondary font-black text-base transition-colors group-hover:text-primary">
                      Real Assets
                    </div>
                    <div className="text-gray-400 text-[10px] font-bold uppercase tracking-tighter">
                      Manufactured
                    </div>
                  </div>
                  <div className="text-center group">
                    <div className="text-secondary font-black text-base transition-colors group-hover:text-primary">
                      Warranty
                    </div>
                    <div className="text-gray-400 text-[10px] font-bold uppercase tracking-tighter">
                      After Sales service
                    </div>
                  </div>
                </div>

                {/* Discover More Products (Compact Grid) */}
                {relatedProducts.length > 0 && (
                  <div className="border-t border-primary/10 pt-8">
                    <h3 className="text-lg font-black text-admin mb-6 flex items-center gap-2">
                       <div className="w-1.5 h-6 bg-primary rounded-full"></div>
                       Discover Other Units
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      {relatedProducts.map((p) => (
                        <Link 
                          key={p.id} 
                          href={`/productservices/${p.id}`}
                          className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-transparent hover:border-primary/20"
                        >
                          <div className="relative aspect-video w-full">
                            <Image
                              src={p.image_512 ? `data:image/png;base64,${p.image_512}` : "/assets/placeholder.png"}
                              alt={p.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                          <div className="p-3">
                            <h4 className="text-sm font-bold text-admin line-clamp-1 group-hover:text-secondary transition-colors">
                              {p.name}
                            </h4>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>

        {/* Decorative Bottom Triangle */}
        <div className="relative w-full h-24 bg-white clip-bottom-triangle mt-auto"></div>
      </main>

      {/* Image Modal Lightbox */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 md:p-10 cursor-zoom-out"
          >
            <motion.button
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors"
              onClick={() => setIsModalOpen(false)}
            >
              <X size={40} />
            </motion.button>
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-5xl aspect-square md:aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={
                  productImage
                    ? `data:image/png;base64,${productImage}`
                    : "/assets/placeholder.png"
                }
                alt={product.name}
                fill
                className="object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </GSAPWrapper>
  );
};

export default ProductDetail;
