"use client";

import { useEffect, useState } from "react";
import config from "../../../config/config";
import styles from "../portfolio.module.css";

const API_URL = config.BACKEND_URL;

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

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!API_URL) {
      setLoading(false);
      return;
    }

    const fetchProjects = async () => {
      try {
        const response = await fetch(`${API_URL}/api/projects`, {
          cache: "no-store",
        });

        if (response.ok) {
          const result = await response.json();
          setProjects(result.data || []);
        }
      } catch (error) {
        console.error("Unable to fetch projects data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();

    const interval = setInterval(fetchProjects, 15000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className={styles.section}>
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
                  <a href={project.liveUrl} target="_blank" rel="noreferrer">
                    View Project ↗
                  </a>
                )}

                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noreferrer">
                    GitHub ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
