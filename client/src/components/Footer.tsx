export function Footer() {
  return (
    <footer className="border-t border-border py-8 mt-16">
      <div className="mx-auto max-w-5xl px-6 text-center">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold">to be a verb</span> — A contemplative space for thoughts on relationship, life, and philosophy.
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          {new Date().getFullYear()} All rights reserved.
        </p>
      </div>
    </footer>
  );
}
