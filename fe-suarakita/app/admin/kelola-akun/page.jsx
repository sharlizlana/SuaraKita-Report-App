"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/app/components/AdminSideBar";
import ModalHapus from "@/app/components/ModalHapus";
import ModalEdit from "@/app/components/ModalEdit";
import ModalTambah from "@/app/components/ModalTambah";
import { ambilSemuaUser, updateStatusUser, hapusUser, updateUser } from "@/lib/api";

const STATUS_STYLE = {
    aktif:    { label: "Aktif",    cls: "bg-[#B9E5A2] text-[#4B8B3B]" },
    menunggu: { label: "Menunggu", cls: "bg-[#FFE7A7] text-[#FF9800]" },
    ditolak:  { label: "Ditolak",  cls: "bg-[#FFB5B5] text-[#FF3B30]" },
};

function Avatar({ src, nama }) {
    const [err, setErr] = useState(false);
    const initials = nama?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() ?? "?";
    if (!src || err) {
        return (
            <div className="w-10 h-10 rounded-full bg-[#E8F5E9] flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-[#4B8B3B]">{initials}</span>
            </div>
        );
    }
    return (
        <img src={src.startsWith("http") ? src : `http://localhost:5000/uploads/${src}`}
            alt={nama} onError={() => setErr(true)}
            className="w-10 h-10 rounded-full object-cover shrink-0" />
    );
}

export default function KelolaAkunPage() {
    const [users, setUsers]         = useState([]);
    const [loading, setLoading]     = useState(true);
    const [filter, setFilter]       = useState("Semua Status");
    const [search, setSearch]       = useState("");
    const [notif, setNotif]         = useState(null);
    const [modalHapus, setModalHapus] = useState(null);
    const [modalEdit, setModalEdit]   = useState(null);
    const [modalTambah, setModalTambah] = useState(false);

    useEffect(() => {
    ambilSemuaUser()
        .then((res) => {
            const list = Array.isArray(res) ? res : res.data ?? [];
            setUsers(list);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
}, []);

    const showNotif = (pesan, tipe = "sukses") => {
        setNotif({ pesan, tipe });
        setTimeout(() => setNotif(null), 3000);
    };

    const handleEdit = (user) => setModalEdit({ ...user });

    const konfirmasiHapus = async () => {
        try {
            await hapusUser(modalHapus.id);
            setUsers(prev => prev.filter(u => u.id !== modalHapus.id));
            showNotif("Akun berhasil dihapus.", "error");
        } catch (e) { showNotif(e.message, "error"); }
        finally { setModalHapus(null); }
    };

    const konfirmasiEdit = async () => {
        try {
            await updateUser(modalEdit.id, {
                username: modalEdit.username, email: modalEdit.email,
                role: modalEdit.role, is_verified: modalEdit.is_verified,
                password: modalEdit.password,
            });
            setUsers(prev => prev.map(u => u.id === modalEdit.id ? { ...u, ...modalEdit } : u));
            showNotif("Akun berhasil diperbarui!", "sukses");
        } catch (e) { showNotif(e.message, "error"); }
        finally { setModalEdit(null); }
    };

    const handleApprove = async (id) => {
        try {
            await updateStatusUser(id, "aktif");
            setUsers(prev => prev.map(u => u.id === id ? { ...u, is_verified: "aktif" } : u));
            showNotif("Akun berhasil disetujui!", "sukses");
        } catch (e) { showNotif(e.message, "error"); }
    };

    const handleReject = async (id) => {
        try {
            await updateStatusUser(id, "ditolak");
            setUsers(prev => prev.map(u => u.id === id ? { ...u, is_verified: "ditolak" } : u));
            showNotif("Akun berhasil ditolak.", "error");
        } catch (e) { showNotif(e.message, "error"); }
    };

    const handleDelete = (id, nama) => setModalHapus({ id, nama });

    const filtered = users.filter((u) => {
        if (u.role === "super admin") return false; 
        const statusMatch = filter === "Semua Status" || u.is_verified?.toLowerCase() === filter.toLowerCase();
        const searchMatch = u.username?.toLowerCase().includes(search.toLowerCase()) ||
            u.email?.toLowerCase().includes(search.toLowerCase());
        return statusMatch && searchMatch;
    });

    return (
        <main className="flex min-h-screen bg-[#F5F5F5]">
            <AdminSidebar />

            {modalHapus && <ModalHapus nama={modalHapus.nama} onConfirm={konfirmasiHapus} onCancel={() => setModalHapus(null)} />}
            {modalEdit && <ModalEdit data={modalEdit} onChange={setModalEdit} onConfirm={konfirmasiEdit} onCancel={() => setModalEdit(null)} />}
            {modalTambah && (
                <ModalTambah isOpen={modalTambah} onClose={() => setModalTambah(false)}
                    onSuccess={(pesan) => {
                        showNotif(pesan, "sukses");
                        ambilSemuaUser().then((res) => setUsers(Array.isArray(res) ? res : res.data ?? []));
                    }}
                />
            )}

            {notif && (
                <div style={{
                    position: "fixed", top: "24px", right: "24px", zIndex: 9999,
                    display: "flex", alignItems: "center", gap: "10px",
                    padding: "14px 20px", borderRadius: "14px",
                    backgroundColor: notif.tipe === "sukses" ? "#4CAF50" : "#FF3B30",
                    color: "white", fontWeight: "600", fontSize: "14px",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
                }}>
                    <span>{notif.tipe === "sukses" ? "✓" : "✕"}</span>
                    {notif.pesan}
                </div>
            )}

            <section className="flex-1 lg:ml-[260px] p-4 md:p-6">
                <h1 className="text-[28px] md:text-[42px] font-bold text-black">Kelola Akun</h1>

                {/* TOP BAR */}
                <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="relative w-full sm:w-[180px]">
                        <select value={filter} onChange={(e) => setFilter(e.target.value)}
                            className="h-[48px] w-full rounded-[14px] border border-[#D9D9D9] bg-white pl-4 pr-10 text-sm outline-none appearance-none cursor-pointer">
                            <option>Semua Status</option>
                            <option>Aktif</option>
                            <option>Menunggu</option>
                            <option>Ditolak</option>
                        </select>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070] pointer-events-none">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                        </svg>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070]">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                            </svg>
                            <input type="text" placeholder="Cari akun..." value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full sm:w-[240px] h-[48px] rounded-[14px] border border-[#D9D9D9] bg-white pl-11 pr-4 text-sm outline-none" />
                        </div>
                        <button onClick={() => setModalTambah(true)}
                            className="h-[48px] px-5 rounded-[14px] bg-[#4B8B3B] hover:bg-[#3D742F] transition-all flex items-center justify-center gap-2 text-white font-semibold shadow-sm">
                            <img src="/images/add.png" alt="" className="w-5 h-5 object-contain" onError={(e) => e.target.style.display="none"} />
                            Tambah Akun
                        </button>
                    </div>
                </div>

                {/* DESKTOP TABLE */}
                <div className="mt-5 hidden md:block overflow-x-auto bg-white border border-[#D9D9D9] rounded-[22px] shadow-sm">
                    <table className="w-full min-w-[900px]">
                        <thead>
                            <tr className="border-b border-[#E5E5E5]">
                                {["No", "Anggota", "Email", "Peran", "Status", "Tanggal Daftar", "Aksi"].map(h => (
                                    <th key={h} className="text-left py-5 px-5 text-sm font-bold text-black">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                Array.from({ length: 4 }).map((_, i) => (
                                    <tr key={i} className="border-b border-[#ECECEC]">
                                        {Array.from({ length: 7 }).map((_, j) => (
                                            <td key={j} className="py-5 px-5">
                                                <div className="h-3 bg-gray-100 rounded animate-pulse w-[80%]" />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={7} className="py-10 text-center text-[#AAAAAA] text-sm">Tidak ada akun ditemukan.</td></tr>
                            ) : (
                                filtered.map((user, index) => {
                                    const statusKey = user.is_verified?.toLowerCase();
                                    const statusCfg = STATUS_STYLE[statusKey] ?? { label: user.is_verified, cls: "bg-[#E5E5E5] text-[#707070]" };
                                    return (
                                        <tr key={user.id ?? index} className="border-b border-[#ECECEC] hover:bg-[#FAFFF7] transition-colors">
                                            <td className="py-5 px-5 text-sm text-[#707070]">{index + 1}</td>
                                            <td className="py-5 px-5">
                                                <div className="flex items-center gap-3">
                                                    <Avatar src={user.foto_profile} nama={user.username ?? user.nama} />
                                                    <span className="text-sm text-[#555] font-medium">{user.username ?? user.nama}</span>
                                                </div>
                                            </td>
                                            <td className="py-5 px-5 text-sm text-[#707070]">{user.email}</td>
                                            <td className="py-5 px-5">
                                                <span className={`text-sm font-semibold ${
                                                    user.role === "super admin" ? "text-[#9C27B0]" :
                                                    user.role === "admin" ? "text-[#4B8B3B]" : "text-[#FF9800]"
                                                }`}>
                                                    {user.role === "super admin" ? "Super Admin" : user.role === "admin" ? "Admin" : "User"}
                                                </span>
                                            </td>
                                            <td className="py-5 px-5">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusCfg.cls}`}>
                                                    {statusCfg.label}
                                                </span>
                                            </td>
                                            <td className="py-5 px-5 text-sm text-[#707070]">
                                                {user.created_at ? new Date(user.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                                            </td>
                                            <td className="py-5 px-5">
                                                <div className="flex items-center gap-2">
                                                    {statusKey === "aktif" && (<>
                                                        <button onClick={() => handleEdit(user)} style={{ backgroundColor: "#1E88E5" }}
                                                            className="w-9 h-9 rounded-[8px] flex items-center justify-center hover:opacity-80 transition-all">
                                                            <img src="/images/edit.png" alt="Edit" className="w-5 h-5 object-contain" />
                                                        </button>
                                                        <button onClick={() => handleDelete(user.id, user.username ?? user.nama)} style={{ backgroundColor: "#FF3B30" }}
                                                            className="w-9 h-9 rounded-[8px] flex items-center justify-center hover:opacity-80 transition-all">
                                                            <img src="/images/delete.png" alt="Hapus" className="w-5 h-5 object-contain" />
                                                        </button>
                                                    </>)}
                                                    {statusKey === "menunggu" && (<>
                                                        <button onClick={() => handleApprove(user.id)} style={{ backgroundColor: "#79C56B" }}
                                                            className="w-9 h-9 rounded-[8px] flex items-center justify-center hover:opacity-80 transition-all">
                                                            <img src="/images/approve.png" alt="Setujui" className="w-5 h-5 object-contain" />
                                                        </button>
                                                        <button onClick={() => handleReject(user.id)} style={{ backgroundColor: "#FF3B30" }}
                                                            className="w-9 h-9 rounded-[8px] flex items-center justify-center hover:opacity-80 transition-all">
                                                            <img src="/images/reject.png" alt="Tolak" className="w-4 h-4 object-contain" />
                                                        </button>
                                                    </>)}
                                                    {statusKey === "ditolak" && (
                                                        <button onClick={() => handleDelete(user.id, user.username ?? user.nama)} style={{ backgroundColor: "#FF3B30" }}
                                                            className="w-9 h-9 rounded-[8px] flex items-center justify-center hover:opacity-80 transition-all">
                                                            <img src="/images/delete.png" alt="Hapus" className="w-5 h-5 object-contain" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* MOBILE CARDS */}
                <div className="mt-5 md:hidden space-y-3">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="bg-white border border-[#D9D9D9] rounded-[18px] p-4 animate-pulse">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-full bg-gray-100" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-3 bg-gray-100 rounded w-1/2" />
                                        <div className="h-3 bg-gray-100 rounded w-3/4" />
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : filtered.length === 0 ? (
                        <div className="bg-white border border-[#D9D9D9] rounded-[18px] p-8 text-center text-[#AAAAAA] text-sm">
                            Tidak ada akun ditemukan.
                        </div>
                    ) : (
                        filtered.map((user, index) => {
                            const statusKey = user.is_verified?.toLowerCase();
                            const statusCfg = STATUS_STYLE[statusKey] ?? { label: user.is_verified, cls: "bg-[#E5E5E5] text-[#707070]" };
                            return (
                                <div key={user.id ?? index} className="bg-white border border-[#D9D9D9] rounded-[18px] p-4 shadow-sm">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                           <Avatar src={user.foto_profile ?? user.avatar} nama={user.username ?? user.nama} />
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-black truncate">{user.username ?? user.nama}</p>
                                                <p className="text-xs text-[#707070] truncate">{user.email}</p>
                                            </div>
                                        </div>
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${statusCfg.cls}`}>
                                            {statusCfg.label}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <span className={`text-xs font-semibold ${
                                                user.role === "super admin" ? "text-[#9C27B0]" :
                                                user.role === "admin" ? "text-[#4B8B3B]" : "text-[#FF9800]"
                                            }`}>
                                                {user.role === "super admin" ? "Super Admin" : user.role === "admin" ? "Admin" : "User"}
                                            </span>
                                            <span className="text-xs text-[#909090]">
                                                {user.created_at ? new Date(user.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {statusKey === "aktif" && (<>
                                                <button onClick={() => handleEdit(user)} style={{ backgroundColor: "#1E88E5" }}
                                                    className="w-8 h-8 rounded-[8px] flex items-center justify-center hover:opacity-80 transition-all">
                                                    <img src="/images/edit.png" alt="Edit" className="w-4 h-4 object-contain" />
                                                </button>
                                                <button onClick={() => handleDelete(user.id, user.username ?? user.nama)} style={{ backgroundColor: "#FF3B30" }}
                                                    className="w-8 h-8 rounded-[8px] flex items-center justify-center hover:opacity-80 transition-all">
                                                    <img src="/images/delete.png" alt="Hapus" className="w-4 h-4 object-contain" />
                                                </button>
                                            </>)}
                                            {statusKey === "menunggu" && (<>
                                                <button onClick={() => handleApprove(user.id)} style={{ backgroundColor: "#79C56B" }}
                                                    className="w-8 h-8 rounded-[8px] flex items-center justify-center hover:opacity-80 transition-all">
                                                    <img src="/images/approve.png" alt="Setujui" className="w-4 h-4 object-contain" />
                                                </button>
                                                <button onClick={() => handleReject(user.id)} style={{ backgroundColor: "#FF3B30" }}
                                                    className="w-8 h-8 rounded-[8px] flex items-center justify-center hover:opacity-80 transition-all">
                                                    <img src="/images/reject.png" alt="Tolak" className="w-4 h-4 object-contain" />
                                                </button>
                                            </>)}
                                            {statusKey === "ditolak" && (
                                                <button onClick={() => handleDelete(user.id, user.username ?? user.nama)} style={{ backgroundColor: "#FF3B30" }}
                                                    className="w-8 h-8 rounded-[8px] flex items-center justify-center hover:opacity-80 transition-all">
                                                    <img src="/images/delete.png" alt="Hapus" className="w-4 h-4 object-contain" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

            </section>
        </main>
    );
}