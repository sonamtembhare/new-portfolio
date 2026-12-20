import React, { useCallback, useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    ActivityIndicator,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Modal,
    Alert,
    ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";

import config from "../config/config";

const API_URL = config.API_URL ?? "";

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

type ExperienceForm = {
    jobTitle: string;
    company: string;
    employmentType: string;
    location: string;
    startYear: string;
    endYear: string;
    description: string;
    isCurrent: boolean;
};

const emptyForm: ExperienceForm = {
    jobTitle: "",
    company: "",
    employmentType: "",
    location: "",
    startYear: String(new Date().getFullYear()),
    endYear: "",
    description: "",
    isCurrent: true,
};

export default function ExperienceScreen({ navigation }: any) {
    const [experienceList, setExperienceList] = useState<Experience[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<ExperienceForm>(emptyForm);
    const [searchQuery, setSearchQuery] = useState("");

    const fetchExperience = useCallback(async () => {
        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/api/experience`);
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to fetch experience."
                );
            }

            setExperienceList(Array.isArray(result.data) ? result.data : []);
        } catch (error: any) {
            Alert.alert(
                "Error",
                error.message || "Unable to load experience."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchExperience();
    }, [fetchExperience]);

    const getToken = async () => {
        const token = await SecureStore.getItemAsync("adminAccessToken");

        if (!token) {
            throw new Error("Please login again.");
        }

        return token;
    };

    const openAddForm = () => {
        setEditingId(null);
        setForm(emptyForm);
        setModalVisible(true);
    };

    const openEditForm = (item: Experience) => {
        setEditingId(item.id);
        setForm({
            jobTitle: item.jobTitle || "",
            company: item.company || "",
            employmentType: item.employmentType || "",
            location: item.location || "",
            startYear: String(item.startYear),
            endYear:
                item.endYear !== null && item.endYear !== undefined
                    ? String(item.endYear)
                    : "",
            description: item.description || "",
            isCurrent: item.isCurrent,
        });
        setModalVisible(true);
    };

    const closeModal = () => {
        setModalVisible(false);
        setEditingId(null);
        setForm(emptyForm);
    };

    const updateField = (
        key: keyof ExperienceForm,
        value: string | boolean
    ) => {
        setForm((previous) => {
            const next = {
                ...previous,
                [key]: value,
            };

            if (key === "isCurrent" && value === true) {
                next.endYear = "";
            }

            return next;
        });
    };

    const saveExperience = async () => {
        if (!form.jobTitle.trim()) {
            Alert.alert("Validation", "Job title is required.");
            return;
        }

        if (!form.startYear.trim()) {
            Alert.alert("Validation", "Start year is required.");
            return;
        }

        const startYear = Number(form.startYear);

        if (!Number.isInteger(startYear) || startYear < 1900 || startYear > 2100) {
            Alert.alert("Validation", "Enter a valid start year.");
            return;
        }

        let endYear: number | null = null;

        if (!form.isCurrent && form.endYear.trim()) {
            endYear = Number(form.endYear);

            if (!Number.isInteger(endYear) || endYear < 1900 || endYear > 2100) {
                Alert.alert("Validation", "Enter a valid end year.");
                return;
            }

            if (endYear < startYear) {
                Alert.alert(
                    "Validation",
                    "End year cannot be earlier than start year."
                );
                return;
            }
        }

        try {
            setSaving(true);

            const token = await getToken();

            const payload = {
                jobTitle: form.jobTitle.trim(),
                company: form.company.trim() || null,
                employmentType: form.employmentType.trim() || null,
                location: form.location.trim() || null,
                startYear,
                endYear: form.isCurrent ? null : endYear,
                description: form.description.trim() || null,
                isCurrent: form.isCurrent,
            };

            const isEditing = editingId !== null;
            const url = isEditing
                ? `${API_URL}/api/experience/${editingId}`
                : `${API_URL}/api/experience`;

            const response = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message ||
                        (isEditing
                            ? "Failed to update experience."
                            : "Failed to add experience.")
                );
            }

            closeModal();
            await fetchExperience();

            Alert.alert(
                "Success",
                isEditing
                    ? "Experience updated successfully."
                    : "Experience added successfully."
            );
        } catch (error: any) {
            Alert.alert(
                "Error",
                error.message || "Unable to save experience."
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteExperience = (id: number) => {
        Alert.alert(
            "Delete Experience",
            "Are you sure you want to delete this experience?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const token = await getToken();

                            const response = await fetch(
                                `${API_URL}/api/experience/${id}`,
                                {
                                    method: "DELETE",
                                    headers: {
                                        Authorization: `Bearer ${token}`,
                                    },
                                }
                            );

                            const result = await response.json();

                            if (!response.ok || result.success === false) {
                                throw new Error(
                                    result.message ||
                                        "Unable to delete experience."
                                );
                            }

                            await fetchExperience();
                            Alert.alert(
                                "Success",
                                "Experience deleted successfully."
                            );
                        } catch (error: any) {
                            Alert.alert(
                                "Error",
                                error.message || "Delete failed."
                            );
                        }
                    },
                },
            ]
        );
    };

    const query = searchQuery.trim().toLowerCase();

    const filteredExperience = experienceList.filter((item) =>
        [
            item.jobTitle,
            item.company,
            item.employmentType,
            item.location,
            item.description,
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(query)
    );

    const renderExperience = ({ item }: { item: Experience }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <Text style={styles.jobTitle}>{item.jobTitle}</Text>

                {item.isCurrent ? (
                    <View style={styles.currentBadge}>
                        <Text style={styles.currentBadgeText}>Current</Text>
                    </View>
                ) : null}
            </View>

            {item.company ? (
                <Text style={styles.company}>{item.company}</Text>
            ) : null}

            {item.employmentType || item.location ? (
                <Text style={styles.meta}>
                    {[item.employmentType, item.location]
                        .filter(Boolean)
                        .join(" • ")}
                </Text>
            ) : null}

            <Text style={styles.duration}>
                {item.startYear} -{" "}
                {item.isCurrent ? "Present" : item.endYear ?? "N/A"}
            </Text>

            {item.description ? (
                <Text style={styles.description}>{item.description}</Text>
            ) : null}

            <View style={styles.actions}>
                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => openEditForm(item)}
                >
                    <Ionicons
                        name="create-outline"
                        size={18}
                        color="#FFFFFF"
                    />
                    <Text style={styles.buttonText}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => deleteExperience(item.id)}
                >
                    <Ionicons
                        name="trash-outline"
                        size={18}
                        color="#FFFFFF"
                    />
                    <Text style={styles.buttonText}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#2563EB" />
                <Text style={styles.loadingText}>Loading experience...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={22}
                            color="#172033"
                        />
                    </TouchableOpacity>

                    <Text style={styles.title}>Experience</Text>
                </View>

                <TouchableOpacity
                    style={styles.addButton}
                    onPress={openAddForm}
                >
                    <Ionicons name="add" size={20} color="#FFFFFF" />
                    <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
            </View>

            <TextInput
                style={styles.searchInput}
                placeholder="Search experience..."
                value={searchQuery}
                onChangeText={setSearchQuery}
            />

            <FlatList
                data={filteredExperience}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderExperience}
                contentContainerStyle={styles.list}
                refreshing={loading}
                onRefresh={fetchExperience}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>
                        No experience records found.
                    </Text>
                }
            />

            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={closeModal}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingId !== null
                                    ? "Edit Experience"
                                    : "Add Experience"}
                            </Text>

                            <TouchableOpacity
                                onPress={closeModal}
                                disabled={saving}
                            >
                                <Ionicons
                                    name="close"
                                    size={25}
                                    color="#334155"
                                />
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            <Text style={styles.label}>Job Title *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter job title"
                                value={form.jobTitle}
                                onChangeText={(value) =>
                                    updateField("jobTitle", value)
                                }
                            />

                            <Text style={styles.label}>Company</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter company name"
                                value={form.company}
                                onChangeText={(value) =>
                                    updateField("company", value)
                                }
                            />

                            <Text style={styles.label}>Employment Type</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Full-time, Internship..."
                                value={form.employmentType}
                                onChangeText={(value) =>
                                    updateField("employmentType", value)
                                }
                            />

                            <Text style={styles.label}>Location</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter location"
                                value={form.location}
                                onChangeText={(value) =>
                                    updateField("location", value)
                                }
                            />

                            <View style={styles.yearRow}>
                                <View style={styles.yearField}>
                                    <Text style={styles.label}>
                                        Start Year *
                                    </Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="2026"
                                        keyboardType="number-pad"
                                        maxLength={4}
                                        value={form.startYear}
                                        onChangeText={(value) =>
                                            updateField("startYear", value)
                                        }
                                    />
                                </View>

                                <View style={styles.yearField}>
                                    <Text style={styles.label}>End Year</Text>
                                    <TextInput
                                        style={[
                                            styles.input,
                                            form.isCurrent &&
                                                styles.disabledInput,
                                        ]}
                                        placeholder="2026"
                                        keyboardType="number-pad"
                                        maxLength={4}
                                        editable={!form.isCurrent}
                                        value={form.endYear}
                                        onChangeText={(value) =>
                                            updateField("endYear", value)
                                        }
                                    />
                                </View>
                            </View>

                            <TouchableOpacity
                                style={styles.currentRow}
                                onPress={() =>
                                    updateField(
                                        "isCurrent",
                                        !form.isCurrent
                                    )
                                }
                            >
                                <Ionicons
                                    name={
                                        form.isCurrent
                                            ? "checkbox"
                                            : "square-outline"
                                    }
                                    size={23}
                                    color="#2563EB"
                                />
                                <Text style={styles.currentLabel}>
                                    I currently work here
                                </Text>
                            </TouchableOpacity>

                            <Text style={styles.label}>Description</Text>
                            <TextInput
                                style={[styles.input, styles.multiline]}
                                placeholder="Describe your role and responsibilities"
                                multiline
                                value={form.description}
                                onChangeText={(value) =>
                                    updateField("description", value)
                                }
                            />

                            <TouchableOpacity
                                style={[
                                    styles.saveButton,
                                    saving && styles.disabledButton,
                                ]}
                                onPress={saveExperience}
                                disabled={saving}
                            >
                                {saving ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.saveButtonText}>
                                        {editingId !== null
                                            ? "Update Experience"
                                            : "Save Experience"}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F1F5F9",
        paddingTop: 55,
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F1F5F9",
    },
    loadingText: {
        marginTop: 10,
        color: "#64748B",
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        marginBottom: 15,
    },
    headerLeft: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
        marginRight: 10,
    },
    backButton: {
        padding: 6,
        marginRight: 6,
    },
    title: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#172033",
        flexShrink: 1,
    },
    addButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#2563EB",
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 10,
    },
    addButtonText: {
        color: "#FFFFFF",
        fontWeight: "600",
        marginLeft: 4,
    },
    searchInput: {
        height: 48,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 10,
        paddingHorizontal: 14,
        marginHorizontal: 16,
        marginBottom: 15,
        color: "#111827",
    },
    list: {
        paddingHorizontal: 16,
        paddingBottom: 30,
    },
    card: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 14,
        marginBottom: 15,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 10,
    },
    jobTitle: {
        flex: 1,
        fontSize: 17,
        fontWeight: "bold",
        color: "#172033",
    },
    currentBadge: {
        backgroundColor: "#DCFCE7",
        borderRadius: 999,
        paddingHorizontal: 9,
        paddingVertical: 3,
    },
    currentBadgeText: {
        color: "#15803D",
        fontSize: 11,
        fontWeight: "700",
    },
    company: {
        fontSize: 14,
        fontWeight: "600",
        color: "#334155",
        marginTop: 6,
    },
    meta: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 6,
    },
    duration: {
        fontSize: 12,
        fontWeight: "600",
        color: "#2563EB",
        marginTop: 8,
    },
    description: {
        fontSize: 14,
        color: "#475569",
        marginTop: 10,
        lineHeight: 21,
    },
    actions: {
        flexDirection: "row",
        gap: 10,
        marginTop: 16,
    },
    editButton: {
        flex: 1,
        flexDirection: "row",
        backgroundColor: "#2563EB",
        padding: 11,
        borderRadius: 8,
        justifyContent: "center",
        alignItems: "center",
        gap: 6,
    },
    deleteButton: {
        flex: 1,
        flexDirection: "row",
        backgroundColor: "#DC2626",
        padding: 11,
        borderRadius: 8,
        justifyContent: "center",
        alignItems: "center",
        gap: 6,
    },
    buttonText: {
        color: "#FFFFFF",
        fontWeight: "600",
    },
    emptyText: {
        textAlign: "center",
        color: "#64748B",
        marginTop: 40,
        fontSize: 15,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
        padding: 15,
    },
    modalContent: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 20,
        maxHeight: "90%",
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#172033",
    },
    label: {
        fontSize: 13,
        fontWeight: "600",
        color: "#334155",
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 9,
        padding: 12,
        marginBottom: 15,
        color: "#172033",
        backgroundColor: "#FFFFFF",
    },
    disabledInput: {
        backgroundColor: "#F1F5F9",
        color: "#94A3B8",
    },
    multiline: {
        height: 100,
        textAlignVertical: "top",
    },
    yearRow: {
        flexDirection: "row",
        gap: 12,
    },
    yearField: {
        flex: 1,
    },
    currentRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 16,
    },
    currentLabel: {
        fontSize: 13,
        fontWeight: "600",
        color: "#334155",
    },
    saveButton: {
        backgroundColor: "#1D4ED8",
        padding: 14,
        borderRadius: 9,
        alignItems: "center",
        marginBottom: 15,
    },
    saveButtonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
    },
    disabledButton: {
        opacity: 0.6,
    },
});
