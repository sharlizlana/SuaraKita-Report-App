import React, { useEffect, useState, useCallback, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Image,
    ActivityIndicator,
    StatusBar,
    Platform,
    KeyboardAvoidingView,
    Alert,
    Modal,
    Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { WebView } from "react-native-webview";
import { COLORS } from "@/constants/colors";
import * as ImagePicker from "expo-image-picker";
import { ambilKategori, buatLaporan, Kategori } from "../../lib/api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");


// KATEGORI ICON MAP
const KATEGORI_ICON: Record<string, any> = {
    "Keamanan & Ketertiban": require("@/assets/images/kategoriKeamanan.png"),
    "Infrastruktur": require("@/assets/images/kategoriInfrastruktur.png"),
    "Utilitas Publik": require("@/assets/images/kategoriUtilitas.png"),
    "Lingkungan": require("@/assets/images/kategoriLingkungan.png"),
    "Sosial & Masyarakat": require("@/assets/images/kategoriSosial.png"),
    "Lainnya": require("@/assets/images/kategoriLainnya.png"),
};


// LEAFLET HTML
const leafletHTML = (lat: number, lng: number) => `
<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 100%; height: 100%; }
  #map { width: 100%; height: 100%; }
</style>
</head>
<body>
<div id="map"></div>
<script>
  var map = L.map('map', { zoomControl: true }).setView([${lat}, ${lng}], 16);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
    maxZoom: 19,
  }).addTo(map);

  var greenIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41],
    popupAnchor: [1, -34], shadowSize: [41, 41]
  });

  var marker = L.marker([${lat}, ${lng}], { draggable: true, icon: greenIcon }).addTo(map);

  function reverseGeocode(lat, lng) {
    fetch('https://nominatim.openstreetmap.org/reverse?lat=' + lat + '&lon=' + lng + '&format=json&accept-language=id')
      .then(function(r) { return r.json(); })
      .then(function(data) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          lat: lat, lng: lng,
          address: data.display_name || (lat + ', ' + lng)
        }));
      })
      .catch(function() {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          lat: lat, lng: lng, address: lat + ', ' + lng
        }));
      });
  }

  marker.on('dragend', function(e) {
    var pos = e.target.getLatLng();
    reverseGeocode(pos.lat, pos.lng);
  });

  map.on('click', function(e) {
    marker.setLatLng(e.latlng);
    reverseGeocode(e.latlng.lat, e.latlng.lng);
  });
</script>
</body>
</html>
`;

// =====================
// MODAL SUKSES
// =====================
function ModalSukses({ visible, onLihat, onBuatLagi }: {
    visible: boolean;
    onLihat: () => void;
    onBuatLagi: () => void;
}) {
    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={modal.overlay}>
                <View style={modal.box}>
                    <View style={modal.iconWrap}>
                        <Ionicons name="checkmark-circle" size={52} color="#4A8F32" />
                    </View>
                    <Text style={modal.title}>Laporan Terkirim!</Text>
                    <Text style={modal.desc}>
                        Laporan kamu sudah berhasil dikirim dan sedang menunggu ditindaklanjuti oleh petugas.
                    </Text>
                    <View style={modal.infoBox}>
                        <Ionicons name="information-circle-outline" size={18} color="#4A6F35" style={{ marginTop: 1 }} />
                        <Text style={modal.infoText}>
                            Kamu bisa memantau status laporan di halaman{" "}
                            <Text style={{ fontWeight: "700" }}>Laporan Saya</Text>. Kami akan memberikan notifikasi jika ada pembaruan.
                        </Text>
                    </View>
                    <TouchableOpacity style={modal.btnPrimary} onPress={onLihat}>
                        <Text style={modal.btnPrimaryText}>Lihat Laporan Saya</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={modal.btnSecondary} onPress={onBuatLagi}>
                        <Text style={modal.btnSecondaryText}>Buat Laporan Lagi</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const modal = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.45)",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
    },
    box: {
        backgroundColor: "#fff",
        borderRadius: 24,
        padding: 24,
        width: "100%",
        alignItems: "center",
    },
    iconWrap: {
        width: 88, height: 88, borderRadius: 44,
        backgroundColor: "#F0FAE8",
        alignItems: "center", justifyContent: "center",
        marginBottom: 16,
    },
    title: { fontSize: 22, fontWeight: "800", color: "#111827", marginBottom: 8 },
    desc: { fontSize: 13, color: "#707070", textAlign: "center", lineHeight: 20, marginBottom: 14 },
    infoBox: {
        flexDirection: "row", gap: 8,
        backgroundColor: "#F7FFF2",
        borderWidth: 1, borderColor: "#C5E8AF",
        borderRadius: 14, padding: 12, marginBottom: 20,
        alignItems: "flex-start",
    },
    infoText: { flex: 1, fontSize: 12, color: "#4A6F35", lineHeight: 18 },
    btnPrimary: {
        width: "100%", height: 52, borderRadius: 14,
        backgroundColor: "#4A8F32",
        alignItems: "center", justifyContent: "center",
        marginBottom: 10,
    },
    btnPrimaryText: { fontSize: 14, fontWeight: "800", color: "#fff" },
    btnSecondary: {
        width: "100%", height: 52, borderRadius: 14,
        borderWidth: 1, borderColor: "#D9D9D9",
        alignItems: "center", justifyContent: "center",
    },
    btnSecondaryText: { fontSize: 14, fontWeight: "600", color: "#111827" },
});

// =====================
// MAIN PAGE
// =====================
export default function BuatLaporanPage() {
    const router = useRouter();
    const navigation = useNavigation();
    const mapRef = useRef<any>(null);

    const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
    const [selectedKategori, setSelectedKategori] = useState<Kategori | null>(null);
    const [judul, setJudul] = useState("");
    const [deskripsi, setDeskripsi] = useState("");
    const [lokasi, setLokasi] = useState("");
    const [gambar, setGambar] = useState<{ uri: string; fileName?: string; mimeType?: string } | null>(null);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);

    // Map state
    const [markerCoord, setMarkerCoord] = useState({ latitude: -6.9175, longitude: 107.6191 });
    const [searchLokasi, setSearchLokasi] = useState("");
    const [searching, setSearching] = useState(false);
    const [mapReady, setMapReady] = useState(false);

    useEffect(() => {
        ambilKategori()
            .then((res) => {
                const list = res.data ?? [];
                setKategoriList(list);
                if (list.length > 0) setSelectedKategori(list[0]);
            })
            .catch(console.error);
    }, []);

    // ── Search lokasi via Nominatim ──
    const handleSearchLokasi = async () => {
        if (!searchLokasi.trim()) return;
        setSearching(true);
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchLokasi)}&format=json&limit=1&accept-language=id`,
                { headers: { "User-Agent": "SuaraKitaApp/1.0" } }
            );
            const data = await res.json();
            if (data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lng = parseFloat(data[0].lon);
                setMarkerCoord({ latitude: lat, longitude: lng });
                setLokasi(data[0].display_name);
                // Pindahkan marker di map
                mapRef.current?.injectJavaScript(`
                    map.setView([${lat}, ${lng}], 16);
                    marker.setLatLng([${lat}, ${lng}]);
                    true;
                `);
            } else {
                Alert.alert("Tidak ditemukan", "Coba kata kunci lain.");
            }
        } catch {
            Alert.alert("Error", "Gagal mencari lokasi.");
        } finally {
            setSearching(false);
        }
    };

    // ── Terima pesan dari WebView (klik/drag marker) ──
    const handleMapMessage = (e: any) => {
        try {
            const { lat, lng, address } = JSON.parse(e.nativeEvent.data);
            setMarkerCoord({ latitude: lat, longitude: lng });
            if (address) setLokasi(address);
        } catch { }
    };

    // ── Pick image ──
    const handlePickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
            Alert.alert("Izin dibutuhkan", "Izinkan akses galeri untuk upload foto.");
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.8,
            allowsEditing: true,
        });
        if (!result.canceled && result.assets[0]) {
            const asset = result.assets[0];
            setGambar({
                uri: asset.uri,
                fileName: asset.fileName ?? "foto.jpg",
                mimeType: asset.mimeType ?? "image/jpeg",
            });
        }
    };

    // ── Submit ──
    const handleSubmit = async () => {
        if (!judul.trim() || !deskripsi.trim() || !lokasi.trim() || !selectedKategori) {
            Alert.alert("Lengkapi Form", "Judul, deskripsi, lokasi, dan kategori wajib diisi.");
            return;
        }
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("id_kategori", String(selectedKategori.id_kategori));
            formData.append("judul", judul);
            formData.append("deskripsi", deskripsi);
            formData.append("lokasi", lokasi);
            if (gambar) {
                formData.append("gambar", {
                    uri: gambar.uri,
                    name: gambar.fileName ?? "foto.jpg",
                    type: gambar.mimeType ?? "image/jpeg",
                } as any);
            }
            await buatLaporan(formData);
            setShowModal(true);
        } catch (e: any) {
            Alert.alert("Gagal", e.message ?? "Tidak dapat terhubung ke server.");
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setJudul(""); setDeskripsi(""); setLokasi(""); setSearchLokasi("");
        setGambar(null); setShowModal(false);
        setMarkerCoord({ latitude: -6.9175, longitude: 107.6191 });
        if (kategoriList.length > 0) setSelectedKategori(kategoriList[0]);
    };

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <View style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

                {/* ── HEADER ── */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Buat Laporan</Text>
                    <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
                            <Ionicons name="menu" size={28} color={COLORS.secondary} />
                        </TouchableOpacity>
                </View>

                <ModalSukses
                    visible={showModal}
                    onLihat={() => { setShowModal(false); router.push("/(user)/laporan-saya"); }}
                    onBuatLagi={resetForm}
                />

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    nestedScrollEnabled
                >
                    <Text style={styles.pageSubtitle}>Laporkan masalah di lingkungan sekitar Anda.</Text>

                    {/* ── CARD 1: INFORMASI ── */}
                    <View style={styles.card}>
                        <View style={styles.cardTitleRow}>
                            <View style={styles.stepBadge}><Text style={styles.stepNum}>1</Text></View>
                            <Text style={styles.cardTitle}>Informasi Laporan</Text>
                        </View>

                        {/* Judul */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Judul Laporan</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Contoh: Jalan rusak di depan SMA 2"
                                placeholderTextColor="#BBBBBB"
                                value={judul}
                                onChangeText={setJudul}
                                maxLength={100}
                            />
                            <Text style={styles.charCount}>{judul.length}/100</Text>
                        </View>

                        {/* Kategori */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Kategori Laporan</Text>
                            <Text style={styles.labelSub}>Pilih kategori yang sesuai dengan permasalahan Anda.</Text>
                            <View style={styles.kategoriGrid}>
                                {kategoriList.map((item) => {
                                    const isActive = selectedKategori?.id_kategori === item.id_kategori;
                                    const icon = KATEGORI_ICON[item.nama_kategori] ?? KATEGORI_ICON["Lainnya"];
                                    return (
                                        <TouchableOpacity
                                            key={item.id_kategori}
                                            style={[styles.kategoriCard, isActive && styles.kategoriCardActive]}
                                            onPress={() => setSelectedKategori(item)}
                                            activeOpacity={0.8}
                                        >
                                            <Image source={icon} style={styles.kategoriIcon} resizeMode="contain" />
                                            <Text style={[styles.kategoriLabel, isActive && styles.kategoriLabelActive]} numberOfLines={2}>
                                                {item.nama_kategori}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>

                        {/* Deskripsi */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Deskripsi Laporan</Text>
                            <Text style={styles.labelSub}>Jelaskan laporan secara jelas dan rinci agar mudah dipahami.</Text>
                            <TextInput
                                style={styles.textarea}
                                placeholder="Tuliskan deskripsi laporan disini..."
                                placeholderTextColor="#BBBBBB"
                                value={deskripsi}
                                onChangeText={setDeskripsi}
                                multiline
                                numberOfLines={5}
                                maxLength={600}
                                textAlignVertical="top"
                            />
                            <Text style={styles.charCount}>{deskripsi.length}/600</Text>
                        </View>
                    </View>

                    {/* ── CARD 2: LAMPIRAN ── */}
                    <View style={styles.card}>
                        <View style={styles.cardTitleRow}>
                            <View style={styles.stepBadge}><Text style={styles.stepNum}>2</Text></View>
                            <Text style={styles.cardTitle}>Lampiran Bukti</Text>
                        </View>
                        <Text style={styles.labelSub}>Upload foto sebagai bukti pendukung laporan Anda.</Text>

                        <TouchableOpacity style={styles.uploadArea} onPress={handlePickImage} activeOpacity={0.8}>
                            {gambar ? (
                                <Image source={{ uri: gambar.uri }} style={styles.uploadPreview} resizeMode="cover" />
                            ) : (
                                <View style={styles.uploadPlaceholder}>
                                    <Ionicons name="cloud-upload-outline" size={40} color="#BBBBBB" />
                                    <Text style={styles.uploadText}>Klik untuk upload foto</Text>
                                    <Text style={styles.uploadSub}>PNG, JPG, JPEG maks 5MB</Text>
                                </View>
                            )}
                        </TouchableOpacity>

                        {gambar && (
                            <TouchableOpacity onPress={() => setGambar(null)} style={styles.hapusGambarBtn}>
                                <Ionicons name="trash-outline" size={13} color="#EF4444" />
                                <Text style={styles.hapusGambarText}>Hapus gambar</Text>
                            </TouchableOpacity>
                        )}

                        <View style={styles.tipsBox}>
                            <Ionicons name="bulb-outline" size={16} color="#A26B00" style={{ marginTop: 1 }} />
                            <Text style={styles.tipsText}>
                                Pastikan laporan tidak mengandung ujaran kebencian, SARA, atau informasi yang tidak benar
                            </Text>
                        </View>
                    </View>

                    {/* ── CARD 3: LOKASI ── */}
                    <View style={styles.card}>
                        <View style={styles.cardTitleRow}>
                            <View style={styles.stepBadge}><Text style={styles.stepNum}>3</Text></View>
                            <Text style={styles.cardTitle}>Lokasi Kejadian</Text>
                        </View>
                        <Text style={styles.labelSub}>Ketik alamat atau klik/geser pin di peta.</Text>

                        {/* Search bar */}
                        <View style={styles.searchBar}>
                            <Ionicons name="search-outline" size={15} color="#9CA3AF" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Cari alamat lokasi..."
                                placeholderTextColor="#BBBBBB"
                                value={searchLokasi}
                                onChangeText={setSearchLokasi}
                                onSubmitEditing={handleSearchLokasi}
                                returnKeyType="search"
                            />
                            {searching
                                ? <ActivityIndicator size="small" color="#4A8F32" />
                                : (
                                    <TouchableOpacity onPress={handleSearchLokasi}>
                                        <Ionicons name="arrow-forward-circle" size={22} color="#4A8F32" />
                                    </TouchableOpacity>
                                )
                            }
                        </View>

                        {/* Leaflet Map */}
                        <View style={styles.mapWrap}>
                            <WebView
                                ref={mapRef}
                                originWhitelist={["*"]}
                                source={{ html: leafletHTML(markerCoord.latitude, markerCoord.longitude) }}
                                style={{ flex: 1 }}
                                javaScriptEnabled
                                domStorageEnabled
                                onMessage={handleMapMessage}
                                onLoad={() => setMapReady(true)}
                                scrollEnabled={false}
                                nestedScrollEnabled={false}
                            />
                            {!mapReady && (
                                <View style={styles.mapLoading}>
                                    <ActivityIndicator size="large" color="#4A8F32" />
                                    <Text style={{ fontSize: 12, color: "#9CA3AF", marginTop: 8 }}>Memuat peta...</Text>
                                </View>
                            )}
                        </View>

                        {/* Hasil lokasi terpilih */}
                        <View style={styles.lokasiResult}>
                            <Ionicons name="location" size={16} color="#4A8F32" style={{ marginTop: 1 }} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.lokasiResultLabel}>Lokasi terpilih</Text>
                                <Text style={styles.lokasiResultText}>
                                    {lokasi || "Klik peta atau cari alamat di atas"}
                                </Text>
                                {lokasi ? (
                                    <TouchableOpacity onPress={() => { setLokasi(""); setSearchLokasi(""); }}>
                                        <Text style={styles.ubahLokasi}>Ubah lokasi</Text>
                                    </TouchableOpacity>
                                ) : null}
                            </View>
                        </View>
                    </View>

                    {/* ── TIPS CARD ── */}
                    <View style={styles.tipsCard}>
                        <View style={styles.tipsCardHeader}>
                            <Ionicons name="information-circle-outline" size={20} color="#6D5735" />
                            <Text style={styles.tipsCardTitle}>Tips Melaporkan</Text>
                        </View>
                        {[
                            "Gunakan judul yang singkat dan jelas",
                            "Berikan deskripsi selengkap mungkin",
                            "Lampirkan foto untuk memperjelas laporan",
                            "Pastikan lokasi sudah tepat",
                        ].map((tip, i) => (
                            <View key={i} style={styles.tipItem}>
                                <Ionicons name="checkmark" size={14} color="#4A8F32" />
                                <Text style={styles.tipItemText}>{tip}</Text>
                            </View>
                        ))}
                    </View>

                    {/* ── TOMBOL KIRIM ── */}
                    <TouchableOpacity
                        style={[styles.submitBtn, loading && { opacity: 0.7 }]}
                        onPress={handleSubmit}
                        disabled={loading}
                        activeOpacity={0.85}
                    >
                        {loading
                            ? <ActivityIndicator color="#fff" />
                            : <Ionicons name="send" size={18} color="#fff" />
                        }
                        <Text style={styles.submitBtnText}>
                            {loading ? "Mengirim..." : "Kirim Laporan"}
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        </KeyboardAvoidingView>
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
        letterSpacing: -0.4,
    },

    scrollContent: { paddingBottom: 40 },

    pageSubtitle: { fontSize: 13, color: "#707070", paddingHorizontal: 16, marginBottom: 16 },

    card: {
        backgroundColor: "#FBFBFB",
        marginHorizontal: 16, marginBottom: 12,
        borderRadius: 20, padding: 16,
        borderWidth: 1, borderColor: "#D9D9D9",
    },
    cardTitleRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 16 },
    stepBadge: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: "#9DD56D",
        alignItems: "center", justifyContent: "center",
    },
    stepNum: { fontSize: 13, fontWeight: "800", color: "#2E5B1A" },
    cardTitle: { fontSize: 20, fontWeight: "800", color: "#111827" },

    fieldGroup: { marginBottom: 16 },
    label: { fontSize: 13, fontWeight: "700", color: "#111827", marginBottom: 4 },
    labelSub: { fontSize: 12, color: "#707070", marginBottom: 8 },
    input: {
        height: 50, backgroundColor: "#fff",
        borderRadius: 12, borderWidth: 1, borderColor: "#D9D9D9",
        paddingHorizontal: 14, fontSize: 13, color: "#111827",
    },
    textarea: {
        backgroundColor: "#fff", borderRadius: 12,
        borderWidth: 1, borderColor: "#D9D9D9",
        padding: 14, fontSize: 13, color: "#111827", minHeight: 120,
    },
    charCount: { fontSize: 11, color: "#9CA3AF", textAlign: "right", marginTop: 4 },

    kategoriGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    kategoriCard: {
        width: "30%", aspectRatio: 0.9,
        borderRadius: 16, borderWidth: 1, borderColor: "#D9D9D9",
        backgroundColor: "#fff",
        alignItems: "center", justifyContent: "center",
        padding: 8, gap: 8,
    },
    kategoriCardActive: { borderColor: "#73B956", backgroundColor: "#F7FFF2" },
    kategoriIcon: { width: 44, height: 44 },
    kategoriLabel: { fontSize: 10.5, fontWeight: "600", color: "#374151", textAlign: "center" },
    kategoriLabelActive: { color: "#2E5B1A" },

    uploadArea: {
        height: 160, borderRadius: 16,
        borderWidth: 2, borderStyle: "dashed", borderColor: "#D9D9D9",
        backgroundColor: "#fff", overflow: "hidden", marginBottom: 8,
    },
    uploadPlaceholder: { flex: 1, alignItems: "center", justifyContent: "center", gap: 6 },
    uploadPreview: { width: "100%", height: "100%" },
    uploadText: { fontSize: 13, fontWeight: "600", color: "#374151" },
    uploadSub: { fontSize: 11, color: "#9CA3AF" },
    hapusGambarBtn: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 10 },
    hapusGambarText: { fontSize: 12, color: "#EF4444", fontWeight: "600" },
    tipsBox: {
        flexDirection: "row", gap: 8,
        backgroundColor: "#F9F0C5", borderRadius: 12,
        padding: 12, alignItems: "flex-start",
    },
    tipsText: { flex: 1, fontSize: 12, color: "#A26B00", lineHeight: 17 },

    // Lokasi
    searchBar: {
        flexDirection: "row", alignItems: "center",
        backgroundColor: "#fff", borderRadius: 12,
        borderWidth: 1, borderColor: "#D9D9D9",
        paddingHorizontal: 12, height: 44,
        gap: 8, marginBottom: 10,
    },
    searchInput: { flex: 1, fontSize: 13, color: "#111827", paddingVertical: 0 },
    mapWrap: {
        height: 220, borderRadius: 16,
        overflow: "hidden", marginBottom: 10,
        borderWidth: 1, borderColor: "#E5E7EB",
    },
    mapLoading: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "#F5F5F5",
        alignItems: "center", justifyContent: "center",
    },
    lokasiResult: {
        flexDirection: "row", alignItems: "flex-start",
        gap: 8, backgroundColor: "#F0FAE8",
        borderRadius: 12, borderWidth: 1, borderColor: "#C5E8AF",
        padding: 12,
    },
    lokasiResultLabel: { fontSize: 12, fontWeight: "700", color: "#2E5B1A", marginBottom: 2 },
    lokasiResultText: { fontSize: 12, color: "#374151", lineHeight: 17 },
    ubahLokasi: { fontSize: 12, color: "#4A8F32", fontWeight: "700", marginTop: 4 },

    tipsCard: {
        marginHorizontal: 16, marginBottom: 12,
        backgroundColor: "#F7D9A8", borderRadius: 20, padding: 16,
    },
    tipsCardHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
    tipsCardTitle: { fontSize: 16, fontWeight: "800", color: "#111827" },
    tipItem: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginBottom: 8 },
    tipItemText: { flex: 1, fontSize: 13, color: "#6D5735", lineHeight: 18 },

    submitBtn: {
        flexDirection: "row", alignItems: "center", justifyContent: "center",
        gap: 10, marginHorizontal: 16, height: 60, borderRadius: 18,
        backgroundColor: "#4A8F32", elevation: 4,
        shadowColor: "#4A8F32", shadowOpacity: 0.3,
        shadowRadius: 6, shadowOffset: { width: 0, height: 3 },
    },
    submitBtnText: { fontSize: 17, fontWeight: "800", color: "#fff" },
});