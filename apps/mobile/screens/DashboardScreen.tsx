import React from "react";
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SecureStore from "expo-secure-store";

import { Ionicons } from "@expo/vector-icons";

const dashboardItems = [
    { title: "Projects", icon: "folder-outline" },
    { title: "Skills", icon: "bulb-outline" },
    { title: "Experience", icon: "briefcase-outline" },
    { title: "Education", icon: "school-outline" },
];


export default function DashboardScreen({ navigation }: any) {
    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Logout",
                    style: "destructive",
                    onPress: async () => {
                        await SecureStore.deleteItemAsync("adminAccessToken");
                        navigation.replace("Login");
                    },
                },
            ]
        );
    };
    const handleNavigation = (item: string) => {
        if (item === "Projects") {
            navigation.navigate("Projects");
            return;
        }

        if (item === "Skills") {
            navigation.navigate("Skills");
            return;
        }

        if (item === "Experience") {
            navigation.navigate("Experience");
            return;
        }

        if (item === "Education") {
            navigation.navigate("Education");
            return;
        }

        Alert.alert(item, `${item} screen coming soon`);
    };
    return (
        <View style={styles.container}>
            <StatusBar style="dark" />

            {/* Top Header */}
            <View style={styles.topHeader}>
                <Text style={styles.headerTitle}>Admin Dashboard</Text>

                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={handleLogout}
                >
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            {/* Profile Section */}
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.profileSection}>
                    <View style={styles.profileImageContainer}>
                        <Image
                            source={require("../assets/images/profile.jpg")}
                            style={styles.profileImage}
                            resizeMode="contain"
                        />
                    </View>

                    <Text style={styles.profileName}>Sonam Tembhare</Text>
                    <Text style={styles.profileDescription}>
                        I am a passionate Full Stack Developer who builds modern,
                        responsive web and mobile applications.
                    </Text>

                    <Text style={styles.profileSpecialization}>
                        Frontend Developer • Backend Developer • Mobile App Developer
                    </Text>
                    <Text style={styles.profileSkills}>
                        React • Next.js • React Native • Expo • Node.js • Express.js •
                        PostgreSQL • Drizzle ORM • REST APIs
                    </Text>

                </View>
            </ScrollView>

            {/* Bottom Footer */}
            <View style={styles.footer}>
                {dashboardItems.map((item) => (
                    <TouchableOpacity
                        key={item.title}
                        style={styles.footerItem}
                        onPress={() => handleNavigation(item.title)}
                    >
                        <Ionicons
                            name={item.icon as any}
                            size={24}
                            color="#334155"
                        />
                        <Text style={styles.footerText}>{item.title}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F1F5F9",
    },

    topHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 10,
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#172033",
    },

    logoutButton: {
        backgroundColor: "#FEE2E2",
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 10,
    },

    logoutText: {
        color: "#B91C1C",
        fontSize: 14,
        fontWeight: "bold",
    },

    scrollContent: {
        flexGrow: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 30,
    },

    profileSection: {
        alignItems: "center",
        justifyContent: "center",
    },

    profileImageContainer: {
        width: 200,
        height: 200,
        borderRadius: 100,
        overflow: "hidden",
        marginBottom: 20,
        backgroundColor: "transparent",
    },

    profileImage: {
        width: "100%",
        height: "100%",
        resizeMode: "cover",
        transform: [{ scale: 1.22 }],
    },

    profileName: {
        fontSize: 25,
        fontWeight: "bold",
        color: "#172033",
        marginTop: 5,
    },

    profileRole: {
        fontSize: 17,
        color: "#2563EB",
        marginTop: 8,
    },

    profileAdmin: {
        fontSize: 14,
        color: "#64748B",
        marginTop: 6,
    },
    footer: {
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        paddingVertical: 15,
        borderTopWidth: 1,
        borderTopColor: "#E2E8F0",
    },

    footerItem: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 5,
    },

    footerText: {
        fontSize: 11,
        fontWeight: "600",
        // color: "#475569",
        color: "#2563EB",
    },

    profileDescription: {
        fontSize: 14,
        color: "#475569",
        textAlign: "center",
        lineHeight: 22,
        marginTop: 18,
        paddingHorizontal: 20,
    },

    profileSpecialization: {
        fontSize: 14,
        fontWeight: "600",
        color: "#2563EB",
        textAlign: "center",
        marginTop: 12,
    },

    profileSkills: {
        fontSize: 12,
        color: "#64748B",
        textAlign: "center",
        lineHeight: 20,
        marginTop: 10,
        paddingHorizontal: 15,
    },

});