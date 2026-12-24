import Image from "next/image";
import customerIllustration from "@/../public/assets/customer-side-illustration.png";

const CustomerAuthSidePanel = () => {
  return (
    <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-bgsec">
      {/* Background image with overlay */}
      <Image
        src={customerIllustration}
        alt="Customer Fleet illustration"
        className="absolute inset-0 w-full h-full object-cover"
        priority
      />
      <div className="absolute inset-0 bg-admin/50" />

      {/* Content */}
      <div className="relative z-10 flex flex-col justify-between p-12 w-full">
        <div className="flex items-center gap-3">
          <Image
            src="/assets/LogoMKA.png"
            alt="Logo CV Mandiri Kerja Abadi"
            width={40}
            height={40}
            className="w-10 h-10 object-contain"
          />
          <span className="text-xl font-bold text-white tracking-tight">
            CV Mandiri Kerja Abadi
          </span>
        </div>

        <div className="space-y-6">
          <h2 className="text-4xl font-black text-white leading-[1.1]">
            Solusi Karoseri Terbaik
            <br />
            <span className="text-primary">Untuk Armada Anda.</span>
          </h2>
          <p className="text-white/80 max-w-md leading-relaxed font-medium">
            Bergabunglah dengan ribuan mitra bisnis kami yang telah mempercayakan armada mereka kepada MKA. Produk berkualitas, layanan purna jual terjamin, dan durabilitas tanpa kompromi.
          </p>
          <div className="flex gap-8 pt-4">
            {[
              { value: "10K+", label: "Unit Terkirim" },
              { value: "100%", label: "Uji Kelayakan" },
              { value: "8+", label: "Garansi Tahun" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl font-black text-primary">
                  {stat.value}
                </div>
                <div className="text-xs font-bold text-white/70 uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-white/40 text-xs font-medium">
          Copyright © 2025 CV Mandiri Kerja Abadi. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default CustomerAuthSidePanel;
