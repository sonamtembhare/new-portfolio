import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Linking,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import config from "../config/config";

const API_URL = config.API_URL ?? "";

type PortfolioProfile = {
    id?: number;
    name: string;
    title: string;
    about: string;
    email?: string | null;
    phone?: string | null;
    linkedin?: string | null;
    github?: string | null;
};

type Project = {
    id: number;
    title: string;
    description: string;
    techStack: string[] | string;
    liveUrl?: string | null;
    githubUrl?: string | null;
    imageUrl?: string | null;
    featured?: boolean;
};

type Skill = {
    id: string | number;
    name: string;
    category: string;
};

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

type ContactItem = {
    icon: any;
    label: string;
    value: string;
    url: string;
};

async function fetchPublicData(path: string) {
    const response = await fetch(`${API_URL}${path}`);
    const result = await response.json();
    if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load portfolio data.");
    }
    return result.data;
}

function getTechStack(techStack: Project["techStack"]) {
    if (Array.isArray(techStack)) return techStack.filter(Boolean);
    return String(techStack || "").split(",").map((item) => item.trim()).filter(Boolean);
}

function formatLink(url: string) {
    return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
    return (
        <View style={styles.sectionHeading}>
            <View style={styles.sectionAccent} />
            <View>
                <Text style={styles.sectionEyebrow}>{eyebrow}</Text>
                <Text style={styles.sectionTitle}>{title}</Text>
            </View>
        </View>
    );
}

function ContactRow({ item, showDivider }: { item: ContactItem; showDivider: boolean }) {
    return (
        <TouchableOpacity style={[styles.contactRow, showDivider && styles.contactRowDivider]} onPress={() => openUrl(item.url)} activeOpacity={0.7}>
            <View style={styles.contactIcon}>
                <Ionicons name={item.icon} size={18} color="#1D4ED8" />
            </View>
            <View style={styles.contactTextWrap}>
                <Text style={styles.contactLabel}>{item.label}</Text>
                <Text style={styles.contactValue} numberOfLines={1}>{item.value}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
        </TouchableOpacity>
    );
}

async function openUrl(url?: string | null) {
    if (!url) return;
    try {
        await Linking.openURL(url);
    } catch {
        Alert.alert("Unable to open link", url);
    }
}

export default function PortfolioScreen({ navigation }: any) {
    const [profile, setProfile] = useState<PortfolioProfile | null>(null);
    const [projects, setProjects] = useState<Project[]>([]);
    const [skills, setSkills] = useState<Skill[]>([]);
    const [experienceList, setExperienceList] = useState<Experience[]>([]);
    const [educationList, setEducationList] = useState<Education[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const loadPortfolio = useCallback(async () => {
        try {
            setError("");
            if (!API_URL) throw new Error("API URL is not configured.");

            const [profileData, projectsData, skillsData, experienceData, educationData] = await Promise.all([
                fetchPublicData("/api/portfolio"),
                fetchPublicData("/api/projects"),
                fetchPublicData("/api/skills"),
                fetchPublicData("/api/experience"),
                fetchPublicData("/api/education"),
            ]);

            const profileRecord = Array.isArray(profileData) ? profileData[0] : profileData;
            setProfile(profileRecord ?? null);
            setProjects(Array.isArray(projectsData) ? projectsData : []);
            setSkills(Array.isArray(skillsData) ? skillsData : []);
            setExperienceList(Array.isArray(experienceData) ? experienceData : []);
            setEducationList(Array.isArray(educationData) ? educationData : []);
        } catch (err: any) {
            setError(err?.message || "Unable to load portfolio. Please try again.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadPortfolio();
    }, [loadPortfolio]);

    const handleRefresh = () => { setRefreshing(true); loadPortfolio(); };
    const handleRetry = () => { setLoading(true); loadPortfolio(); };

    if (loading) {
        return (
            <View style={styles.centerState}>
                <StatusBar style="dark" />
                <ActivityIndicator size="large" color="#1D4ED8" />
                <Text style={styles.stateText}>Loading portfolio...</Text>
            </View>
        );
    }

    if (error && !profile) {
        return (
            <View style={styles.centerState}>
                <StatusBar style="dark" />
                <Ionicons name="cloud-offline-outline" size={52} color="#94A3B8" />
                <Text style={styles.stateTitle}>Unable to load portfolio</Text>
                <Text style={styles.stateText}>{error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
                    <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const displayName = profile?.name?.trim() || "Portfolio";
    const displayTitle = profile?.title?.trim() || "Developer";
    const displayAbout = profile?.about?.trim() || "Portfolio details will be updated soon.";

    const seenSkills = new Set<string>();
    const uniqueSkills = skills.filter((skill) => {
        const key = `${skill.name.toLowerCase()}|${(skill.category || "").toLowerCase()}`;
        if (seenSkills.has(key)) return false;
        seenSkills.add(key);
        return true;
    });

    const skillsByCategory = uniqueSkills.reduce<Record<string, Skill[]>>((groups, skill) => {
        const category = (skill.category || "Other").trim();
        if (!groups[category]) groups[category] = [];
        groups[category].push(skill);
        return groups;
    }, {});

    const orderedProjects = [...projects].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    const contactItems: ContactItem[] = [];
    if (profile?.email) contactItems.push({ icon: "mail-outline", label: "Email", value: profile.email, url: `mailto:${profile.email}` });
    if (profile?.phone) contactItems.push({ icon: "call-outline", label: "Phone", value: profile.phone, url: `tel:${profile.phone}` });
    if (profile?.github) contactItems.push({ icon: "logo-github", label: "GitHub", value: formatLink(profile.github), url: profile.github });
    if (profile?.linkedin) contactItems.push({ icon: "logo-linkedin", label: "LinkedIn", value: formatLink(profile.linkedin), url: profile.linkedin });

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={["#1D4ED8"]} tintColor="#1D4ED8" />}>
                <View style={styles.topBar}>
                    <Text style={styles.topBarBrand}>PORTFOLIO</Text>
                    <TouchableOpacity style={styles.adminButton} onPress={() => navigation.navigate("Login")} activeOpacity={0.75} accessibilityRole="button" accessibilityLabel="Admin login">
                        <Ionicons name="lock-closed-outline" size={14} color="#1D4ED8" />
                        <Text style={styles.adminButtonText}>Admin</Text>
                    </TouchableOpacity>
                </View>

                {error ? (
                    <View style={styles.errorBanner}>
                        <Ionicons name="warning-outline" size={16} color="#B45309" />
                        <Text style={styles.errorBannerText}>{error}</Text>
                    </View>
                ) : null}

                <View style={styles.heroCard}>
                    <View style={styles.avatarWrapper}>
                        <Image source={require("../assets/images/profile.jpg")} style={styles.avatar} resizeMode="cover" />
                    </View>
                    <Text style={styles.name}>{displayName}</Text>
                    <View style={styles.roleBadge}><Text style={styles.roleText}>{displayTitle}</Text></View>
                    <Text style={styles.aboutText}>{displayAbout}</Text>
                    <View style={styles.heroStats}>
                        <View style={styles.statItem}><Text style={styles.statNumber}>{orderedProjects.length}</Text><Text style={styles.statLabel}>Projects</Text></View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}><Text style={styles.statNumber}>{uniqueSkills.length}</Text><Text style={styles.statLabel}>Skills</Text></View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}><Text style={styles.statNumber}>{experienceList.length}</Text><Text style={styles.statLabel}>Experience</Text></View>
                    </View>
                    {(profile?.github || profile?.linkedin) && (
                        <View style={styles.heroActions}>
                            {profile?.github ? (
                                <TouchableOpacity style={styles.socialButton} onPress={() => openUrl(profile.github)} activeOpacity={0.8}>
                                    <Ionicons name="logo-github" size={18} color="#FFFFFF" />
                                    <Text style={styles.socialButtonText}>GitHub</Text>
                                </TouchableOpacity>
                            ) : null}
                            {profile?.linkedin ? (
                                <TouchableOpacity style={styles.outlineButton} onPress={() => openUrl(profile.linkedin)} activeOpacity={0.8}>
                                    <Ionicons name="logo-linkedin" size={17} color="#1D4ED8" />
                                    <Text style={styles.outlineButtonText}>LinkedIn</Text>
                                </TouchableOpacity>
                            ) : null}
                        </View>
                    )}
                </View>

                {uniqueSkills.length > 0 && (
                    <View style={styles.section}>
                        <SectionHeading eyebrow="WHAT I WORK WITH" title="Skills" />
                        <View style={styles.card}>
                            {Object.entries(skillsByCategory).map(([category, categorySkills], index) => (
                                <View key={category} style={[styles.skillGroup, index > 0 && styles.skillGroupDivider]}>
                                    <Text style={styles.skillCategory}>{category}</Text>
                                    <View style={styles.chipRow}>
                                        {categorySkills.map((skill) => (
                                            <View key={`${category}-${skill.id}`} style={styles.chip}><Text style={styles.chipText}>{skill.name}</Text></View>
                                        ))}
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {experienceList.length > 0 && (
                    <View style={styles.section}>
                        <SectionHeading eyebrow="MY PROFESSIONAL JOURNEY" title="Experience" />
                        {experienceList.map((item) => (
                            <View key={item.id} style={styles.card}>
                                <View style={styles.cardHeader}>
                                    <View style={styles.iconBubble}><Ionicons name="briefcase-outline" size={18} color="#1D4ED8" /></View>
                                    <View style={styles.cardHeaderText}>
                                        <Text style={styles.cardTitle}>{item.jobTitle}</Text>
                                        {item.company ? <Text style={styles.cardSubtitle}>{[item.company, item.employmentType].filter(Boolean).join(" • ")}</Text> : null}
                                    </View>
                                </View>
                                <View style={styles.metaRow}>
                                    <Ionicons name="calendar-outline" size={14} color="#64748B" />
                                    <Text style={styles.metaText}>{`${item.startYear} - ${item.isCurrent || !item.endYear ? "Present" : item.endYear}`}</Text>
                                    {item.location ? (<><Ionicons name="location-outline" size={14} color="#64748B" style={styles.metaLocationIcon} /><Text style={styles.metaText}>{item.location}</Text></>) : null}
                                </View>
                                {item.description ? <Text style={styles.cardBody}>{item.description}</Text> : null}
                            </View>
                        ))}
                    </View>
                )}

                {educationList.length > 0 && (
                    <View style={styles.section}>
                        <SectionHeading eyebrow="ACADEMIC BACKGROUND" title="Education" />
                        {educationList.map((item) => {
                            const period = [item.startYear, item.endYear].filter((value) => value !== null && value !== undefined).join(" - ");
                            return (
                                <View key={item.id} style={styles.card}>
                                    <View style={styles.cardHeader}>
                                        <View style={styles.iconBubble}><Ionicons name="school-outline" size={18} color="#1D4ED8" /></View>
                                        <View style={styles.cardHeaderText}>
                                            <Text style={styles.cardTitle}>{item.degree}{item.field ? ` in ${item.field}` : ""}</Text>
                                            <Text style={styles.cardSubtitle}>{item.institution}</Text>
                                            {item.university ? <Text style={styles.cardMetaSmall}>{item.university}</Text> : null}
                                        </View>
                                    </View>
                                    {period ? <View style={styles.metaRow}><Ionicons name="calendar-outline" size={14} color="#64748B" /><Text style={styles.metaText}>{period}</Text></View> : null}
                                    {item.description ? <Text style={styles.cardBody}>{item.description}</Text> : null}
                                </View>
                            );
                        })}
                    </View>
                )}

                {orderedProjects.length > 0 && (
                    <View style={styles.section}>
                        <SectionHeading eyebrow="MY RECENT WORK" title="Featured Projects" />
                        {orderedProjects.map((project) => {
                            const techStack = getTechStack(project.techStack);
                            return (
                                <View key={project.id} style={styles.projectCard}>
                                    {project.imageUrl ? <Image source={{ uri: project.imageUrl }} style={styles.projectImage} resizeMode="cover" /> : null}
                                    <View style={styles.projectContent}>
                                        <Text style={styles.cardTitle}>{project.title}</Text>
                                        {project.description ? <Text style={styles.cardBody}>{project.description}</Text> : null}
                                        {techStack.length > 0 ? <View style={styles.chipRow}>{techStack.map((tech) => <View key={tech} style={styles.chip}><Text style={styles.chipText}>{tech}</Text></View>)}</View> : null}
                                        {(project.liveUrl || project.githubUrl) && (
                                            <View style={styles.projectActions}>
                                                {project.liveUrl ? <TouchableOpacity style={styles.primarySmallButton} onPress={() => openUrl(project.liveUrl)} activeOpacity={0.8}><Ionicons name="open-outline" size={15} color="#FFFFFF" /><Text style={styles.primarySmallButtonText}>Live Demo</Text></TouchableOpacity> : null}
                                                {project.githubUrl ? <TouchableOpacity style={styles.secondarySmallButton} onPress={() => openUrl(project.githubUrl)} activeOpacity={0.8}><Ionicons name="logo-github" size={15} color="#172033" /><Text style={styles.secondarySmallButtonText}>Code</Text></TouchableOpacity> : null}
                                            </View>
                                        )}
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                )}

                {contactItems.length > 0 && (
                    <View style={styles.section}>
                        <SectionHeading eyebrow="LET'S CONNECT" title="Contact" />
                        <View style={styles.card}>
                            {contactItems.map((item, index) => <ContactRow key={item.label} item={item} showDivider={index < contactItems.length - 1} />)}
                        </View>
                    </View>
                )}

                <View style={styles.footer}><Text style={styles.footerText}>© {new Date().getFullYear()} {displayName}. All rights reserved.</Text></View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F1F5F9",
    },
    scrollContent: {
        paddingHorizontal: 18,
        paddingBottom: 28,
    },
    centerState: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 32,
        backgroundColor: "#F1F5F9",
    },
    stateTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#172033",
        marginTop: 16,
        textAlign: "center",
    },
    stateText: {
        fontSize: 14,
        color: "#64748B",
        marginTop: 10,
        textAlign: "center",
        lineHeight: 20,
    },
    retryButton: {
        marginTop: 20,
        backgroundColor: "#1D4ED8",
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 10,
    },
    retryButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
    },
    topBar: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: 50,
        paddingBottom: 14,
    },
    topBarBrand: {
        fontSize: 12,
        fontWeight: "800",
        letterSpacing: 1.8,
        color: "#64748B",
    },
    adminButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#EFF6FF",
        borderWidth: 1,
        borderColor: "#BFDBFE",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
    },
    adminButtonText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#1D4ED8",
    },
    errorBanner: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#FEF3C7",
        borderWidth: 1,
        borderColor: "#FDE68A",
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 10,
        marginBottom: 14,
    },
    errorBannerText: {
        flex: 1,
        fontSize: 12,
        color: "#92400E",
        lineHeight: 18,
    },
    heroCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        paddingHorizontal: 20,
        paddingVertical: 26,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#0F172A",
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
    },
    avatarWrapper: {
        width: 200,
        height: 200,
        borderRadius: 100,
        overflow: "hidden",
        marginBottom: 20,
        backgroundColor: "transparent",
    },
    avatar: {
        width: 200,
        height: 320,
    },
    name: {
        fontSize: 24,
        fontWeight: "800",
        color: "#172033",
        textAlign: "center",
    },
    roleBadge: {
        backgroundColor: "#EFF6FF",
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 6,
        marginTop: 8,
    },
    roleText: {
        fontSize: 13,
        fontWeight: "700",
        color: "#1D4ED8",
    },
    aboutText: {
        fontSize: 14,
        color: "#475569",
        textAlign: "center",
        lineHeight: 22,
        marginTop: 14,
    },
    heroStats: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        marginTop: 22,
        paddingTop: 18,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
    },
    statItem: {
        flex: 1,
        alignItems: "center",
    },
    statNumber: {
        fontSize: 20,
        fontWeight: "800",
        color: "#172033",
    },
    statLabel: {
        fontSize: 12,
        fontWeight: "600",
        color: "#64748B",
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 30,
        backgroundColor: "#E2E8F0",
    },
    heroActions: {
        flexDirection: "row",
        gap: 10,
        marginTop: 20,
    },
    socialButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#172033",
        paddingHorizontal: 18,
        paddingVertical: 11,
        borderRadius: 10,
    },
    socialButtonText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "700",
    },
    outlineButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#BFDBFE",
        paddingHorizontal: 18,
        paddingVertical: 11,
        borderRadius: 10,
    },
    outlineButtonText: {
        color: "#1D4ED8",
        fontSize: 13,
        fontWeight: "700",
    },
    section: {
        marginTop: 26,
    },
    sectionHeading: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 12,
        paddingHorizontal: 2,
    },
    sectionAccent: {
        width: 4,
        height: 34,
        borderRadius: 2,
        backgroundColor: "#1D4ED8",
    },
    sectionEyebrow: {
        fontSize: 10,
        fontWeight: "800",
        letterSpacing: 1.4,
        color: "#64748B",
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: "800",
        color: "#172033",
        marginTop: 2,
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 12,
    },
    skillGroup: {
        paddingVertical: 4,
    },
    skillGroupDivider: {
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
        marginTop: 12,
        paddingTop: 14,
    },
    skillCategory: {
        fontSize: 13,
        fontWeight: "700",
        color: "#172033",
        marginBottom: 10,
    },
    chipRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    chip: {
        backgroundColor: "#F1F5F9",
        borderRadius: 999,
        paddingHorizontal: 11,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    chipText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#334155",
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
    },
    iconBubble: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: "#EFF6FF",
        alignItems: "center",
        justifyContent: "center",
    },
    cardHeaderText: {
        flex: 1,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#172033",
        lineHeight: 22,
    },
    cardSubtitle: {
        fontSize: 13,
        fontWeight: "600",
        color: "#2563EB",
        marginTop: 3,
        lineHeight: 19,
    },
    cardMetaSmall: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 3,
        lineHeight: 18,
    },
    metaRow: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 5,
        marginTop: 12,
    },
    metaLocationIcon: {
        marginLeft: 8,
    },
    metaText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#64748B",
    },
    cardBody: {
        fontSize: 13,
        color: "#475569",
        lineHeight: 20,
        marginTop: 10,
    },
    projectCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        overflow: "hidden",
        marginBottom: 14,
    },
    projectImage: {
        width: "100%",
        height: 170,
        backgroundColor: "#E2E8F0",
    },
    projectContent: {
        padding: 16,
    },
    projectActions: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
        marginTop: 14,
    },
    primarySmallButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#1D4ED8",
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 9,
    },
    primarySmallButtonText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "700",
    },
    secondarySmallButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 9,
    },
    secondarySmallButtonText: {
        color: "#172033",
        fontSize: 12,
        fontWeight: "700",
    },
    contactRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 11,
    },
    contactRowDivider: {
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    contactIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: "#EFF6FF",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    contactTextWrap: {
        flex: 1,
        marginRight: 8,
    },
    contactLabel: {
        fontSize: 11,
        fontWeight: "700",
        color: "#64748B",
        textTransform: "uppercase",
        letterSpacing: 0.6,
    },
    contactValue: {
        fontSize: 14,
        fontWeight: "600",
        color: "#172033",
        marginTop: 2,
    },
    footer: {
        marginTop: 26,
        alignItems: "center",
        paddingVertical: 8,
    },
    footerText: {
        fontSize: 12,
        color: "#94A3B8",
        textAlign: "center",
    },
});