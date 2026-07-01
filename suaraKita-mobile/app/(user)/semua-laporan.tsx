import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StatusBar,
    Modal,
    Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { COLORS } from "@/constants/colors";
import { ambilSemuaLaporan, Laporan, BASE_URL } from "../../lib/api";

// =====================
// CONFIG
// =====================
const KATEGORI_CONFIG: Record<string, { bg: string; text: string }> = {
    "Infrastruktur": { bg: "#FFE3BA", text: "#E8722A" },
    "Keamanan & Ketertiban": { bg: "#FFE8E8", text: "#E83A3A" },
    "Utilitas Publik": { bg: "#FFFBE6", text: "#D4A017" },
    "Lingkungan": { bg: "#DCFCE7", text: "#16A34A" },
    "Sosial & Masyarakat": { bg: "#E3F2FD", text: "#2196F3" },
    "Lainnya": { bg: "#F3E8FF", text: "#9C27B0" },
};

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
    menunggu:   { label: "Menunggu",   bg: "#DBEAFE", text: "#2563EB" },
    dikerjakan: { label: "Dikerjakan", bg: "#FEF9C3", text: "#D97706" },
    selesai: { label: "Selesai", bg: "#DCFCE7", text: "#16A34A" },
    ditolak: { label: "Ditolak", bg: "#FFE4E6", text: "#E11D48" },
};

const FILTER_SECTIONS = [
    {
        title: "Kategori",
        key: "kategori",
        options: ["Semua Kategori", "Infrastruktur", "Keamanan & Ketertiban", "Utilitas Publik", "Lingkungan", "Sosial & Masyarakat", "Lainnya"],
    },
    {
        title: "Status",
        key: "status",
        options: ["Semua Status", "Menunggu", "Dikerjakan", "Selesai", "Ditolak"],
    },
    {
        title: "Urutkan",
        key: "sort",
        options: ["Terbaru", "Terlama"],
    },
];

// =====================
// FILTER BOTTOM SHEET
// =====================
function FilterModal({
    visible,
    onClose,
    kategori,
    setKategori,
    status,
    setStatus,
    sortBy,
    setSortBy,
}: {
    visible: boolean;
    onClose: () => void;
    kategori: string;
    setKategori: (v: string) => void;
    status: string;
    setStatus: (v: string) => void;
    sortBy: string;
    setSortBy: (v: string) => void;
}) {
    const getValue = (key: string) => {
        if (key === "kategori") return kategori;
        if (key === "status") return status;
        return sortBy;
    };
    const setValue = (key: string, val: string) => {
        if (key === "kategori") setKategori(val);
        else if (key === "status") setStatus(val);
        else setSortBy(val);
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose} />
            <View style={styles.sheet}>
                {/* Handle */}
                <View style={styles.sheetHandle} />
                <View style={styles.sheetHeader}>
                    <Text style={styles.sheetTitle}>Filter</Text>
                    <TouchableOpacity onPress={onClose}>
                        <Ionicons name="close" size={22} color="#333" />
                    </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                    {FILTER_SECTIONS.map((section) => (
                        <View key={section.key} style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>{section.title}</Text>
                            <View style={styles.chipRow}>
                                {section.options.map((opt) => {
                                    const active = getValue(section.key) === opt;
                                    return (
                                        <TouchableOpacity
                                            key={opt}
                                            style={[styles.chip, active && styles.chipActive]}
                                            onPress={() => setValue(section.key, opt)}
                                        >
                                            <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                                {opt}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    ))}
                </ScrollView>

                <TouchableOpacity style={styles.applyBtn} onPress={onClose}>
                    <Text style={styles.applyBtnText}>Terapkan Filter</Text>
                </TouchableOpacity>
            </View>
        </Modal>
    );
}

// =====================
// LAPORAN CARD
// =====================
function LaporanCard({ item, onPress }: { item: Laporan; onPress: () => void }) {
    const statusKey = item.status?.toLowerCase() ?? "";
    const statusCfg = STATUS_CONFIG[statusKey] ?? { label: item.status, bg: "#F3F4F6", text: "#6B7280" };

    const kat = item.nama_kategori ?? "—";
    const katCfg = KATEGORI_CONFIG[kat] ?? { bg: "#F3F4F6", text: "#6B7280" };

    const gambarUrl = item.gambar ? `${BASE_URL}/uploads/${item.gambar}` : null;
    const avatarUrl = item.foto_profile ? `${BASE_URL}/uploads/${item.foto_profile}` : null;

    const tanggal = item.created_at
        ? new Date(item.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) +
        ", " +
        new Date(item.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
        : "—";

    return (
        <TouchableOpacity style={styles.card} activeOpacity={0.88} onPress={onPress}>
            {/* Gambar kiri — full height */}
            {gambarUrl ? (
                <Image source={{ uri: gambarUrl }} style={styles.cardImage} resizeMode="cover" />
            ) : (
                <View style={[styles.cardImage, styles.cardImageEmpty]}>
                    <Ionicons name="image-outline" size={28} color="#D1D5DB" />
                </View>
            )}

            {/* Konten kanan */}
            <View style={styles.cardBody}>
                {/* User + status */}
                <View style={styles.cardTopRow}>
                    <View style={styles.cardUserRow}>
                        {avatarUrl ? (
                            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                        ) : (
                            <View style={styles.avatarFallback}>
                                <Ionicons name="person" size={9} color="#fff" />
                            </View>
                        )}
                        <Text style={styles.cardUsername} numberOfLines={1}>
                            {item.username ?? "—"}
                        </Text>
                        <Text style={styles.cardDot}>•</Text>
                        <Ionicons name="chatbubble-outline" size={11} color="#9CA3AF" />
                        <Text style={styles.cardCommentCount}>{item.jumlah_komentar ?? 0}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
                        <Text style={[styles.statusText, { color: statusCfg.text }]}>{statusCfg.label}</Text>
                    </View>
                </View>

                {/* Judul */}
                <Text style={styles.cardTitle} numberOfLines={2}>{item.judul}</Text>

                {/* Lokasi */}
                <View style={styles.cardLocRow}>
                    <Ionicons name="location-outline" size={11} color="#6B7280" />
                    <Text style={styles.cardLokasi} numberOfLines={1}>{item.lokasi ?? "—"}</Text>
                    <View style={[styles.katBadge, { backgroundColor: katCfg.bg }]}>
                        <Text style={[styles.katText, { color: katCfg.text }]}>{kat}</Text>
                    </View>
                </View>

                {/* Deskripsi */}
                <Text style={styles.cardDesc} numberOfLines={1}>{item.deskripsi ?? "—"}</Text>

                {/* Footer */}
                <View style={styles.cardFooter}>
                    <TouchableOpacity style={styles.lihatBtn} onPress={onPress}>
                        <Text style={styles.lihatText}>Lihat Selengkapnya</Text>
                        <Ionicons name="chevron-forward" size={11} color="#16A34A" />
                    </TouchableOpacity>
                    <View style={styles.dateRow}>
                        <Ionicons name="calendar-outline" size={11} color="#9CA3AF" />
                        <Text style={styles.dateText}>{tanggal}</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
}


// MAIN PAGE
export default function SemuaLaporanPage() {
    const router = useRouter();
    const navigation = useNavigation();
    const [laporan, setLaporan] = useState<Laporan[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState("");
    const [kategori, setKategori] = useState("Semua Kategori");
    const [status, setStatus] = useState("Semua Status");
    const [sortBy, setSortBy] = useState("Terbaru");
    const [showFilter, setShowFilter] = useState(false);

    const fetchData = useCallback(async () => {
        try {
            const res = await ambilSemuaLaporan();
            setLaporan(Array.isArray(res) ? res : res.data ?? []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const filtered = useMemo(() => {
        let list = laporan.filter((item) => {
            const q = search.toLowerCase();
            const matchSearch =
                !q ||
                item.judul?.toLowerCase().includes(q) ||
                item.deskripsi?.toLowerCase().includes(q) ||
                item.lokasi?.toLowerCase().includes(q) ||
                item.username?.toLowerCase().includes(q);
            const matchKat = kategori === "Semua Kategori" || item.nama_kategori === kategori;
            const matchStatus = status === "Semua Status" || item.status?.toLowerCase() === status.toLowerCase();
            return matchSearch && matchKat && matchStatus;
        });
        return [...list].sort((a, b) => {
            const da = new Date(a.created_at ?? "").getTime();
            const db = new Date(b.created_at ?? "").getTime();
            return sortBy === "Terbaru" ? db - da : da - db;
        });
    }, [laporan, search, kategori, status, sortBy]);

    const hasActiveFilter =
        kategori !== "Semua Kategori" || status !== "Semua Status" || sortBy !== "Terbaru";

    const onRefresh = () => { setRefreshing(true); fetchData(); };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

            {/* ── HEADER ── */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                    <Ionicons name="chevron-back" size={18} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Semua Laporan</Text>
                <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
                    <Ionicons name="menu" size={28} color={COLORS.secondary} />
                </TouchableOpacity>
            </View>

            {/* ── FILTER MODAL ── */}
            <FilterModal
                visible={showFilter}
                onClose={() => setShowFilter(false)}
                kategori={kategori}
                setKategori={setKategori}
                status={status}
                setStatus={setStatus}
                sortBy={sortBy}
                setSortBy={setSortBy}
            />

            <FlatList
                data={loading ? [] : filtered}
                keyExtractor={(item) => item.id_laporan.toString()}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#16A34A"]} />
                }
                ListHeaderComponent={
                    <>
                        {/* ── BANNER ── */}
                        <View style={styles.bannerContainer}>
                            <Image
                                source={require("@/assets/images/bg-semuaLaporan.png")}
                                style={styles.bannerImage}
                                resizeMode="cover"
                            />
                        </View>

                        {/* ── TOOLBAR ── */}
                        <View style={styles.toolbar}>
                            {/* Filter button */}
                            <TouchableOpacity
                                style={[styles.filterBtn, hasActiveFilter && styles.filterBtnActive]}
                                onPress={() => setShowFilter(true)}
                            >
                                <Ionicons
                                    name="filter"
                                    size={16}
                                    color="#fff"
                                />
                                {hasActiveFilter && <View style={styles.filterDot} />}
                            </TouchableOpacity>

                            {/* Search */}
                            <View style={styles.searchBox}>
                                <Feather name="search" size={14} color="#9CA3AF" />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Cari laporan..."
                                    placeholderTextColor="#BBBBBB"
                                    value={search}
                                    onChangeText={setSearch}
                                />
                                {search.length > 0 && (
                                    <TouchableOpacity onPress={() => setSearch("")}>
                                        <Ionicons name="close-circle" size={14} color="#BBBBBB" />
                                    </TouchableOpacity>
                                )}
                            </View>

                            {/* Tambah */}
                            <TouchableOpacity
                                style={styles.addBtn}
                                onPress={() => router.push("/(user)/buat-laporan")}
                            >
                                <Ionicons name="add" size={20} color="#fff" />
                            </TouchableOpacity>
                        </View>

                        {/* ── ACTIVE FILTER CHIPS ── */}
                        {hasActiveFilter && (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.activeChipsRow}
                            >
                                {kategori !== "Semua Kategori" && (
                                    <TouchableOpacity
                                        style={styles.activeChip}
                                        onPress={() => setKategori("Semua Kategori")}
                                    >
                                        <Text style={styles.activeChipText}>{kategori}</Text>
                                        <Ionicons name="close" size={11} color="#16A34A" />
                                    </TouchableOpacity>
                                )}
                                {status !== "Semua Status" && (
                                    <TouchableOpacity
                                        style={styles.activeChip}
                                        onPress={() => setStatus("Semua Status")}
                                    >
                                        <Text style={styles.activeChipText}>{status}</Text>
                                        <Ionicons name="close" size={11} color="#16A34A" />
                                    </TouchableOpacity>
                                )}
                                {sortBy !== "Terbaru" && (
                                    <TouchableOpacity
                                        style={styles.activeChip}
                                        onPress={() => setSortBy("Terbaru")}
                                    >
                                        <Text style={styles.activeChipText}>{sortBy}</Text>
                                        <Ionicons name="close" size={11} color="#16A34A" />
                                    </TouchableOpacity>
                                )}
                            </ScrollView>
                        )}

                        {/* ── COUNT ── */}
                        {!loading && (
                            <Text style={styles.countText}>
                                {filtered.length} laporan ditemukan
                            </Text>
                        )}

                        {/* ── SKELETON ── */}
                        {loading && (
                            <View>
                                {[1, 2, 3].map((i) => (
                                    <View key={i} style={[styles.card, { opacity: 0.5 }]}>
                                        <View style={[styles.cardImage, { backgroundColor: "#E5E7EB" }]} />
                                        <View style={[styles.cardBody, { gap: 8 }]}>
                                            {[80, 60, 90, 50, 70].map((w, j) => (
                                                <View
                                                    key={j}
                                                    style={{ height: 11, width: `${w}%`, backgroundColor: "#E5E7EB", borderRadius: 6 }}
                                                />
                                            ))}
                                        </View>
                                    </View>
                                ))}
                            </View>
                        )}
                    </>
                }
                renderItem={({ item }) => (
                    <LaporanCard
                        item={item}
                        onPress={() => router.push(`/laporan/${item.id_laporan}`)}
                    />
                )}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyBox}>
                            <Ionicons name="document-outline" size={44} color="#D1D5DB" />
                            <Text style={styles.emptyTitle}>Laporan tidak ditemukan</Text>
                            <Text style={styles.emptyDesc}>
                                Coba gunakan kata kunci atau filter lainnya.
                            </Text>
                        </View>
                    ) : null
                }
            />
        </View>
    );
}

// =====================
// STYLES
// =====================
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F5F5",
    },

    // Header
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: Platform.OS === "ios" ? 56 : 44,
        paddingBottom: 12,
        backgroundColor: "#F5F5F5",
    },
    backBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#16A34A",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 10,
        elevation: 3,
        shadowColor: "#16A34A",
        shadowOpacity: 0.35,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
    },
    headerTitle: {
        flex: 1,
        fontSize: 22,
        fontWeight: "800",
        color: "#111827",
        letterSpacing: -0.4,
    },

    // List content
    listContent: { paddingBottom: 40 },

    // Banner
    bannerContainer: {
        marginHorizontal: 16,
        marginBottom: 12,
        borderRadius: 18,
        overflow: "hidden",
    },
    bannerImage: {
        width: "100%",
        height: 85,
    },

    // Toolbar
    toolbar: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        gap: 8,
        marginBottom: 8,
    },
    filterBtn: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: "#F97316",
        alignItems: "center",
        justifyContent: "center",
        elevation: 3,
        shadowColor: "#F97316",
        shadowOpacity: 0.3,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    filterBtnActive: {
        backgroundColor: "#EA580C",
    },
    filterDot: {
        position: "absolute",
        top: 7,
        right: 7,
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: "#FEF08A",
        borderWidth: 1,
        borderColor: "#EA580C",
    },
    searchBox: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        paddingHorizontal: 12,
        height: 42,
        gap: 7,
    },
    searchInput: {
        flex: 1,
        fontSize: 13,
        color: "#111827",
        paddingVertical: 0,
    },
    addBtn: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: "#16A34A",
        alignItems: "center",
        justifyContent: "center",
        elevation: 3,
        shadowColor: "#16A34A",
        shadowOpacity: 0.3,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },

    // Active filter chips
    activeChipsRow: {
        paddingHorizontal: 16,
        gap: 6,
        marginBottom: 6,
    },
    activeChip: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#DCFCE7",
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
        gap: 4,
        borderWidth: 1,
        borderColor: "#BBF7D0",
    },
    activeChipText: {
        fontSize: 11,
        color: "#16A34A",
        fontWeight: "600",
    },

    // Count
    countText: {
        paddingHorizontal: 16,
        marginBottom: 8,
        fontSize: 12,
        color: "#9CA3AF",
    },

    // Card — full-bleed image kiri, no outer padding
    card: {
        flexDirection: "row",
        backgroundColor: "#fff",
        marginHorizontal: 16,
        marginBottom: 10,
        borderRadius: 16,
        overflow: "visible",
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
        padding: 10,
        gap: 10,
        alignItems: "flex-start",
    },
    cardImage: {
        width: 105,
        height: 125,
        borderRadius: 12,
        flexShrink: 0,
    },
    cardImageEmpty: {
        width: 105,
        height: 105,
        borderRadius: 12,
        backgroundColor: "#F3F4F6",
        alignItems: "center",
        justifyContent: "center",
    },
    cardBody: {
        flex: 1,
        gap: 4,
    },

    // Card rows
    cardTopRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 2,
    },
    cardUserRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        flex: 1,
        minWidth: 0,
    },
    avatar: {
        width: 20,
        height: 20,
        borderRadius: 10,
    },
    avatarFallback: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "#16A34A",
        alignItems: "center",
        justifyContent: "center",
    },
    cardUsername: {
        fontSize: 11,
        color: "#6B7280",
        fontWeight: "500",
        maxWidth: 65,
    },
    cardDot: {
        color: "#D1D5DB",
        fontSize: 11,
    },
    cardCommentCount: {
        fontSize: 11,
        color: "#9CA3AF",
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 20,
        flexShrink: 0,
    },
    statusText: {
        fontSize: 8,
        fontWeight: "700",
    },

    // Card content
    cardTitle: {
        fontSize: 12,
        fontWeight: "800",
        color: "#111827",
        lineHeight: 16,
        marginBottom: 2,
    },
    cardLocRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
        flexWrap: "wrap",
        marginBottom: 3,
    },
    cardLokasi: {
        fontSize: 9,
        color: "#6B7280",
        flex: 1,
        minWidth: 0,
    },
    katBadge: {
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: 20,
        flexShrink: 0,
    },
    katText: {
        fontSize: 8,
        fontWeight: "600",
    },
    cardDesc: {
        fontSize: 9,
        color: "#6B7280",
        lineHeight: 12,
    },
    cardFooter: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    lihatBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
    },
    lihatText: {
        fontSize: 9,
        color: "#16A34A",
        fontWeight: "700",
    },
    dateRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
    },
    dateText: {
        fontSize: 8,
        color: "#9CA3AF",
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
    emptyTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#374151",
        marginTop: 6,
    },
    emptyDesc: {
        fontSize: 12,
        color: "#9CA3AF",
        textAlign: "center",
    },

    // Filter Modal
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0,0,0,0.4)",
    },
    sheet: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#fff",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 20,
        paddingBottom: Platform.OS === "ios" ? 40 : 28,
        maxHeight: "80%",
    },
    sheetHandle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: "#E5E7EB",
        alignSelf: "center",
        marginTop: 10,
        marginBottom: 4,
    },
    sheetHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#F3F4F6",
        marginBottom: 4,
    },
    sheetTitle: {
        fontSize: 16,
        fontWeight: "800",
        color: "#111827",
    },
    filterSection: {
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#F9FAFB",
    },
    filterSectionTitle: {
        fontSize: 12,
        fontWeight: "700",
        color: "#6B7280",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 10,
    },
    chipRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: "#F3F4F6",
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    chipActive: {
        backgroundColor: "#DCFCE7",
        borderColor: "#16A34A",
    },
    chipText: {
        fontSize: 12,
        color: "#6B7280",
        fontWeight: "500",
    },
    chipTextActive: {
        color: "#16A34A",
        fontWeight: "700",
    },
    applyBtn: {
        marginTop: 16,
        backgroundColor: "#16A34A",
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: "center",
        elevation: 2,
        shadowColor: "#16A34A",
        shadowOpacity: 0.25,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    applyBtnText: {
        fontSize: 14,
        fontWeight: "800",
        color: "#fff",
        letterSpacing: 0.2,
    },
});