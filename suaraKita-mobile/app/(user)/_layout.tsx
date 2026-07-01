import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Drawer } from "expo-router/drawer";
import { View, Text, TouchableOpacity, Image, StyleSheet, Modal } from "react-native";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import { useRouter, usePathname } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { ambilUnreadNotifikasi } from "@/lib/api";

const menus = [
    { title: "Beranda",      icon: require("@/assets/images/home.png"),         route: "/home" },
    { title: "Laporan Saya", icon: require("@/assets/images/form.png"),         route: "/laporan-saya" },
    { title: "Buat Laporan", icon: require("@/assets/images/add.png"),          route: "/buat-laporan" },
    { title: "Notifikasi",   icon: require("@/assets/images/notification.png"), route: "/notifikasi" },
    { title: "Profil",       icon: require("@/assets/images/user.png"),         route: "/profil" },
];

function CustomDrawer(props: any) {
    const router   = useRouter();
    const pathname = usePathname();
    const [unread, setUnread]         = useState(0);
    const [showLogout, setShowLogout] = useState(false);

    useEffect(() => {
        const fetchUnread = async () => {
            try {
                const res = await ambilUnreadNotifikasi();
                setUnread(res.total_unread ?? 0);
            } catch (_) {}
        };
        fetchUnread();
        const interval = setInterval(fetchUnread, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleLogout = async () => {
        await AsyncStorage.removeItem("token");
        setShowLogout(false);
        router.replace("/(auth)/login");
    };

    return (
        <View style={{ flex: 1, backgroundColor: "#326C20" }}>
            {/* LOGO */}
            <View style={styles.logoContainer}>
                <Image
                    source={require("@/assets/images/logowhite.png")}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </View>

            {/* MENU */}
            <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 16, paddingRight: 0 }}>
                <View style={{ paddingRight: 0 }}>
                    {menus.map((menu, index) => {
                        const isActive = pathname.includes(menu.route);
                        const isNotif  = menu.route === "/notifikasi";
                        return (
                            <TouchableOpacity
                                key={index}
                                onPress={() => router.push(menu.route as any)}
                                style={[styles.menuItem, isActive && styles.menuItemActive]}
                            >
                                <Image source={menu.icon} style={styles.menuIcon} resizeMode="contain" />
                                <Text style={styles.menuText}>{menu.title}</Text>
                                {isNotif && unread > 0 && (
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>
                                            {unread > 99 ? "99+" : unread}
                                        </Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    })}

                    {/* KELUAR — buka modal */}
                    <TouchableOpacity onPress={() => setShowLogout(true)} style={styles.menuItem}>
                        <Image
                            source={require("@/assets/images/exit.png")}
                            style={styles.menuIcon}
                            resizeMode="contain"
                        />
                        <Text style={styles.menuText}>Keluar</Text>
                    </TouchableOpacity>
                </View>
            </DrawerContentScrollView>

            {/* MODAL LOGOUT */}
            <Modal visible={showLogout} transparent animationType="fade" onRequestClose={() => setShowLogout(false)}>
                <View style={logoutModal.overlay}>
                    <View style={logoutModal.box}>
                        {/* Icon */}
                        <View style={logoutModal.iconWrap}>
                            <Ionicons name="log-out-outline" size={28} color="#FF3B30" />
                        </View>

                        {/* Title */}
                        <Text style={logoutModal.title}>Keluar Akun</Text>
                        <Text style={logoutModal.desc}>
                            Apakah kamu yakin ingin keluar dari akun ini?
                        </Text>

                        {/* Info box */}
                        <View style={logoutModal.infoBox}>
                            <Ionicons name="warning-outline" size={16} color="#FF3B30" style={{ marginTop: 2 }} />
                            <Text style={logoutModal.infoText}>
                                Kamu perlu{" "}
                                <Text style={{ fontWeight: "700" }}>login kembali</Text>
                                {" "}untuk mengakses aplikasi setelah keluar.
                            </Text>
                        </View>

                        {/* Buttons */}
                        <View style={logoutModal.btnRow}>
                            <TouchableOpacity
                                style={logoutModal.btnCancel}
                                onPress={() => setShowLogout(false)}
                            >
                                <Text style={logoutModal.btnCancelText}>Batal</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={logoutModal.btnConfirm}
                                onPress={handleLogout}
                            >
                                <Text style={logoutModal.btnConfirmText}>Ya, Keluar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

export default function UserLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <Drawer
                drawerContent={(props) => <CustomDrawer {...props} />}
                screenOptions={{
                    headerShown: false,
                    drawerStyle: { width: 270 },
                }}
            >
                <Drawer.Screen name="home" />
                <Drawer.Screen name="laporan-saya" />
                <Drawer.Screen name="buat-laporan" />
                <Drawer.Screen name="notifikasi" />
                <Drawer.Screen name="profil" />
            </Drawer>
        </GestureHandlerRootView>
    );
}

// =====================
// STYLES
// =====================
const styles = StyleSheet.create({
    logoContainer: {
        paddingTop: 60,
        paddingHorizontal: 28,
        paddingBottom: 24,
    },
    logo: { width: 160, height: 42 },
    menuItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 20,
        paddingVertical: 13,
        paddingLeft: 24,
        paddingRight: 16,
        marginBottom: 8,
    },
    menuItemActive: {
        backgroundColor: "#4B8B3B",
        borderTopLeftRadius: 50,
        borderBottomLeftRadius: 50,
        marginRight: 0,
    },
    menuIcon: { width: 22, height: 22, tintColor: "white" },
    menuText: {
        color: "white",
        fontSize: 16,
        fontWeight: "600",
        flex: 1,
        fontFamily: "Poppins_600SemiBold",
    },
    badge: {
        width: 20, height: 20, borderRadius: 10,
        backgroundColor: "#FF3B30",
        justifyContent: "center", alignItems: "center",
    },
    badgeText: { color: "white", fontSize: 10, fontWeight: "700" },
});

const logoutModal = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
    },
    box: {
        backgroundColor: "#fff",
        borderRadius: 24,
        padding: 28,
        width: "100%",
        elevation: 10,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 8 },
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