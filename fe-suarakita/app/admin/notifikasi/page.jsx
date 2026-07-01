"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/app/components/AdminSideBar";
import { ambilNotifikasi, hapusNotifikasi, readAllNotifikasi } from "@/lib/api";

function getNotifConfig(notif) {
    switch (notif.tipe) {
        case "laporan_baru":
            return {
                icon: "/images/newlapor-notif.png",
                title: "Laporan Baru Telah Masuk",
            };
        case "komentar":
            return {
                icon: "/images/comment-notif.png",
                title: "Aktivitas Komentar",
            };
        case "laporan_diperbarui":
            return {
                icon: "/images/process-notif.png",
                title: "Laporan Diperbarui",
            };
        case "akun_baru":
            return {
                icon: "/images/done-notif.png",
                title: "Pendaftaran Akun Baru",
            };
        default:
            return {
                icon: "/images/done-notif.png",
                title: "Notifikasi",
            };
    }
}

function getNotifDesc(notif) {
    const judul = notif.judul_laporan ? `"${notif.judul_laporan}"` : "sebuah laporan";
    const pelapor = notif.username ?? "Seseorang";

    switch (notif.tipe) {
        case "laporan_baru":
            return `Laporan ${judul} telah dikirim oleh ${pelapor}.`;
        case "komentar":
            return `${pelapor} menambahkan komentar pada laporan ${judul}.`;
        case "laporan_diperbarui":
            return `Laporan ${judul} telah diperbarui oleh ${pelapor}.`;
        case "akun_baru":
            return notif.pesan ?? "Ada akun baru yang menunggu persetujuan.";
        default:
            return notif.pesan ?? "Ada notifikasi baru.";
    }
}

function getNotifLink(notif) {
    if (notif.tipe === "akun_baru") return "/admin/kelola-akun";
    if (notif.id_laporan) return `/laporan/${notif.id_laporan}?from=notifikasi`;
    return null;
}

export default function AdminNotifikasiPage() {
    const router = useRouter();
    const [notifikasi, setNotifikasi] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingAll, setDeletingAll] = useState(false);
    const [role, setRole] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split(".")[1]));
                setRole(payload.role);
            } catch (_) {}
        }
        fetchNotifikasi();
    }, []);

    const fetchNotifikasi = async () => {
        try {
            const res = await ambilNotifikasi();
            const list = Array.isArray(res) ? res : res.data ?? [];
            setNotifikasi(list);
            await readAllNotifikasi().catch(() => {});
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleHapus = async (id) => {
        try {
            await hapusNotifikasi(id);
            setNotifikasi((prev) => prev.filter((n) => n.id_notifikasi !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const handleHapusSemua = async () => {
        setDeletingAll(true);
        try {
            await Promise.all(notifikasi.map((n) => hapusNotifikasi(n.id_notifikasi)));
            setNotifikasi([]);
        } catch (err) {
            console.error(err);
        } finally {
            setDeletingAll(false);
        }
    };

    const handleClick = (notif) => {
        const link = getNotifLink(notif);
        if (link) router.push(link);
    };

    return (
        <main className="flex min-h-screen bg-[#F5F5F5]">
            <AdminSidebar />

            <section className="flex-1 lg:ml-[260px] p-5 md:p-8 pb-20 lg:pb-8">

                {/* TITLE */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-[32px] md:text-[46px] font-bold text-black">Notifikasi</h1>
                        <p className="text-[#707070] text-sm md:text-base mt-1">
                            Notifikasi terbaru terkait aktivitas laporan dan akun.
                        </p>
                    </div>

                    {notifikasi.length > 0 && (
                        <button
                            onClick={handleHapusSemua}
                            disabled={deletingAll}
                            className="mt-2 shrink-0 h-[42px] px-5 rounded-[12px] border-2 border-[#FF3B30] text-[#FF3B30] font-semibold text-sm hover:bg-[#FF3B30] hover:text-white transition-all duration-200 disabled:opacity-50"
                        >
                            {deletingAll ? "Menghapus..." : "Hapus Semua"}
                        </button>
                    )}
                </div>

                {/* LIST */}
                <div className="mt-6 space-y-4">
                    {loading ? (
                        Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="bg-white border border-[#E4E4E4] rounded-[22px] p-5 animate-pulse flex gap-4">
                                <div className="w-[52px] h-[52px] bg-gray-100 rounded-full shrink-0" />
                                <div className="flex-1 space-y-2 pt-1">
                                    <div className="h-4 bg-gray-100 rounded w-1/3" />
                                    <div className="h-3 bg-gray-100 rounded w-full" />
                                </div>
                            </div>
                        ))
                    ) : notifikasi.length === 0 ? (
                        <div className="bg-white border border-[#E4E4E4] rounded-[22px] p-10 text-center">
                            <p className="text-[#707070]">Tidak ada notifikasi.</p>
                        </div>
                    ) : (
                        notifikasi.map((notif) => {
                            const cfg = getNotifConfig(notif);
                            const desc = getNotifDesc(notif);
                            const link = getNotifLink(notif);
                            const isRead = notif.is_read === 1 || notif.is_read === true;

                            // sembunyikan notif akun_baru kalau bukan super admin
                            if (notif.tipe === "akun_baru" && role !== "super admin") return null;

                            return (
                                <div key={notif.id_notifikasi}
                                    className={`bg-white border rounded-[22px] shadow-sm px-5 py-5 flex items-center justify-between gap-4 transition-all duration-200 ${
                                        !isRead ? "border-[#4B8B3B] bg-[#F7FFF4]" : "border-[#E4E4E4]"
                                    }`}
                                >
                                    {/* LEFT */}
                                    <div
                                        onClick={() => link && handleClick(notif)}
                                        className={`flex items-start gap-4 min-w-0 flex-1 ${link ? "cursor-pointer" : ""}`}
                                    >
                                        <div className="relative shrink-0">
                                            <img src={cfg.icon} alt={cfg.title} className="w-[52px] h-[52px] object-contain"
                                                onError={(e) => e.target.style.display = "none"} />
                                            {!isRead && (
                                                <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#4B8B3B] rounded-full border-2 border-white" />
                                            )}
                                        </div>

                                        <div className="min-w-0">
                                            <h3 className="text-[16px] md:text-[18px] font-bold text-black leading-tight">
                                                {cfg.title}
                                            </h3>
                                            <p className="text-[#707070] text-sm mt-1 leading-relaxed">{desc}</p>
                                            {notif.created_at && (
                                                <span className="text-xs text-[#AAAAAA] mt-1 block">
                                                    {new Date(notif.created_at).toLocaleDateString("id-ID", {
                                                        day: "numeric", month: "short", year: "numeric",
                                                        hour: "2-digit", minute: "2-digit"
                                                    })}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* DELETE */}
                                    <button
                                        onClick={() => handleHapus(notif.id_notifikasi)}
                                        className="w-8 h-8 rounded-full border border-[#4B8B3B] flex items-center justify-center text-[#4B8B3B] hover:bg-[#4B8B3B] hover:text-white transition-all duration-300 shrink-0"
                                    >
                                        ✕
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>
            </section>
        </main>
    );
}