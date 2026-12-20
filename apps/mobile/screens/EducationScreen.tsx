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

type EducationForm = {
    degree: string;
    field: string;
    institution: string;
    university: string;
    startYear: string;
    endYear: string;
    description: string;
};

const emptyForm: EducationForm = {
    degree: "",
    field: "",
    institution: "",
    university: "",
    startYear: "",
    endYear: "",
    description: "",
};

export default function EducationScreen({ navigation }: any) {
    const [educationList, setEducationList] = useState<Education[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<EducationForm>(emptyForm);
    const [searchQuery, setSearchQuery] = useState("");

    const fetchEducation = useCallback(async () => {
        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/api/education`);
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to fetch education."
                );
            }

            setEducationList(Array.isArray(result.data) ? result.data : []);
        } catch (error: any) {
            Alert.alert(
                "Error",
                error.message || "Unable to load education."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEducation();
    }, [fetchEducation]);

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

    const openEditForm = (item: Education) => {
        setEditingId(item.id);
        setForm({
            degree: item.degree || "",
            field: item.field || "",
            institution: item.institution || "",
            university: item.university || "",
            startYear:
                item.startYear !== null && item.startYear !== undefined
                    ? String(item.startYear)
                    : "",
            endYear:
                item.endYear !== null && item.endYear !== undefined
                    ? String(item.endYear)
                    : "",
            description: item.description || "",
        });
        setModalVisible(true);
    };

    const closeModal = () => {
        setModalVisible(false);
        setEditingId(null);
        setForm(emptyForm);
    };

    const updateField = (key: keyof EducationForm, value: string) => {
        setForm((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const saveEducation = async () => {
        if (!form.degree.trim()) {
            Alert.alert("Validation", "Degree is required.");
            return;
        }

        if (!form.institution.trim()) {
            Alert.alert("Validation", "Institution is required.");
            return;
        }

        let startYear: number | null = null;
        let endYear: number | null = null;

        if (form.startYear.trim()) {
            startYear = Number(form.startYear);

            if (
                !Number.isInteger(startYear) ||
                startYear < 1900 ||
                startYear > 2100
            ) {
                Alert.alert("Validation", "Enter a valid start year.");
                return;
            }
        }

        if (form.endYear.trim()) {
            endYear = Number(form.endYear);

            if (
                !Number.isInteger(endYear) ||
                endYear < 1900 ||
                endYear > 2100
            ) {
                Alert.alert("Validation", "Enter a valid end year.");
                return;
            }
        }

        if (startYear !== null && endYear !== null && endYear < startYear) {
            Alert.alert(
                "Validation",
                "End year cannot be earlier than start year."
            );
            return;
        }

        try {
            setSaving(true);

            const token = await getToken();

            const payload = {
                degree: form.degree.trim(),
                field: form.field.trim() || null,
                institution: form.institution.trim(),
                university: form.university.trim() || null,
                startYear,
                endYear,
                description: form.description.trim() || null,
            };

            const isEditing = editingId !== null;
            const url = isEditing
                ? `${API_URL}/api/education/${editingId}`
                : `${API_URL}/api/education`;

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
                            ? "Failed to update education."
                            : "Failed to add education.")
                );
            }

            closeModal();
            await fetchEducation();

            Alert.alert(
                "Success",
                isEditing
                    ? "Education updated successfully."
                    : "Education added successfully."
            );
        } catch (error: any) {
            Alert.alert(
                "Error",
                error.message || "Unable to save education."
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteEducation = (id: number) => {
        Alert.alert(
            "Delete Education",
            "Are you sure you want to delete this education record?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const token = await getToken();

                            const response = await fetch(
                                `${API_URL}/api/education/${id}`,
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
                                        "Unable to delete education."
                                );
                            }

                            await fetchEducation();
                            Alert.alert(
                                "Success",
                                "Education deleted successfully."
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

    const filteredEducation = educationList.filter((item) =>
        [
            item.degree,
            item.field,
            item.institution,
            item.university,
            item.description,
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(query)
    );

    const renderEducation = ({ item }: { item: Education }) => (
        <View style={styles.card}>
            <Text style={styles.degree}>{item.degree}</Text>

            {item.field ? (
                <Text style={styles.field}>{item.field}</Text>
            ) : null}

            <Text style={styles.institution}>{item.institution}</Text>

            {item.university ? (
                <Text style={styles.university}>{item.university}</Text>
            ) : null}

            {item.startYear || item.endYear ? (
                <Text style={styles.duration}>
                    {item.startYear ?? "N/A"} -{" "}
                    {item.endYear ?? "Present"}
                </Text>
            ) : null}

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
                    onPress={() => deleteEducation(item.id)}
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
                <Text style={styles.loadingText}>Loading education...</Text>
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

                    <Text style={styles.title}>Education</Text>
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
                placeholder="Search education..."
                value={searchQuery}
                onChangeText={setSearchQuery}
            />

            <FlatList
                data={filteredEducation}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderEducation}
                contentContainerStyle={styles.list}
                refreshing={loading}
                onRefresh={fetchEducation}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>
                        No education records found.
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
                                    ? "Edit Education"
                                    : "Add Education"}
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
                            <Text style={styles.label}>Degree *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. B.E., B.Tech, MCA"
                                value={form.degree}
                                onChangeText={(value) =>
                                    updateField("degree", value)
                                }
                            />

                            <Text style={styles.label}>Field</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. Electronics and Telecommunication"
                                value={form.field}
                                onChangeText={(value) =>
                                    updateField("field", value)
                                }
                            />

                            <Text style={styles.label}>Institution *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter college or school name"
                                value={form.institution}
                                onChangeText={(value) =>
                                    updateField("institution", value)
                                }
                            />

                            <Text style={styles.label}>University</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter university name"
                                value={form.university}
                                onChangeText={(value) =>
                                    updateField("university", value)
                                }
                            />

                            <View style={styles.yearRow}>
                                <View style={styles.yearField}>
                                    <Text style={styles.label}>
                                        Start Year
                                    </Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="2008"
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
                                        style={styles.input}
                                        placeholder="2012"
                                        keyboardType="number-pad"
                                        maxLength={4}
                                        value={form.endYear}
                                        onChangeText={(value) =>
                                            updateField("endYear", value)
                                        }
                                    />
                                </View>
                            </View>

                            <Text style={styles.label}>Description</Text>
                            <TextInput
                                style={[styles.input, styles.multiline]}
                                placeholder="Describe your education details"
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
                                onPress={saveEducation}
                                disabled={saving}
                            >
                                {saving ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.saveButtonText}>
                                        {editingId !== null
                                            ? "Update Education"
                                            : "Save Education"}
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
    degree: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#172033",
    },
    field: {
        fontSize: 14,
        fontWeight: "600",
        color: "#334155",
        marginTop: 6,
    },
    institution: {
        fontSize: 13,
        color: "#475569",
        marginTop: 8,
    },
    university: {
        fontSize: 13,
        color: "#64748B",
        marginTop: 4,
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
