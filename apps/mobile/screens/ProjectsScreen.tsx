import * as FileSystem from "expo-file-system/legacy";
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
    Image,
    ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import * as ImagePicker from "expo-image-picker";

import config from "../config/config";

const API_URL = config.API_URL ?? "";

type Project = {
    id: number;
    title: string;
    description: string;
    techStack: string[] | string;
    liveUrl?: string;
    githubUrl?: string;
    imageUrl?: string;
    featured?: boolean;
};

const emptyForm = {
    title: "",
    description: "",
    techStack: "",
    liveUrl: "",
    githubUrl: "",
    imageUrl: "",
    featured: false,
};

export default function ProjectsScreen() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [searchQuery, setSearchQuery] = useState("");
    const fetchProjects = useCallback(async () => {
        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/api/projects`);
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to fetch projects");
            }

            setProjects(result.data || []);
        } catch (error) {
            Alert.alert("Error", "Unable to load projects.");
        } finally {
            setLoading(false);
        }
    }, []);
    const filteredProjects = projects.filter((project) =>
        project.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    const getToken = async () => {
        const token = await SecureStore.getItemAsync("adminAccessToken");

        if (!token) {
            throw new Error("Please login again.");
        }

        return token;
    };

    const getApiErrorMessage = (result: any) => {
        if (Array.isArray(result.errors) && result.errors.length > 0) {
            return result.errors
                .map((item: any) => `${item.field}: ${item.message}`)
                .join("\n");
        }

        return result.message || "Something went wrong.";
    };

    const openAddForm = () => {
        setEditingId(null);
        setForm(emptyForm);
        setModalVisible(true);
    };

    const openEditForm = (item: Project) => {
        setEditingId(item.id);

        setForm({
            title: item.title,
            description: item.description,
            techStack: Array.isArray(item.techStack)
                ? item.techStack.join(", ")
                : item.techStack || "",
            liveUrl: item.liveUrl || "",
            githubUrl: item.githubUrl || "",
            imageUrl: item.imageUrl || "",
            featured: item.featured || false,
        });

        setModalVisible(true);
    };

    const updateField = (key: keyof typeof emptyForm, value: any) => {
        setForm((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const uploadImageToCloudinary = async (imageUri: string) => {
        const cloudName =
            process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;

        const uploadPreset =
            process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

        if (!cloudName || !uploadPreset) {
            throw new Error("Cloudinary configuration is missing.");
        }

        const uploadUrl =
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

        const result = await FileSystem.uploadAsync(
            uploadUrl,
            imageUri,
            {
                httpMethod: "POST",
                uploadType: FileSystem.FileSystemUploadType.MULTIPART,
                fieldName: "file",
                parameters: {
                    upload_preset: uploadPreset,
                },
                mimeType: "image/jpeg",
            }
        );

        const data = JSON.parse(result.body);

        if (result.status !== 200 && result.status !== 201) {
            throw new Error(
                data.error?.message || "Cloudinary upload failed."
            );
        }

        if (!data.secure_url) {
            throw new Error("Image URL not received from Cloudinary.");
        }

        return data.secure_url as string;
    };
    const pickImage = async () => {
        try {
            const permission =
                await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permission.granted) {
                Alert.alert(
                    "Permission required",
                    "Please allow gallery access."
                );
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            });

            if (result.canceled) return;

            setUploading(true);

            const imageUri = result.assets[0].uri;

            const uploadedImageUrl =
                await uploadImageToCloudinary(imageUri);

            setForm((previous) => ({
                ...previous,
                imageUrl: uploadedImageUrl,
            }));

            Alert.alert("Success", "Image uploaded successfully.");
        } catch (error: any) {
            Alert.alert(
                "Upload failed",
                error.message || "Please try again."
            );
        } finally {
            setUploading(false);
        }
    };

    const saveProject = async () => {
        if (!form.title.trim() || !form.description.trim()) {
            Alert.alert(
                "Validation",
                "Title and description are required."
            );
            return;
        }

        if (uploading) {
            Alert.alert("Please wait", "Image upload is still in progress.");
            return;
        }

        try {
            setSaving(true);

            const token = await getToken();

            const payload = {
                title: form.title.trim(),
                description: form.description.trim(),
                techStack: form.techStack.trim(),
                liveUrl: form.liveUrl.trim(),
                githubUrl: form.githubUrl.trim(),
                imageUrl: form.imageUrl.trim(),
                featured: form.featured,
            };

            const url = editingId
                ? `${API_URL}/api/projects/${editingId}`
                : `${API_URL}/api/projects`;

            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(getApiErrorMessage(result));
            }

            const wasEditing = editingId !== null;

            setModalVisible(false);
            setForm(emptyForm);
            setEditingId(null);

            await fetchProjects();

            Alert.alert(
                "Success",
                wasEditing
                    ? "Project updated successfully."
                    : "Project added successfully."
            );
        } catch (error: any) {
            Alert.alert(
                "Error",
                error.message || "Unable to save project."
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteProject = (id: number) => {
        Alert.alert(
            "Delete Project",
            "Are you sure you want to delete this project?",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const token = await getToken();

                            const response = await fetch(
                                `${API_URL}/api/projects/${id}`,
                                {
                                    method: "DELETE",
                                    headers: {
                                        Authorization: `Bearer ${token}`,
                                    },
                                }
                            );

                            const result = await response.json();

                            if (!response.ok || !result.success) {
                                throw new Error(
                                    result.message ||
                                    "Unable to delete project."
                                );
                            }

                            await fetchProjects();

                            Alert.alert(
                                "Success",
                                "Project deleted successfully."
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

    const renderProject = ({ item }: { item: Project }) => (
        <View style={styles.card}>
            {item.imageUrl ? (
                <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.projectImage}
                />
            ) : null}

            <Text style={styles.title}>{item.title}</Text>

            <Text style={styles.description}>
                {item.description}
            </Text>

            <Text style={styles.techStack}>
                {Array.isArray(item.techStack)
                    ? item.techStack.join(" • ")
                    : item.techStack}
            </Text>

            {item.liveUrl ? (
                <Text style={styles.link}>
                    Live: {item.liveUrl}
                </Text>
            ) : null}

            {item.githubUrl ? (
                <Text style={styles.link}>
                    GitHub: {item.githubUrl}
                </Text>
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
                    onPress={() => deleteProject(item.id)}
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
                <ActivityIndicator
                    size="large"
                    color="#334155"
                />
                <Text style={styles.message}>
                    Loading projects...
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.heading}>My Projects</Text>

                <TouchableOpacity
                    style={styles.addButton}
                    onPress={openAddForm}
                >
                    <Ionicons
                        name="add"
                        size={22}
                        color="#FFFFFF"
                    />
                    <Text style={styles.buttonText}>Add</Text>
                </TouchableOpacity>
            </View>
            <TextInput
                style={styles.searchInput}
                placeholder="Search projects..."
                value={searchQuery}
                onChangeText={setSearchQuery}
            />

            <FlatList
                data={filteredProjects}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderProject}
                contentContainerStyle={styles.list}
                refreshing={loading}
                onRefresh={fetchProjects}
                ListEmptyComponent={
                    <Text style={styles.message}>
                        No projects found.
                    </Text>
                }
            />

            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalBackground}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingId
                                    ? "Update Project"
                                    : "Add Project"}
                            </Text>

                            <TouchableOpacity
                                onPress={() => setModalVisible(false)}
                            >
                                <Ionicons
                                    name="close"
                                    size={26}
                                    color="#334155"
                                />
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                        >
                            <Text style={styles.label}>
                                Project Title *
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Enter project title"
                                value={form.title}
                                onChangeText={(value) =>
                                    updateField("title", value)
                                }
                            />

                            <Text style={styles.label}>
                                Description *
                            </Text>

                            <TextInput
                                style={[
                                    styles.input,
                                    styles.multiline,
                                ]}
                                placeholder="Enter project description"
                                multiline
                                value={form.description}
                                onChangeText={(value) =>
                                    updateField("description", value)
                                }
                            />

                            <Text style={styles.label}>
                                Tech Stack
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="React, Node.js, PostgreSQL"
                                value={form.techStack}
                                onChangeText={(value) =>
                                    updateField("techStack", value)
                                }
                            />

                            <Text style={styles.label}>
                                Project Image
                            </Text>

                            <TouchableOpacity
                                style={styles.imageButton}
                                onPress={pickImage}
                                disabled={uploading}
                            >
                                {uploading ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Ionicons
                                        name="image-outline"
                                        size={22}
                                        color="#FFFFFF"
                                    />
                                )}

                                <Text style={styles.buttonText}>
                                    {uploading
                                        ? "Uploading Image..."
                                        : "Choose Image from Gallery"}
                                </Text>
                            </TouchableOpacity>

                            {form.imageUrl ? (
                                <View>
                                    <Image
                                        source={{ uri: form.imageUrl }}
                                        style={styles.previewImage}
                                    />

                                    <TouchableOpacity
                                        style={styles.removeImageButton}
                                        onPress={() =>
                                            updateField("imageUrl", "")
                                        }
                                    >
                                        <Ionicons
                                            name="trash-outline"
                                            size={16}
                                            color="#DC2626"
                                        />
                                        <Text style={styles.removeImageText}>
                                            Remove Image
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            ) : null}

                            <Text style={styles.label}>
                                Live URL
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="https://example.com"
                                value={form.liveUrl}
                                onChangeText={(value) =>
                                    updateField("liveUrl", value)
                                }
                                autoCapitalize="none"
                            />

                            <Text style={styles.label}>
                                GitHub URL
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="https://github.com/username/project"
                                value={form.githubUrl}
                                onChangeText={(value) =>
                                    updateField("githubUrl", value)
                                }
                                autoCapitalize="none"
                            />

                            <TouchableOpacity
                                style={styles.featuredRow}
                                onPress={() =>
                                    updateField(
                                        "featured",
                                        !form.featured
                                    )
                                }
                            >
                                <Ionicons
                                    name={
                                        form.featured
                                            ? "checkbox"
                                            : "square-outline"
                                    }
                                    size={23}
                                    color="#2563EB"
                                />

                                <Text style={styles.label}>
                                    Featured Project
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.saveButton,
                                    (saving || uploading) &&
                                    styles.disabledButton,
                                ]}
                                onPress={saveProject}
                                disabled={saving || uploading}
                            >
                                {saving ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.buttonText}>
                                        {editingId
                                            ? "Update Project"
                                            : "Save Project"}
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
    searchInput: {
        height: 48,
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 10,
        paddingHorizontal: 14,
        marginHorizontal: 16,
        marginVertical: 10,
        backgroundColor: "#FFFFFF",
        color: "#111827",
    },

    container: {
        flex: 1,
        backgroundColor: "#F1F5F9",
        padding: 18,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },
    heading: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#172033",
    },
    addButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#2563EB",
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 9,
        gap: 5,
    },
    list: {
        paddingBottom: 30,
    },
    card: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 14,
        marginBottom: 15,
        elevation: 2,
    },
    projectImage: {
        width: "100%",
        height: 160,
        borderRadius: 10,
        marginBottom: 12,
        resizeMode: "cover",
    },
    title: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#172033",
    },
    description: {
        fontSize: 14,
        color: "#475569",
        marginTop: 10,
        lineHeight: 21,
    },
    techStack: {
        fontSize: 12,
        color: "#2563EB",
        marginTop: 12,
    },
    link: {
        fontSize: 12,
        color: "#475569",
        marginTop: 8,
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
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    message: {
        color: "#64748B",
        marginTop: 10,
        textAlign: "center",
    },
    modalBackground: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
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
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 21,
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
    },
    multiline: {
        height: 90,
        textAlignVertical: "top",
    },
    imageButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#2563EB",
        padding: 14,
        borderRadius: 9,
        gap: 8,
        marginBottom: 15,
    },
    previewImage: {
        width: "100%",
        height: 180,
        borderRadius: 10,
        marginBottom: 10,
        resizeMode: "cover",
    },
    removeImageButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        marginBottom: 15,
    },
    removeImageText: {
        color: "#DC2626",
        fontWeight: "600",
    },
    featuredRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 18,
    },
    saveButton: {
        backgroundColor: "#1D4ED8",
        padding: 14,
        borderRadius: 9,
        alignItems: "center",
        marginBottom: 15,
    },
    disabledButton: {
        opacity: 0.6,
    },
});
