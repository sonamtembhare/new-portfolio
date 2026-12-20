
import React, { useCallback, useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    TouchableOpacity,
    TextInput,
    Alert,
    Modal,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";

import config from "../config/config";

const API_URL = config.API_URL ?? "";

type Skill = {
    id: string | number;
    name: string;
    category: string;
};

export default function SkillsScreen() {
    const [skills, setSkills] = useState<Skill[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [modalVisible, setModalVisible] = useState(false);
    const [skillName, setSkillName] = useState("");
    const [skillCategory, setSkillCategory] = useState("");
    const [editingId, setEditingId] = useState<string | number | null>(null);

    const fetchSkills = useCallback(async () => {
        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/api/skills`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to fetch skills.");
            }

            setSkills(Array.isArray(result.data) ? result.data : []);
        } catch (error: any) {
            Alert.alert("Error", error.message || "Unable to fetch skills.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSkills();
    }, [fetchSkills]);

    const openAddModal = () => {
        setEditingId(null);
        setSkillName("");
        setSkillCategory("");
        setModalVisible(true);
    };

    const openEditModal = (skill: Skill) => {
        setEditingId(skill.id);
        setSkillName(skill.name);
        setSkillCategory(skill.category);
        setModalVisible(true);
    };

    const closeModal = () => {
        setModalVisible(false);
        setEditingId(null);
        setSkillName("");
        setSkillCategory("");
    };

    const saveSkill = async () => {
        if (!skillName.trim() || !skillCategory.trim()) {
            Alert.alert("Validation", "Enter skill name and category.");
            return;
        }

        try {
            setSaving(true);

            const token = await SecureStore.getItemAsync("adminAccessToken");

            if (!token) {
                Alert.alert("Authentication", "Please login again.");
                return;
            }

            const isEditing = editingId !== null;

            const url = isEditing
                ? `${API_URL}/api/skills/${editingId}`
                : `${API_URL}/api/skills`;

            const response = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: skillName.trim(),
                    category: skillCategory.trim(),
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    (isEditing ? "Failed to update skill." : "Failed to add skill.")
                );
            }

            closeModal();
            await fetchSkills();

            Alert.alert(
                "Success",
                isEditing
                    ? "Skill updated successfully."
                    : "Skill added successfully."
            );
        } catch (error: any) {
            Alert.alert("Error", error.message || "Unable to save skill.");
        } finally {
            setSaving(false);
        }
    };

    const deleteSkill = (id: string | number) => {
        Alert.alert("Delete Skill", "Are you sure?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    try {
                        const token = await SecureStore.getItemAsync("adminAccessToken");

                        if (!token) {
                            Alert.alert("Authentication", "Please login again.");
                            return;
                        }

                        const response = await fetch(
                            `${API_URL}/api/skills/${id}`,
                            {
                                method: "DELETE",
                                headers: {
                                    Authorization: `Bearer ${token}`,
                                },
                            }
                        );

                        const result = await response.json();

                        if (!response.ok) {
                            throw new Error(result.message || "Delete failed.");
                        }

                        await fetchSkills();
                        Alert.alert("Success", "Skill deleted successfully.");
                    } catch (error: any) {
                        Alert.alert("Error", error.message || "Delete failed.");
                    }
                },
            },
        ]);
    };

    const filteredSkills = skills.filter((skill) =>
        `${skill.name} ${skill.category}`
            .toLowerCase()
            .includes(searchQuery.trim().toLowerCase())
    );

    const renderSkill = ({ item }: { item: Skill }) => (
        <View style={styles.skillCard}>
            <View style={styles.skillInfo}>
                <Text style={styles.skillName}>{item.name}</Text>
                <Text style={styles.skillCategory}>{item.category}</Text>
            </View>

            <TouchableOpacity
                style={styles.editButton}
                onPress={() => openEditModal(item)}
            >
                <Ionicons name="create-outline" size={21} color="#2563EB" />
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteSkill(item.id)}
            >
                <Ionicons name="trash-outline" size={21} color="#DC2626" />
            </TouchableOpacity>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#2563EB" />
                <Text style={styles.loadingText}>Loading skills...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Skills Management</Text>

                <TouchableOpacity
                    style={styles.addButton}
                    onPress={openAddModal}
                >
                    <Ionicons name="add" size={22} color="#FFFFFF" />
                    <Text style={styles.addButtonText}>Add Skill</Text>
                </TouchableOpacity>
            </View>

            <TextInput
                style={styles.searchInput}
                placeholder="Search skills..."
                value={searchQuery}
                onChangeText={setSearchQuery}
            />

            <FlatList
                data={filteredSkills}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderSkill}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No skills found.</Text>
                }
                onRefresh={fetchSkills}
                refreshing={loading}
            />

            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={closeModal}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>
                            {editingId !== null ? "Edit Skill" : "Add New Skill"}
                        </Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Skill Name"
                            value={skillName}
                            onChangeText={setSkillName}
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Category"
                            value={skillCategory}
                            onChangeText={setSkillCategory}
                        />

                        <TouchableOpacity
                            style={styles.saveButton}
                            onPress={saveSkill}
                            disabled={saving}
                        >
                            {saving ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.saveButtonText}>
                                    {editingId !== null ? "Update Skill" : "Save Skill"}
                                </Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={closeModal}
                            disabled={saving}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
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
    title: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#172033",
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
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 30,
    },
    skillCard: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        elevation: 2,
    },
    skillInfo: {
        flex: 1,
    },
    skillName: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#172033",
    },
    skillCategory: {
        fontSize: 13,
        color: "#64748B",
        marginTop: 5,
    },
    editButton: {
        padding: 10,
    },
    deleteButton: {
        padding: 10,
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
        padding: 20,
    },
    modalContent: {
        backgroundColor: "#FFFFFF",
        padding: 20,
        borderRadius: 16,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#172033",
        marginBottom: 20,
    },
    input: {
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 10,
        padding: 13,
        marginBottom: 14,
        color: "#111827",
    },
    saveButton: {
        backgroundColor: "#2563EB",
        padding: 14,
        borderRadius: 10,
        alignItems: "center",
    },
    saveButtonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
    },
    cancelButton: {
        padding: 14,
        alignItems: "center",
    },
    cancelButtonText: {
        color: "#64748B",
        fontWeight: "600",
    },
});
