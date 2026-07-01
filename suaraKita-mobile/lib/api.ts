import AsyncStorage from "@react-native-async-storage/async-storage";

export const BASE_URL = "http://10.55.180.237:5000";

// =====================
// TYPES
// =====================
export interface User {
    id: number;
    username: string;
    email: string;
    role: string;
    foto_profile?: string;
    is_verified?: string;
}

export interface Laporan {
    id_laporan: number;
    id_users: number;
    id_kategori: number;
    judul: string;
    deskripsi: string;
    gambar?: string;
    lokasi: string;
    status: string;
    created_at: string;
    username?: string;
    nama_kategori?: string;
    jumlah_komentar?: number;
    foto_profile?: string;
}

export interface Komentar {
    id_komentar: number;
    id_users: number;
    id_laporan: number;
    isi_komentar: string;
    tanggal: string;
    username?: string;
    role?: string;
    id_parent?: number | null;
    replies?: Komentar[];
}

export interface Notifikasi {
    id_notifikasi: number;
    id_users: number;
    id_laporan?: number | null;
    pesan: string;
    tipe: string;
    status?: string | null;
    is_read: boolean;
    tanggal: string;
    created_at?: string;
    judul_laporan?: string;
    username?: string;
}

export interface Kategori {
    id_kategori: number;
    nama_kategori: string;
    deskripsi: string;
    contoh_masalah: string;
}

export interface StatistikSaya {
    total: number;
    menunggu: number;
    diproses: number;
    selesai: number;
    ditolak: number;
}

export interface LoginResponse {
    message: string;
    token: string;
}

export interface FotoUpload {
    uri: string;
    fileName?: string;
    mimeType?: string;
}

// =====================
// TOKEN
// =====================
export async function ambilToken(): Promise<string | null> {
    return await AsyncStorage.getItem("token");
}

export async function simpanToken(token: string): Promise<void> {
    await AsyncStorage.setItem("token", token);
}

export async function hapusToken(): Promise<void> {
    await AsyncStorage.removeItem("token");
}

// =====================
// AUTH
// =====================
export async function masukPengguna(formData: {
    email: string;
    password: string;
}): Promise<LoginResponse> {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Login gagal");
    return data;
}

// =====================
// PROFIL
// =====================
export async function ambilProfil(): Promise<{ data: User }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/users/profile`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal mengambil profil.");
    return data;
}

export async function perbaruiProfil({
    username,
    email,
    password,
    foto,
}: {
    username?: string;
    email?: string;
    password?: string;
    foto?: FotoUpload;
}): Promise<{ message: string }> {
    const token = await ambilToken();
    const formData = new FormData();
    if (username) formData.append("username", username);
    if (email) formData.append("email", email);
    if (password) formData.append("password", password);
    if (foto) {
        formData.append("foto_profile", {
            uri: foto.uri,
            name: foto.fileName ?? "foto.jpg",
            type: foto.mimeType ?? "image/jpeg",
        } as any);
    }
    const res = await fetch(`${BASE_URL}/api/users/profile`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal memperbarui profil.");
    return data;
}

// =====================
// LAPORAN
// =====================
export async function ambilSemuaLaporan(): Promise<{ data: Laporan[] }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/laporan`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal mengambil laporan.");
    return data;
}

export async function ambilLaporanSaya(): Promise<{ data: Laporan[] }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/laporan/saya`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal mengambil laporan.");
    return data;
}

export async function ambilDetailLaporan(id: number | string): Promise<{ data: Laporan }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/laporan/${id}`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal mengambil detail laporan.");
    return data;
}

export async function buatLaporan(formData: FormData): Promise<{ message: string; id: number }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/laporan`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal membuat laporan.");
    return data;
}

export async function perbaruiLaporan(id: number | string, formData: FormData): Promise<{ message: string }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/laporan/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal memperbarui laporan.");
    return data;
}

export async function hapusLaporan(id: number | string): Promise<{ message: string }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/laporan/${id}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal menghapus laporan.");
    return data;
}

// =====================
// KOMENTAR
// =====================
export async function ambilKomentar(id_laporan: number | string): Promise<{ data: Komentar[] }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/komentar/${id_laporan}`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal mengambil komentar.");
    return data;
}

export async function buatKomentar(
    id_laporan: number | string,
    isi_komentar: string,
    id_parent: number | null = null
): Promise<{ message: string; id: number }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/komentar/${id_laporan}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isi_komentar, id_parent }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal mengirim komentar.");
    return data;
}

export async function hapusKomentar(id_komentar: number | string): Promise<{ message: string }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/komentar/${id_komentar}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal menghapus komentar.");
    return data;
}

// =====================
// NOTIFIKASI
// =====================
export async function ambilNotifikasi(): Promise<{ data: Notifikasi[] }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/notifikasi`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal mengambil notifikasi.");
    return data;
}

export async function ambilUnreadNotifikasi(): Promise<{ total_unread: number }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/notifikasi/unread`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal mengambil notifikasi.");
    return data;
}

export async function readAllNotifikasi(): Promise<{ message: string }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/notifikasi/read-all`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal update notifikasi.");
    return data;
}

export async function hapusNotifikasi(id: number | string): Promise<{ message: string }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/notifikasi/${id}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal menghapus notifikasi.");
    return data;
}

// =====================
// KATEGORI
// =====================
export async function ambilKategori(): Promise<{ data: Kategori[] }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/kategori`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal mengambil kategori.");
    return data;
}

// =====================
// STATISTIK
// =====================
export async function ambilStatistikSaya(): Promise<{ data: StatistikSaya }> {
    const token = await ambilToken();
    const res = await fetch(`${BASE_URL}/api/statistik/saya`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal mengambil statistik.");
    return data;
}