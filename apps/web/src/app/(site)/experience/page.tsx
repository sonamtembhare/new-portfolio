"use client";

import { useEffect, useState } from "react";
import config from "../../../config/config";
import styles from "../portfolio.module.css";

const API_URL = config.BACKEND_URL;

type Experience = {
  id: number;
  jobTitle: string;
  company: string | null;
  employmentType: string | null;
  location: string | null;
  startYear: number;
  endYear: number | null;
  description: string | null;
  isCurrent: boolean;
};

export default function ExperiencePage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!API_URL) {
      setLoading(false);
      return;
    }

    const fetchExperiences = async () => {
      try {
        const response = await fetch(`${API_URL}/api/experience`, {
          cache: "no-store",
        });

        if (response.ok) {
          const result = await response.json();
          setExperiences(result.data || []);
        }
      } catch (error) {
        console.error("Unable to fetch experience data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchExperiences();

    const interval = setInterval(fetchExperiences, 15000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className={styles.section}>
      <p className={styles.eyebrow}>MY PROFESSIONAL JOURNEY</p>
      <h2>Experience</h2>

      {loading ? (
        <p>Loading experience...</p>
      ) : experiences.length === 0 ? (
        <p>Experience details will be updated soon.</p>
      ) : (
        <div className={styles.experienceGrid}>
          {experiences.map((item) => (
            <article key={item.id} className={styles.experienceCard}>
              <h3>{item.jobTitle}</h3>

              <p className={styles.tech}>
                {item.company || "Company not specified"}
              </p>

              <p>
                {item.employmentType && `${item.employmentType} · `}
                {item.location || ""}
              </p>

              <p className={styles.experienceDuration}>
                {item.startYear} –{" "}
                {item.isCurrent ? "Present" : item.endYear || ""}
              </p>

              <p>{item.description}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
