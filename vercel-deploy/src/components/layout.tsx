import { Link, useLocation } from "wouter";
import { useUser, useClerk, Show } from "@clerk/react";
import { ClipboardCheck, Home, FileText, BarChart3, LogOut, User, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user } = useUser();
  const { signOut } = useClerk();

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/inspect", label: "New Inspection", icon: Plus },
    { href: "/reports", label: "My Reports", icon: FileText },
    { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      <aside className="w-full md:w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-sidebar-foreground">ProInspect</h1>
          </div>
          <p className="text-sidebar-foreground/60 text-sm mt-1">Professional Vehicle Reports</p>
        </div>

        <Show when="signed-in">
          <nav className="flex-1 py-4 px-3 space-y-1">
            {navItems.map((item) => {
              const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-sidebar-border space-y-3">
            <div className="flex items-center gap-3 px-3 py-2 rounded-md bg-sidebar-accent/30">
              <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary-foreground shrink-0">
                {user?.imageUrl ? (
                  <img src={user.imageUrl} alt="" className="w-7 h-7 rounded-full object-cover" />
                ) : (
                  <User className="w-4 h-4 text-sidebar-foreground" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sidebar-foreground text-xs font-medium truncate">
                  {user?.fullName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || "Customer"}
                </p>
                <p className="text-sidebar-foreground/50 text-xs truncate">
                  {user?.emailAddresses?.[0]?.emailAddress}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 gap-2"
              onClick={() => signOut()}
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </Button>
          </div>
        </Show>

        <Show when="signed-out">
          <div className="flex-1" />
          <div className="p-4 border-t border-sidebar-border text-xs text-sidebar-foreground/50">
            ProInspect v1.0.0
          </div>
        </Show>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
