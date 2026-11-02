
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Project = {
    id: number;
    title: string;
    description: string;
    techStack: string;
    liveUrl?: string | null;
    githubUrl?: string | null;
    imageUrl?: string | null;
    featured?: boolean;
};

type ProjectForm = Omit<Project, "id">;

const emptyForm: ProjectForm = {
    title: "",
    description: "",
    techStack: "",
    liveUrl: "",
    githubUrl: "",
    imageUrl: "",
    featured: false,
};

const inputStyle = {
    width: "100%",
    padding: "12px",
    marginTop: "6px",
    boxSizing: "border-box" as const,
    border: "1px solid #dbe2ea",
    borderRadius: "8px",
};

const buttonStyle = {
    backgroundColor: "#1e293b",
    color: "#ffffff",
    padding: "12px 24px",
    border: "none",
    borderRadius: "8px",
    fontWeight: "600",
    fontSize: "15px",
    cursor: "pointer",
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
};

export default function AdminProjectsPage() {
    const router = useRouter();

    const [projects, setProjects] = useState<Project[]>([]);
    const [form, setForm] = useState<ProjectForm>(emptyForm);
    const [editId, setEditId] = useState<number | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const apiUrl =
        process.env.NEXT_PUBLIC_NODE_ENV === "development"
            ? process.env.NEXT_PUBLIC_BACKEND_LOCAL_URL
            : process.env.NEXT_PUBLIC_BACKEND_LIVE_URL;

    const getToken = () => {
        const token = localStorage.getItem("adminAccessToken");
        if (!token) router.replace("/admin");
        return token;
    };

    const loadProjects = useCallback(async () => {
        try {
            const response = await fetch(`${apiUrl}/api/projects`);
            const result = await response.json();

            if (!response.ok) throw new Error(result.message);

            setProjects(result.data || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load projects");
        } finally {
            setLoading(false);
        }
    }, [apiUrl]);

    useEffect(() => {
        if (!localStorage.getItem("adminAccessToken")) {
            router.replace("/admin");
            return;
        }
        void loadProjects();
    }, [loadProjects, router]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!apiUrl) {
            setError("API URL is not configured");
            return;
        }

        const token = getToken();
        if (!token) return;

        setSaving(true);
        setError("");
        setMessage("");

        try {
            const response = await fetch(
                `${apiUrl}/api/projects${editId ? `/${editId}` : ""}`,
                {
                    method: editId ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        ...form,
                        title: form.title.trim(),
                        description: form.description.trim(),
                        techStack: form.techStack.trim(),
                        liveUrl: form.liveUrl?.trim() || null,
                        githubUrl: form.githubUrl?.trim() || null,
                        imageUrl: form.imageUrl?.trim() || null,
                    }),
                }
            );

            const result = await response.json();
            if (!response.ok || result.success === false) {
                throw new Error(result.message || "Operation failed");
            }

            setForm(emptyForm);
            setEditId(null);
            setShowForm(false);
            setMessage(editId ? "Project updated successfully" : "Project added successfully");
            await loadProjects();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (project: Project) => {
        setForm({
            title: project.title,
            description: project.description,
            techStack: project.techStack,
            liveUrl: project.liveUrl || "",
            githubUrl: project.githubUrl || "",
            imageUrl: project.imageUrl || "",
            featured: project.featured || false,
        });
        setEditId(project.id);
        setShowForm(true);
        setError("");
        setMessage("");
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Are you sure you want to delete this project?")) return;

        const token = getToken();
        if (!token || !apiUrl) return;

        try {
            const response = await fetch(`${apiUrl}/api/projects/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.message);

            setProjects((current) => current.filter((item) => item.id !== id));
            setMessage("Project deleted successfully");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Delete failed");
        }
    };

    const updateField = (field: keyof ProjectForm, value: string | boolean) => {
        setForm((current) => ({ ...current, [field]: value }));
    };

    if (loading) return <main style={{ padding: 40 }}>Loading projects...</main>;

    return (
        <main style={{ padding: 32, background: "#f3f6fb", minHeight: "100vh", color: "#172033" }}>
            <div style={{ maxWidth: 1100, margin: "auto" }}>
                <button onClick={() => router.push("/admin/dashboard")} style={buttonStyle}>
                    Back to Dashboard
                </button>

                <header style={{ display: "flex", justifyContent: "space-between", margin: "24px 0" }}>
                    <h1>Manage Projects</h1>
                    <button
                        onClick={() => {
                            setForm(emptyForm);
                            setEditId(null);
                            setShowForm(!showForm);
                            setError("");
                        }}
                        style={{ ...buttonStyle, background: "#1d4ed8" }}
                    >
                        {showForm ? "Cancel" : "+ Add Project"}
                    </button>
                </header>

                {error && <p style={{ color: "red" }}>{error}</p>}
                {message && <p style={{ color: "green" }}>{message}</p>}

                {showForm && (
                    <form onSubmit={handleSubmit} style={{
                        display: "grid",
                        gap: 14,
                        padding: 24,
                        marginBottom: 24,
                        background: "#fff",
                        borderRadius: 12,
                    }}>
                        <h2>{editId ? "Edit Project" : "Add New Project"}</h2>

                        {(["title", "description", "techStack", "liveUrl", "githubUrl", "imageUrl"] as const).map((field) => (
                            <label key={field}>
                                {field === "techStack" ? "Tech Stack" : field === "imageUrl" ? "Image URL" : field.charAt(0).toUpperCase() + field.slice(1)}
                                {field === "description" ? (
                                    <textarea
                                        required
                                        value={form[field] || ""}
                                        onChange={(e) => updateField(field, e.target.value)}
                                        style={{ ...inputStyle, minHeight: 100 }}
                                    />
                                ) : (
                                    <input
                                        required={["title", "techStack"].includes(field)}
                                        type={["liveUrl", "githubUrl", "imageUrl"].includes(field) ? "url" : "text"}
                                        value={form[field] || ""}
                                        onChange={(e) => updateField(field, e.target.value)}
                                        style={inputStyle}
                                    />
                                )}
                            </label>
                        ))}

                        <label>
                            <input
                                type="checkbox"
                                checked={form.featured}
                                onChange={(e) => updateField("featured", e.target.checked)}
                            />
                            {" "}Featured Project
                        </label>

                        <button
                            type="submit"
                            disabled={saving}
                            style={{ ...buttonStyle, background: "#1d4ed8" }}
                        >
                            {saving ? "Saving..." : editId ? "Update Project" : "Save Project"}
                        </button>
                    </form>
                )}

                <p>{projects.length} Projects</p>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                    gap: 20,
                }}>
                    {projects.map((project) => (
                        <article key={project.id} style={{
                            padding: 20,
                            background: "#fff",
                            borderRadius: 12,
                            overflowWrap: "anywhere",
                        }}>
                            {project.imageUrl && (
                                <img
                                    src={project.imageUrl}
                                    alt={project.title}
                                    style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 8 }}
                                />
                            )}

                            <h2>{project.title}</h2>
                            <p>{project.description}</p>
                            <p><strong>Technologies:</strong> {project.techStack}</p>

                            {project.featured && <p>Featured</p>}

                            <div style={{ display: "flex", gap: 12 }}>
                                {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live Demo</a>}
                                {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer">GitHub</a>}
                            </div>

                            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                                <button onClick={() => handleEdit(project)} style={{ ...buttonStyle, background: "#2563eb" }}>
                                    Edit
                                </button>
                                <button onClick={() => void handleDelete(project.id)} style={{ ...buttonStyle, background: "#dc2626" }}>
                                    Delete
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </main>
    );
}
