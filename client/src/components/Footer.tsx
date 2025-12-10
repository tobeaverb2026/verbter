import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t border-border py-8 mt-16">
      <div className="mx-auto max-w-5xl px-6">
        <div className="flex flex-wrap items-center justify-center gap-6 mb-4">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-home">
            Home
          </Link>
          <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-about">
            About
          </Link>
          <Link href="/admin" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-admin">
            Write
          </Link>
        </div>
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold">to be a verb</span> — A contemplative space for thoughts on relationship, life, and philosophy.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            {new Date().getFullYear()} All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
