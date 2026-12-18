import type { Metadata } from "next";
import styles from "../portfolio.module.css";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <section className={styles.section}>
      <p className={styles.eyebrow}>GET TO KNOW ME</p>
      <h2>About Me</h2>
      <p>
        I am a Full Stack Developer passionate about building
        products and scalable applications from MVP to production.
        I enjoy creating responsive interfaces and useful backend APIs.
      </p>
    </section>
  );
}
