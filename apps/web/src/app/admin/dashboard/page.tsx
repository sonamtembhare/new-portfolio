"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  ChevronRight,
  FolderKanban,
  GraduationCap,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  Sparkles,
} from "lucide-react";
import config from "../../../config/config";

type Profile = { name?: string; title?: string; about?: string };

const sections = [
  { title: "Projects", description: "Showcase and manage your development projects.", icon: FolderKanban, path: "/admin/dashboard/projects", color: "purple" },
  { title: "Skills", description: "Update your technical skills and expertise.", icon: Sparkles, path: "/admin/dashboard/skills", color: "orange" },
  { title: "Education", description: "Manage your academic qualifications.", icon: GraduationCap, path: "/admin/dashboard/education", color: "green" },
  { title: "Experience", description: "Maintain your professional experience.", icon: Briefcase, path: "/admin/dashboard/experience", color: "pink" },
  { title: "Messages", description: "Read and manage messages sent from the contact form.", icon: Mail, path: "/admin/dashboard/messages", color: "blue" },
] as const;

export default function AdminDashboard() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("adminAccessToken");
    if (!token) {
      router.replace("/admin");
      return;
    }
    setIsChecking(false);

    const loadProfile = async () => {
      try {
        if (!config.BACKEND_URL) return;
        const response = await fetch(`${config.BACKEND_URL}/api/portfolio`, { cache: "no-store" });
        if (!response.ok) return;
        const result = await response.json();
        const data = Array.isArray(result?.data) ? result.data[0] : result?.data;
        if (result?.success && data) setProfile({ name: data.name, title: data.title, about: data.about });
      } catch (error) {
        console.error("Unable to fetch portfolio profile:", error);
      }
    };
    void loadProfile();
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("adminAccessToken");
    router.replace("/admin");
  }

  if (isChecking) {
    return <div className="admin-loading">Loading dashboard...</div>;
  }

  const name = profile?.name?.trim() || "Admin";
  const title = profile?.title?.trim() || "Portfolio Admin";
  const initials = name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "A";

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="brand-mark">{initials}</div>
          <div>
            <h2>{name}</h2>
            <span>PORTFOLIO ADMIN</span>
          </div>
        </div>

        <div className="admin-profile">
          <div className="admin-profile-image">
            <img src="/images/profile.jpg" alt={name} />
          </div>
          <h3>{name}</h3>
          <p>{title}</p>
          <span className="admin-status">
            <span className="status-dot" />
            Administrator
          </span>
        </div>

        <div className="admin-nav-label">WORKSPACE</div>

        <nav className="admin-navigation">
          <button className="admin-nav-item selected" onClick={() => router.push("/admin/dashboard")}>
            <span className="nav-icon"><LayoutDashboard size={18} /></span>
            <span>Dashboard</span>
          </button>

          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button className="admin-nav-item" key={section.title} onClick={() => router.push(section.path)}>
                <span className="nav-icon"><Icon size={18} /></span>
                <span>{section.title}</span>
                <span className="nav-chevron"><ChevronRight size={18} /></span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon"><Info size={18} /></div>
            <p>Keep your portfolio up to date.</p>
          </div>
          <button className="admin-logout" onClick={handleLogout}>
            <span><LogOut size={18} /></span>
            Sign out
          </button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Dashboard</strong>
          </div>
          <div className="topbar-user">
            <div className="topbar-user-info">
              <strong>{name}</strong>
              <span>Administrator</span>
            </div>
            <img src="/images/profile.jpg" alt="Profile" />
          </div>
        </header>

        <div className="admin-content">
          <div className="dashboard-intro">
            <div>
              <div className="intro-label">
                <span className="intro-line" />
                YOUR PERSONAL WORKSPACE
              </div>
              <h1>Welcome back, {name.split(" ")[0] || "Admin"}<span>.</span></h1>
              <p>Manage your portfolio, highlight your expertise, and keep your professional profile updated.</p>
            </div>
            <div className="intro-date">
              <span className="date-symbol"><CalendarDays size={20} /></span>
              <div>
                <strong>Portfolio workspace</strong>
                <span>All your content in one place</span>
              </div>
            </div>
          </div>

          <section className="portfolio-banner">
            <div className="banner-content">
              <span className="banner-eyebrow">PERSONAL PORTFOLIO</span>
              <h2>Build your professional story.</h2>
              <p>Your work, skills, and achievements deserve to stand out.</p>
              <button className="banner-button" onClick={() => router.push("/")}>
                View Public Portfolio <span><ArrowRight size={16} /></span>
              </button>
            </div>
            <div className="banner-decoration" aria-hidden="true">
              <div className="decoration-ring ring-one" />
              <div className="decoration-ring ring-two" />
              <div className="decoration-core">{initials}</div>
            </div>
          </section>

          <div className="section-title-row">
            <div>
              <h2>Manage your portfolio</h2>
              <p>Select a section to view and manage your content.</p>
            </div>
            <span className="section-total">{String(sections.length).padStart(2, "0")} SECTIONS</span>
          </div>

          <div className="admin-card-grid">
            {sections.map((section, index) => {
              const Icon = section.icon;
              return (
                <button className="admin-management-card" key={section.title} onClick={() => router.push(section.path)}>
                  <div className="management-card-top">
                    <div className={`management-icon ${section.color}`}><Icon size={22} /></div>
                    <span className="management-arrow"><ArrowRight size={16} /></span>
                  </div>
                  <div className="management-card-body">
                    <span className="management-index">0{index + 1} / PORTFOLIO</span>
                    <h3>{section.title}</h3>
                    <p>{section.description}</p>
                  </div>
                  <div className="management-card-footer">
                    <span>Manage section</span>
                    <span><ChevronRight size={16} /></span>
                  </div>
                </button>
              );
            })}
          </div>

          <footer className="admin-footer">
            <span>(c) {new Date().getFullYear()} {name}</span>
            <span>Designed for your professional journey.</span>
          </footer>
        </div>
      </section>
    </main>
  );
}