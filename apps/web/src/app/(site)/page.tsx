import Image from "next/image";
import Link from "next/link";
import styles from "./portfolio.module.css";

export default function Home() {
  return (
    <section className={styles.hero}>
      <div className={styles.heroText}>
        <p className={styles.eyebrow}>WELCOME TO MY PORTFOLIO</p>

        <h1>
          Hi, I&apos;m <span>Sonam Tembhare</span>
        </h1>

        <h2>Full Stack Developer</h2>

        <p className={styles.description}>
          I build modern web and mobile applications using React,
          Next.js, Node.js, Express.js and PostgreSQL.
        </p>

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
          alt="Sonam Tembhare"
          width={320}
          height={320}
          priority
          className={styles.profileImage}
        />

        <div className={styles.profileInfo}>
          <h2>Sonam Tembhare</h2>
          <h3>Full Stack Web & Mobile App Developer</h3>
          <p>
            Turning ideas into modern, user-friendly web and mobile
            applications with clean code and smart solutions.
          </p>
        </div>
      </div>
    </section>
  );
}
