import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";
import config from "../config/config";

const API_URL = config.API_URL ?? "";

const dashboardItems = [
    { title: "Projects", icon: "folder-outline" },
    { title: "Skills", icon: "bulb-outline" },
    { title: "Experience", icon: "briefcase-outline" },
    { title: "Education", icon: "school-outline" },
];

type Profile = { name?: string; title?: string; about?: string };

export default function DashboardScreen({ navigation }: any) {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                if (!API_URL) return;
                const response = await fetch(`${API_URL}/api/portfolio`);
                const result = await response.json();
                const data = Array.isArray(result?.data) ? result.data[0] : result?.data;
                if (response.ok && result?.success && data) {
                    setProfile({ name: data.name, title: data.title, about: data.about });
                }
            } catch (error) {
                console.log("Unable to load profile:", error);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const handleLogout = () => {
        Alert.alert("Logout", "Are you sure you want to logout?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Logout",
                style: "destructive",
                onPress: async () => {
                    await SecureStore.deleteItemAsync("adminAccessToken");
                    navigation.reset({ index: 0, routes: [{ name: "Portfolio" }] });
                },
            },
        ]);
    };

    const handleNavigation = (item: string) => {
        if (["Projects", "Skills", "Experience", "Education"].includes(item)) {
            navigation.navigate(item);
            return;
        }
        Alert.alert(item, `${item} screen coming soon`);
    };

    const name = profile?.name?.trim() || "Portfolio Admin";
    const title = profile?.title?.trim() || "Admin";
    const about = profile?.about?.trim() || "Manage your portfolio content from this dashboard.";

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />

            <View style={styles.topHeader}>
                <Text style={styles.headerTitle}>Admin Dashboard</Text>
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.profileSection}>
                    <View style={styles.profileImageContainer}>
                        <Image source={require("../assets/images/profile.jpg")} style={styles.profileImage} resizeMode="cover" />
                    </View>

                    {loading ? <ActivityIndicator size="small" color="#2563EB" /> : null}
                    <Text style={styles.profileName}>{name}</Text>
                    <Text style={styles.profileRole}>{title}</Text>
                    <Text style={styles.profileDescription}>{about}</Text>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                {dashboardItems.map((item) => (
                    <TouchableOpacity key={item.title} style={styles.footerItem} onPress={() => handleNavigation(item.title)}>
                        <Ionicons name={item.icon as any} size={24} color="#334155" />
                        <Text style={styles.footerText}>{item.title}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F1F5F9" },
    topHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 50, paddingBottom: 10 },
    headerTitle: { fontSize: 18, fontWeight: "bold", color: "#172033" },
    logoutButton: { backgroundColor: "#FEE2E2", paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
    logoutText: { color: "#B91C1C", fontSize: 14, fontWeight: "bold" },
    scrollContent: { flexGrow: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20, paddingVertical: 30 },
    profileSection: { alignItems: "center", justifyContent: "center" },
    profileImageContainer: { width: 200, height: 200, borderRadius: 100, overflow: "hidden", marginBottom: 20, backgroundColor: "transparent" },
    profileImage: { width: 200, height: 320 },
    profileName: { fontSize: 25, fontWeight: "bold", color: "#172033", marginTop: 5, textAlign: "center" },
    profileRole: { fontSize: 17, color: "#2563EB", marginTop: 8, textAlign: "center" },
    profileAdmin: { fontSize: 14, color: "#64748B", marginTop: 6 },
    footer: { flexDirection: "row", justifyContent: "space-around", alignItems: "center", backgroundColor: "#FFFFFF", paddingVertical: 15, borderTopWidth: 1, borderTopColor: "#E2E8F0" },
    footerItem: { flex: 1, alignItems: "center", justifyContent: "center", gap: 5 },
    footerText: { fontSize: 11, fontWeight: "600", color: "#2563EB" },
    profileDescription: { fontSize: 14, color: "#475569", textAlign: "center", lineHeight: 22, marginTop: 18, paddingHorizontal: 20 },
});