"use client";

import { useEffect, useState } from "react";
import config from "../../../config/config";
import styles from "../portfolio.module.css";

const API_URL = config.BACKEND_URL;

type PortfolioProfile = {
  name?: string;
  title?: string;
  about?: string;
};

export default function AboutPage() {
  const [profile, setProfile] = useState<PortfolioProfile | null>(null);

  useEffect(() => {
    if (!API_URL) return;
    const loadProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/api/portfolio`, { cache: "no-store" });
        if (!response.ok) return;
        const result = await response.json();
        const data = Array.isArray(result?.data) ? result.data[0] : result?.data;
        if (result?.success && data) setProfile({ name: data.name, title: data.title, about: data.about });
      } catch (error) {
        console.error("Unable to fetch portfolio profile:", error);
      }
    };
    loadProfile();
  }, []);

  return (
    <section className={styles.section}>
      <p className={styles.eyebrow}>GET TO KNOW ME</p>
      <h2>About Me</h2>
      {profile?.title ? <p className={styles.tech}>{profile.title}</p> : null}
      <p>{profile?.about?.trim() || "Portfolio information will be updated soon."}</p>
    </section>
  );
}