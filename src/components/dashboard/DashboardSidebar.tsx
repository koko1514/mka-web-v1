  import { useState, useEffect } from "react";
  import {
  ShoppingCart,
  Warehouse,
  Factory,
  FolderKanban,
  Calculator,
  LayoutDashboard,
  Users,
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";

interface SidebarProps {
  active: string;
  setActive: (title: string) => void;
}

const menuItems = [
  { title: "Sales", icon: ShoppingCart },
  { title: "Inventory Management", icon: Warehouse },
  { title: "Manufacture", icon: Factory },
  { title: "Project", icon: FolderKanban },
  { title: "Accounting", icon: Calculator },
];

const DashboardSidebar = ({ active, setActive }: SidebarProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [role, setRole] = useState("Staff Admin");

  useEffect(() => {
    const storedRole = localStorage.getItem("adminRole");
    if (storedRole) {
      setRole(storedRole);
    }
  }, []);

  // Filter menuItems berdasarkan role
  const filteredMenuItems = menuItems.filter((item) => {
    if (role === "Super Admin") return true;
    if (role === "Sales Representative" && item.title === "Sales") return true;
    if (role === "Inventory Manager" && item.title === "Inventory Management") return true;
    if (role === "Production Head" && item.title === "Manufacture") return true;
    return false;
  });

  const handleItemClick = (title: string) => {
    setActive(title);

    // Jika tidak sedang di dashboard, arahkan balik ke dashboard dengan tab yang sesuai
    if (!pathname.startsWith("/admin/dashboard")) {
      if (title === "Overview") {
        router.push("/admin/dashboard");
      } else {
        router.push(`/admin/dashboard?tab=${encodeURIComponent(title)}`);
      }
    }
  };

  return (
    <aside className="w-[250px] bg-admin border-r border-white/10 h-full overflow-y-auto hidden md:block">
      <nav className="py-4">
        <div className="mt-4">
          <ul className="mt-1 space-y-0.5 px-2">
            {filteredMenuItems.map((item) => {
              const isActive = active === item.title;
              return (
                <li key={item.title}>
                  <button
                    onClick={() => handleItemClick(item.title)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                      isActive
                        ? "bg-primary/10 text-primary font-medium border-l-[3px] border-primary"
                        : "text-white/70 hover:bg-white/5"
                    }`}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span>{item.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Dashboard Overview */}
        <div className="mt-6">
          <ul className="px-2 space-y-1">
            <li>
              <button
                onClick={() => handleItemClick("Overview")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                  active === "Overview"
                    ? "bg-primary/10 text-primary font-medium border-l-[3px] border-primary"
                    : "text-white/70 hover:bg-white/5"
                }`}
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" />
                <span>Dashboard Overview</span>
              </button>
            </li>
            {role === "Super Admin" && (
              <li>
                <button
                  onClick={() => handleItemClick("User Management")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                    active === "User Management"
                      ? "bg-primary/10 text-primary font-medium border-l-[3px] border-primary"
                      : "text-white/70 hover:bg-white/5"
                  }`}
                >
                  <Users className="h-4 w-4 shrink-0" />
                  <span>User Management</span>
                </button>
              </li>
            )}
          </ul>
        </div>
      </nav>
    </aside>
  );
};

export default DashboardSidebar;
