"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import config from "../../config/config";
import styles from "./portfolio.module.css";

const NAV_LINKS = [
  { href: "/about", label: "About" },
  { href: "/skills", label: "Skills" },
  { href: "/experience", label: "Experience" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

type Profile = { name?: string };

function useProfileName() {
  const [name, setName] = useState("Portfolio");
  useEffect(() => {
    if (!config.BACKEND_URL) return;
    const load = async () => {
      try {
        const res = await fetch(`${config.BACKEND_URL}/api/portfolio`, { cache: "no-store" });
        if (!res.ok) return;
        const result = await res.json();
        const data = Array.isArray(result?.data) ? result.data[0] : result?.data;
        if (result?.success && data?.name?.trim()) setName(data.name.trim());
      } catch {
        // keep fallback
      }
    };
    load();
  }, []);
  return name;
}

function Navbar({ name }: { name: string }) {
  const pathname = usePathname();
  return (
    <nav className={styles.navbar}>
      <Link href="/" className={styles.brand}>
        {name}
      </Link>
      <div className={styles.navLinks}>
        {NAV_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className={pathname === link.href ? styles.active : undefined}>
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

function Footer({ name }: { name: string }) {
  return <footer className={styles.footer}>© {new Date().getFullYear()} {name}. All rights reserved.</footer>;
}

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const name = useProfileName();
  return (
    <div className={styles.page}>
      <Navbar name={name} />
      <main className={styles.content}>{children}</main>
      <Footer name={name} />
    </div>
  );
}