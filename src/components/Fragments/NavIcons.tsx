"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FaMoon, FaSun, FaSearch, FaUser, FaPhone, FaAngleDown } from "react-icons/fa";
import { FC } from "react";
import { useDarkMode } from "@/hooks/use-dark-mode";

type NavIconsProps = {
  isMobile?: boolean;
  onSearch: () => void;
};

const NavIcons: FC<NavIconsProps> = ({ isMobile = false, onSearch }) => {
  const { isDark, toggle } = useDarkMode();
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Awalnya false untuk menunjukkan flow sign in
  const [userName, setUserName] = useState("");
  const [isStaff, setIsStaff] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn");
    if (loggedIn !== null) {
      setIsLoggedIn(loggedIn === "true");
      setUserName(localStorage.getItem("adminName") || localStorage.getItem("userName") || "User");
      setIsStaff(Boolean(localStorage.getItem("adminName")));
    }
  }, []);

  const UserPill = () => {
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
            {isStaff ? (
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
          <button
            type="button"
            onClick={toggle}
            aria-label={isDark ? "Use light mode" : "Use dark mode"}
            className="bg-gray-200 hover:text-primary text-black p-3 rounded-full"
            >
            {isDark ? <FaSun /> : <FaMoon />}
          </button>
          <button
            type="button"
            onClick={onSearch}
            aria-label="Search"
            className="bg-gray-200 hover:text-primary text-black p-3 rounded-full"
            >
            <FaSearch />
          </button>
        </div>

        {/* Bagian bawah: Phone dan User jadi vertical */}
        <div className="flex items-center space-x-2 p-2">
          <FaPhone />
          <span className="text-sm">0812-3456-7890</span>
        </div>
        
        <div className="w-full">
          <UserPill />
        </div>
      </div>
    );
  }

  // Default (desktop)
  return (
    <div className="font-lato flex items-center space-x-1 md:space-x-2 xl:space-x-2 text-admin">
      <button
        type="button"
        onClick={toggle}
        aria-label={isDark ? "Use light mode" : "Use dark mode"}
        className="bg-gray-200 hover:text-primary text-black p-3 rounded-full"
        >
        {isDark ? <FaSun /> : <FaMoon />}
      </button>
      <button
        type="button"
        onClick={onSearch}
        aria-label="Search"
        className="bg-gray-200 hover:text-primary text-black p-3 rounded-full"
        >
        <FaSearch />
      </button>
      <div className="flex items-center space-x-2 p-2">
        <FaPhone />
        <span className="text-sm hidden lg:inline">0812-3456-7890</span>
      </div>

      <UserPill />
    </div>
  );
};

export default NavIcons;
