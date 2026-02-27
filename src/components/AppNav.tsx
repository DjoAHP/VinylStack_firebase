import { Link, useLocation } from "react-router-dom";
import { Search, Disc3, ShoppingCart, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

export function AppNav() {
  const { pathname } = useLocation();
  const { signOut } = useAuth();

  const links = [
    { to: "/", icon: Search, label: "Recherche" },
    { to: "/collection", icon: Disc3, label: "Mes Vinyles" },
    { to: "/wishlist", icon: ShoppingCart, label: "À acheter" },
  ];

  return (
    <nav className="glass-card sticky top-0 z-40 mb-6">
      <div className="container mx-auto flex items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <Disc3 className="h-7 w-7 text-primary animate-[spin_8s_linear_infinite]" />
          <span className="text-xl font-display font-bold text-gradient">VinylStack</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          {links.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                pathname === to
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          ))}
          <Button variant="ghost" size="icon" onClick={signOut} className="text-muted-foreground hover:text-destructive ml-2">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
