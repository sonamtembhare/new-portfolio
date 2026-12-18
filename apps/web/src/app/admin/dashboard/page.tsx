
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const sections = [
    {
        title: "Projects",
        description: "Showcase and manage your development projects.",
        icon: "◈",
        path: "/admin/dashboard/projects",
        color: "purple",
    },
    {
        title: "Skills",
        description: "Update your technical skills and expertise.",
        icon: "✳",
        path: "/admin/dashboard/skills",
        color: "orange",
    },
    {
        title: "Education",
        description: "Manage your academic qualifications.",
        icon: "▤",
        path: "/admin/dashboard/education",
        color: "green",
    },
    {
        title: "Experience",
        description: "Maintain your professional experience.",
        icon: "↗",
        path: "/admin/dashboard/experience",
        color: "pink",
    },
    {
        title: "Messages",
        description: "Read and manage messages sent from the contact form.",
        icon: "✉",
        path: "/admin/dashboard/messages",
        color: "blue",
    },
];

export default function AdminDashboard() {
    const router = useRouter();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("adminAccessToken");

        if (!token) {
            router.replace("/admin");
            return;
        }

        setIsChecking(false);
    }, [router]);

    function handleLogout() {
        localStorage.removeItem("adminAccessToken");
        router.replace("/admin");
    }

    if (isChecking) {
        return <div className="admin-loading">Loading dashboard...</div>;
    }

    return (
        <main className="admin-shell">
            <aside className="admin-sidebar">
                <div className="admin-brand">
                    <div className="brand-mark">ST</div>
                    <div>
                        <h2>Sonam.dev</h2>
                        <span>PORTFOLIO ADMIN</span>
                    </div>
                </div>

                <div className="admin-profile">
                    <div className="admin-profile-image">
                        <img src="/images/profile.jpg" alt="Sonam Tembhare" />
                    </div>
                    <h3>Sonam Tembhare</h3>
                    <p>Full Stack Developer</p>
                    <span className="admin-status">
                        <span className="status-dot" />
                        Administrator
                    </span>
                </div>

                <div className="admin-nav-label">WORKSPACE</div>

                <nav className="admin-navigation">
                    <button
                        className="admin-nav-item selected"
                        onClick={() => router.push("/admin/dashboard")}
                    >
                        <span className="nav-icon">▦</span>
                        <span>Dashboard</span>
                    </button>

                    {sections.map((section) => (
                        <button
                            className="admin-nav-item"
                            key={section.title}
                            onClick={() => router.push(section.path)}
                        >
                            <span className="nav-icon">{section.icon}</span>
                            <span>{section.title}</span>
                            <span className="nav-chevron">›</span>
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-help">
                        <div className="help-icon">✦</div>
                        <p>Keep your portfolio up to date.</p>
                    </div>

                    <button className="admin-logout" onClick={handleLogout}>
                        <span>↪</span>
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
                            <strong>Sonam Tembhare</strong>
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
                            <h1>Welcome back, Sonam<span>.</span></h1>
                            <p>
                                Manage your portfolio, highlight your expertise, and keep your
                                professional profile updated.
                            </p>
                        </div>

                        <div className="intro-date">
                            <span className="date-symbol">◷</span>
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
                            <p>
                                Your work, skills, and achievements deserve to stand out.
                            </p>
                            <button
                                className="banner-button"
                                onClick={() => router.push("/")}
                            >
                                View Public Portfolio <span>↗</span>
                            </button>
                        </div>
                        <div className="banner-decoration" aria-hidden="true">
                            <div className="decoration-ring ring-one" />
                            <div className="decoration-ring ring-two" />
                            <div className="decoration-core">ST</div>
                        </div>
                    </section>

                    <div className="section-title-row">
                        <div>
                            <h2>Manage your portfolio</h2>
                            <p>Select a section to view and manage your content.</p>
                        </div>
                        <span className="section-total">
                            {String(sections.length).padStart(2, "0")} SECTIONS
                        </span>
                    </div>

                    <div className="admin-card-grid">
                        {sections.map((section, index) => (
                            <button
                                className="admin-management-card"
                                key={section.title}
                                onClick={() => router.push(section.path)}
                            >
                                <div className="management-card-top">
                                    <div className={`management-icon ${section.color}`}>
                                        {section.icon}
                                    </div>
                                    <span className="management-arrow">↗</span>
                                </div>

                                <div className="management-card-body">
                                    <span className="management-index">
                                        0{index + 1} / PORTFOLIO
                                    </span>
                                    <h3>{section.title}</h3>
                                    <p>{section.description}</p>
                                </div>

                                <div className="management-card-footer">
                                    <span>Manage section</span>
                                    <span>→</span>
                                </div>
                            </button>
                        ))}
                    </div>

                    <footer className="admin-footer">
                        <span>© {new Date().getFullYear()} Sonam Tembhare</span>
                        <span>Designed for your professional journey.</span>
                    </footer>
                </div>
            </section>
        </main>
    );
}
