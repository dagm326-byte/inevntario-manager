import { CheckCircle2, ChevronRight, Circle, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";

interface SidebarProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: SidebarProps) {
  const [location] = useLocation();

  const navigation = [
    { name: "Resumen", href: "/" },
    { name: "Productos", href: "/productos" },
    { name: "Ventas", href: "/ventas" },
    { name: "Configuración", href: "/configuracion" },
  ];

  return (
    <div className="flex min-h-screen w-full bg-background">
      <div className="hidden border-r bg-card md:block md:w-64">
        <div className="flex h-14 items-center border-b px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="text-xl tracking-tight text-primary">Inventario Pro</span>
          </Link>
        </div>
        <div className="flex-1 overflow-auto py-4">
          <nav className="grid items-start px-4 text-sm font-medium">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  location === item.href || (location.startsWith(item.href) && item.href !== "/")
                    ? "bg-muted text-primary"
                    : "text-muted-foreground"
                }`}
                data-testid={`nav-${item.name.toLowerCase()}`}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-card px-6 md:hidden">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="text-xl tracking-tight text-primary">Inventario Pro</span>
          </Link>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
