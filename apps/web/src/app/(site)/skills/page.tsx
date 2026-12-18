import type { Metadata } from "next";
import styles from "../portfolio.module.css";

export const metadata: Metadata = {
  title: "Skills",
};

const SKILLS = [
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Express.js",
  "PostgreSQL",
  "Drizzle ORM",
  "REST APIs",
  "Git & GitHub",
];

export default function SkillsPage() {
  return (
    <section className={styles.section}>
      <p className={styles.eyebrow}>WHAT I WORK WITH</p>
      <h2>My Skills</h2>

      <div className={styles.skillList}>
        {SKILLS.map((skill) => (
          <span key={skill} className={styles.skill}>
            {skill}
          </span>
        ))}
      </div>
    </section>
  );
}
