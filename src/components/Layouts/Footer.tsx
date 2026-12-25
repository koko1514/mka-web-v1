import { FaPhone, FaEnvelope } from "react-icons/fa";
import Link from "next/link";
import Image from "next/image";

const Footer = () => {
  return (
    <footer className="font-lato bg-bgsec text-black text-sm mt-auto">
      {/* Bar Atas */}
      <div className="bg-primary text-center py-1 px-4 fade-blink">
        Visit us. Our office is open Monday - Friday 8:00 a.m. - 4:00 p.m.
      </div>

      {/* Konten Utama */}
      <div className="flex flex-col items-center justify-center text-center py-6 px-4 space-y-4 border-t-1 border-gray-400">
        {/* Alamat + Kontak */}
        <div>
          <p className="max-w-md mx-auto">
            Jl. Raya Jabon No. 6, Jabonotoyo, Jabon, Kec. Mojoanyar, Kabupaten
            Mojokerto - Jawa Timur 61364 - Indonesia
          </p>
          <div className="flex justify-center items-center gap-7 mt-2">
            <span className="flex items-center gap-3">
              <FaPhone className="text-sm" />
              <span>
                0812 2222 8943
              </span>
            </span>
            <span className="flex items-center gap-3">
              <FaEnvelope className="text-sm" />
              <span>
                info@ptmka.com
              </span>
            </span>
          </div>
        </div>

        {/* Logo Tengah */}
        <div>
          <Link href="/">
            <Image
              src="/assets/LogoMKA.png"
              alt="Logo MKA"
              width={80}
              height={100}
              className="cursor-pointer mt-5 mb-0 scale-70 my-0"
            />
          </Link>
        </div>
      </div>

      {/* Copyright */}
      <div
        className="border-t border-gray-400 text-xs py-2 px-4 
                flex flex-col sm:flex-row justify-between items-center text-center sm:text-left space-y-2 sm:space-y-0"
      >
        <span>
          Copyright © 2025 CV Mandiri Kerja Abadi. All rights reserved.
        </span>
        <span>
          Powered by <span className="font-semibold">NETHER.</span> - From the
          Depths, Comes Power
        </span>
      </div>
    </footer>
  );
};

export default Footer;
