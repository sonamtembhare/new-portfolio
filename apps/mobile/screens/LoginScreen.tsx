import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SecureStore from "expo-secure-store";

import config from "../config/config";

const API_URL = config.API_URL ?? "";

export default function LoginScreen({ navigation }: any) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleBackToPortfolio = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.replace("Portfolio");
        }
    };

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            setMessage("Please enter email and password.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");

            const response = await fetch(`${API_URL}/api/auth/login`, {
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
                setMessage("Authentication token not received.");
                return;
            }

            await SecureStore.setItemAsync("adminAccessToken", token);

            navigation.replace("Dashboard");
        } catch (error) {
            console.log("Login error:", error);
            setMessage("Unable to connect to server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <StatusBar style="dark" />

            <View style={styles.card}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={handleBackToPortfolio}
                    activeOpacity={0.7}
                >
                    <Ionicons name="arrow-back" size={18} color="#1D4ED8" />
                    <Text style={styles.backButtonText}>Back to Portfolio</Text>
                </TouchableOpacity>

                <Text style={styles.title}>Admin Login</Text>
                <Text style={styles.subtitle}>
                    Sign in to manage your portfolio
                </Text>

                <Text style={styles.label}>Email Address</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter your email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                />

                <Text style={styles.label}>Password</Text>
                <View style={styles.passwordContainer}>
                    <TextInput
                        style={styles.passwordInput}
                        placeholder="Enter password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                    />

                    <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                        style={styles.eyeButton}
                    >
                        <Ionicons
                            name={showPassword ? "eye-off" : "eye"}
                            size={22}
                            color="#64748B"
                        />
                    </TouchableOpacity>
                </View>

                {message ? <Text style={styles.error}>{message}</Text> : null}

                <TouchableOpacity
                    style={styles.button}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.buttonText}>Sign In</Text>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: "center",
        padding: 24,
        backgroundColor: "#F3F6FB",
    },
    card: {
        backgroundColor: "#FFFFFF",
        padding: 25,
        borderRadius: 18,
        elevation: 4,
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        alignSelf: "flex-start",
        marginBottom: 18,
    },
    backButtonText: {
        color: "#1D4ED8",
        fontSize: 13,
        fontWeight: "600",
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#172033",
        textAlign: "center",
    },
    subtitle: {
        fontSize: 14,
        color: "#64748B",
        textAlign: "center",
        marginTop: 10,
        marginBottom: 28,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#334155",
        marginBottom: 8,
    },
    input: {
        height: 48,
        borderWidth: 1,
        borderColor: "#DBE2EA",
        borderRadius: 10,
        paddingHorizontal: 14,
        marginBottom: 20,
        color: "#172033",
    },
    passwordBox: {
        height: 48,
        borderWidth: 1,
        borderColor: "#DBE2EA",
        borderRadius: 10,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        marginBottom: 20,
    },
    passwordInput: {
        flex: 1,
        color: "#172033",
    },
    showText: {
        color: "#2563EB",
        fontWeight: "600",
    },
    error: {
        color: "#B91C1C",
        marginBottom: 15,
    },
    button: {
        height: 48,
        backgroundColor: "#1D4ED8",
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
    },
    buttonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
        fontSize: 15,
    },
    passwordContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 10,
        backgroundColor: "#FFFFFF",
        marginBottom: 15,
    },



    eyeButton: {
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
});
