import React, { useEffect, useState, useCallback } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    RefreshControl,
    StatusBar,
    Platform,
    Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { COLORS } from "@/constants/colors";
import { ambilNotifikasi, hapusNotifikasi, readAllNotifikasi, Notifikasi } from "../../lib/api";


// NOTIF CONFIG
const NOTIF_ICON: Record<string, any> = {
    process:  require("@/assets/images/process-notif.png"),
    approve:  require("@/assets/images/approve-notif.png"),
    reject:   require("@/assets/images/reject-notif.png"),
    done:     require("@/assets/images/done-notif.png"),
    comment:  require("@/assets/images/comment-notif.png"),
    check:    require("@/assets/images/newlapor-notif.png"),
};

function getNotifConfig(notif: Notifikasi): { icon: any; title: string } {
    if (notif.tipe === "status_laporan") {
        const map: Record<string, { icon: any; title: string }> = {
            Menunggu:   { icon: NOTIF_ICON.process, title: "Laporan Sedang Menunggu" },
            Dikerjakan: { icon: NOTIF_ICON.process, title: "Laporan Sedang Dikerjakan" },
            Selesai:    { icon: NOTIF_ICON.approve, title: "Laporan Telah Selesai" },
            Ditolak:    { icon: NOTIF_ICON.reject,  title: "Laporan Ditolak" },
        };
        return map[notif.status ?? ""] ?? { icon: NOTIF_ICON.check, title: "Update Status Laporan" };
    }
    if (notif.tipe === "laporan_baru") return { icon: NOTIF_ICON.done,    title: "Laporan Berhasil Dikirim" };
    if (notif.tipe === "akun_baru")    return { icon: NOTIF_ICON.done,    title: "Status Akun" };
    if (notif.tipe === "komentar")     return { icon: NOTIF_ICON.comment, title: "Aktivitas Komentar" };
    return { icon: NOTIF_ICON.check, title: "Notifikasi" };
}

function getNotifDesc(notif: Notifikasi): string {
    const judul   = notif.judul_laporan ? `"${notif.judul_laporan}"` : "laporan Anda";
    const pelapor = notif.username ?? "Seseorang";

    switch (notif.tipe) {
        case "laporan_baru":
            return `Terima kasih! Laporan ${judul} berhasil dikirim dan sedang menunggu peninjauan.`;
        case "akun_baru":
            return notif.pesan ?? "Status akun Anda telah diperbarui.";
        case "status_laporan":
            if (notif.status === "Dikerjakan")
                return `Laporan ${judul} telah diverifikasi dan sedang dikerjakan oleh petugas.`;
            if (notif.status === "Selesai")
                return `Laporan ${judul} telah selesai ditangani. Terima kasih telah melapor!`;
            if (notif.status === "Ditolak")
                return notif.pesan ?? `Laporan ${judul} telah ditolak oleh Admin.`;
            return `Status laporan ${judul} telah diperbarui.`;
        case "komentar":
            return notif.pesan ?? `${pelapor} telah berkomentar pada laporan ${judul}.`;
        default:
            return notif.pesan ?? "Ada notifikasi baru untuk Anda.";
    }
}

function formatTanggal(t?: string): string {
    if (!t) return "";
    return new Date(t).toLocaleDateString("id-ID", {
        day: "numeric", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit",
    });
}

// =====================
// NOTIF ITEM
// =====================
function NotifItem({
    item, onHapus, onPress,
}: {
    item: Notifikasi; onHapus: () => void; onPress: () => void;
}) {
    const cfg    = getNotifConfig(item);
    const desc   = getNotifDesc(item);
    const isRead = item.is_read === true || (item.is_read as any) === 1;

    return (
        <TouchableOpacity
            style={[styles.notifCard, !isRead && styles.notifCardUnread]}
            activeOpacity={item.id_laporan ? 0.8 : 1}
            onPress={onPress}
        >
            {/* Icon */}
            <View style={styles.iconWrap}>
                <Image source={cfg.icon} style={styles.notifIcon} resizeMode="contain" />
                {!isRead && <View style={styles.unreadDot} />}
            </View>

            {/* Text */}
            <View style={styles.notifBody}>
                <Text style={styles.notifTitle}>{cfg.title}</Text>
                <Text style={styles.notifDesc}>{desc}</Text>
                {item.created_at && (
                    <Text style={styles.notifTime}>{formatTanggal(item.created_at)}</Text>
                )}
            </View>

            {/* Hapus */}
            <TouchableOpacity style={styles.hapusBtn} onPress={onHapus} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close" size={14} color="#4B8B3B" />
            </TouchableOpacity>
        </TouchableOpacity>
    );
}

// =====================
// MAIN PAGE
// =====================
export default function NotifikasiPage() {
    const router = useRouter();
    const navigation = useNavigation();

    const [notifikasi, setNotifikasi]   = useState<Notifikasi[]>([]);
    const [loading, setLoading]         = useState(true);
    const [refreshing, setRefreshing]   = useState(false);
    const [deletingAll, setDeletingAll] = useState(false);

    const fetchData = useCallback(async () => {
        try {
            const res  = await ambilNotifikasi();
            const list = Array.isArray(res) ? res : res.data ?? [];
            setNotifikasi(list);
            await readAllNotifikasi().catch(() => {});
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleHapus = async (id: number) => {
        try {
            await hapusNotifikasi(id);
            setNotifikasi(prev => prev.filter(n => n.id_notifikasi !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const handleHapusSemua = () => {
        Alert.alert("Hapus Semua", "Yakin ingin menghapus semua notifikasi?", [
            { text: "Batal", style: "cancel" },
            {
                text: "Hapus", style: "destructive",
                onPress: async () => {
                    setDeletingAll(true);
                    try {
                        await Promise.all(notifikasi.map(n => hapusNotifikasi(n.id_notifikasi)));
                        setNotifikasi([]);
                    } catch (err) {
                        console.error(err);
                    } finally {
                        setDeletingAll(false);
                    }
                },
            },
        ]);
    };

    const handlePress = (notif: Notifikasi) => {
        if (notif.id_laporan) {
            router.push(("/laporan/" + notif.id_laporan) as any);
        }
    };

    const onRefresh = () => { setRefreshing(true); fetchData(); };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

            {/* ── HEADER ── */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Notifikasi</Text>
                <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
                    <Ionicons name="menu" size={28} color={COLORS.secondary} />
                </TouchableOpacity>
            </View>

            <FlatList
                data={loading ? [] : notifikasi}
                keyExtractor={(item) => item.id_notifikasi.toString()}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#4B8B3B"]} />
                }
                ListHeaderComponent={
                    <>
                        {/* ── INFO CARD ── */}
                        <View style={styles.infoCard}>
                            <View style={styles.infoTextBlock}>
                                <Text style={styles.infoTitle}>Pantau update dengan laporan Anda.</Text>
                                <Text style={styles.infoDesc}>
                                    Dapatkan informasi terbaru mengenai status laporan, komentar, dan aktivitas terkait laporan yang Anda buat.
                                </Text>
                            </View>
                            <Image
                                source={require("@/assets/images/notif-digital-icon.png")}
                                style={styles.infoIcon}
                                resizeMode="contain"
                            />
                        </View>

                        {/* ── SECTION HEADER ── */}
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Semua Notifikasi</Text>
                            {notifikasi.length > 0 && (
                                <TouchableOpacity
                                    style={[styles.hapusSemuaBtn, deletingAll && { opacity: 0.5 }]}
                                    onPress={handleHapusSemua}
                                    disabled={deletingAll}
                                >
                                    <Ionicons name="trash-outline" size={13} color="#FF3B30" />
                                    <Text style={styles.hapusSemuaText}>
                                        {deletingAll ? "Menghapus..." : "Hapus Semua"}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {/* ── SKELETON ── */}
                        {loading && (
                            <View>
                                {[1, 2, 3, 4].map(i => (
                                    <View key={i} style={[styles.notifCard, { opacity: 0.5 }]}>
                                        <View style={[styles.iconWrap, { backgroundColor: "#E5E7EB" }]} />
                                        <View style={{ flex: 1, gap: 8 }}>
                                            <View style={{ height: 13, width: "40%", backgroundColor: "#E5E7EB", borderRadius: 6 }} />
                                            <View style={{ height: 11, width: "90%", backgroundColor: "#E5E7EB", borderRadius: 6 }} />
                                            <View style={{ height: 11, width: "60%", backgroundColor: "#E5E7EB", borderRadius: 6 }} />
                                        </View>
                                    </View>
                                ))}
                            </View>
                        )}
                    </>
                }
                renderItem={({ item }) => (
                    <NotifItem
                        item={item}
                        onHapus={() => handleHapus(item.id_notifikasi)}
                        onPress={() => handlePress(item)}
                    />
                )}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyBox}>
                            <Ionicons name="notifications-off-outline" size={48} color="#D1D5DB" />
                            <Text style={styles.emptyTitle}>Tidak ada notifikasi</Text>
                            <Text style={styles.emptyDesc}>Notifikasi terbaru akan muncul di sini.</Text>
                        </View>
                    ) : null
                }
            />
        </View>
    );
}


// STYLES
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F5F5F5" },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingTop: Platform.OS === "ios" ? 56 : 44,
        paddingBottom: 12,
        backgroundColor: "#F5F5F5",
    },
    headerTitle: { 
        fontSize: 22, 
        fontWeight: "800", 
        color: "#111827", 
        letterSpacing: -0.4 
    },
    listContent: { paddingBottom: 40 },

    // Info card
    infoCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        marginHorizontal: 12,
        marginBottom: 12,
        borderRadius: 20,
        padding: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        elevation: 1,
        shadowColor: "#000", shadowOpacity: 0.04,
        shadowRadius: 4, shadowOffset: { width: 0, height: 1 },
        gap: 12,
    },
    infoTextBlock: { flex: 1 },
    infoTitle: {
        fontSize: 12, fontWeight: "800",
        color: "#111827", lineHeight: 15, marginBottom: 6,
    },
    infoDesc: { fontSize: 10, color: "#707070", lineHeight: 15 },
    infoIcon: { width: 125, height: 125, flexShrink: 0 },

    // Section header
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        marginBottom: 10,
    },
    sectionTitle: { fontSize: 15, fontWeight: "800", color: "#111827" },
    hapusSemuaBtn: {
        flexDirection: "row", alignItems: "center", gap: 5,
        borderWidth: 1.5, borderColor: "#FF3B30",
        borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6,
    },
    hapusSemuaText: { fontSize: 12, color: "#FF3B30", fontWeight: "600" },

    // Notif card
    notifCard: {
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: "#fff",
        marginHorizontal: 16,
        marginBottom: 10,
        borderRadius: 18,
        padding: 14,
        borderWidth: 1,
        borderColor: "#E4E4E4",
        gap: 12,
        elevation: 1,
        shadowColor: "#000", shadowOpacity: 0.04,
        shadowRadius: 4, shadowOffset: { width: 0, height: 1 },
    },
    notifCardUnread: {
        borderColor: "#4B8B3B",
        backgroundColor: "#F7FFF4",
    },
    iconWrap: {
        width: 52, height: 52,
        borderRadius: 26,
        alignItems: "center", justifyContent: "center",
        flexShrink: 0,
    },
    notifIcon: { width: 52, height: 52 },
    unreadDot: {
        position: "absolute", top: 0, right: 0,
        width: 12, height: 12, borderRadius: 6,
        backgroundColor: "#4B8B3B",
        borderWidth: 2, borderColor: "#fff",
    },
    notifBody: { flex: 1 },
    notifTitle: {
        fontSize: 14, fontWeight: "800",
        color: "#111827", marginBottom: 4, lineHeight: 19,
    },
    notifDesc: {
        fontSize: 10, color: "#707070",
        lineHeight: 15, marginBottom: 4,
    },
    notifTime: { fontSize: 11, color: "#AAAAAA" },
    hapusBtn: {
        width: 28, height: 28, borderRadius: 14,
        borderWidth: 1, borderColor: "#4B8B3B",
        alignItems: "center", justifyContent: "center",
        flexShrink: 0, marginTop: 2,
    },

    // Empty
    emptyBox: {
        alignItems: "center",
        marginHorizontal: 16,
        padding: 40,
        backgroundColor: "#fff",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        gap: 8,
    },
    emptyTitle: { fontSize: 16, fontWeight: "700", color: "#374151", marginTop: 6 },
    emptyDesc: { fontSize: 12, color: "#9CA3AF", textAlign: "center" },
});