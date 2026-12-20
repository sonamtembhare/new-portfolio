"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import config from "../../config/config";
import styles from "./portfolio.module.css";

const API_URL = config.BACKEND_URL;

type PortfolioProfile = {
  name?: string;
  title?: string;
  about?: string;
};

export default function Home() {
  const [profile, setProfile] = useState<PortfolioProfile | null>(null);

  useEffect(() => {
    if (!API_URL) return;

    const loadProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/api/portfolio`, { cache: "no-store" });
        if (!response.ok) return;
        const result = await response.json();
        const data = Array.isArray(result?.data) ? result.data[0] : result?.data;
        if (result?.success && data) {
          setProfile({
            name: data.name,
            title: data.title,
            about: data.about,
          });
        }
      } catch (error) {
        console.error("Unable to fetch portfolio profile:", error);
      }
    };

    loadProfile();
  }, []);

  const name = profile?.name?.trim() || "Portfolio";
  const title = profile?.title?.trim() || "Full Stack Developer";
  const about = profile?.about?.trim() || "Welcome to my portfolio.";

  return (
    <section className={styles.hero}>
      <div className={styles.heroText}>
        <p className={styles.eyebrow}>WELCOME TO MY PORTFOLIO</p>

        <h1>
          Hi, I&apos;m <span>{name}</span>
        </h1>

        <h2>{title}</h2>

        <p className={styles.description}>{about}</p>

        <div className={styles.buttons}>
          <Link href="/projects" className={styles.primaryButton}>
            View My Projects
          </Link>

          <Link href="/contact" className={styles.outlineButton}>
            Contact Me
          </Link>
        </div>
      </div>

      <div className={styles.photoWrapper}>
        <Image
          src="/images/profile.jpg"
          alt={name}
          width={320}
          height={320}
          priority
          className={styles.profileImage}
        />

        <div className={styles.profileInfo}>
          <h2>{name}</h2>
          <h3>{title}</h3>
          <p>{about}</p>
        </div>
      </div>
    </section>
  );
}
