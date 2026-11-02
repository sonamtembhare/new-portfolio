
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import config from "../../../../config/config";

type Skill = {
    id: number;
    name: string;
    category: string;
};

type ApiResponse<T> = {
    success?: boolean;
    message?: string;
    data: T;
};

export default function SkillsPage() {
    const [skills, setSkills] = useState<Skill[]>([]);
    const [name, setName] = useState("");
    const [category, setCategory] = useState("Frontend");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [message, setMessage] = useState("");

    const API_URL = config.BACKEND_URL;

    const fetchSkills = useCallback(async () => {
        setLoading(true);

        try {
            if (!API_URL) {
                throw new Error("API URL is not configured.");
            }

            const response = await fetch(`${API_URL}/api/skills`);
            const result: ApiResponse<Skill[]> = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to fetch skills.");
            }

            setSkills(Array.isArray(result.data) ? result.data : []);
        } catch (error) {
            console.error("Fetch skills error:", error);
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to load skills."
            );
        } finally {
            setLoading(false);
        }
    }, [API_URL]);

    useEffect(() => {
        void fetchSkills();
    }, [fetchSkills]);

    async function handleAddSkill(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setMessage("");

        if (!name.trim() || !category) {
            setMessage("Please enter a skill name and category.");
            return;
        }

        const token = localStorage.getItem("adminAccessToken");

        if (!token) {
            setMessage("Please log in as admin first.");
            return;
        }

        setSaving(true);

        try {
            const response = await fetch(`${API_URL}/api/skills`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: name.trim(),
                    category,
                }),
            });

            const result: ApiResponse<Skill> = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to add skill.");
            }

            setName("");
            setMessage(result.message || "Skill added successfully.");
            await fetchSkills();
        } catch (error) {
            console.error("Add skill error:", error);
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to add skill."
            );
        } finally {
            setSaving(false);
        }
    }

    async function handleDeleteSkill(id: number) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this skill?"
        );

        if (!confirmed) return;

        const token = localStorage.getItem("adminAccessToken");

        if (!token) {
            setMessage("Please log in as admin first.");
            return;
        }

        setDeletingId(id);
        setMessage("");

        try {
            const response = await fetch(`${API_URL}/api/skills/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const result: ApiResponse<Skill> = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to delete skill.");
            }

            setMessage(result.message || "Skill deleted successfully.");
            await fetchSkills();
        } catch (error) {
            console.error("Delete skill error:", error);
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to delete skill."
            );
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <main
            style={{
                maxWidth: "1000px",
                margin: "0 auto",
                padding: "32px 20px",
                color: "#172033",
                fontFamily: "Arial, sans-serif",
            }}
        >
            <a
                href="/admin/dashboard"
                style={{
                    color: "#2563eb",
                    textDecoration: "none",
                }}
            >
                ← Back to Dashboard
            </a>

            <h1 style={{ marginTop: "24px", fontSize: "30px" }}>
                Manage Skills
            </h1>

            <p style={{ color: "#64748b" }}>
                Manage your portfolio skills using the backend.
            </p>

            <form
                onSubmit={handleAddSkill}
                style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "12px",
                    marginTop: "24px",
                    padding: "20px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                }}
            >
                <input
                    type="text"
                    placeholder="Skill name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    style={{
                        flex: "1 1 200px",
                        minWidth: 0,
                        padding: "12px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "8px",
                    }}
                />

                <select
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    style={{
                        flex: "1 1 160px",
                        padding: "12px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "8px",
                    }}
                >
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="Database">Database</option>
                    <option value="Tools">Tools</option>
                    <option value="Other">Other</option>
                </select>

                <button
                    type="submit"
                    disabled={saving}
                    style={{
                        padding: "12px 20px",
                        border: "none",
                        borderRadius: "8px",
                        background: "#2563eb",
                        color: "#ffffff",
                        cursor: saving ? "not-allowed" : "pointer",
                    }}
                >
                    {saving ? "Adding..." : "+ Add Skill"}
                </button>
            </form>

            {message && (
                <p
                    role="status"
                    style={{
                        marginTop: "16px",
                        padding: "12px",
                        background: "#f1f5f9",
                        borderRadius: "8px",
                    }}
                >
                    {message}
                </p>
            )}

            <h2 style={{ marginTop: "28px", fontSize: "22px" }}>
                {loading ? "Loading skills..." : `${skills.length} Skills`}
            </h2>

            {!loading && skills.length === 0 && (
                <p style={{ color: "#64748b" }}>No skills found.</p>
            )}

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "16px",
                    marginTop: "16px",
                }}
            >
                {skills.map((skill) => (
                    <article
                        key={skill.id}
                        style={{
                            padding: "18px",
                            border: "1px solid #e2e8f0",
                            borderRadius: "12px",
                            background: "#ffffff",
                        }}
                    >
                        <h3 style={{ margin: "0 0 8px", fontSize: "18px" }}>
                            {skill.name}
                        </h3>

                        <p style={{ margin: "0 0 16px", color: "#64748b" }}>
                            {skill.category}
                        </p>

                        <button
                            type="button"
                            onClick={() => void handleDeleteSkill(skill.id)}
                            disabled={deletingId === skill.id}
                            style={{
                                padding: "8px 12px",
                                border: "1px solid #dc2626",
                                borderRadius: "8px",
                                background: "#ffffff",
                                color: "#dc2626",
                                cursor:
                                    deletingId === skill.id
                                        ? "not-allowed"
                                        : "pointer",
                            }}
                        >
                            {deletingId === skill.id ? "Deleting..." : "Delete"}
                        </button>
                    </article>
                ))}
            </div>
        </main>
    );
}
