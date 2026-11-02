
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Education = {
    id: number;
    degree: string;
    field?: string | null;
    institution: string;
    university?: string | null;
    startYear?: number | null;
    endYear?: number | null;
    description?: string | null;
};

type EducationForm = Omit<Education, "id">;

const emptyForm: EducationForm = {
    degree: "",
    field: "",
    institution: "",
    university: "",
    startYear: null,
    endYear: null,
    description: "",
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

export default function AdminEducationPage() {
    const router = useRouter();

    const [educationList, setEducationList] = useState<Education[]>([]);
    const [form, setForm] = useState<EducationForm>(emptyForm);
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

    const loadEducation = useCallback(async () => {
        if (!apiUrl) {
            setError("API URL is not configured");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`${apiUrl}/api/education`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to load education");
            }

            setEducationList(result.data || []);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to load education"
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

        void loadEducation();
    }, [loadEducation, router]);

    const updateField = (
        field: keyof EducationForm,
        value: string | number | null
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
                degree: form.degree.trim(),
                field: form.field?.trim() || null,
                institution: form.institution.trim(),
                university: form.university?.trim() || null,
                startYear: form.startYear || null,
                endYear: form.endYear || null,
                description: form.description?.trim() || null,
            };

            const response = await fetch(
                `${apiUrl}/api/education${editId ? `/${editId}` : ""}`,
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
                    ? "Education updated successfully"
                    : "Education added successfully"
            );

            await loadEducation();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (item: Education) => {
        setForm({
            degree: item.degree,
            field: item.field || "",
            institution: item.institution,
            university: item.university || "",
            startYear: item.startYear ?? null,
            endYear: item.endYear ?? null,
            description: item.description || "",
        });

        setEditId(item.id);
        setShowForm(true);
        setError("");
        setMessage("");
    };

    const handleDelete = async (id: number) => {
        const confirmed = window.confirm(
            "Are you sure you want to permanently delete this education record?"
        );

        if (!confirmed) return;

        const token = getToken();
        if (!token || !apiUrl) return;

        try {
            const response = await fetch(`${apiUrl}/api/education/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(result.message || "Delete failed");
            }

            setEducationList((current) =>
                current.filter((item) => item.id !== id)
            );

            setMessage("Education deleted successfully");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Delete failed"
            );
        }
    };

    if (loading) {
        return <main style={{ padding: 40 }}>Loading education...</main>;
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
                    <h1>Manage Education</h1>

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
                        {showForm ? "Cancel" : "+ Add Education"}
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
                        <h2>{editId ? "Edit Education" : "Add New Education"}</h2>

                        {(
                            [
                                "degree",
                                "field",
                                "institution",
                                "university",
                                "startYear",
                                "endYear",
                                "description",
                            ] as const
                        ).map((field) => (
                            <label key={field}>
                                {field === "startYear"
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
                                            field === "degree" ||
                                            field === "institution"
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
                                    ? "Update Education"
                                    : "Save Education"}
                        </button>
                    </form>
                )}

                <p>{educationList.length} Education Records</p>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(260px, 1fr))",
                        gap: 20,
                    }}
                >
                    {educationList.map((item) => (
                        <article
                            key={item.id}
                            style={{
                                padding: 20,
                                background: "#fff",
                                borderRadius: 12,
                                overflowWrap: "anywhere",
                            }}
                        >
                            <h2>{item.degree}</h2>

                            {item.field && <p>{item.field}</p>}

                            <p>
                                <strong>Institution:</strong> {item.institution}
                            </p>

                            {item.university && (
                                <p>
                                    <strong>University:</strong> {item.university}
                                </p>
                            )}

                            <p>
                                <strong>Duration:</strong>{" "}
                                {item.startYear ?? "N/A"} -{" "}
                                {item.endYear ?? "Present"}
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
