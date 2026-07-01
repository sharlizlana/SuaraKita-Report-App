import React, { useEffect, useState, useCallback, useRef } from "react";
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
    KeyboardAvoidingView,
    Alert,
    Linking,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { WebView } from "react-native-webview";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { Ionicons, Feather } from "@expo/vector-icons";
import {
    ambilDetailLaporan,
    ambilKomentar,
    buatKomentar,
    hapusKomentar,
    ambilToken,
    Laporan,
    Komentar,
    BASE_URL,
} from "../../lib/api";

// =====================
// CONFIG
// =====================
const KATEGORI_CONFIG: Record<string, { bg: string; text: string }> = {
    "Infrastruktur":         { bg: "#FFE3BA", text: "#E8722A" },
    "Lingkungan":            { bg: "#D8EDC9", text: "#4B8B3B" },
    "Sosial & Masyarakat":   { bg: "#D6EBFF", text: "#1E88E5" },
    "Keamanan & Ketertiban": { bg: "#FFD8D8", text: "#FF5A52" },
    "Utilitas Publik":       { bg: "#FFF0B3", text: "#E5B800" },
    "Lainnya":               { bg: "#EAD8FF", text: "#9B51E0" },
};

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; desc: string }> = {
    menunggu:   { label: "Menunggu",   bg: "#D8ECFF", text: "#1E88E5", desc: "Laporan sedang menunggu ditinjau oleh petugas." },
    dikerjakan: { label: "Dikerjakan", bg: "#FFF8E1", text: "#FF9800", desc: "Laporan sedang dalam proses penanganan oleh petugas terkait." },
    diproses:   { label: "Diproses",   bg: "#FFF8E1", text: "#FF9800", desc: "Laporan sedang diproses oleh petugas terkait." },
    selesai:    { label: "Selesai",    bg: "#E8F5E9", text: "#4CAF50", desc: "Laporan telah selesai ditangani oleh petugas." },
    ditolak:    { label: "Ditolak",    bg: "#FFEBEE", text: "#F44336", desc: "Laporan ditolak karena tidak memenuhi kriteria." },
};

// =====================
// HELPERS
// =====================
function formatTanggal(t?: string) {
    if (!t) return "—";
    return new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}
function formatWaktu(t?: string) {
    if (!t) return "—";
    return new Date(t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}
function decodeToken(token: string) {
    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return { role: payload.role ?? "", username: payload.username ?? "" };
    } catch { return { role: "", username: "" }; }
}

// =====================
// KOMENTAR ITEM
// =====================
function KomentarItem({
    item, username, role, onReply, onHapus, isReply = false,
}: {
    item: Komentar;
    username: string;
    role: string;
    onReply?: () => void;
    onHapus: (id: number) => void;
    isReply?: boolean;
}) {
    const canDelete = item.username === username || role === "admin" || role === "super admin";
    const avatarLetter = (item.username ?? "?")[0].toUpperCase();

    return (
        <View style={[kStyles.item, isReply && kStyles.itemReply]}>
            <View style={kStyles.avatar}>
                <Text style={kStyles.avatarText}>{avatarLetter}</Text>
            </View>

            <View style={{ flex: 1 }}>
                <View style={kStyles.header}>
                    <View style={kStyles.headerLeft}>
                        <Text style={kStyles.username}>{item.username ?? "—"}</Text>
                        {(item.role === "admin" || item.role === "super admin") && (
                            <View style={kStyles.adminBadge}>
                                <Text style={kStyles.adminBadgeText}>Admin</Text>
                            </View>
                        )}
                    </View>
                    <Text style={kStyles.time}>
                        {formatTanggal(item.tanggal)}, {formatWaktu(item.tanggal)}
                    </Text>
                </View>

                <Text style={kStyles.isi}>{item.isi_komentar}</Text>

                <View style={kStyles.actions}>
                    {!isReply && onReply && (
                        <TouchableOpacity onPress={onReply} style={kStyles.actionBtn}>
                            <Ionicons name="return-down-forward-outline" size={13} color="#4B8B3B" />
                            <Text style={kStyles.actionText}>Balas</Text>
                        </TouchableOpacity>
                    )}
                    {canDelete && (
                        <TouchableOpacity
                            onPress={() => Alert.alert("Hapus Komentar", "Yakin ingin menghapus komentar ini?", [
                                { text: "Batal", style: "cancel" },
                                { text: "Hapus", style: "destructive", onPress: () => onHapus(item.id_komentar) },
                            ])}
                            style={kStyles.actionBtn}
                        >
                            <Ionicons name="trash-outline" size={13} color="#EF4444" />
                            <Text style={[kStyles.actionText, { color: "#EF4444" }]}>Hapus</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );
}

const kStyles = StyleSheet.create({
    item: { flexDirection: "row", gap: 10, marginBottom: 16 },
    itemReply: { paddingLeft: 16, borderLeftWidth: 2, borderLeftColor: "#E5E7EB" },
    avatar: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: "#E8F5E9",
        alignItems: "center", justifyContent: "center", flexShrink: 0,
    },
    avatarText: { fontSize: 14, fontWeight: "700", color: "#4B8B3B" },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 3 },
    headerLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
    username: { fontSize: 13, fontWeight: "700", color: "#111827" },
    adminBadge: { backgroundColor: "#DCFCE7", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 },
    adminBadgeText: { fontSize: 9, fontWeight: "700", color: "#16A34A" },
    time: { fontSize: 10, color: "#9CA3AF" },
    isi: { fontSize: 13, color: "#374151", lineHeight: 19 },
    actions: { flexDirection: "row", gap: 12, marginTop: 6 },
    actionBtn: { flexDirection: "row", alignItems: "center", gap: 3 },
    actionText: { fontSize: 12, color: "#4B8B3B", fontWeight: "600" },
});

// =====================
// MAIN PAGE
// =====================
export default function DetailLaporanPage() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const navigation = useNavigation();

    const [laporan, setLaporan]         = useState<Laporan | null>(null);
    const [komentarList, setKomentarList] = useState<Komentar[]>([]);
    const [loading, setLoading]         = useState(true);
    const [komentar, setKomentar]       = useState("");
    const [sending, setSending]         = useState(false);
    const [replyTo, setReplyTo]         = useState<{ id_komentar: number; username: string } | null>(null);
    const [username, setUsername]       = useState("");
    const [role, setRole]               = useState("");

    const inputRef = useRef<TextInput>(null);

    const fetchAll = useCallback(async () => {
        try {
            const token = await ambilToken();
            if (token) {
                const decoded = decodeToken(token);
                setUsername(decoded.username);
                setRole(decoded.role);
            }
            const [lRes, kRes] = await Promise.all([
                ambilDetailLaporan(id!),
                ambilKomentar(id!),
            ]);
            setLaporan(lRes.data);
            setKomentarList(kRes.data ?? []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const handleKirim = async () => {
        if (!komentar.trim()) return;
        setSending(true);
        try {
            await buatKomentar(id!, komentar, replyTo?.id_komentar ?? null);
            setKomentar("");
            setReplyTo(null);
            const res = await ambilKomentar(id!);
            setKomentarList(res.data ?? []);
        } catch (e: any) {
            Alert.alert("Error", e.message);
        } finally {
            setSending(false);
        }
    };

    const handleHapus = async (id_komentar: number) => {
        try {
            await hapusKomentar(id_komentar);
            const res = await ambilKomentar(id!);
            setKomentarList(res.data ?? []);
        } catch (e: any) {
            Alert.alert("Error", e.message);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#4B8B3B" />
                <Text style={styles.loadingText}>Memuat laporan...</Text>
            </View>
        );
    }

    if (!laporan) {
        return (
            <View style={styles.loadingContainer}>
                <Ionicons name="document-outline" size={48} color="#D1D5DB" />
                <Text style={styles.loadingText}>Laporan tidak ditemukan.</Text>
            </View>
        );
    }

    const statusKey = laporan.status?.toLowerCase() ?? "";
    const statusCfg = STATUS_CONFIG[statusKey] ?? { label: laporan.status, bg: "#F3F4F6", text: "#6B7280", desc: "" };
    const katCfg    = KATEGORI_CONFIG[laporan.nama_kategori ?? ""] ?? { bg: "#F3F4F6", text: "#6B7280" };
    const gambarUrl = laporan.gambar ? `${BASE_URL}/uploads/${laporan.gambar}` : null;
    const mapsUrl   = `https://maps.google.com/maps?q=${encodeURIComponent(laporan.lokasi ?? "")}`;

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <View style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

                {/* ── HEADER ── */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="chevron-back" size={18} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle} numberOfLines={1}>Detail Laporan</Text>
                    <TouchableOpacity
                        style={styles.menuBtn}
                        onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
                    >
                        <Ionicons name="menu" size={22} color="#1F2937" />
                    </TouchableOpacity>
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* ── HEADER CARD ── */}
                    <View style={styles.card}>
                        {/* Kategori + Status */}
                        <View style={styles.topRow}>
                            <View style={[styles.katBadge, { backgroundColor: katCfg.bg }]}>
                                <Text style={[styles.katText, { color: katCfg.text }]}>
                                    {laporan.nama_kategori ?? "—"}
                                </Text>
                            </View>
                            <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
                                <Text style={[styles.statusText, { color: statusCfg.text }]}>
                                    {statusCfg.label}
                                </Text>
                            </View>
                        </View>

                        {/* Judul */}
                        <Text style={styles.judul}>{laporan.judul}</Text>

                        {/* Meta: lokasi, tanggal, komentar */}
                        <View style={styles.metaRow}>
                            <View style={styles.metaItem}>
                                <Ionicons name="location-outline" size={13} color="#6B7280" />
                                <Text style={styles.metaText} numberOfLines={1}>{laporan.lokasi ?? "—"}</Text>
                            </View>
                            <View style={styles.metaItem}>
                                <Ionicons name="calendar-outline" size={13} color="#6B7280" />
                                <Text style={styles.metaText}>{formatTanggal(laporan.created_at)}, {formatWaktu(laporan.created_at)}</Text>
                            </View>
                            <View style={styles.metaItem}>
                                <Ionicons name="chatbubble-outline" size={13} color="#6B7280" />
                                <Text style={styles.metaText}>{komentarList.length} Komentar</Text>
                            </View>
                        </View>

                        {/* Status desc */}
                        {statusCfg.desc ? (
                            <View style={[styles.statusDesc, { backgroundColor: statusCfg.bg + "80" }]}>
                                <Text style={[styles.statusDescText, { color: statusCfg.text }]}>
                                    {statusCfg.desc}
                                </Text>
                            </View>
                        ) : null}
                    </View>

                    {/* ── FOTO + LOKASI (1 card) ── */}
                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>Foto Laporan</Text>
                        <View style={styles.fotoContainer}>
                            {gambarUrl ? (
                                <Image
                                    source={{ uri: gambarUrl }}
                                    style={styles.foto}
                                    resizeMode="cover"
                                />
                            ) : (
                                <View style={[styles.foto, styles.fotoEmpty]}>
                                    <Ionicons name="image-outline" size={40} color="#D1D5DB" />
                                    <Text style={styles.fotoEmptyText}>Tidak ada foto</Text>
                                </View>
                            )}
                        </View>
                        <View style={styles.tipBox}>
                            <Ionicons name="warning-outline" size={16} color="#D28B00" style={{ marginTop: 1 }} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.tipTitle}>Foto adalah bukti kondisi saat laporan dibuat</Text>
                                <Text style={styles.tipSub}>
                                    {formatTanggal(laporan.created_at)}, {formatWaktu(laporan.created_at)}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        <Text style={styles.sectionTitle}>Lokasi Kejadian</Text>
                        <TouchableOpacity
                            style={styles.mapContainer}
                            onPress={() => Linking.openURL(mapsUrl)}
                            activeOpacity={0.85}
                        >
                            <WebView
                                source={{
                                    html: `<html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>*{margin:0;padding:0;}iframe{width:100%;height:100vh;border:none;}</style></head><body><iframe src="https://www.google.com/maps?q=${encodeURIComponent(laporan.lokasi ?? "")}&output=embed" allowfullscreen></iframe></body></html>`,
                                }}
                                style={{ width: "100%", height: 180 }}
                                scrollEnabled={false}
                                pointerEvents="none"
                                javaScriptEnabled
                            />
                            <View style={styles.mapOverlay}>
                                <View style={styles.mapOpenBtn}>
                                    <Ionicons name="map-outline" size={14} color="#4B8B3B" />
                                    <Text style={styles.mapOpenText}>Buka di Maps</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                        <View style={styles.lokasiRow}>
                            <Ionicons name="location-outline" size={14} color="#4B8B3B" />
                            <Text style={styles.lokasiText}>{laporan.lokasi ?? "—"}</Text>
                        </View>
                    </View>

                    {/* ── DESKRIPSI ── */}
                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>Deskripsi Laporan</Text>
                        <Text style={styles.deskripsiText}>{laporan.deskripsi ?? "—"}</Text>
                    </View>

                    {/* ── BUTUH BANTUAN ── */}
                    <View style={styles.helpCard}>
                        <View style={styles.helpLeft}>
                            <Ionicons name="information-circle-outline" size={20} color="#FF9800" />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.helpTitle}>Butuh Bantuan?</Text>
                                <Text style={styles.helpDesc}>
                                    Jika ada informasi tambahan, segera hubungi pihak berwenang.
                                </Text>
                            </View>
                        </View>
                        <TouchableOpacity
                            style={styles.helpBtn}
                            onPress={() => Linking.openURL("tel:112")}
                        >
                            <Text style={styles.helpBtnText}>Hubungi</Text>
                        </TouchableOpacity>
                    </View>

                    {/* ── KOMENTAR ── */}
                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>Komentar ({komentarList.length})</Text>

                        <View style={styles.inputRow}>
                            <View style={styles.inputAvatar}>
                                <Text style={styles.inputAvatarText}>
                                    {(username?.[0] ?? "?").toUpperCase()}
                                </Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                {replyTo && (
                                    <View style={styles.replyBanner}>
                                        <Text style={styles.replyBannerText}>
                                            Membalas <Text style={{ fontWeight: "700" }}>@{replyTo.username}</Text>
                                        </Text>
                                        <TouchableOpacity onPress={() => setReplyTo(null)}>
                                            <Text style={styles.replyBannerCancel}>Batal</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                                <View style={styles.inputBox}>
                                    <TextInput
                                        ref={inputRef}
                                        style={styles.textInput}
                                        placeholder={replyTo ? `Balas @${replyTo.username}...` : "Tulis Komentar..."}
                                        placeholderTextColor="#BBBBBB"
                                        value={komentar}
                                        onChangeText={setKomentar}
                                        onSubmitEditing={handleKirim}
                                        returnKeyType="send"
                                    />
                                    <TouchableOpacity
                                        style={[styles.sendBtn, (!komentar.trim() || sending) && { opacity: 0.5 }]}
                                        onPress={handleKirim}
                                        disabled={!komentar.trim() || sending}
                                    >
                                        {sending
                                            ? <ActivityIndicator size="small" color="#fff" />
                                            : <Ionicons name="send" size={15} color="#fff" />
                                        }
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>

                        <View style={styles.komentarList}>
                            {komentarList.length === 0 ? (
                                <Text style={styles.emptyKomentar}>Belum ada komentar.</Text>
                            ) : (
                                komentarList.map((item) => (
                                    <View key={item.id_komentar}>
                                        <KomentarItem
                                            item={item}
                                            username={username}
                                            role={role}
                                            onReply={() => {
                                                setReplyTo({ id_komentar: item.id_komentar, username: item.username ?? "" });
                                                inputRef.current?.focus();
                                            }}
                                            onHapus={handleHapus}
                                        />
                                        {item.replies && item.replies.length > 0 && (
                                            <View style={styles.repliesContainer}>
                                                {item.replies.map((reply) => (
                                                    <KomentarItem
                                                        key={reply.id_komentar}
                                                        item={reply}
                                                        username={username}
                                                        role={role}
                                                        onHapus={handleHapus}
                                                        isReply
                                                    />
                                                ))}
                                            </View>
                                        )}
                                    </View>
                                ))
                            )}
                        </View>
                    </View>
                </ScrollView>
            </View>
        </KeyboardAvoidingView>
    );
}

// =====================
// STYLES
// =====================
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F5F5F5" },

    loadingContainer: {
        flex: 1, alignItems: "center", justifyContent: "center",
        backgroundColor: "#F5F5F5", gap: 12,
    },
    loadingText: { fontSize: 14, color: "#9CA3AF" },

    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: Platform.OS === "ios" ? 56 : 44,
        paddingBottom: 12,
        backgroundColor: "#F5F5F5",
    },
    backBtn: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: "#4B8B3B",
        alignItems: "center", justifyContent: "center",
        marginRight: 10,
        elevation: 3,
        shadowColor: "#4B8B3B", shadowOpacity: 0.35, shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
    },
    headerTitle: {
        flex: 1, fontSize: 20, fontWeight: "800",
        color: "#111827", letterSpacing: -0.4,
    },
    menuBtn: { padding: 4 },

    scrollContent: { paddingBottom: 40 },

    card: {
        backgroundColor: "#fff",
        marginHorizontal: 16,
        marginBottom: 12,
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        elevation: 1,
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 1 },
    },

    // Header card
    topRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
    },
    katBadge: {
        paddingHorizontal: 12, paddingVertical: 5,
        borderRadius: 20,
    },
    katText: { fontSize: 12, fontWeight: "700" },
    statusBadge: {
        paddingHorizontal: 12, paddingVertical: 5,
        borderRadius: 20,
    },
    statusText: { fontSize: 12, fontWeight: "700" },
    judul: {
        fontSize: 22, fontWeight: "800",
        color: "#111827", lineHeight: 30,
        marginBottom: 12,
    },
    metaRow: { gap: 6, marginBottom: 10 },
    metaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
    metaText: { fontSize: 12, color: "#6B7280", flex: 1 },
    statusDesc: { borderRadius: 12, padding: 10, marginTop: 4 },
    statusDescText: { fontSize: 12, fontWeight: "500", lineHeight: 17 },

    sectionTitle: {
        fontSize: 16, fontWeight: "800",
        color: "#111827", marginBottom: 12,
    },

    fotoContainer: {
        borderRadius: 16, overflow: "hidden",
        marginBottom: 10,
    },
    foto: { width: "100%", height: 220 },
    fotoEmpty: {
        backgroundColor: "#F0F4EC",
        alignItems: "center", justifyContent: "center", gap: 8,
    },
    fotoEmptyText: { fontSize: 13, color: "#9CA3AF" },
    tipBox: {
        flexDirection: "row",
        gap: 10,
        backgroundColor: "#FFF6D8",
        borderRadius: 12, padding: 12,
    },
    tipTitle: { fontSize: 12, fontWeight: "600", color: "#D28B00" },
    tipSub: { fontSize: 11, color: "#9D7A1A", marginTop: 2 },

    divider: {
        height: 1, backgroundColor: "#F3F4F6",
        marginVertical: 16,
    },

    mapContainer: {
        borderRadius: 16, overflow: "hidden",
        borderWidth: 1, borderColor: "#E5E7EB",
        marginBottom: 10, height: 180,
    },
    mapOverlay: {
        ...StyleSheet.absoluteFillObject,
        alignItems: "center", justifyContent: "flex-end",
        paddingBottom: 12,
    },
    mapOpenBtn: {
        flexDirection: "row", alignItems: "center", gap: 5,
        backgroundColor: "#fff",
        paddingHorizontal: 14, paddingVertical: 7,
        borderRadius: 20,
        elevation: 3,
        shadowColor: "#000", shadowOpacity: 0.1,
        shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
    },
    mapOpenText: { fontSize: 12, fontWeight: "700", color: "#4B8B3B" },
    lokasiRow: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
    lokasiText: { flex: 1, fontSize: 13, fontWeight: "600", color: "#111827" },

    deskripsiText: {
        fontSize: 14, color: "#374151",
        lineHeight: 24,
    },

    helpCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFF0D8",
        borderWidth: 1, borderColor: "#FFD8A0",
        borderRadius: 20,
        marginHorizontal: 16,
        marginBottom: 12,
        padding: 16,
        gap: 12,
    },
    helpLeft: { flex: 1, flexDirection: "row", gap: 10, alignItems: "flex-start" },
    helpTitle: { fontSize: 15, fontWeight: "800", color: "#111827" },
    helpDesc: { fontSize: 12, color: "#6B7280", lineHeight: 17, marginTop: 3 },
    helpBtn: {
        backgroundColor: "#fff",
        borderWidth: 1, borderColor: "#FFD8A0",
        borderRadius: 12,
        paddingHorizontal: 16, paddingVertical: 10,
    },
    helpBtnText: { fontSize: 13, fontWeight: "700", color: "#4B8B3B" },

    inputRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
    inputAvatar: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: "#E8F5E9",
        alignItems: "center", justifyContent: "center", flexShrink: 0,
    },
    inputAvatarText: { fontSize: 16, fontWeight: "700", color: "#4B8B3B" },
    replyBanner: {
        flexDirection: "row", alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 4,
    },
    replyBannerText: { fontSize: 11, color: "#4B8B3B" },
    replyBannerCancel: { fontSize: 11, color: "#EF4444", fontWeight: "600" },
    inputBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F9FAFB",
        borderWidth: 1, borderColor: "#E5E7EB",
        borderRadius: 16,
        paddingHorizontal: 14,
        height: 50,
        gap: 8,
    },
    textInput: {
        flex: 1, fontSize: 13,
        color: "#111827", paddingVertical: 0,
    },
    sendBtn: {
        width: 34, height: 34, borderRadius: 10,
        backgroundColor: "#4B8B3B",
        alignItems: "center", justifyContent: "center",
    },

    komentarList: { gap: 4 },
    emptyKomentar: {
        fontSize: 13, color: "#9CA3AF",
        textAlign: "center", paddingVertical: 16,
    },
    repliesContainer: {
        marginLeft: 20, marginTop: 4,
        paddingLeft: 12,
        borderLeftWidth: 2, borderLeftColor: "#E5E7EB",
        marginBottom: 12,
    },
});