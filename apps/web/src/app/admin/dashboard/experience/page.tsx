
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Experience = {
    id: number;
    jobTitle: string;
    company?: string | null;
    employmentType?: string | null;
    location?: string | null;
    startYear: number;
    endYear?: number | null;
    description?: string | null;
    isCurrent: boolean;
};

type ExperienceForm = Omit<Experience, "id">;

const emptyForm: ExperienceForm = {
    jobTitle: "",
    company: "",
    employmentType: "",
    location: "",
    startYear: 2026,
    endYear: null,
    description: "",
    isCurrent: true,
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

export default function AdminExperiencePage() {
    const router = useRouter();

    const [experienceList, setExperienceList] = useState<Experience[]>([]);
    const [form, setForm] = useState<ExperienceForm>(emptyForm);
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

        if (!token) {
            router.replace("/admin");
            return null;
        }

        return token;
    };

    const loadExperience = useCallback(async () => {
        if (!apiUrl) {
            setError("API URL is not configured");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`${apiUrl}/api/experience`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to load experience");
            }

            setExperienceList(result.data || []);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to load experience"
            );
        } finally {
            setLoading(false);
        }
    }, [apiUrl]);

    useEffect(() => {
        if (!localStorage.getItem("adminAccessToken")) {
            router.replace("/admin");
            return;
        }

        void loadExperience();
    }, [loadExperience, router]);

    const updateField = (
        field: keyof ExperienceForm,
        value: string | number | boolean | null
    ) => {
        setForm((current) => ({
            ...current,
            [field]: value,
        }));
    };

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
            const payload = {
                ...form,
                jobTitle: form.jobTitle.trim(),
                company: form.company?.trim() || null,
                employmentType: form.employmentType?.trim() || null,
                location: form.location?.trim() || null,
                startYear: Number(form.startYear),
                endYear: form.isCurrent ? null : form.endYear || null,
                description: form.description?.trim() || null,
            };

            const response = await fetch(
                `${apiUrl}/api/experience${editId ? `/${editId}` : ""}`,
                {
                    method: editId ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(payload),
                }
            );

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(result.message || "Operation failed");
            }

            setForm(emptyForm);
            setEditId(null);
            setShowForm(false);

            setMessage(
                editId
                    ? "Experience updated successfully"
                    : "Experience added successfully"
            );

            await loadExperience();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (item: Experience) => {
        setForm({
            jobTitle: item.jobTitle,
            company: item.company || "",
            employmentType: item.employmentType || "",
            location: item.location || "",
            startYear: item.startYear,
            endYear: item.endYear ?? null,
            description: item.description || "",
            isCurrent: item.isCurrent,
        });

        setEditId(item.id);
        setShowForm(true);
        setError("");
        setMessage("");
    };

    const handleDelete = async (id: number) => {
        const confirmed = window.confirm(
            "Are you sure you want to permanently delete this experience record?"
        );

        if (!confirmed) return;

        const token = getToken();
        if (!token || !apiUrl) return;

        try {
            const response = await fetch(`${apiUrl}/api/experience/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(result.message || "Delete failed");
            }

            setExperienceList((current) =>
                current.filter((item) => item.id !== id)
            );

            setMessage("Experience deleted successfully");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Delete failed"
            );
        }
    };

    if (loading) {
        return <main style={{ padding: 40 }}>Loading experience...</main>;
    }

    return (
        <main
            style={{
                padding: 32,
                background: "#f3f6fb",
                minHeight: "100vh",
                color: "#172033",
            }}
        >
            <div style={{ maxWidth: 1100, margin: "auto" }}>
                <button
                    onClick={() => router.push("/admin/dashboard")}
                    style={buttonStyle}
                >
                    Back to Dashboard
                </button>

                <header
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 16,
                        flexWrap: "wrap",
                        margin: "24px 0",
                    }}
                >
                    <h1>Manage Experience</h1>

                    <button
                        onClick={() => {
                            setForm(emptyForm);
                            setEditId(null);
                            setShowForm(!showForm);
                            setError("");
                            setMessage("");
                        }}
                        style={{
                            ...buttonStyle,
                            background: "#1d4ed8",
                        }}
                    >
                        {showForm ? "Cancel" : "+ Add Experience"}
                    </button>
                </header>

                {error && <p style={{ color: "red" }}>{error}</p>}
                {message && <p style={{ color: "green" }}>{message}</p>}

                {showForm && (
                    <form
                        onSubmit={handleSubmit}
                        style={{
                            display: "grid",
                            gap: 14,
                            padding: 24,
                            marginBottom: 24,
                            background: "#fff",
                            borderRadius: 12,
                        }}
                    >
                        <h2>
                            {editId ? "Edit Experience" : "Add New Experience"}
                        </h2>

                        {(
                            [
                                "jobTitle",
                                "company",
                                "employmentType",
                                "location",
                                "startYear",
                                "endYear",
                                "description",
                            ] as const
                        ).map((field) => (
                            <label key={field}>
                                {field === "jobTitle"
                                    ? "Job Title"
                                    : field === "startYear"
                                        ? "Start Year"
                                        : field === "endYear"
                                            ? "End Year"
                                            : field.charAt(0).toUpperCase() +
                                            field.slice(1)}

                                {field === "description" ? (
                                    <textarea
                                        value={form.description || ""}
                                        onChange={(e) =>
                                            updateField(field, e.target.value)
                                        }
                                        style={{
                                            ...inputStyle,
                                            minHeight: 100,
                                        }}
                                    />
                                ) : (
                                    <input
                                        type={
                                            field === "startYear" ||
                                                field === "endYear"
                                                ? "number"
                                                : "text"
                                        }
                                        required={
                                            field === "jobTitle" ||
                                            field === "startYear"
                                        }
                                        disabled={
                                            field === "endYear" && form.isCurrent
                                        }
                                        value={form[field] ?? ""}
                                        onChange={(e) =>
                                            updateField(
                                                field,
                                                field === "startYear" ||
                                                    field === "endYear"
                                                    ? e.target.value === ""
                                                        ? null
                                                        : Number(e.target.value)
                                                    : e.target.value
                                            )
                                        }
                                        style={inputStyle}
                                    />
                                )}
                            </label>
                        ))}

                        <label
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                            }}
                        >
                            <input
                                type="checkbox"
                                checked={form.isCurrent}
                                onChange={(e) =>
                                    updateField("isCurrent", e.target.checked)
                                }
                            />
                            I currently work here
                        </label>

                        <button
                            type="submit"
                            disabled={saving}
                            style={{
                                ...buttonStyle,
                                background: "#1d4ed8",
                            }}
                        >
                            {saving
                                ? "Saving..."
                                : editId
                                    ? "Update Experience"
                                    : "Save Experience"}
                        </button>
                    </form>
                )}

                <p>{experienceList.length} Experience Records</p>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(260px, 1fr))",
                        gap: 20,
                    }}
                >
                    {experienceList.map((item) => (
                        <article
                            key={item.id}
                            style={{
                                padding: 20,
                                background: "#fff",
                                borderRadius: 12,
                                overflowWrap: "anywhere",
                            }}
                        >
                            <h2>{item.jobTitle}</h2>

                            {item.employmentType && (
                                <p>{item.employmentType}</p>
                            )}

                            {item.company && (
                                <p>
                                    <strong>Company:</strong> {item.company}
                                </p>
                            )}

                            {item.location && (
                                <p>
                                    <strong>Location:</strong> {item.location}
                                </p>
                            )}

                            <p>
                                <strong>Duration:</strong>{" "}
                                {item.startYear} -{" "}
                                {item.isCurrent
                                    ? "Present"
                                    : item.endYear ?? "N/A"}
                            </p>

                            {item.description && <p>{item.description}</p>}

                            <div
                                style={{
                                    display: "flex",
                                    gap: 10,
                                    marginTop: 16,
                                }}
                            >
                                <button
                                    onClick={() => handleEdit(item)}
                                    style={{
                                        ...buttonStyle,
                                        background: "#2563eb",
                                    }}
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() => void handleDelete(item.id)}
                                    style={{
                                        ...buttonStyle,
                                        background: "#dc2626",
                                    }}
                                >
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
