"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FaMoon, FaSearch, FaUser, FaPhone, FaAngleDown } from "react-icons/fa";
import { FC } from "react";

type NavIconsProps = {
  isMobile?: boolean;
};

const NavIcons: FC<NavIconsProps> = ({ isMobile = false }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Awalnya false untuk menunjukkan flow sign in
  const [userName, setUserName] = useState("");
  const [userRole, setUserRole] = useState("Customer");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn");
    if (loggedIn !== null) {
      setIsLoggedIn(loggedIn === "true");
      setUserName(localStorage.getItem("adminName") || localStorage.getItem("userName") || "User");
      setUserRole(localStorage.getItem("adminRole") || localStorage.getItem("userRole") || "Customer");
    }
  }, []);

  const UserPill = () => {
    const dashboardPath = userRole === "Administrator" ? "/admin/dashboard" : "/profile";
    
    return (
      <div className="relative">
        {isLoggedIn ? (
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 border border-black bg-white text-sm text-black px-4 py-2 rounded-full hover:bg-black hover:text-white transition group h-10 w-full md:w-auto justify-center"
          >
            <FaUser className="text-sm" />
            <span className="font-lato font-semibold">{userName}</span>
            <FaAngleDown className={`text-xs transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
          </button>
        ) : (
          <Link
            href="/login"
            className="flex items-center gap-2 border border-black bg-white text-sm text-black px-4 py-2 rounded-full hover:bg-black hover:text-white transition h-10 w-full md:w-auto justify-center"
          >
            <FaUser className="text-sm" />
            <span className="font-lato font-semibold">Sign In</span>
          </Link>
        )}

        {/* Dropdown Menu */}
        {isLoggedIn && isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl py-2 z-[999]">
            {userRole === "Administrator" ? (
              <Link 
                href="/admin/dashboard" 
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors font-bold"
                onClick={() => setIsDropdownOpen(false)}
              >
                Dashboard Admin
              </Link>
            ) : (
              <Link 
                href="/profile" 
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                onClick={() => setIsDropdownOpen(false)}
              >
                Profile Saya
              </Link>
            )}
            <button 
              onClick={() => {
                fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
                setIsLoggedIn(false);
                setUserName("");
                setIsDropdownOpen(false);
                localStorage.removeItem("isLoggedIn");
                localStorage.removeItem("userName");
                localStorage.removeItem("userRole");
                localStorage.removeItem("adminName");
                localStorage.removeItem("adminRole");
                localStorage.removeItem("partnerId");
              }}
              className="w-full text-left block px-4 py-2 text-sm text-red-600 hover:bg-gray-100 transition-colors"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    );
  };

  if (isMobile) {
    return (
      <div className="flex flex-col space-y-4 justify-center items-center">
        {/* Bagian atas: Moon + Search tetap horizontal */}
        <div className="flex items-center space-x-2">
          <button className="bg-gray-200 hover:text-primary text-black p-3 rounded-full">
            <FaMoon />
          </button>
          <button className="bg-gray-200 hover:text-primary text-black p-3 rounded-full">
            <FaSearch />
          </button>
        </div>

        {/* Bagian bawah: Phone dan User jadi vertical */}
        <button className="flex items-center space-x-2 hover:text-primary p-2">
          <FaPhone />
          <span className="text-sm">0812-3456-7890</span>
        </button>
        
        <div className="w-full">
          <UserPill />
        </div>
      </div>
    );
  }

  // Default (desktop)
  return (
    <div className="font-lato flex items-center space-x-1 md:space-x-2 xl:space-x-2 text-admin">
      <button className="bg-gray-200 hover:text-primary text-black p-3 rounded-full">
        <FaMoon />
      </button>
      <button className="bg-gray-200 hover:text-primary text-black p-3 rounded-full">
        <FaSearch />
      </button>
      <button className="flex items-center space-x-2 hover:text-primary p-2">
        <FaPhone />
        <span className="text-sm hidden lg:inline">0812-3456-7890</span>
      </button>

      <UserPill />
    </div>
  );
};

export default NavIcons;
