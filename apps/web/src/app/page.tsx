"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import styles from "./page.module.css";

type Project = {
  id: number;
  title: string;
  description: string;
  techStack: string;
  liveUrl: string | null;
  githubUrl: string | null;
  imageUrl: string | null;
  featured: boolean;
};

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

const API_URL =
  process.env.NEXT_PUBLIC_NODE_ENV === "production"
    ? process.env.NEXT_PUBLIC_BACKEND_LIVE_URL
    : process.env.NEXT_PUBLIC_BACKEND_LOCAL_URL;

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!API_URL) {
      setLoading(false);
      return;
    }

    const fetchPortfolioData = async () => {
      try {
        const [projectsResponse, experienceResponse] = await Promise.all([
          fetch(`${API_URL}/api/projects`, { cache: "no-store" }),
          fetch(`${API_URL}/api/experience`, { cache: "no-store" }),
        ]);

        if (projectsResponse.ok) {
          const projectsResult = await projectsResponse.json();
          setProjects(projectsResult.data || []);
        }

        if (experienceResponse.ok) {
          const experienceResult = await experienceResponse.json();
          setExperiences(experienceResult.data || []);
        }
      } catch (error) {
        console.error("Unable to fetch portfolio data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPortfolioData();

    const interval = setInterval(fetchPortfolioData, 15000);

    return () => clearInterval(interval);
  }, []);

  return (
    <main className={styles.page}>
      <nav className={styles.navbar}>
        <a href="#" className={styles.brand}>
          Sonam Tembhare
        </a>

        <div className={styles.navLinks}>
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
        </div>
      </nav>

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
            <a href="#projects" className={styles.primaryButton}>
              View My Projects
            </a>

            <a href="#contact" className={styles.outlineButton}>
              Contact Me
            </a>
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

      <section id="about" className={styles.section}>
        <p className={styles.eyebrow}>GET TO KNOW ME</p>
        <h2>About Me</h2>
        <p>
          I am a Full Stack Developer passionate about building
          products and scalable applications from MVP to production.
          I enjoy creating responsive interfaces and useful backend APIs.
        </p>
      </section>

      <section id="skills" className={styles.section}>
        <p className={styles.eyebrow}>WHAT I WORK WITH</p>
        <h2>My Skills</h2>

        <div className={styles.skillList}>
          {[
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
          ].map((skill) => (
            <span key={skill} className={styles.skill}>
              {skill}
            </span>
          ))}
        </div>
      </section>

      <section id="experience" className={styles.section}>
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

      <section id="projects" className={styles.section}>
        <p className={styles.eyebrow}>MY RECENT WORK</p>
        <h2>Featured Projects</h2>

        {loading ? (
          <p>Loading projects...</p>
        ) : projects.length === 0 ? (
          <p>Projects will be updated soon.</p>
        ) : (
          <div className={styles.projectGrid}>
            {projects.map((project) => (
              <article key={project.id} className={styles.projectCard}>
                {project.imageUrl && (
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    className={styles.projectImage}
                  />
                )}

                <h3>{project.title}</h3>

                <p>{project.description}</p>

                <p className={styles.tech}>{project.techStack}</p>

                <div className={styles.projectLinks}>
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Project ↗
                    </a>
                  )}

                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      GitHub ↗
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="contact" className={styles.section}>
        <p className={styles.eyebrow}>LET&apos;S CONNECT</p>
        <h2>Contact Me</h2>
        <p>Have a project or opportunity? I would love to hear from you.</p>

        <div className={styles.contactLinks}>
          <a href="mailto:sonamtembhare01@gmail.com">Email Me</a>
          <a
            href="https://linkedin.com/in/sonam-tembhare-69b28b422/"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
          <a
            href="https://github.com/sonamtembhare"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </div>
      </section>

      <footer className={styles.footer}>
        © 2026 Sonam Tembhare. All rights reserved.
      </footer>
    </main>
  );
}