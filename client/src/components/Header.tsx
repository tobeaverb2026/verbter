import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { PenLine, Search, X, Loader2 } from "lucide-react";
import type { Article } from "@shared/schema";

const categories = [
  { name: "All", path: "/" },
  { name: "Relationship", path: "/?category=relationship" },
  { name: "Life", path: "/?category=life" },
  { name: "Philosophy", path: "/?category=philosophy" },
];

export function Header() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(location.split("?")[1] || "");
  const currentCategory = searchParams.get("category");
  
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const { data: searchResults = [], isLoading: searchLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles/search", searchQuery],
    queryFn: async () => {
      if (searchQuery.length < 2) return [];
      const res = await fetch(`/api/articles/search?q=${encodeURIComponent(searchQuery)}`);
      return res.json();
    },
    enabled: searchQuery.length >= 2,
    staleTime: 1000,
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleResultClick = (articleId: string) => {
    setShowSearch(false);
    setSearchQuery("");
    setIsSearchFocused(false);
    setLocation(`/article/${articleId}`);
  };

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

          {showSearch ? (
            <div ref={searchRef} className="relative flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  className="pl-9 pr-9"
                  autoFocus
                  data-testid="input-search"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2"
                  onClick={() => {
                    setShowSearch(false);
                    setSearchQuery("");
                  }}
                  data-testid="button-close-search"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {isSearchFocused && searchQuery.length >= 2 && (
                <Card className="absolute top-full left-0 right-0 mt-2 p-2 max-h-80 overflow-auto z-50">
                  {searchLoading ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="space-y-1">
                      {searchResults.map((article) => (
                        <button
                          key={article.id}
                          className="w-full text-left p-3 rounded-md hover-elevate"
                          onClick={() => handleResultClick(article.id)}
                          data-testid={`search-result-${article.id}`}
                        >
                          <div className="font-medium text-sm line-clamp-1">{article.title}</div>
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {article.excerpt}
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4 text-sm" data-testid="text-no-results">
                      No articles found for "{searchQuery}"
                    </p>
                  )}
                </Card>
              )}
            </div>
          ) : (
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
          )}

          <div className="flex items-center gap-2">
            {!showSearch && (
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setShowSearch(true)}
                data-testid="button-open-search"
              >
                <Search className="w-4 h-4" />
              </Button>
            )}
            <Link href="/admin">
              <Button variant="outline" size="sm" data-testid="button-write">
                <PenLine className="w-4 h-4 mr-2" />
                Write
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
