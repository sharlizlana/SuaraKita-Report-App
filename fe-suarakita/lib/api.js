const BASE_URL = "http://localhost:5000"

export async function daftarPengguna({ username, email, password }) {
    const res = await fetch(`${BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Pendaftaran gagal.")
    return data
}

export async function masukPengguna({ email, password }) {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Login gagal.")
    if (data.token) localStorage.setItem("token", data.token)
    return data
}

export function keluarPengguna() {
    localStorage.removeItem("token")
}

export function ambilToken() {
    if (typeof window !== "undefined") {
        return localStorage.getItem("token")
    }
    return null
}

// =====================
// USERS (ADMIN)
// =====================
export async function ambilSemuaUser() {
    const res = await fetch(`${BASE_URL}/api/users`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil data user.")
    return data
}

export async function updateStatusUser(id, is_verified) {
    const res = await fetch(`${BASE_URL}/api/users/${id}/verifikasi`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
        body: JSON.stringify({ is_verified }) // ← ganti status jadi is_verified
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal update status user.")
    return data
}

export async function createUser({ username, email, password, role }) {
    const res = await fetch(`${BASE_URL}/api/users`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
        body: JSON.stringify({ username, email, password, role }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal membuat akun.")
    return data
}

export async function hapusUser(id) {
    const res = await fetch(`${BASE_URL}/api/users/${id}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal menghapus user.")
    return data
}

export async function updateUser(id, { username, email, role, is_verified, password }) {
    const body = { username, email, role, is_verified };
    if (password) body.password = password;
    
    const res = await fetch(`${BASE_URL}/api/users/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
        body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal memperbarui user.")
    return data
}

// =====================
// PROFILE
// =====================
export async function ambilProfil() {
    const res = await fetch(`${BASE_URL}/api/users/profile`, {  // ← fix endpoint
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil profil.")
    return data
}

export async function perbaruiProfil({ username, email, password, foto }) {
    const formData = new FormData();
    if (username) formData.append("username", username);
    if (email) formData.append("email", email);
    if (password) formData.append("password", password);
    if (foto) formData.append("foto_profile", foto);

    const res = await fetch(`${BASE_URL}/api/users/profile`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${ambilToken()}`,
            // tidak perlu Content-Type, otomatis multipart/form-data
        },
        body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal memperbarui profil.");
    return data;
}

// =====================
// LAPORAN
// =====================
export async function ambilSemuaLaporan() {
    const res = await fetch(`${BASE_URL}/api/laporan`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil laporan.")
    return data
}

export async function ambilLaporanSaya() {  // ← tambahkan ini
    const res = await fetch(`${BASE_URL}/api/laporan/saya`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil laporan.")
    return data
}

export async function ambilDetailLaporan(id) {
    const res = await fetch(`${BASE_URL}/api/laporan/${id}`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil detail laporan.")
    return data
}

export async function buatLaporan(formData) {  // ← pakai FormData untuk upload gambar
    const res = await fetch(`${BASE_URL}/api/laporan`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${ambilToken()}`,
            // tidak perlu Content-Type, otomatis multipart/form-data
        },
        body: formData
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal membuat laporan.")
    return data
}

export async function perbaruiLaporan(id, formData) {  // ← pakai FormData
    const res = await fetch(`${BASE_URL}/api/laporan/${id}`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${ambilToken()}`,
        },
        body: formData
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal memperbarui laporan.")
    return data
}

export async function updateStatusLaporan(id, status) {  // ← tambahkan ini
    const res = await fetch(`${BASE_URL}/api/laporan/${id}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
        body: JSON.stringify({ status })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal update status laporan.")
    return data
}

export async function hapusLaporan(id) {
    const res = await fetch(`${BASE_URL}/api/laporan/${id}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal menghapus laporan.")
    return data
}

// =====================
// KOMENTAR
// =====================
export async function ambilKomentar(id_laporan) {
    const res = await fetch(`${BASE_URL}/api/komentar/${id_laporan}`, {  // ← fix endpoint
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil komentar.")
    return data
}

export async function buatKomentar(id_laporan, isi_komentar, id_parent = null) {
    const res = await fetch(`${BASE_URL}/api/komentar/${id_laporan}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
        body: JSON.stringify({ isi_komentar, id_parent }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengirim komentar.")
    return data
}

export async function hapusKomentar(id_komentar) {  // ← tambahkan ini
    const res = await fetch(`${BASE_URL}/api/komentar/${id_komentar}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal menghapus komentar.")
    return data
}

// =====================
// NOTIFIKASI
// =====================
export async function ambilNotifikasi() {
    const res = await fetch(`${BASE_URL}/api/notifikasi`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil notifikasi.")
    return data
}

export async function ambilUnreadNotifikasi() {  // ← tambahkan ini
    const res = await fetch(`${BASE_URL}/api/notifikasi/unread`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil notifikasi.")
    return data
}

export async function readAllNotifikasi() {  // ← tambahkan ini
    const res = await fetch(`${BASE_URL}/api/notifikasi/read-all`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal update notifikasi.")
    return data
}

export async function hapusNotifikasi(id) {  // ← tambahkan ini
    const res = await fetch(`${BASE_URL}/api/notifikasi/${id}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal menghapus notifikasi.")
    return data
}

export async function updatePesanNotifikasi(id_laporan, pesan) {
    const res = await fetch(`${BASE_URL}/api/notifikasi/update-pesan/${id_laporan}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
        body: JSON.stringify({ pesan }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal update pesan notifikasi.")
    return data
}

// =====================
// KATEGORI
// =====================
export async function ambilKategori() {
    const res = await fetch(`${BASE_URL}/api/kategori`, {
        headers: { "Content-Type": "application/json" },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil kategori.")
    return data
}

// =====================
// STATISTIK
// =====================
export async function ambilStatistikSaya() {  // ← tambahkan ini
    const res = await fetch(`${BASE_URL}/api/statistik/saya`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil statistik.")
    return data
}

export async function ambilStatistikAdmin() {  // ← tambahkan ini
    const res = await fetch(`${BASE_URL}/api/statistik/admin`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil statistik.")
    return data
}

export async function ambilTrenLaporan() {  // ← tambahkan ini
    const res = await fetch(`${BASE_URL}/api/statistik/tren`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil tren laporan.")
    return data
}

export async function ambilStatistikKategori() {  // ← tambahkan ini
    const res = await fetch(`${BASE_URL}/api/statistik/kategori`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ambilToken()}`,
        },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || "Gagal mengambil statistik kategori.")
    return data
}