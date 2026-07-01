import { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { useNavigation } from "expo-router";
import { COLORS } from "@/constants/colors";
import { ambilStatistikSaya, ambilSemuaLaporan, ambilKategori, ambilToken, BASE_URL } from "@/lib/api";
import type { Laporan, Kategori } from "@/lib/api";

const { width } = Dimensions.get("window");

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
    menunggu: { label: "Menunggu", color: COLORS.menunggu, bg: COLORS.menungguBg },
    dikerjakan: { label: "Diproses", color: COLORS.dikerjakan, bg: COLORS.dikerjakanBg },
    selesai: { label: "Selesai", color: COLORS.selesai, bg: COLORS.selesaiBg },
    ditolak: { label: "Ditolak", color: COLORS.ditolak, bg: COLORS.ditolakBg },
};

const KATEGORI_ICON: Record<string, any> = {
    "Infrastruktur": require("@/assets/images/kategoriInfrastruktur.png"),
    "Lingkungan": require("@/assets/images/kategoriLingkungan.png"),
    "Sosial & Masyarakat": require("@/assets/images/kategoriSosial.png"),
    "Keamanan & Ketertiban": require("@/assets/images/kategoriKeamanan.png"),
    "Utilitas Publik": require("@/assets/images/kategoriUtilitas.png"),
    "Lainnya": require("@/assets/images/kategoriLainnya.png"),
};

export default function HomeScreen() {
    const router = useRouter();
    const navigation = useNavigation();

    const [username, setUsername] = useState("");
    const [statistik, setStatistik] = useState({ total: 0, menunggu: 0, diproses: 0, selesai: 0, ditolak: 0 });
    const [laporan, setLaporan] = useState<Laporan[]>([]);
    const [kategori, setKategori] = useState<Kategori[]>([]);
    const [selectedKategori, setSelectedKategori] = useState<Kategori | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const init = async () => {
            try {
                const token = await ambilToken();
                if (token) {
                    const payload = JSON.parse(atob(token.split(".")[1]));
                    setUsername(payload.username ?? "");
                }
                const [stat, lap, kat] = await Promise.all([
                    ambilStatistikSaya(),
                    ambilSemuaLaporan(),
                    ambilKategori(),
                ]);
                setStatistik(stat.data ?? stat);
                const lapList = Array.isArray(lap) ? lap : lap.data ?? [];
                setLaporan(lapList.slice(0, 3));
                const katList = Array.isArray(kat) ? kat : kat.data ?? [];
                setKategori(katList);
                setSelectedKategori(katList[0] ?? null);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        init();
    }, []);

    const statsCard = [
        { label: "Ditolak", value: statistik.ditolak, color: COLORS.ditolak, bg: COLORS.ditolakBg, icon: require("@/assets/images/laporTolak.png") },
        { label: "Diproses", value: statistik.diproses, color: COLORS.dikerjakan, bg: COLORS.dikerjakanBg, icon: require("@/assets/images/laporProses.png") },
        { label: "Selesai", value: statistik.selesai, color: COLORS.selesai, bg: COLORS.selesaiBg, icon: require("@/assets/images/laporSelesai.png") },
        { label: "Total Laporan", value: statistik.total, color: COLORS.black, bg: "#F0F0F0", icon: require("@/assets/images/totalLapor.png") },
    ];

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* HERO SECTION */}
                <View style={styles.heroSection}>
                    {/* HEADER */}
                    <View style={styles.header}>
                        <Image
                            source={require("@/assets/images/logoSuaraKita.png")}
                            style={styles.logo}
                            resizeMode="contain"
                        />
                        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
                            <Ionicons name="menu" size={28} color={COLORS.secondary} />
                        </TouchableOpacity>
                    </View>

                    {/* GREETING */}
                    <Text style={styles.greeting}>Halo, {username}!</Text>
                    <Text style={styles.greetingSubtitle}>
                        Terima kasih sudah berkontribusi untuk lingkungan yang lebih baik
                    </Text>

                    <TouchableOpacity
                        style={styles.laporBtn}
                        onPress={() => router.push("/(user)/buat-laporan")}
                    >
                        <Image
                            source={require("@/assets/images/add.png")}
                            style={{ width: 18, height: 18, tintColor: COLORS.white }}
                            resizeMode="contain"
                        />
                        <Text style={styles.laporBtnText}>Laporkan Sekarang</Text>
                    </TouchableOpacity>

                    {/* ILUSTRASI */}
                    <Image
                        source={require("@/assets/images/bg-home.png")}
                        style={styles.heroIllustration}
                        resizeMode="cover"
                    />
                </View>

                {/* STATS CARD */}
                <View style={styles.statsCard}>
                    {loading ? (
                        <ActivityIndicator color={COLORS.secondary} />
                    ) : (
                        <View style={styles.statsRow}>
                            {statsCard.map((item, i) => (
                                <View key={i} style={styles.statItem}>
                                    <Image source={item.icon} style={styles.statIcon} resizeMode="contain" />
                                    <Text style={[styles.statValue, { color: item.color }]}>{item.value}</Text>
                                    <Text style={styles.statLabel}>{item.label}</Text>
                                    <Text style={styles.statSub}>Laporan</Text>
                                </View>
                            ))}
                        </View>
                    )}
                </View>

                {/* KATEGORI SECTION */}
                <View style={styles.section}>
                    <View style={styles.kategoriCard}>
                        <View style={styles.kategoriWrapper}>
                            <View style={styles.kategoriList}>
                                {kategori.map((kat, i) => (
                                    <TouchableOpacity
                                        key={i}
                                        onPress={() => setSelectedKategori(kat)}
                                        style={[
                                            styles.kategoriItem,
                                            selectedKategori?.id_kategori === kat.id_kategori && styles.kategoriItemActive
                                        ]}
                                    >
                                        <Image
                                            source={KATEGORI_ICON[kat.nama_kategori] ?? require("@/assets/images/kategoriLainnya.png")}
                                            style={styles.kategoriIcon}
                                            resizeMode="contain"
                                        />
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {selectedKategori && (
                                <View style={styles.kategoriDetail}>
                                    <View style={styles.kategoriHeader}>
                                        <Image
                                            source={KATEGORI_ICON[selectedKategori.nama_kategori] ?? require("@/assets/images/kategoriLainnya.png")}
                                            style={{ width: 52, height: 52 }}
                                            resizeMode="contain"
                                        />
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.kategoriName}>{selectedKategori.nama_kategori}</Text>
                                            <Text style={styles.kategoriDesc} numberOfLines={4}>
                                                {selectedKategori.deskripsi}
                                            </Text>
                                        </View>
                                    </View>

                                    <Text style={styles.contohTitle}>Contoh masalah</Text>
                                    {selectedKategori.contoh_masalah?.split(",").slice(0, 5).map((item, i) => (
                                        <View key={i} style={styles.contohItem}>
                                            <Ionicons name="checkmark-circle" size={16} color={COLORS.secondary} />
                                            <Text style={styles.contohText}>{item.trim()}</Text>
                                        </View>
                                    ))}

                                    <TouchableOpacity
                                        style={styles.buatLaporanBtn}
                                        onPress={() => router.push("/(user)/buat-laporan")}
                                    >
                                        <Image
                                            source={require("@/assets/images/edit-white.png")}
                                            style={{ width: 15, height: 15, tintColor: COLORS.white }}
                                            resizeMode="contain"
                                        />
                                        <Text style={styles.buatLaporanText}>Buat Laporan</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    </View>
                </View>

                {/* SEMUA LAPORAN */}
                <View style={styles.section}>
                    <View style={styles.laporanContainer}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Semua Laporan</Text>
                            <TouchableOpacity onPress={() => router.push("/(user)/semua-laporan")}>
                                <Text style={styles.lihatSemua}>Lihat Semua &gt;</Text>
                            </TouchableOpacity>
                        </View>

                        {loading ? (
                            <ActivityIndicator color={COLORS.secondary} />
                        ) : laporan.length === 0 ? (
                            <Text style={styles.emptyText}>Belum ada laporan.</Text>
                        ) : (
                            laporan.map((item) => {
                                const statusKey = item.status?.toLowerCase();
                                const statusCfg = STATUS_CONFIG[statusKey] ?? { label: item.status, color: COLORS.gray, bg: "#eee" };
                                const gambarUrl = item.gambar ? `${BASE_URL}/uploads/${item.gambar}` : null;

                                return (
                                    <TouchableOpacity
                                        key={item.id_laporan}
                                        style={styles.laporanCard}
                                        onPress={() => router.push(`/laporan/${item.id_laporan}` as any)}
                                    >
                                        {/* GAMBAR */}
                                        <View style={styles.laporanImg}>
                                            {gambarUrl ? (
                                                <Image source={{ uri: gambarUrl }} style={styles.laporanImgInner} />
                                            ) : (
                                                <View style={[styles.laporanImgInner, { backgroundColor: COLORS.primaryLight, justifyContent: "center", alignItems: "center" }]}>
                                                    <Image
                                                        source={require("@/assets/images/totalLapor.png")}
                                                        style={{ width: 32, height: 32, opacity: 0.4 }}
                                                        resizeMode="contain"
                                                    />
                                                </View>
                                            )}
                                        </View>

                                        {/* CONTENT */}
                                        <View style={styles.laporanContent}>
                                            <Text style={styles.laporanTitle} numberOfLines={2}>{item.judul}</Text>
                                            <Text style={styles.laporanLokasi} numberOfLines={1}>{item.lokasi ?? "—"}</Text>
                                            <Text style={styles.laporanTanggal}>
                                                {item.created_at ? new Date(item.created_at).toLocaleDateString("id-ID", {
                                                    day: "numeric", month: "long", year: "numeric"
                                                }) + ", " + new Date(item.created_at).toLocaleTimeString("id-ID", {
                                                    hour: "2-digit", minute: "2-digit",
                                                    hour12: false
                                                }) : "—"}
                                            </Text>
                                        </View>

                                        {/* STATUS DI KANAN */}
                                        <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
                                            <Text style={[styles.statusText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
                                        </View>
                                    </TouchableOpacity>
                                );
                            })
                        )}
                    </View>
                </View>


                {/* FOOTER BANNER */}
                <View style={styles.footerBanner}>
                    <Text style={styles.footerTitle}>
                        Yuk, bersama jaga lingkungan kita!
                    </Text>

                    <Text style={styles.footerSubtitle}>
                        Laporkan masalah di sekitar Anda dan bantu
                        ciptakan lingkungan yang lebih baik
                    </Text>

                    <Image
                        source={require("@/assets/images/inbox.png")}
                        style={styles.footerImage}
                        resizeMode="contain"
                    />
                </View>

                <View style={{ height: 32 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    // HERO
    heroSection: {
        backgroundColor: "#FEFBE7",
        paddingTop: 52,
        paddingHorizontal: 20,
        paddingBottom: 0,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
    },
    logo: {
        width: 120,
        height: 32,
    },
    greeting: {
        fontSize: 24,
        fontWeight: "800",
        color: COLORS.black,
        fontFamily: "Poppins_700Bold",
    },
    greetingSubtitle: {
        fontSize: 13,
        color: COLORS.gray,
        marginTop: 4,
        marginBottom: 16,
        lineHeight: 20,
    },
    laporBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: COLORS.accent,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        alignSelf: "flex-start",
        marginBottom: 16,
        shadowColor: COLORS.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 6,
        zIndex: 10,
    },
    laporBtnText: {
        color: COLORS.white,
        fontWeight: "700",
        fontSize: 13,
    },
    heroIllustration: {
        width: width + 10,
        height: 150,
        marginLeft: -20,
        marginTop: -80,
    },

    // STATS
    statsCard: {
        backgroundColor: COLORS.white,
        marginHorizontal: 16,
        marginTop: -30,
        borderRadius: 20,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
    },
    statsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    statItem: {
        alignItems: "center",
        flex: 1,
    },
    statIconBox: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 4,
    },
    statIcon: {
        width: 44,
        height: 44,
        marginBottom: 4,
    },
    statValue: {
        fontSize: 22,
        fontWeight: "800",
        fontFamily: "Poppins_700Bold",
        marginTop: 2,
    },
    statLabel: {
        fontSize: 10,
        color: COLORS.gray,
        textAlign: "center",
        marginTop: 2,
    },
    statSub: {
        fontSize: 10,
        color: COLORS.gray,
    },

    // SECTION
    section: {
        marginTop: 20,
        paddingHorizontal: 16,
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: COLORS.black,
        fontFamily: "Poppins_700Bold",
    },
    lihatSemua: {
        fontSize: 13,
        color: COLORS.secondary,
        fontWeight: "600",
    },


    // KATEGORI
    kategoriCard: {
        backgroundColor: COLORS.white,
        borderRadius: 20,
        padding: 12,

        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },

    kategoriWrapper: {
        flexDirection: "row",
        alignItems: "flex-start",
    },

    kategoriList: {
        width: 50,
        alignItems: "center",
        marginRight: 18,
    },

    kategoriItem: {
        padding: 2,
        borderRadius: 15,
        marginBottom: 5,
    },

    kategoriItemActive: {
        borderWidth: 3,
        borderColor: COLORS.secondary,
    },

    kategoriIcon: {
        width: 40,
        height: 40,
    },

    kategoriDetail: {
        flex: 1,
    },

    kategoriHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 12,
    },

    kategoriName: {
        fontSize: 14,
        color: COLORS.black,
        fontFamily: "Poppins_700Bold",
    },

    kategoriDesc: {
        fontSize: 10,
        color: COLORS.gray,
        lineHeight: 15,
    },

    contohTitle: {
        fontSize: 12,
        color: COLORS.black,
        fontFamily: "Poppins_700Bold",
        marginBottom: 10,
    },

    contohItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 5,
    },

    contohText: {
        flex: 1,
        fontSize: 12,
        color: COLORS.black,
        lineHeight: 15,
    },

    buatLaporanBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",

        backgroundColor: COLORS.secondary,

        borderRadius: 12,
        paddingVertical: 8,

        marginTop: 20,
    },

    buatLaporanText: {
        color: COLORS.white,
        marginLeft: 8,
        fontSize: 12,
        fontFamily: "Poppins_700Bold",
    },

    // LAPORAN CONTAINER
    laporanContainer: {
        backgroundColor: COLORS.white,
        borderRadius: 20,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    laporanCard: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#EFEFEF",
        marginBottom: 10,
    },
    laporanImg: {
        width: 72,
        height: 72,
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: COLORS.primaryLight,
        flexShrink: 0,
    },
    laporanImgInner: {
        width: "100%",
        height: "100%",
    },
    laporanContent: {
        flex: 1,
        minWidth: 0,
    },
    laporanTitle: {
        fontSize: 12,
        fontWeight: "600",
        color: COLORS.black,
        fontFamily: "Poppins_600SemiBold",
        lineHeight: 20,
    },
    laporanLokasi: {
        fontSize: 12,
        color: COLORS.textMuted,
        marginTop: 2,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    statusText: {
        fontSize: 11,
        fontWeight: "700",
    },
    laporanTanggal: {
        fontSize: 10,
        color: COLORS.textMuted,
        marginTop: 2,
    },

    // FOOTER
    footerBanner: {
        marginHorizontal: 16,
        marginTop: 20,
        height: 130,
        backgroundColor: "#DCEFCF",
        borderRadius: 20,
        justifyContent: "center",
        paddingLeft: 22,
        overflow: "hidden",
    },

    footerTitle: {
        width: "60%",
        fontSize: 16,
        lineHeight: 20,
        color: COLORS.secondary,
        fontFamily: "Poppins_700Bold",
    },

    footerSubtitle: {
        width: "60%",
        marginTop: 6,
        fontSize: 10,
        lineHeight: 15,
        color: "#666",
    },

    footerImage: {
        position: "absolute",
        width: 200,
        height: 200,
        right: -20,
        bottom: -85,
    },
    emptyText: {
        textAlign: "center",
        color: COLORS.gray,
        marginTop: 16,
    },
});