
"use client";
import config from "../../config/config";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handleLogin(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            if (!config.BACKEND_URL) {
                setMessage("API URL is not configured.");
                return;
            }

            const response = await fetch(`${config.BACKEND_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: email.trim(),
                    password,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                setMessage(result.message || "Invalid email or password.");
                return;
            }

            const token =
                result.data?.token ??
                result.data?.accessToken ??
                result.accessToken ??
                result.data?.tokens?.accessToken;

            if (!token) {
                console.error("Login API response:", result);
                setMessage("Login succeeded, but no token was received.");
                return;
            }

            localStorage.setItem("adminAccessToken", token);
            window.location.href = "/admin/dashboard";
        } catch (error) {
            console.error("Admin login error:", error);
            setMessage("Unable to connect to the server. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    const inputStyle = {
        width: "100%",
        height: "48px",
        padding: "0 14px",
        border: "1px solid #dbe2ea",
        borderRadius: "10px",
        background: "#ffffff",
        color: "#172033",
        fontSize: "14px",
        outline: "none",
        boxSizing: "border-box" as const,
    };

    return (
        <main
            style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "24px",
                background: "#f3f6fb",
                fontFamily: "Arial, sans-serif",
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "420px",
                    padding: "36px",
                    background: "#ffffff",
                    border: "1px solid #e5eaf1",
                    borderRadius: "18px",
                    boxShadow: "0 15px 45px rgba(15, 23, 42, 0.08)",
                    boxSizing: "border-box",
                }}
            >
                <header
                    style={{
                        textAlign: "center",
                        marginBottom: "30px",
                    }}
                >
                    <h1
                        style={{
                            margin: "0 0 10px",
                            color: "#172033",
                            fontSize: "28px",
                            fontWeight: 700,
                        }}
                    >
                        Admin Login
                    </h1>

                    <p
                        style={{
                            margin: 0,
                            color: "#64748b",
                            fontSize: "14px",
                        }}
                    >
                        Sign in to manage your portfolio
                    </p>
                </header>

                <form onSubmit={handleLogin}>
                    <div style={{ marginBottom: "20px" }}>
                        <label
                            htmlFor="email"
                            style={{
                                display: "block",
                                marginBottom: "8px",
                                color: "#334155",
                                fontSize: "14px",
                                fontWeight: 600,
                            }}
                        >
                            Email Address
                        </label>

                        <input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="username"
                            required
                            style={inputStyle}
                        />
                    </div>

                    <div style={{ marginBottom: "22px" }}>
                        <label
                            htmlFor="password"
                            style={{
                                display: "block",
                                marginBottom: "8px",
                                color: "#334155",
                                fontSize: "14px",
                                fontWeight: 600,
                            }}
                        >
                            Password
                        </label>

                        <div style={{ position: "relative" }}>
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                required
                                style={{
                                    ...inputStyle,
                                    paddingRight: "48px",
                                }}
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword((previous) => !previous)
                                }
                                aria-label={
                                    showPassword ? "Hide password" : "Show password"
                                }
                                title={
                                    showPassword ? "Hide password" : "Show password"
                                }
                                style={{
                                    position: "absolute",
                                    right: "12px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    padding: "4px",
                                    border: "none",
                                    background: "transparent",
                                    color: "#64748b",
                                    cursor: "pointer",
                                }}
                            >
                                {showPassword ? (
                                    <EyeOff size={20} />
                                ) : (
                                    <Eye size={20} />
                                )}
                            </button>
                        </div>
                    </div>

                    {message && (
                        <p
                            role="alert"
                            style={{
                                margin: "0 0 18px",
                                padding: "10px 12px",
                                borderRadius: "8px",
                                background: "#fef2f2",
                                color: "#b91c1c",
                                fontSize: "13px",
                                lineHeight: 1.5,
                            }}
                        >
                            {message}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: "100%",
                            height: "48px",
                            border: "none",
                            borderRadius: "10px",
                            background: loading ? "#64748b" : "#1d4ed8",
                            color: "#ffffff",
                            fontSize: "15px",
                            fontWeight: 600,
                            cursor: loading ? "not-allowed" : "pointer",
                        }}
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>
            </div>
        </main>
    );
}
