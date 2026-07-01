import React, { useEffect, useState, useCallback } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    TextInput,
    ActivityIndicator,
    StatusBar,
    Platform,
    Alert,
    Modal,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { COLORS } from "@/constants/colors";
import { ambilProfil, perbaruiProfil, BASE_URL, User } from "../../lib/api";


// MENU ITEMS
const MENU_ITEMS = [
    {
        title: "Preferensi Notifikasi",
        desc: "Kelola keamanan dan preferensi akun Anda.",
        icon: require("@/assets/images/notification-icon.png"),
        bg: "#FFF6DB",
    },
    {
        title: "Keamanan Akun",
        desc: "Kelola verifikasi dua langkah dan sesi aktif.",
        icon: require("@/assets/images/safety-icon.png"),
        bg: "#FFF6DB",
    },
    {
        title: "Pusat Bantuan",
        desc: "Dapatkan bantuan dan jawaban atas pertanyaan seputar aplikasi.",
        icon: require("@/assets/images/question-icon.png"),
        bg: "#FFF6DB",
    },
    {
        title: "Tentang Aplikasi",
        desc: "Informasi tentang aplikasi Suara Kita.",
        icon: require("@/assets/images/information-icon.png"),
        bg: "#FFF6DB",
    },
];


// MODAL LOGOUT
function ModalLogout({ visible, onCancel, onConfirm }: {
    visible: boolean; onCancel: () => void; onConfirm: () => void;
}) {
    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={modal.overlay}>
                <View style={modal.box}>
                    {/* Icon */}
                    <View style={modal.iconWrap}>
                        <Ionicons name="log-out-outline" size={28} color="#FF3B30" />
                    </View>

                    {/* Title */}
                    <Text style={modal.title}>Keluar Akun</Text>
                    <Text style={modal.desc}>Apakah kamu yakin ingin keluar dari akun ini?</Text>

                    {/* Info box */}
                    <View style={modal.infoBox}>
                        <Ionicons name="warning-outline" size={16} color="#FF3B30" style={{ marginTop: 2 }} />
                        <Text style={modal.infoText}>
                            Kamu perlu <Text style={{ fontWeight: "700" }}>login kembali</Text> untuk mengakses aplikasi setelah keluar.
                        </Text>
                    </View>

                    {/* Buttons */}
                    <View style={modal.btnRow}>
                        <TouchableOpacity style={modal.btnCancel} onPress={onCancel}>
                            <Text style={modal.btnCancelText}>Batal</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={modal.btnConfirm} onPress={onConfirm}>
                            <Text style={modal.btnConfirmText}>Ya, Keluar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const modal = StyleSheet.create({
    overlay: {
        flex: 1, backgroundColor: "rgba(0,0,0,0.4)",
        alignItems: "center", justifyContent: "center", paddingHorizontal: 24,
    },
    box: {
        backgroundColor: "#fff", borderRadius: 24,
        padding: 28, width: "100%",
        shadowColor: "#000", shadowOpacity: 0.15,
        shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
        elevation: 10,
    },
    iconWrap: {
        width: 64, height: 64, borderRadius: 32,
        backgroundColor: "#FFF0F0",
        alignItems: "center", justifyContent: "center",
        alignSelf: "center", marginBottom: 16,
    },
    title: {
        fontSize: 20, fontWeight: "700",
        color: "#111827", textAlign: "center", marginBottom: 8,
    },
    desc: {
        fontSize: 14, color: "#707070",
        textAlign: "center", marginBottom: 16, lineHeight: 20,
    },
    infoBox: {
        flexDirection: "row", alignItems: "flex-start",
        gap: 8, backgroundColor: "#FFF5F5",
        borderWidth: 1, borderColor: "#FFCDD2",
        borderRadius: 14, padding: 12, marginBottom: 24,
    },
    infoText: {
        flex: 1, fontSize: 12,
        color: "#C62828", lineHeight: 18,
    },
    btnRow: { flexDirection: "row", gap: 12 },
    btnCancel: {
        flex: 1, height: 48, borderRadius: 14,
        borderWidth: 1.5, borderColor: "#D9D9D9",
        alignItems: "center", justifyContent: "center",
    },
    btnCancelText: { fontSize: 14, fontWeight: "600", color: "#555" },
    btnConfirm: {
        flex: 1, height: 48, borderRadius: 14,
        backgroundColor: "#FF3B30",
        alignItems: "center", justifyContent: "center",
    },
    btnConfirmText: { fontSize: 14, fontWeight: "600", color: "#fff" },
});

// INFO ROW
function InfoRow({ icon, label, value, mono = false }: {
    icon: any; label: string; value: string; mono?: boolean;
}) {
    return (
        <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
                <Image source={icon} style={styles.infoIcon} resizeMode="contain" />
            </View>
            <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={[styles.infoValue, mono && { letterSpacing: 3 }]}>{value}</Text>
            </View>
        </View>
    );
}


// MAIN PAGE
export default function ProfilPage() {
    const router = useRouter();
    const navigation = useNavigation();

    const [user, setUser] = useState<User>({ id: 0, username: "", email: "", role: "" });
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [showLogout, setShowLogout] = useState(false);
    const [saving, setSaving] = useState(false);
    const [showPass, setShowPass] = useState(false);
    const [form, setForm] = useState({ username: "", email: "", password: "" });
    const [foto, setFoto] = useState<{ uri: string; fileName?: string; mimeType?: string } | null>(null);
    const [fotoPreview, setFotoPreview] = useState<string | null>(null);

    const fetchProfil = useCallback(async () => {
        try {
            const res = await ambilProfil();
            const data = res.data ?? res;
            setUser(data);
            setForm({ username: data.username ?? "", email: data.email ?? "", password: "" });
            if (data.foto_profile) {
                setFotoPreview(
                    data.foto_profile.startsWith("http")
                        ? data.foto_profile
                        : BASE_URL + "/uploads/" + data.foto_profile
                );
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchProfil(); }, [fetchProfil]);

    const handlePickFoto = async () => {
        if (!editMode) return;
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") return;
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.8, allowsEditing: true, aspect: [1, 1],
        });
        if (!result.canceled && result.assets[0]) {
            const asset = result.assets[0];
            setFoto({ uri: asset.uri, fileName: asset.fileName ?? "foto.jpg", mimeType: asset.mimeType ?? "image/jpeg" });
            setFotoPreview(asset.uri);
        }
    };

    const handleSave = async () => {
        if (!form.username.trim() || !form.email.trim()) {
            Alert.alert("Lengkapi Form", "Nama dan email wajib diisi.");
            return;
        }
        setSaving(true);
        try {
            await perbaruiProfil({
                username: form.username,
                email: form.email,
                ...(form.password ? { password: form.password } : {}),
                ...(foto ? { foto } : {}),
            });
            setUser(prev => ({ ...prev, username: form.username, email: form.email }));
            setEditMode(false);
            setFoto(null);
            Alert.alert("Berhasil", "Profil berhasil diperbarui!");
        } catch (e: any) {
            Alert.alert("Gagal", e.message);
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        await AsyncStorage.removeItem("token");
        router.replace("/(auth)/login");
    };

    const avatarLetter = (user.username?.[0] ?? "?").toUpperCase();

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

            {/* ── HEADER ── */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Profil</Text>
                <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
                    <Ionicons name="menu" size={28} color={COLORS.secondary} />
                </TouchableOpacity>
            </View>

            <ModalLogout
                visible={showLogout}
                onCancel={() => setShowLogout(false)}
                onConfirm={handleLogout}
            />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* ── CARD INFORMASI AKUN ── */}
                <View style={styles.card}>
                    {/* Card Header */}
                    <View style={styles.cardHeaderRow}>
                        <View style={[styles.cardIconWrap, { backgroundColor: "#D7EDC8" }]}>
                            <Ionicons name="person-outline" size={20} color="#4B8B3B" />
                        </View>
                        <Text style={styles.cardTitle}>Informasi Akun</Text>
                    </View>
                    <View style={styles.divider} />

                    {/* Avatar */}
                    <View style={styles.avatarSection}>
                        <TouchableOpacity style={styles.avatarWrap} onPress={handlePickFoto} activeOpacity={editMode ? 0.8 : 1}>
                            {fotoPreview ? (
                                <Image source={{ uri: fotoPreview }} style={styles.avatarImg} />
                            ) : (
                                <View style={styles.avatarFallback}>
                                    <Text style={styles.avatarLetter}>{avatarLetter}</Text>
                                </View>
                            )}
                            <View style={[styles.cameraBtn, !editMode && { opacity: 0.4 }]}>
                                <Ionicons name="camera" size={14} color="#4B8B3B" />
                            </View>
                        </TouchableOpacity>
                        {loading ? (
                            <View style={{ width: 120, height: 20, backgroundColor: "#F0F0F0", borderRadius: 8, marginTop: 12 }} />
                        ) : (
                            <Text style={styles.avatarName}>{user.username}</Text>
                        )}
                    </View>

                    {/* Info / Edit */}
                    {editMode ? (
                        <View style={styles.editForm}>
                            {/* Username */}
                            <View style={styles.editRow}>
                                <View style={[styles.infoIconWrap, { backgroundColor: "#D7EDC8" }]}>
                                    <Ionicons name="person-outline" size={18} color="#4B8B3B" />
                                </View>
                                <View style={styles.editFieldWrap}>
                                    <Text style={styles.infoLabel}>Nama</Text>
                                    <TextInput
                                        style={styles.editInput}
                                        value={form.username}
                                        onChangeText={v => setForm(f => ({ ...f, username: v }))}
                                        placeholder="Nama lengkap..."
                                        placeholderTextColor="#BBBBBB"
                                    />
                                </View>
                            </View>

                            {/* Email */}
                            <View style={styles.editRow}>
                                <View style={[styles.infoIconWrap, { backgroundColor: "#D7EDC8" }]}>
                                    <Ionicons name="mail-outline" size={18} color="#4B8B3B" />
                                </View>
                                <View style={styles.editFieldWrap}>
                                    <Text style={styles.infoLabel}>Email</Text>
                                    <TextInput
                                        style={styles.editInput}
                                        value={form.email}
                                        onChangeText={v => setForm(f => ({ ...f, email: v }))}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        placeholder="Email..."
                                        placeholderTextColor="#BBBBBB"
                                    />
                                </View>
                            </View>

                            {/* Password */}
                            <View style={styles.editRow}>
                                <View style={[styles.infoIconWrap, { backgroundColor: "#D7EDC8" }]}>
                                    <Ionicons name="lock-closed-outline" size={18} color="#4B8B3B" />
                                </View>
                                <View style={styles.editFieldWrap}>
                                    <Text style={styles.infoLabel}>
                                        Password{" "}
                                        <Text style={{ color: "#AAAAAA", fontWeight: "400" }}>(kosongkan jika tidak diubah)</Text>
                                    </Text>
                                    <View style={styles.passWrap}>
                                        <TextInput
                                            style={[styles.editInput, { flex: 1 }]}
                                            value={form.password}
                                            onChangeText={v => setForm(f => ({ ...f, password: v }))}
                                            secureTextEntry={!showPass}
                                            placeholder="••••••"
                                            placeholderTextColor="#BBBBBB"
                                        />
                                        <TouchableOpacity onPress={() => setShowPass(v => !v)} style={styles.eyeBtn}>
                                            <Ionicons name={showPass ? "eye-off-outline" : "eye-outline"} size={18} color="#909090" />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>

                            {/* Buttons */}
                            <View style={styles.editBtnRow}>
                                <TouchableOpacity style={styles.btnBatal} onPress={() => { setEditMode(false); setFoto(null); }}>
                                    <Text style={styles.btnBatalText}>Batal</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.btnSimpan, saving && { opacity: 0.7 }]}
                                    onPress={handleSave}
                                    disabled={saving}
                                >
                                    {saving
                                        ? <ActivityIndicator color="#fff" size="small" />
                                        : <Text style={styles.btnSimpanText}>Simpan</Text>
                                    }
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : (
                        <View style={styles.infoList}>
                            <InfoRow
                                icon={require("@/assets/images/user-icon.png")}
                                label="Nama"
                                value={loading ? "..." : user.username}
                            />
                            <InfoRow
                                icon={require("@/assets/images/email-icon.png")}
                                label="Email"
                                value={loading ? "..." : user.email}
                            />
                            <InfoRow
                                icon={require("@/assets/images//password-icon.png")}
                                label="Password"
                                value="••••••"
                                mono
                            />

                            <TouchableOpacity style={styles.btnEditProfil} onPress={() => setEditMode(true)}>
                                <Text style={styles.btnEditProfilText}>Edit Profil</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* ── CARD PENGATURAN AKUN ── */}
                <View style={styles.card}>
                    <View style={styles.cardHeaderRow}>
                        <View style={[styles.cardIconWrap, { backgroundColor: "#FFF0C8" }]}>
                            <Ionicons name="settings-outline" size={20} color="#FF9800" />
                        </View>
                        <Text style={styles.cardTitle}>Pengaturan Akun</Text>
                    </View>

                    <View style={styles.menuList}>
                        {MENU_ITEMS.map((item, i) => (
                            <TouchableOpacity key={i} style={styles.menuItem} activeOpacity={0.8}>
                                <View style={[styles.menuIconWrap, { backgroundColor: item.bg }]}>
                                    <Image source={item.icon} style={styles.menuIcon} resizeMode="contain" />
                                </View>
                                <View style={styles.menuContent}>
                                    <Text style={styles.menuTitle}>{item.title}</Text>
                                    <Text style={styles.menuDesc}>{item.desc}</Text>
                                </View>
                                <Ionicons name="chevron-forward" size={16} color="#CCCCCC" />
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Keluar */}
                    <TouchableOpacity style={styles.btnKeluar} onPress={() => setShowLogout(true)}>
                        <Text style={styles.btnKeluarText}>Keluar Akun</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}


// STYLES
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F5F5F5" },

    header: {
        flexDirection: "row", alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingTop: Platform.OS === "ios" ? 56 : 44,
        paddingBottom: 12, backgroundColor: "#F5F5F5",
    },
    headerTitle: { fontSize: 22, fontWeight: "800", color: "#111827", letterSpacing: -0.4 },

    scrollContent: { paddingBottom: 40 },

    // Card
    card: {
        backgroundColor: "#FBFBFB",
        marginHorizontal: 16, marginBottom: 14,
        borderRadius: 24, padding: 18,
        borderWidth: 1, borderColor: "#D9D9D9",
        elevation: 1,
        shadowColor: "#000", shadowOpacity: 0.04,
        shadowRadius: 4, shadowOffset: { width: 0, height: 1 },
    },
    cardHeaderRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
    cardIconWrap: {
        width: 46, height: 46, borderRadius: 14,
        alignItems: "center", justifyContent: "center",
    },
    cardTitle: { fontSize: 20, fontWeight: "800", color: "#111827" },
    divider: { height: 1, backgroundColor: "#E5E5E5", marginBottom: 20 },

    // Avatar
    avatarSection: { alignItems: "center", marginBottom: 24 },
    avatarWrap: { position: "relative" },
    avatarImg: {
        width: 110, height: 110, borderRadius: 55,
        borderWidth: 4, borderColor: "#fff",
    },
    avatarFallback: {
        width: 110, height: 110, borderRadius: 55,
        backgroundColor: "#E8F5E9",
        borderWidth: 4, borderColor: "#fff",
        alignItems: "center", justifyContent: "center",
    },
    avatarLetter: { fontSize: 40, fontWeight: "800", color: "#4B8B3B" },
    cameraBtn: {
        position: "absolute", bottom: 0, right: 0,
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: "#fff",
        borderWidth: 1, borderColor: "#E5E5E5",
        alignItems: "center", justifyContent: "center",
        elevation: 2,
    },
    avatarName: { fontSize: 20, fontWeight: "800", color: "#111827", marginTop: 12 },

    // Info list
    infoList: { gap: 0 },
    infoRow: {
        flexDirection: "row", alignItems: "flex-start",
        gap: 14, paddingBottom: 18,
        borderBottomWidth: 1, borderBottomColor: "#E5E5E5",
        marginBottom: 18,
    },
    infoIconWrap: {
        width: 46, height: 46, borderRadius: 14,
        backgroundColor: "#D7EDC8",
        alignItems: "center", justifyContent: "center", flexShrink: 0,
    },
    infoIcon: { width: 22, height: 22 },
    infoContent: { flex: 1 },
    infoLabel: { fontSize: 13, fontWeight: "700", color: "#111827", marginBottom: 3 },
    infoValue: { fontSize: 13, color: "#707070" },

    // Edit button
    btnEditProfil: {
        height: 54, borderRadius: 18,
        borderWidth: 2, borderColor: "#4B8B3B",
        alignItems: "center", justifyContent: "center",
        marginTop: 4,
    },
    btnEditProfilText: { fontSize: 15, fontWeight: "800", color: "#4B8B3B" },

    // Edit form
    editForm: { gap: 16 },
    editRow: { flexDirection: "row", alignItems: "flex-start", gap: 14 },
    editFieldWrap: {
        flex: 1, paddingBottom: 16,
        borderBottomWidth: 1, borderBottomColor: "#E5E5E5",
    },
    editInput: {
        height: 44, backgroundColor: "#fff",
        borderRadius: 12, borderWidth: 1, borderColor: "#D9D9D9",
        paddingHorizontal: 12, fontSize: 13, color: "#111827",
        marginTop: 6,
    },
    passWrap: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
    eyeBtn: { padding: 4 },
    editBtnRow: { flexDirection: "row", gap: 12, marginTop: 8 },
    btnBatal: {
        flex: 1, height: 52, borderRadius: 16,
        borderWidth: 2, borderColor: "#D9D9D9",
        alignItems: "center", justifyContent: "center",
    },
    btnBatalText: { fontSize: 14, fontWeight: "700", color: "#707070" },
    btnSimpan: {
        flex: 1, height: 52, borderRadius: 16,
        backgroundColor: "#4B8B3B",
        alignItems: "center", justifyContent: "center",
        elevation: 2,
    },
    btnSimpanText: { fontSize: 14, fontWeight: "800", color: "#fff" },

    // Menu list
    menuList: { gap: 10, marginBottom: 16 },
    menuItem: {
        flexDirection: "row", alignItems: "center",
        backgroundColor: "#fff", borderRadius: 18,
        borderWidth: 1, borderColor: "#E5E5E5",
        padding: 14, gap: 12,
    },
    menuIconWrap: {
        width: 46, height: 46, borderRadius: 14,
        alignItems: "center", justifyContent: "center", flexShrink: 0,
    },
    menuIcon: { width: 22, height: 22 },
    menuContent: { flex: 1 },
    menuTitle: { fontSize: 14, fontWeight: "700", color: "#111827" },
    menuDesc: { fontSize: 11.5, color: "#909090", marginTop: 2, lineHeight: 16 },

    // Keluar
    btnKeluar: {
        height: 56, borderRadius: 18,
        backgroundColor: "#FFD79E",
        alignItems: "center", justifyContent: "center",
    },
    btnKeluarText: { fontSize: 16, fontWeight: "800", color: "#FF9800" },
});