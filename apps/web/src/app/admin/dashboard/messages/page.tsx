"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import config from "../../../../config/config";

type ContactMessage = {
    id: number;
    name: string;
    email: string;
    subject: string | null;
    message: string;
    replyMessage: string | null;
    repliedAt: string | null;
    createdAt: string;
};

type MessagesResponse = {
    success?: boolean;
    message?: string;
    data?: ContactMessage[];
};

type DeleteResponse = {
    success?: boolean;
    message?: string;
};

type ReplyResponse = {
    success?: boolean;
    message?: string;
    data?: ContactMessage;
};

export default function AdminMessagesPage() {
    const router = useRouter();
    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [status, setStatus] = useState("");
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [replyOpenId, setReplyOpenId] = useState<number | null>(null);
    const [replyDraft, setReplyDraft] = useState("");
    const [replyError, setReplyError] = useState("");
    const [sendingReplyId, setSendingReplyId] = useState<number | null>(null);

    const API_URL = config.BACKEND_URL;

    const fetchMessages = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            if (!API_URL) {
                throw new Error("API URL is not configured.");
            }

            const token = localStorage.getItem("adminAccessToken");

            if (!token) {
                router.replace("/admin");
                return;
            }

            const response = await fetch(`${API_URL}/api/contact/messages`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
            });

            if (response.status === 401) {
                localStorage.removeItem("adminAccessToken");
                router.replace("/admin");
                return;
            }

            const result: MessagesResponse = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(result.message || "Failed to fetch messages.");
            }

            setMessages(Array.isArray(result.data) ? result.data : []);
        } catch (err) {
            console.error("Fetch messages error:", err);
            setError(
                err instanceof Error ? err.message : "Unable to load messages."
            );
        } finally {
            setLoading(false);
        }
    }, [API_URL, router]);

    useEffect(() => {
        if (!localStorage.getItem("adminAccessToken")) {
            router.replace("/admin");
            return;
        }

        void fetchMessages();
    }, [fetchMessages, router]);

    async function handleDeleteMessage(id: number) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this message?"
        );

        if (!confirmed) return;

        const token = localStorage.getItem("adminAccessToken");

        if (!token) {
            router.replace("/admin");
            return;
        }

        if (!API_URL) {
            setError("API URL is not configured.");
            return;
        }

        setDeletingId(id);
        setError("");
        setStatus("");

        try {
            const response = await fetch(`${API_URL}/api/contact/messages/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (response.status === 401) {
                localStorage.removeItem("adminAccessToken");
                router.replace("/admin");
                return;
            }

            let result: DeleteResponse | null = null;
            try {
                result = await response.json();
            } catch {
                result = null;
            }

            if (!response.ok || result?.success === false) {
                throw new Error(result?.message || "Failed to delete message.");
            }

            setMessages((prev) => prev.filter((message) => message.id !== id));
            setStatus("Message deleted successfully.");
        } catch (err) {
            console.error("Delete message error:", err);
            setError(
                err instanceof Error ? err.message : "Unable to delete message."
            );
        } finally {
            setDeletingId(null);
        }
    }

    function toggleReplyForm(id: number) {
        if (sendingReplyId !== null) return;

        if (replyOpenId === id) {
            setReplyOpenId(null);
            setReplyDraft("");
            setReplyError("");
            return;
        }

        setReplyOpenId(id);
        setReplyDraft("");
        setReplyError("");
    }

    function closeReplyForm() {
        if (sendingReplyId !== null) return;
        setReplyOpenId(null);
        setReplyDraft("");
        setReplyError("");
    }

    async function handleSendReply(
        event: FormEvent<HTMLFormElement>,
        item: ContactMessage
    ) {
        event.preventDefault();

        if (sendingReplyId !== null) return;

        const trimmedReply = replyDraft.trim();

        if (trimmedReply.length < 2) {
            setReplyError("Reply message must be at least 2 characters.");
            return;
        }

        const token = localStorage.getItem("adminAccessToken");

        if (!token) {
            router.replace("/admin");
            return;
        }

        if (!API_URL) {
            setReplyError("API URL is not configured.");
            return;
        }

        setSendingReplyId(item.id);
        setReplyError("");
        setError("");
        setStatus("");

        try {
            const response = await fetch(
                `${API_URL}/api/contact/messages/${item.id}/reply`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ replyMessage: trimmedReply }),
                }
            );

            if (response.status === 401) {
                localStorage.removeItem("adminAccessToken");
                router.replace("/admin");
                return;
            }

            let result: ReplyResponse | null = null;
            try {
                result = await response.json();
            } catch {
                result = null;
            }

            if (!response.ok || result?.success === false) {
                throw new Error(result?.message || "Failed to send reply.");
            }

            const updated: ContactMessage = result?.data ?? {
                ...item,
                replyMessage: trimmedReply,
                repliedAt: new Date().toISOString(),
            };

            setMessages((prev) =>
                prev.map((message) =>
                    message.id === item.id ? updated : message
                )
            );
            setReplyOpenId(null);
            setReplyDraft("");
            setStatus(`Reply sent to ${item.email}.`);
        } catch (err) {
            console.error("Send reply error:", err);
            setReplyError(
                err instanceof Error ? err.message : "Unable to send reply."
            );
        } finally {
            setSendingReplyId(null);
        }
    }

    function formatDate(value: string | null | undefined) {
        if (!value) return "Unknown date";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Unknown date";
        }

        return date.toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
        });
    }

    return (
        <main className="admin-messages-page">
            <a href="/admin/dashboard" className="admin-messages-back">
                ← Back to Dashboard
            </a>

            <div className="admin-messages-header">
                <div>
                    <h1 className="admin-messages-title">Messages</h1>
                    <p className="admin-messages-subtitle">
                        Messages sent from your portfolio contact form.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => void fetchMessages()}
                    disabled={loading}
                    className="admin-msg-btn admin-msg-btn-outline"
                >
                    {loading ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {error && (
                <p
                    role="alert"
                    className="admin-messages-alert admin-messages-alert-error"
                >
                    {error}
                </p>
            )}

            {status && (
                <p
                    role="status"
                    className="admin-messages-alert admin-messages-alert-success"
                >
                    {status}
                </p>
            )}

            <h2 className="admin-messages-section-title">
                {loading
                    ? "Loading messages..."
                    : `${messages.length} ${messages.length === 1 ? "Message" : "Messages"}`}
            </h2>

            {!loading && messages.length === 0 && (
                <p className="admin-messages-empty">
                    No messages yet. Messages sent from the contact page will
                    appear here.
                </p>
            )}

            <div className="admin-messages-list">
                {messages.map((item) => {
                    const subject = item.subject?.trim() || "No subject";
                    const hasReply = Boolean(item.repliedAt || item.replyMessage);
                    const isReplyOpen = replyOpenId === item.id;
                    const isSendingThisReply = sendingReplyId === item.id;

                    return (
                        <article key={item.id} className="admin-message-card">
                            <div className="admin-message-card-header">
                                <div className="admin-message-sender">
                                    <h3 className="admin-message-sender-name">
                                        {item.name}
                                    </h3>
                                    <a
                                        href={`mailto:${item.email}`}
                                        className="admin-message-sender-email"
                                    >
                                        {item.email}
                                    </a>
                                </div>

                                <time
                                    dateTime={item.createdAt}
                                    className="admin-message-date"
                                >
                                    {formatDate(item.createdAt)}
                                </time>
                            </div>

                            <div className="admin-message-subject-row">
                                <h4 className="admin-message-subject">
                                    {subject}
                                </h4>
                                {hasReply && (
                                    <span className="admin-message-badge">
                                        Replied
                                    </span>
                                )}
                            </div>

                            <p className="admin-message-body">{item.message}</p>

                            {hasReply && (
                                <div className="admin-message-reply-box">
                                    <p className="admin-message-reply-label">
                                        Your reply
                                        {item.repliedAt
                                            ? ` · ${formatDate(item.repliedAt)}`
                                            : ""}
                                    </p>
                                    <p className="admin-message-reply-text">
                                        {item.replyMessage || ""}
                                    </p>
                                </div>
                            )}

                            <div className="admin-message-actions">
                                <button
                                    type="button"
                                    onClick={() => toggleReplyForm(item.id)}
                                    disabled={sendingReplyId !== null}
                                    aria-expanded={isReplyOpen}
                                    aria-controls={
                                        isReplyOpen
                                            ? `reply-form-${item.id}`
                                            : undefined
                                    }
                                    className="admin-msg-btn admin-msg-btn-primary"
                                >
                                    {isReplyOpen
                                        ? "Close"
                                        : hasReply
                                          ? "Reply again"
                                          : "Reply"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => void handleDeleteMessage(item.id)}
                                    disabled={
                                        deletingId === item.id ||
                                        sendingReplyId !== null
                                    }
                                    className="admin-msg-btn admin-msg-btn-danger"
                                >
                                    {deletingId === item.id ? "Deleting..." : "Delete"}
                                </button>
                            </div>

                            {isReplyOpen && (
                                <form
                                    id={`reply-form-${item.id}`}
                                    onSubmit={(event) =>
                                        void handleSendReply(event, item)
                                    }
                                    className="admin-reply-form"
                                >
                                    <label
                                        htmlFor={`reply-${item.id}`}
                                        className="admin-reply-label"
                                    >
                                        Reply to {item.name}
                                    </label>
                                    <textarea
                                        id={`reply-${item.id}`}
                                        value={replyDraft}
                                        onChange={(event) => {
                                            setReplyDraft(event.target.value);
                                            if (replyError) setReplyError("");
                                        }}
                                        placeholder={`Write your reply to ${item.email}...`}
                                        rows={5}
                                        maxLength={5000}
                                        disabled={sendingReplyId !== null}
                                        className={`admin-reply-textarea ${replyError ? "has-error" : ""}`}
                                    />
                                    {replyError && (
                                        <p
                                            role="alert"
                                            className="admin-reply-error"
                                        >
                                            {replyError}
                                        </p>
                                    )}
                                    <div className="admin-reply-actions">
                                        <button
                                            type="submit"
                                            disabled={sendingReplyId !== null}
                                            className="admin-msg-btn admin-msg-btn-primary"
                                        >
                                            {isSendingThisReply
                                                ? "Sending..."
                                                : "Send Reply"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={closeReplyForm}
                                            disabled={sendingReplyId !== null}
                                            className="admin-msg-btn admin-msg-btn-outline"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                        </article>
                    );
                })}
            </div>
        </main>
    );
}
