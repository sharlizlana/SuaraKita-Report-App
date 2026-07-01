"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import UserSidebar from "../components/UserSideBar";
import { ambilNotifikasi, hapusNotifikasi, readAllNotifikasi } from "@/lib/api";

// config icon & judul berdasarkan tipe notif
const NOTIF_CONFIG = {
    laporan_baru: {
        icon: "/images/done-notif.png",
        title: "Laporan Berhasil Dikirim",
    },
    akun_baru: { icon: "/images/done-notif.png", title: "Status Akun" },
    status_laporan: (status) => {
        const map = {
            Menunggu: { icon: "/images/process-notif.png", title: "Laporan Sedang Menunggu" },
            Dikerjakan: { icon: "/images/process-notif.png", title: "Laporan Sedang Dikerjakan" },
            Selesai: { icon: "/images/approve-notif.png", title: "Laporan Selesai" },
            Ditolak: { icon: "/images/reject-notif.png", title: "Laporan Ditolak" },
        };
        return map[status] ?? { icon: "/images/done-notif.png", title: "Update Status Laporan" };
    },
    komentar: {
        icon: "/images/comment-notif.png",
        title: "Komentar Baru",
    },
};

function getNotifConfig(notif) {
    if (notif.tipe === "status_laporan") {
        const map = {
            Dikerjakan: { icon: "/images/process-notif.png", title: "Laporan Sedang Dikerjakan" },
            Selesai: { icon: "/images/done-notif.png", title: "Laporan Telah Selesai" },
            Ditolak: { icon: "/images/reject-notif.png", title: "Laporan Ditolak" },
        };
        return map[notif.status] ?? { icon: "/images/check-notif.png", title: "Update Status Laporan" };
    }
    return NOTIF_CONFIG[notif.tipe] ?? { icon: "/images/check-notif.png", title: "Notifikasi" };
}

function getNotifDesc(notif) {
    const judul = notif.judul_laporan ? `"${notif.judul_laporan}"` : "laporan Anda";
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
            return notif.pesan ?? `Ada komentar baru pada laporan ${judul}.`;
        default:
            return notif.pesan ?? "Ada notifikasi baru untuk Anda.";
    }
}

function getNotifLink(notif) {
    if (notif.id_laporan) return `/laporan/${notif.id_laporan}`;
    return null;
}

export default function NotifikasiPage() {
    const router = useRouter();
    const [notifikasi, setNotifikasi] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingAll, setDeletingAll] = useState(false);

    useEffect(() => {
        fetchNotifikasi();
    }, []);

    const fetchNotifikasi = async () => {
        try {
            const res = await ambilNotifikasi();
            const list = Array.isArray(res) ? res : res.data ?? [];
            setNotifikasi(list);

            // mark all as read
            await readAllNotifikasi().catch(() => { });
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
            // hapus satu per satu karena backend pakai DELETE per id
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
            <UserSidebar />

            <section className="flex-1 lg:ml-[260px] p-5 md:p-8 pb-20 lg:pb-8">

                {/* TITLE */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-[32px] md:text-[46px] font-bold text-black">Notifikasi</h1>
                        <p className="text-[#707070] text-sm md:text-base mt-1">
                            Berikut adalah notifikasi terbaru terkait laporan Anda.
                        </p>
                    </div>

                    {/* HAPUS SEMUA */}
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

                {/* CONTENT */}
                <div className="mt-6 grid grid-cols-1 xl:grid-cols-[1fr_290px] gap-5">

                    {/* LIST NOTIF */}
                    <div className="space-y-4">
                        {loading ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <div key={i} className="bg-white border border-[#E4E4E4] rounded-[22px] p-5 animate-pulse flex gap-4">
                                    <div className="w-[52px] h-[52px] bg-gray-100 rounded-full shrink-0" />
                                    <div className="flex-1 space-y-2 pt-1">
                                        <div className="h-4 bg-gray-100 rounded w-1/3" />
                                        <div className="h-3 bg-gray-100 rounded w-full" />
                                        <div className="h-3 bg-gray-100 rounded w-2/3" />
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

                                return (
                                    <div
                                        key={notif.id_notifikasi}
                                        className={`bg-white border rounded-[22px] shadow-sm px-5 py-5 flex items-center justify-between gap-4 transition-all duration-200 ${!isRead ? "border-[#4B8B3B] bg-[#F7FFF4]" : "border-[#E4E4E4]"
                                            }`}
                                    >
                                        {/* LEFT — clickable */}
                                        <div
                                            onClick={() => link && handleClick(notif)}
                                            className={`flex items-start gap-4 min-w-0 flex-1 ${link ? "cursor-pointer" : ""}`}
                                        >
                                            {/* ICON */}
                                            <div className="relative shrink-0">
                                                <img src={cfg.icon} alt={cfg.title} className="w-[52px] h-[52px] object-contain"
                                                    onError={(e) => e.target.style.display = "none"} />
                                                {!isRead && (
                                                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#4B8B3B] rounded-full border-2 border-white" />
                                                )}
                                            </div>

                                            {/* TEXT */}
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

                    {/* SIDE CARD */}
                    <div className="bg-white border border-[#E4E4E4] rounded-[24px] shadow-sm p-6 h-fit">
                        <div className="flex justify-center">
                            <img src="/images/notif-digital-icon.png" alt="Notification"
                                className="w-[180px] md:w-[210px] object-contain" />
                        </div>
                        <h3 className="mt-5 text-[22px] font-bold text-black leading-snug">
                            Pantau update dengan laporan Anda.
                        </h3>
                        <p className="mt-3 text-[#707070] text-sm leading-relaxed">
                            Dapatkan informasi terbaru mengenai status laporan,
                            komentar, dan aktivitas terkait laporan yang Anda buat.
                        </p>
                    </div>
                </div>
            </section>
        </main>
    );
}