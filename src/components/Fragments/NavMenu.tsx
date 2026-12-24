"use client";

import { FC } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type NavMenuProps = {
  isMobile?: boolean;
  onClick?: () => void;
};

const menus = [
  { name: "Home", path: "/" },
  { name: "About Us", path: "/aboutus" },
  { name: "Product Services", path: "/productservices" },
];

const NavMenu: FC<NavMenuProps> = ({ isMobile = false, onClick }) => {
  const pathname = usePathname();

  return (
    <ul
      className={
        isMobile
          ? "flex flex-col space-y-5 text-center font-lato text-sm py-3"
          : "hidden md:flex space-x-2 lg:space-x-4 xl:space-x-8 font-lato text-sm justify-center items-center"
      }
    >
      {menus.map((menu, i) => {
        const isActive = pathname === menu.path;
        return (
          <li key={i} className="relative py-1">
            <Link
              href={menu.path}
              onClick={onClick}
              className={cn(
                "relative z-10 px-4 py-2 flex items-center transition-colors duration-300",
                isActive ? "font-bold text-black" : "hover:text-primary"
              )}
            >
              {menu.name}
              {isActive && (
                <motion.div
                  layoutId="active-nav-pill"
                  className="absolute inset-0 bg-primary rounded-full -z-10"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default NavMenu;
