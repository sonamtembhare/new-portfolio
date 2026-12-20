"use client";

import { useEffect, useState } from "react";
import config from "../../../config/config";
import styles from "../portfolio.module.css";

const API_URL = config.BACKEND_URL;

type Skill = {
  id: number | string;
  name: string;
  category?: string | null;
};

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!API_URL) {
      setLoading(false);
      return;
    }

    const loadSkills = async () => {
      try {
        const response = await fetch(`${API_URL}/api/skills`, { cache: "no-store" });
        if (!response.ok) return;
        const result = await response.json();
        setSkills(Array.isArray(result?.data) ? result.data : []);
      } catch (error) {
        console.error("Unable to fetch skills:", error);
      } finally {
        setLoading(false);
      }
    };

    loadSkills();
  }, []);

  return (
    <section className={styles.section}>
      <p className={styles.eyebrow}>WHAT I WORK WITH</p>
      <h2>My Skills</h2>

      {loading ? (
        <p>Loading skills...</p>
      ) : skills.length === 0 ? (
        <p>Skills will be updated soon.</p>
      ) : (
        <div className={styles.skillList}>
          {skills.map((skill) => (
            <span key={skill.id ?? skill.name} className={styles.skill}>
              {skill.name}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}