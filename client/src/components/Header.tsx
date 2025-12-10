import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { PenLine } from "lucide-react";

const categories = [
  { name: "All", path: "/" },
  { name: "Relationship", path: "/?category=relationship" },
  { name: "Life", path: "/?category=life" },
  { name: "Philosophy", path: "/?category=philosophy" },
];

export function Header() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split("?")[1] || "");
  const currentCategory = searchParams.get("category");

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto max-w-5xl px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/">
            <h1 
              className="text-2xl font-bold tracking-tight cursor-pointer transition-opacity hover:opacity-80"
              data-testid="link-home"
            >
              to be a verb
            </h1>
          </Link>

          <nav className="flex flex-wrap items-center gap-2" data-testid="nav-categories">
            {categories.map((cat) => {
              const isActive = cat.path === "/" 
                ? !currentCategory && location.split("?")[0] === "/"
                : cat.path.includes(currentCategory || "");
              
              return (
                <Link key={cat.name} href={cat.path}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className="rounded-full"
                    data-testid={`button-category-${cat.name.toLowerCase()}`}
                  >
                    {cat.name}
                  </Button>
                </Link>
              );
            })}
          </nav>

          <Link href="/admin">
            <Button variant="outline" size="sm" data-testid="button-write">
              <PenLine className="w-4 h-4 mr-2" />
              Write
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
