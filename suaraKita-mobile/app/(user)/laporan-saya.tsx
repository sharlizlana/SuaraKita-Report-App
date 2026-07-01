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
    Alert,
    KeyboardAvoidingView,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { COLORS } from "@/constants/colors";
import { ambilLaporanSaya, hapusLaporan, perbaruiLaporan, ambilKategori, Laporan, Kategori, BASE_URL } from "../../lib/api";
import * as ImagePicker from "expo-image-picker";
import { WebView } from "react-native-webview";

// =====================
// CONFIG
// =====================
const KATEGORI_CONFIG: Record<string, { bg: string; text: string }> = {
    "Infrastruktur":          { bg: "#FFE3BA", text: "#E8722A" },
    "Keamanan & Ketertiban":  { bg: "#FFE8E8", text: "#E83A3A" },
    "Utilitas Publik":        { bg: "#FFFBE6", text: "#D4A017" },
    "Lingkungan":             { bg: "#DCFCE7", text: "#16A34A" },
    "Sosial & Masyarakat":    { bg: "#E3F2FD", text: "#2196F3" },
    "Lainnya":                { bg: "#F3E8FF", text: "#9C27B0" },
};

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
    menunggu:   { label: "Menunggu",   bg: "#DBEAFE", text: "#2563EB" },
    dikerjakan: { label: "Dikerjakan", bg: "#FEF9C3", text: "#D97706" },
    selesai:    { label: "Selesai",    bg: "#DCFCE7", text: "#16A34A" },
    ditolak:    { label: "Ditolak",    bg: "#FFE4E6", text: "#E11D48" },
};

const FILTER_SECTIONS = [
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
// LEAFLET HTML
// =====================
function getLeafletHTML(lat: number, lng: number): string {
    return `<!DOCTYPE html><html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>* { margin:0; padding:0; } html,body,#map { width:100%; height:100%; }</style>
</head>
<body><div id="map"></div>
<script>
var map = L.map('map').setView([${lat}, ${lng}], 16);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
var greenIcon = L.icon({
  iconUrl:'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl:'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize:[25,41],iconAnchor:[12,41],shadowSize:[41,41]
});
var marker = L.marker([${lat},${lng}],{draggable:true,icon:greenIcon}).addTo(map);
function rev(lat,lng){
  fetch('https://nominatim.openstreetmap.org/reverse?lat='+lat+'&lon='+lng+'&format=json')
    .then(function(r){return r.json();}).then(function(d){
      window.ReactNativeWebView.postMessage(JSON.stringify({lat:lat,lng:lng,address:d.display_name||lat+','+lng}));
    });
}
marker.on('dragend',function(e){var p=e.target.getLatLng();rev(p.lat,p.lng);});
map.on('click',function(e){marker.setLatLng(e.latlng);rev(e.latlng.lat,e.latlng.lng);});
</script></body></html>`;
}

// =====================
// FILTER MODAL
// =====================
function FilterModal({
    visible, onClose, status, setStatus, sortBy, setSortBy,
}: {
    visible: boolean; onClose: () => void;
    status: string; setStatus: (v: string) => void;
    sortBy: string; setSortBy: (v: string) => void;
}) {
    const getValue = (key: string) => key === "status" ? status : sortBy;
    const setValue = (key: string, val: string) => {
        if (key === "status") setStatus(val);
        else setSortBy(val);
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose} />
            <View style={styles.sheet}>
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
// CRUD MENU MODAL
// =====================
function CrudMenu({
    visible, onClose, onEdit, onHapus,
}: {
    visible: boolean; onClose: () => void;
    onEdit: () => void; onHapus: () => void;
}) {
    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose} />
            <View style={styles.crudMenu}>
                <TouchableOpacity style={styles.crudItem} onPress={onEdit}>
                    <Ionicons name="create-outline" size={18} color="#2563EB" />
                    <Text style={[styles.crudText, { color: "#2563EB" }]}>Edit Laporan</Text>
                </TouchableOpacity>
                <View style={styles.crudDivider} />
                <TouchableOpacity style={styles.crudItem} onPress={onHapus}>
                    <Ionicons name="trash-outline" size={18} color="#E11D48" />
                    <Text style={[styles.crudText, { color: "#E11D48" }]}>Hapus Laporan</Text>
                </TouchableOpacity>
            </View>
        </Modal>
    );
}

// =====================
// EDIT MODAL
// =====================
function EditModal({
    visible, onClose, item, onSaved, kategoriList,
}: {
    visible: boolean; onClose: () => void;
    item: Laporan | null; onSaved: () => void;
    kategoriList: Kategori[];
}) {
    const mapRef = React.useRef<any>(null);
    const [judul, setJudul]           = React.useState("");
    const [deskripsi, setDeskripsi]   = React.useState("");
    const [lokasi, setLokasi]         = React.useState("");
    const [selectedKat, setSelectedKat] = React.useState<number | null>(null);
    const [gambar, setGambar]         = React.useState<{ uri: string; fileName?: string; mimeType?: string } | null>(null);
    const [gambarUrl, setGambarUrl]   = React.useState<string | null>(null);
    const [saving, setSaving]         = React.useState(false);
    const [mapCoord, setMapCoord]     = React.useState({ latitude: -6.9175, longitude: 107.6191 });
    const [mapReady, setMapReady]     = React.useState(false);
    const [showKatPicker, setShowKatPicker] = React.useState(false);

    React.useEffect(() => {
        if (item) {
            setJudul(item.judul ?? "");
            setDeskripsi(item.deskripsi ?? "");
            setLokasi(item.lokasi ?? "");
            setSelectedKat(item.id_kategori ?? null);
            setGambar(null);
            setMapReady(false);
            const url = item.gambar ? (BASE_URL + "/uploads/" + item.gambar) : null;
            setGambarUrl(url);
        }
    }, [item]);

    const handlePickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") return;
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8, allowsEditing: true,
        });
        if (!result.canceled && result.assets[0]) {
            const asset = result.assets[0];
            setGambar({ uri: asset.uri, fileName: asset.fileName ?? "foto.jpg", mimeType: asset.mimeType ?? "image/jpeg" });
            setGambarUrl(asset.uri);
        }
    };

    const handleSave = async () => {
        if (!judul.trim() || !deskripsi.trim() || !lokasi.trim() || !selectedKat || !item) return;
        setSaving(true);
        try {
            const formData = new FormData();
            formData.append("id_kategori", String(selectedKat));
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
            await perbaruiLaporan(item.id_laporan, formData);
            onSaved();
            onClose();
        } catch (e: any) {
            Alert.alert("Gagal", e.message);
        } finally {
            setSaving(false);
        }
    };

    const selectedKatObj = kategoriList.find(k => k.id_kategori === selectedKat);

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={editStyles.container}>
                <TouchableOpacity style={editStyles.backdrop} activeOpacity={1} onPress={onClose} />
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                    style={editStyles.sheet}
                >
                    <View style={editStyles.handle} />

                    {/* Header */}
                    <View style={editStyles.header}>
                        <TouchableOpacity onPress={onClose} style={editStyles.backIconWrap}>
                            <Ionicons name="chevron-back" size={18} color="#fff" />
                        </TouchableOpacity>
                        <Text style={editStyles.headerTitle}>Edit Laporan</Text>
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 32 }}
                        keyboardShouldPersistTaps="handled"
                    >
                        {/* Judul */}
                        <View style={editStyles.field}>
                            <Text style={editStyles.label}>Judul Laporan</Text>
                            <TextInput
                                style={editStyles.input}
                                value={judul}
                                onChangeText={setJudul}
                                maxLength={100}
                                placeholder="Judul laporan..."
                                placeholderTextColor="#BBBBBB"
                            />
                            <Text style={editStyles.charCount}>{judul.length}/100</Text>
                        </View>

                        {/* Kategori */}
                        <View style={editStyles.field}>
                            <Text style={editStyles.label}>Kategori Laporan</Text>
                            <TouchableOpacity style={editStyles.select} onPress={() => setShowKatPicker(true)}>
                                <Text style={[editStyles.selectText, !selectedKatObj && { color: "#BBBBBB" }]}>
                                    {selectedKatObj?.nama_kategori ?? "Pilih kategori..."}
                                </Text>
                                <Ionicons name="chevron-down" size={16} color="#6B7280" />
                            </TouchableOpacity>
                        </View>

                        {/* Deskripsi */}
                        <View style={editStyles.field}>
                            <Text style={editStyles.label}>Deskripsi Laporan</Text>
                            <TextInput
                                style={editStyles.textarea}
                                value={deskripsi}
                                onChangeText={setDeskripsi}
                                multiline
                                numberOfLines={4}
                                maxLength={600}
                                placeholder="Deskripsi laporan..."
                                placeholderTextColor="#BBBBBB"
                                textAlignVertical="top"
                            />
                            <Text style={editStyles.charCount}>{deskripsi.length}/600</Text>
                        </View>

                        {/* Foto */}
                        <View style={editStyles.field}>
                            <Text style={editStyles.label}>Foto Laporan</Text>
                            <View style={editStyles.fotoContainer}>
                                {gambarUrl ? (
                                    <Image source={{ uri: gambarUrl }} style={editStyles.foto} resizeMode="cover" />
                                ) : (
                                    <View style={[editStyles.foto, editStyles.fotoEmpty]}>
                                        <Ionicons name="image-outline" size={32} color="#D1D5DB" />
                                    </View>
                                )}
                            </View>
                            <TouchableOpacity style={editStyles.gantiFotoBtn} onPress={handlePickImage}>
                                <Ionicons name="camera-outline" size={16} color="#16A34A" />
                                <Text style={editStyles.gantiFotoText}>Ganti Foto</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Lokasi */}
                        <View style={editStyles.field}>
                            <Text style={editStyles.label}>Lokasi Kejadian</Text>
                            <TextInput
                                style={editStyles.input}
                                value={lokasi}
                                onChangeText={setLokasi}
                                placeholder="Alamat lokasi..."
                                placeholderTextColor="#BBBBBB"
                            />
                        </View>

                        {/* Map */}
                        <View style={editStyles.mapWrap}>
                            <WebView
                                ref={mapRef}
                                originWhitelist={["*"]}
                                source={{ html: getLeafletHTML(mapCoord.latitude, mapCoord.longitude) }}
                                style={{ flex: 1 }}
                                javaScriptEnabled
                                onLoad={() => setMapReady(true)}
                                scrollEnabled={false}
                                onMessage={(e) => {
                                    try {
                                        const parsed = JSON.parse(e.nativeEvent.data);
                                        setMapCoord({ latitude: parsed.lat, longitude: parsed.lng });
                                        if (parsed.address) setLokasi(parsed.address);
                                    } catch {}
                                }}
                            />
                            {!mapReady && (
                                <View style={editStyles.mapLoading}>
                                    <ActivityIndicator color="#16A34A" />
                                </View>
                            )}
                        </View>

                        {/* Submit */}
                        <TouchableOpacity
                            style={[editStyles.saveBtn, saving && { opacity: 0.7 }]}
                            onPress={handleSave}
                            disabled={saving}
                        >
                            {saving
                                ? <ActivityIndicator color="#fff" />
                                : <Ionicons name="send" size={16} color="#fff" />
                            }
                            <Text style={editStyles.saveBtnText}>
                                {saving ? "Menyimpan..." : "Simpan Perubahan"}
                            </Text>
                        </TouchableOpacity>
                    </ScrollView>

                    {/* Kategori Picker */}
                    <Modal visible={showKatPicker} transparent animationType="slide" onRequestClose={() => setShowKatPicker(false)}>
                        <TouchableOpacity style={editStyles.pickerOverlay} activeOpacity={1} onPress={() => setShowKatPicker(false)} />
                        <View style={editStyles.pickerSheet}>
                            <View style={editStyles.handle} />
                            <Text style={editStyles.pickerTitle}>Pilih Kategori</Text>
                            {kategoriList.map(k => (
                                <TouchableOpacity
                                    key={k.id_kategori}
                                    style={[editStyles.pickerItem, selectedKat === k.id_kategori && editStyles.pickerItemActive]}
                                    onPress={() => { setSelectedKat(k.id_kategori); setShowKatPicker(false); }}
                                >
                                    <Text style={[editStyles.pickerItemText, selectedKat === k.id_kategori && { color: "#16A34A", fontWeight: "700" }]}>
                                        {k.nama_kategori}
                                    </Text>
                                    {selectedKat === k.id_kategori && <Ionicons name="checkmark" size={16} color="#16A34A" />}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </Modal>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}

const editStyles = StyleSheet.create({
    container: { flex: 1, justifyContent: "flex-end" },
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.4)" },
    sheet: {
        backgroundColor: "#F5F5F5",
        borderTopLeftRadius: 24, borderTopRightRadius: 24,
        maxHeight: "90%", paddingHorizontal: 16,
    },
    handle: {
        width: 40, height: 4, borderRadius: 2,
        backgroundColor: "#E5E7EB",
        alignSelf: "center", marginTop: 10, marginBottom: 4,
    },
    header: {
        flexDirection: "row", alignItems: "center",
        gap: 10, paddingVertical: 14,
        borderBottomWidth: 1, borderBottomColor: "#E5E7EB",
        marginBottom: 12,
    },
    backIconWrap: {
        width: 30, height: 30, borderRadius: 15,
        backgroundColor: "#16A34A",
        alignItems: "center", justifyContent: "center",
    },
    headerTitle: { fontSize: 18, fontWeight: "800", color: "#111827" },
    field: { marginBottom: 14 },
    label: { fontSize: 13, fontWeight: "700", color: "#111827", marginBottom: 6 },
    input: {
        backgroundColor: "#fff", borderRadius: 12,
        borderWidth: 1, borderColor: "#D9D9D9",
        paddingHorizontal: 14, height: 48,
        fontSize: 13, color: "#111827",
    },
    textarea: {
        backgroundColor: "#fff", borderRadius: 12,
        borderWidth: 1, borderColor: "#D9D9D9",
        padding: 14, fontSize: 13, color: "#111827", minHeight: 100,
    },
    charCount: { fontSize: 11, color: "#9CA3AF", textAlign: "right", marginTop: 4 },
    select: {
        flexDirection: "row", alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#fff", borderRadius: 12,
        borderWidth: 1, borderColor: "#D9D9D9",
        paddingHorizontal: 14, height: 48,
    },
    selectText: { fontSize: 13, color: "#111827" },
    fotoContainer: { borderRadius: 12, overflow: "hidden", marginBottom: 8 },
    foto: { width: "100%", height: 180 },
    fotoEmpty: { backgroundColor: "#F3F4F6", alignItems: "center", justifyContent: "center" },
    gantiFotoBtn: {
        flexDirection: "row", alignItems: "center",
        justifyContent: "center", gap: 6,
        backgroundColor: "#fff", borderRadius: 12,
        borderWidth: 1, borderColor: "#16A34A", paddingVertical: 10,
    },
    gantiFotoText: { fontSize: 13, fontWeight: "700", color: "#16A34A" },
    mapWrap: {
        height: 180, borderRadius: 12, overflow: "hidden",
        borderWidth: 1, borderColor: "#E5E7EB", marginBottom: 16,
    },
    mapLoading: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "#F5F5F5", alignItems: "center", justifyContent: "center",
    },
    saveBtn: {
        flexDirection: "row", alignItems: "center",
        justifyContent: "center", gap: 8,
        backgroundColor: "#16A34A", borderRadius: 16,
        height: 56, elevation: 3,
        shadowColor: "#16A34A", shadowOpacity: 0.3,
        shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
    },
    saveBtnText: { fontSize: 15, fontWeight: "800", color: "#fff" },
    pickerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.4)" },
    pickerSheet: {
        position: "absolute", bottom: 0, left: 0, right: 0,
        backgroundColor: "#fff",
        borderTopLeftRadius: 24, borderTopRightRadius: 24,
        paddingHorizontal: 20, paddingBottom: 32,
    },
    pickerTitle: { fontSize: 16, fontWeight: "800", color: "#111827", marginBottom: 12, marginTop: 8 },
    pickerItem: {
        flexDirection: "row", alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 14,
        borderBottomWidth: 1, borderBottomColor: "#F3F4F6",
    },
    pickerItemActive: { backgroundColor: "#F7FFF2" },
    pickerItemText: { fontSize: 14, color: "#374151" },
});

// =====================
// LAPORAN CARD
// =====================
function LaporanCard({
    item, onPress, onEdit, onHapus,
}: {
    item: Laporan; onPress: () => void; onEdit: () => void; onHapus: () => void;
}) {
    const [showMenu, setShowMenu] = useState(false);
    const statusKey = item.status?.toLowerCase() ?? "";
    const statusCfg = STATUS_CONFIG[statusKey] ?? { label: item.status, bg: "#F3F4F6", text: "#6B7280" };
    const kat = item.nama_kategori ?? "—";
    const katCfg = KATEGORI_CONFIG[kat] ?? { bg: "#F3F4F6", text: "#6B7280" };
    const gambarUrl = item.gambar ? (BASE_URL + "/uploads/" + item.gambar) : null;
    const avatarUrl = item.foto_profile ? (BASE_URL + "/uploads/" + item.foto_profile) : null;
    const tanggal = item.created_at
        ? new Date(item.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) +
          ", " + new Date(item.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
        : "—";

    return (
        <>
            <TouchableOpacity style={styles.card} activeOpacity={0.88} onPress={onPress}>
                {gambarUrl ? (
                    <Image source={{ uri: gambarUrl }} style={styles.cardImage} resizeMode="cover" />
                ) : (
                    <View style={[styles.cardImage, styles.cardImageEmpty]}>
                        <Ionicons name="image-outline" size={28} color="#D1D5DB" />
                    </View>
                )}
                <View style={styles.cardBody}>
                    <View style={styles.cardTopRow}>
                        <View style={styles.cardUserRow}>
                            {avatarUrl ? (
                                <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                            ) : (
                                <View style={styles.avatarFallback}>
                                    <Ionicons name="person" size={9} color="#fff" />
                                </View>
                            )}
                            <Text style={styles.cardUsername} numberOfLines={1}>{item.username ?? "—"}</Text>
                            <Text style={styles.cardDot}>•</Text>
                            <Ionicons name="chatbubble-outline" size={11} color="#9CA3AF" />
                            <Text style={styles.cardCommentCount}>{item.jumlah_komentar ?? 0}</Text>
                        </View>
                        <View style={styles.cardTopRight}>
                            <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
                                <Text style={[styles.statusText, { color: statusCfg.text }]}>{statusCfg.label}</Text>
                            </View>
                            <TouchableOpacity
                                style={styles.menuDotBtn}
                                onPress={() => setShowMenu(true)}
                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            >
                                <Ionicons name="ellipsis-vertical" size={14} color="#9CA3AF" />
                            </TouchableOpacity>
                        </View>
                    </View>
                    <Text style={styles.cardTitle} numberOfLines={2}>{item.judul}</Text>
                    <View style={styles.cardLocRow}>
                        <Ionicons name="location-outline" size={11} color="#6B7280" />
                        <Text style={styles.cardLokasi} numberOfLines={1}>{item.lokasi ?? "—"}</Text>
                        <View style={[styles.katBadge, { backgroundColor: katCfg.bg }]}>
                            <Text style={[styles.katText, { color: katCfg.text }]}>{kat}</Text>
                        </View>
                    </View>
                    <Text style={styles.cardDesc} numberOfLines={1}>{item.deskripsi ?? "—"}</Text>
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
            <CrudMenu
                visible={showMenu}
                onClose={() => setShowMenu(false)}
                onEdit={() => { setShowMenu(false); onEdit(); }}
                onHapus={() => { setShowMenu(false); onHapus(); }}
            />
        </>
    );
}

// =====================
// MAIN PAGE
// =====================
export default function LaporanSayaPage() {
    const router = useRouter();
    const navigation = useNavigation();

    const [laporan, setLaporan]           = useState<Laporan[]>([]);
    const [loading, setLoading]           = useState(true);
    const [refreshing, setRefreshing]     = useState(false);
    const [search, setSearch]             = useState("");
    const [status, setStatus]             = useState("Semua Status");
    const [sortBy, setSortBy]             = useState("Terbaru");
    const [showFilter, setShowFilter]     = useState(false);
    const [editItem, setEditItem]         = useState<Laporan | null>(null);
    const [showEdit, setShowEdit]         = useState(false);
    const [hapusItem, setHapusItem]       = useState<Laporan | null>(null);
    const [showHapus, setShowHapus]       = useState(false);
    const [kategoriList, setKategoriList] = useState<Kategori[]>([]);

    const fetchData = useCallback(async () => {
        try {
            const [res, katRes] = await Promise.all([ambilLaporanSaya(), ambilKategori()]);
            setKategoriList(Array.isArray(katRes) ? katRes : katRes.data ?? []);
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
            const matchSearch = !q ||
                item.judul?.toLowerCase().includes(q) ||
                item.deskripsi?.toLowerCase().includes(q) ||
                item.lokasi?.toLowerCase().includes(q);
            const matchStatus = status === "Semua Status" || item.status?.toLowerCase() === status.toLowerCase();
            return matchSearch && matchStatus;
        });
        return [...list].sort((a, b) => {
            const da = new Date(a.created_at ?? "").getTime();
            const db = new Date(b.created_at ?? "").getTime();
            return sortBy === "Terbaru" ? db - da : da - db;
        });
    }, [laporan, search, status, sortBy]);

    const hasActiveFilter = status !== "Semua Status" || sortBy !== "Terbaru";
    const onRefresh = () => { setRefreshing(true); fetchData(); };

    const handleHapus = (item: Laporan) => {
        setHapusItem(item);
        setShowHapus(true);
    };

    const konfirmasiHapus = async () => {
        if (!hapusItem) return;
        try {
            await hapusLaporan(hapusItem.id_laporan);
            setShowHapus(false);
            setHapusItem(null);
            fetchData();
        } catch (e: any) {
            Alert.alert("Gagal", e.message);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>Laporan Saya</Text>
                <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
                    <Ionicons name="menu" size={28} color={COLORS.secondary} />
                </TouchableOpacity>
            </View>

            {/* MODAL HAPUS */}
            <Modal visible={showHapus} transparent animationType="fade" onRequestClose={() => setShowHapus(false)}>
                <View style={hapusModal.overlay}>
                    <View style={hapusModal.box}>
                        <View style={hapusModal.iconWrap}>
                            <Ionicons name="trash-outline" size={28} color="#FF3B30" />
                        </View>
                        <Text style={hapusModal.title}>Hapus Laporan</Text>
                        <Text style={hapusModal.desc}>
                            Apakah kamu yakin ingin menghapus laporan{" "}
                            <Text style={{ fontWeight: "700", color: "#111" }}>"{hapusItem?.judul}"</Text>?
                            {" "}Tindakan ini tidak dapat dibatalkan.
                        </Text>
                        <View style={hapusModal.infoBox}>
                            <Ionicons name="warning-outline" size={16} color="#FF3B30" style={{ marginTop: 2 }} />
                            <Text style={hapusModal.infoText}>
                                Laporan yang dihapus akan <Text style={{ fontWeight: "700" }}>terhapus secara permanen</Text> dari sistem.
                            </Text>
                        </View>
                        <View style={hapusModal.btnRow}>
                            <TouchableOpacity style={hapusModal.btnCancel} onPress={() => setShowHapus(false)}>
                                <Text style={hapusModal.btnCancelText}>Batal</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={hapusModal.btnConfirm} onPress={konfirmasiHapus}>
                                <Text style={hapusModal.btnConfirmText}>Ya, Hapus</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <EditModal
                visible={showEdit}
                onClose={() => setShowEdit(false)}
                item={editItem}
                onSaved={fetchData}
                kategoriList={kategoriList}
            />
            <FilterModal
                visible={showFilter}
                onClose={() => setShowFilter(false)}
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
                        <View style={styles.toolbar}>
                            <TouchableOpacity
                                style={[styles.filterBtn, hasActiveFilter && styles.filterBtnActive]}
                                onPress={() => setShowFilter(true)}
                            >
                                <Ionicons name="filter" size={16} color="#fff" />
                                {hasActiveFilter && <View style={styles.filterDot} />}
                            </TouchableOpacity>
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
                            <TouchableOpacity style={styles.addBtn} onPress={() => router.push("/(user)/buat-laporan")}>
                                <Ionicons name="add" size={20} color="#fff" />
                            </TouchableOpacity>
                        </View>

                        {hasActiveFilter && (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.activeChipsRow}>
                                {status !== "Semua Status" && (
                                    <TouchableOpacity style={styles.activeChip} onPress={() => setStatus("Semua Status")}>
                                        <Text style={styles.activeChipText}>{status}</Text>
                                        <Ionicons name="close" size={11} color="#16A34A" />
                                    </TouchableOpacity>
                                )}
                                {sortBy !== "Terbaru" && (
                                    <TouchableOpacity style={styles.activeChip} onPress={() => setSortBy("Terbaru")}>
                                        <Text style={styles.activeChipText}>{sortBy}</Text>
                                        <Ionicons name="close" size={11} color="#16A34A" />
                                    </TouchableOpacity>
                                )}
                            </ScrollView>
                        )}

                        {!loading && (
                            <Text style={styles.countText}>{filtered.length} laporan ditemukan</Text>
                        )}

                        {loading && (
                            <View>
                                {[1, 2, 3].map((i) => (
                                    <View key={i} style={[styles.card, { opacity: 0.5 }]}>
                                        <View style={[styles.cardImage, { backgroundColor: "#E5E7EB" }]} />
                                        <View style={[styles.cardBody, { gap: 8 }]}>
                                            {[80, 60, 90, 50, 70].map((w, j) => (
                                                <View key={j} style={{ height: 11, width: (w + "%") as any, backgroundColor: "#E5E7EB", borderRadius: 6 }} />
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
                        onPress={() => router.push(("/laporan/" + item.id_laporan) as any)}
                        onEdit={() => { setEditItem(item); setShowEdit(true); }}
                        onHapus={() => handleHapus(item)}
                    />
                )}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyBox}>
                            <Ionicons name="document-outline" size={44} color="#D1D5DB" />
                            <Text style={styles.emptyTitle}>Belum ada laporan</Text>
                            <Text style={styles.emptyDesc}>Kamu belum membuat laporan apapun.</Text>
                            <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push("/(user)/buat-laporan")}>
                                <Ionicons name="add" size={16} color="#fff" />
                                <Text style={styles.emptyBtnText}>Buat Laporan</Text>
                            </TouchableOpacity>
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
    container: { flex: 1, backgroundColor: "#F5F5F5" },
    header: {
        flexDirection: "row", alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingTop: Platform.OS === "ios" ? 56 : 44,
        paddingBottom: 12, backgroundColor: "#F5F5F5",
    },
    headerTitle: { fontSize: 22, fontWeight: "800", color: "#111827", letterSpacing: -0.4 },
    listContent: { paddingBottom: 40 },
    toolbar: {
        flexDirection: "row", alignItems: "center",
        paddingHorizontal: 16, gap: 8, marginBottom: 8, marginTop: 4,
    },
    filterBtn: {
        width: 42, height: 42, borderRadius: 12,
        backgroundColor: "#F97316", alignItems: "center", justifyContent: "center",
        elevation: 3, shadowColor: "#F97316", shadowOpacity: 0.3,
        shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
    },
    filterBtnActive: { backgroundColor: "#EA580C" },
    filterDot: {
        position: "absolute", top: 7, right: 7,
        width: 7, height: 7, borderRadius: 4,
        backgroundColor: "#FEF08A", borderWidth: 1, borderColor: "#EA580C",
    },
    searchBox: {
        flex: 1, flexDirection: "row", alignItems: "center",
        backgroundColor: "#fff", borderRadius: 12,
        borderWidth: 1, borderColor: "#E5E7EB",
        paddingHorizontal: 12, height: 42, gap: 7,
    },
    searchInput: { flex: 1, fontSize: 13, color: "#111827", paddingVertical: 0 },
    addBtn: {
        width: 42, height: 42, borderRadius: 12,
        backgroundColor: "#16A34A", alignItems: "center", justifyContent: "center",
        elevation: 3, shadowColor: "#16A34A", shadowOpacity: 0.3,
        shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
    },
    activeChipsRow: { paddingHorizontal: 16, gap: 6, marginBottom: 6 },
    activeChip: {
        flexDirection: "row", alignItems: "center",
        backgroundColor: "#DCFCE7", borderRadius: 20,
        paddingHorizontal: 10, paddingVertical: 5,
        gap: 4, borderWidth: 1, borderColor: "#BBF7D0",
    },
    activeChipText: { fontSize: 11, color: "#16A34A", fontWeight: "600" },
    countText: { paddingHorizontal: 16, marginBottom: 8, fontSize: 12, color: "#9CA3AF" },
    card: {
        flexDirection: "row", backgroundColor: "#fff",
        marginHorizontal: 16, marginBottom: 10,
        borderRadius: 16, overflow: "visible",
        elevation: 2, shadowColor: "#000", shadowOpacity: 0.06,
        shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
        padding: 10, gap: 10, alignItems: "flex-start",
    },
    cardImage: { width: 105, height: 125, borderRadius: 12, flexShrink: 0 },
    cardImageEmpty: {
        width: 105, height: 105, borderRadius: 12,
        backgroundColor: "#F3F4F6", alignItems: "center", justifyContent: "center",
    },
    cardBody: { flex: 1, gap: 4 },
    cardTopRow: {
        flexDirection: "row", alignItems: "center",
        justifyContent: "space-between", marginBottom: 2,
    },
    cardUserRow: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1, minWidth: 0 },
    cardTopRight: { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 0 },
    avatar: { width: 20, height: 20, borderRadius: 10 },
    avatarFallback: {
        width: 20, height: 20, borderRadius: 10,
        backgroundColor: "#16A34A", alignItems: "center", justifyContent: "center",
    },
    cardUsername: { fontSize: 11, color: "#6B7280", fontWeight: "500", maxWidth: 55 },
    cardDot: { color: "#D1D5DB", fontSize: 11 },
    cardCommentCount: { fontSize: 11, color: "#9CA3AF" },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
    statusText: { fontSize: 8, fontWeight: "700" },
    menuDotBtn: { padding: 2 },
    cardTitle: { fontSize: 12, fontWeight: "800", color: "#111827", lineHeight: 16, marginBottom: 2 },
    cardLocRow: { flexDirection: "row", alignItems: "center", gap: 3, flexWrap: "wrap", marginBottom: 3 },
    cardLokasi: { fontSize: 9, color: "#6B7280", flex: 1, minWidth: 0 },
    katBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 20, flexShrink: 0 },
    katText: { fontSize: 8, fontWeight: "600" },
    cardDesc: { fontSize: 9, color: "#6B7280", lineHeight: 12 },
    cardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    lihatBtn: { flexDirection: "row", alignItems: "center", gap: 2 },
    lihatText: { fontSize: 9, color: "#16A34A", fontWeight: "700" },
    dateRow: { flexDirection: "row", alignItems: "center", gap: 3 },
    dateText: { fontSize: 8, color: "#9CA3AF" },
    emptyBox: {
        alignItems: "center", marginHorizontal: 16,
        padding: 40, backgroundColor: "#fff",
        borderRadius: 16, borderWidth: 1, borderColor: "#E5E7EB", gap: 8,
    },
    emptyTitle: { fontSize: 16, fontWeight: "700", color: "#374151", marginTop: 6 },
    emptyDesc: { fontSize: 12, color: "#9CA3AF", textAlign: "center" },
    emptyBtn: {
        flexDirection: "row", alignItems: "center", gap: 6,
        backgroundColor: "#16A34A", borderRadius: 12,
        paddingHorizontal: 20, paddingVertical: 10, marginTop: 8,
    },
    emptyBtnText: { fontSize: 13, fontWeight: "700", color: "#fff" },
    overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.4)" },
    sheet: {
        position: "absolute", bottom: 0, left: 0, right: 0,
        backgroundColor: "#fff",
        borderTopLeftRadius: 24, borderTopRightRadius: 24,
        paddingHorizontal: 20,
        paddingBottom: Platform.OS === "ios" ? 40 : 28,
        maxHeight: "80%",
    },
    sheetHandle: {
        width: 40, height: 4, borderRadius: 2,
        backgroundColor: "#E5E7EB",
        alignSelf: "center", marginTop: 10, marginBottom: 4,
    },
    sheetHeader: {
        flexDirection: "row", alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 14,
        borderBottomWidth: 1, borderBottomColor: "#F3F4F6", marginBottom: 4,
    },
    sheetTitle: { fontSize: 16, fontWeight: "800", color: "#111827" },
    filterSection: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F9FAFB" },
    filterSectionTitle: {
        fontSize: 12, fontWeight: "700", color: "#6B7280",
        textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10,
    },
    chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
        paddingHorizontal: 14, paddingVertical: 7,
        borderRadius: 20, backgroundColor: "#F3F4F6",
        borderWidth: 1, borderColor: "#E5E7EB",
    },
    chipActive: { backgroundColor: "#DCFCE7", borderColor: "#16A34A" },
    chipText: { fontSize: 12, color: "#6B7280", fontWeight: "500" },
    chipTextActive: { color: "#16A34A", fontWeight: "700" },
    applyBtn: {
        marginTop: 16, backgroundColor: "#16A34A",
        borderRadius: 14, paddingVertical: 14, alignItems: "center",
        elevation: 2, shadowColor: "#16A34A", shadowOpacity: 0.25,
        shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
    },
    applyBtnText: { fontSize: 14, fontWeight: "800", color: "#fff", letterSpacing: 0.2 },
    crudMenu: {
        position: "absolute", right: 16, top: "40%",
        backgroundColor: "#fff", borderRadius: 14,
        paddingVertical: 4, width: 180,
        elevation: 8, shadowColor: "#000", shadowOpacity: 0.15,
        shadowRadius: 8, shadowOffset: { width: 0, height: 4 },
        borderWidth: 1, borderColor: "#F3F4F6",
    },
    crudItem: {
        flexDirection: "row", alignItems: "center",
        gap: 10, paddingHorizontal: 16, paddingVertical: 14,
    },
    crudText: { fontSize: 14, fontWeight: "600" },
    crudDivider: { height: 1, backgroundColor: "#F3F4F6", marginHorizontal: 12 },
});

const hapusModal = StyleSheet.create({
    overlay: {
        flex: 1, backgroundColor: "rgba(0,0,0,0.4)",
        alignItems: "center", justifyContent: "center", paddingHorizontal: 24,
    },
    box: {
        backgroundColor: "#fff", borderRadius: 24,
        padding: 28, width: "100%",
        elevation: 10, shadowColor: "#000",
        shadowOpacity: 0.15, shadowRadius: 20,
        shadowOffset: { width: 0, height: 8 },
    },
    iconWrap: {
        width: 64, height: 64, borderRadius: 32,
        backgroundColor: "#FFF0F0",
        alignItems: "center", justifyContent: "center",
        alignSelf: "center", marginBottom: 16,
    },
    title: { fontSize: 20, fontWeight: "700", color: "#111827", textAlign: "center", marginBottom: 8 },
    desc: { fontSize: 14, color: "#707070", textAlign: "center", marginBottom: 16, lineHeight: 20 },
    infoBox: {
        flexDirection: "row", alignItems: "flex-start",
        gap: 8, backgroundColor: "#FFF5F5",
        borderWidth: 1, borderColor: "#FFCDD2",
        borderRadius: 14, padding: 12, marginBottom: 24,
    },
    infoText: { flex: 1, fontSize: 12, color: "#C62828", lineHeight: 18 },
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