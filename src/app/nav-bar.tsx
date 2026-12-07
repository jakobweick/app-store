import Link from "next/link";

const LINKS = [
  { href: "/store", label: "Store" },
  { href: "/fetch-data", label: "Orders" },
];

export function NavBar() {
  return (
    <header className="border-b border-foreground/10">
      <nav aria-label="Main">
        <ul className="mx-auto flex max-w-2xl gap-6 px-6 py-4 font-medium">
          {LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
