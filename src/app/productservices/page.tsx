import ProductCard from "@/components/Fragments/ProductCard";
import Header from "@/components/Layouts/Header";
import LatestProduct from "@/components/Layouts/LatestProduct";
import Testimonial from "@/components/Layouts/Testimonial";
import GSAPWrapper from "@/components/Fragments/GSAPWrapper";

const ProductServices = () => {
  return (
    <GSAPWrapper>
      <Header title="Product & Service" bgImage="/assets/Building.svg" />

      <section className="relative py-23 z-10 overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="relative mb-8 z-10 gsap-animate">
            <h2 className="text-4xl font-bold">
              Our Manufacture Products & Services
            </h2>
            <p className="text-gray-500 text-lg">
              Check out what&#39;s new in our company !
            </p>
          </div>

          {/* Product Cards */}
          <div className="relative z-10 gsap-animate">
            <ProductCard />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 w-full h-25 bg-bgsec clip-bottom-triangle z-0"></div>
      </section>

      <div className="gsap-animate">
        <LatestProduct />
      </div>

      <div className="gsap-animate">
        <Testimonial />
      </div>
    </GSAPWrapper>
  );
};

export default ProductServices;
