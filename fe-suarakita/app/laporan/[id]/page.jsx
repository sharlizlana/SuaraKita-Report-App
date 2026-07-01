"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import UserSidebar from "../../components/UserSideBar";
import AdminSidebar from "../../components/AdminSideBar";
import KomentarItem from "@/app/components/KomentarItem";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ambilDetailLaporan, ambilKomentar, buatKomentar, hapusKomentar } from "@/lib/api";

const KATEGORI_COLOR = {
    "Infrastruktur": { bg: "bg-[#FFE3BA]", text: "text-[#E8722A]" },
    "Lingkungan": { bg: "bg-[#D8EDC9]", text: "text-[#4B8B3B]" },
    "Sosial & Masyarakat": { bg: "bg-[#D6EBFF]", text: "text-[#1E88E5]" },
    "Keamanan & Ketertiban": { bg: "bg-[#FFD8D8]", text: "text-[#FF5A52]" },
    "Utilitas Publik": { bg: "bg-[#FFF0B3]", text: "text-[#E5B800]" },
    "Lainnya": { bg: "bg-[#EAD8FF]", text: "text-[#9B51E0]" },
};

const STATUS_CONFIG = {
    menunggu: { label: "Menunggu", bg: "bg-[#D8ECFF]", text: "text-[#1E88E5]", desc: "Laporan sedang menunggu ditinjau oleh petugas." },
    dikerjakan: { label: "Dikerjakan", bg: "bg-[#FFF8E1]", text: "text-[#FF9800]", desc: "Laporan sedang dalam proses penanganan oleh petugas terkait." },
    selesai: { label: "Selesai", bg: "bg-[#E8F5E9]", text: "text-[#4CAF50]", desc: "Laporan telah selesai ditangani oleh petugas." },
    ditolak: { label: "Ditolak", bg: "bg-[#FFEBEE]", text: "text-[#F44336]", desc: "Laporan ditolak karena tidak memenuhi kriteria." },
};

function formatTanggal(tanggal) {
    if (!tanggal) return "—";
    return new Date(tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function formatWaktu(waktu) {
    if (!waktu) return "—";
    return new Date(waktu).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

export default function DetailLaporanPage() {
    const { id } = useParams();
    const router = useRouter();

    const [role, setRole] = useState("");
    const [username, setUsername] = useState("");
    const [laporan, setLaporan] = useState(null);
    const [komentarList, setKomentarList] = useState([]);
    const [komentar, setKomentar] = useState("");
    const [loadingLaporan, setLoadingLaporan] = useState(true);
    const [sendingKomentar, setSendingKomentar] = useState(false);
    const [error, setError] = useState("");
    const [editKomentar, setEditKomentar] = useState(null);
    const [editText, setEditText] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);
    const [openMenu, setOpenMenu] = useState(null)

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split(".")[1]));
                setRole(payload.role);
                setUsername(payload.username);
            } catch (_) { }
        }

        ambilDetailLaporan(id)
            .then((res) => {
                const data = res.data ?? res;
                console.log("data laporan:", data);
                setLaporan(data);
            })
            .catch(console.error)
            .finally(() => setLoadingLaporan(false));

        ambilKomentar(id)
            .then((res) => setKomentarList(res.data ?? []))
            .catch(console.error);
    }, [id]);

    const [replyTo, setReplyTo] = useState(null); // { id_komentar, username }

    const handleKirimKomentar = async () => {
        if (!komentar.trim()) return;
        setSendingKomentar(true);
        try {
            await buatKomentar(id, komentar, replyTo?.id_komentar ?? null);
            setKomentar("");
            setReplyTo(null);
            const res = await ambilKomentar(id);
            setKomentarList(res.data ?? []);
        } catch (e) {
            setError(e.message);
        } finally {
            setSendingKomentar(false);
        }
    };

    const handleEditKomentar = (item) => {
        setEditKomentar(item);
        setEditText(item.isi_komentar);
        setOpenMenu(null);
    };

    const handleSaveEdit = async () => {
        if (!editText.trim()) return;
        setSavingEdit(true);
        try {
            const token = localStorage.getItem("token");
            await fetch(`http://localhost:5000/api/komentar/${editKomentar.id_komentar}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ isi_komentar: editText }),
            });
            setEditKomentar(null);
            setEditText("");
            const res = await ambilKomentar(id);
            setKomentarList(res.data ?? []);
        } catch (e) {
            setError(e.message);
        } finally {
            setSavingEdit(false);
        }
    };

    const handleHapusKomentar = async (id_komentar) => {
        try {
            await hapusKomentar(id_komentar);
            const res = await ambilKomentar(id);
            setKomentarList(res.data ?? []);
        } catch (e) {
            setError(e.message);
        }
    };

    const searchParams = useSearchParams();
    const from = searchParams.get("from") ?? "semua-laporan";

    const breadcrumb = {
        "laporan-saya": { label: "Laporan Saya", href: "/laporan-saya" },
        "semua-laporan": { label: "Semua Laporan", href: "/semua-laporan" },
        "data-laporan": { label: "Data Laporan", href: "/admin/data-laporan" },
        "home": { label: "Beranda", href: "/home" },
    };

    const prev = breadcrumb[from] ?? breadcrumb["semua-laporan"];

    const status = STATUS_CONFIG[laporan?.status?.toLowerCase()] ?? {
        label: laporan?.status,
        bg: "bg-gray-100",
        text: "text-gray-500",
        desc: ""
    };

    const Sidebar = role === "admin" || role === "super admin" ? AdminSidebar : UserSidebar;

    if (loadingLaporan) {
        return (
            <main className="flex min-h-screen bg-[#F5F5F5]">
                <Sidebar />
                <section className="flex-1 lg:ml-[260px] p-6 flex items-center justify-center">
                    <div className="animate-pulse text-[#707070]">Memuat laporan...</div>
                </section>
            </main>
        );
    }

    if (!laporan) {
        return (
            <main className="flex min-h-screen bg-[#F5F5F5]">
                <Sidebar />
                <section className="flex-1 lg:ml-[260px] p-6 flex items-center justify-center">
                    <p className="text-[#707070]">Laporan tidak ditemukan.</p>
                </section>
            </main>
        );
    }

    return (
        <main className="flex min-h-screen bg-[#F5F5F5]">
            <Sidebar />

            {/* MODAL EDIT KOMENTAR */}
            {editKomentar && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
                    <div className="bg-white rounded-[24px] p-6 w-full max-w-[440px] shadow-xl">
                        <h3 className="text-[18px] font-bold text-black">Edit Komentar</h3>
                        <textarea
                            rows={3}
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="mt-4 w-full rounded-[14px] border border-[#D9D9D9] bg-[#F9F9F9] p-4 text-sm resize-none outline-none focus:border-[#4B8B3B]"
                        />
                        <div className="mt-4 flex gap-3">
                            <button
                                onClick={() => { setEditKomentar(null); setEditText(""); }}
                                className="flex-1 h-[50px] rounded-[14px] border-2 border-[#D9D9D9] text-[#707070] font-bold hover:bg-[#F5F5F5] transition-all"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleSaveEdit}
                                disabled={!editText.trim() || savingEdit}
                                className="flex-1 h-[50px] rounded-[14px] bg-[#4B8B3B] hover:bg-[#3D742F] text-white font-bold transition-all disabled:opacity-60"
                            >
                                {savingEdit ? "Menyimpan..." : "Simpan"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <section className="flex-1 lg:ml-[260px] p-4 md:p-6 pb-20 lg:pb-6">

                {/* BREADCRUMB */}
                <div className="flex flex-wrap items-center gap-1 text-sm">
                    {from !== "laporan-saya" && (
                        <>
                            <Link href="/home" className="text-[#707070] hover:text-[#4B8B3B]">Beranda</Link>
                            <span className="text-[#909090]">&gt;</span>
                        </>
                    )}
                    <Link href={prev.href} className="text-[#707070] hover:text-[#4B8B3B]">{prev.label}</Link>
                    <span className="text-[#909090]">&gt;</span>
                    <span className="text-[#FFA02E] font-medium">Rincian Laporan</span>
                </div>

                {/* HEADER CARD */}
                <div className="mt-5 bg-white border border-[#D9D9D9] rounded-[24px] p-5 md:p-6 shadow-sm">
                    <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-5">

                        {/* LEFT */}
                        <div className="flex-1">
                            <div className="flex items-center gap-3">
                                <button onClick={() => router.back()} className="w-10 h-10 rounded-full bg-[#4B8B3B] flex items-center justify-center shrink-0 hover:bg-[#3F752F] transition-all">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.8} stroke="currentColor" className="w-4 h-4 text-white">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                                    </svg>
                                </button>
                                <span className={`px-4 py-2 rounded-full text-sm font-bold ${KATEGORI_COLOR[laporan.nama_kategori]?.bg ?? "bg-[#D8EDC9]"} ${KATEGORI_COLOR[laporan.nama_kategori]?.text ?? "text-[#4B8B3B]"}`}>
                                    {laporan.nama_kategori}
                                </span>
                            </div>

                            <h1 className="mt-4 text-[28px] md:text-[38px] font-bold text-black leading-tight">{laporan.judul}</h1>

                            <div className="mt-4 flex flex-wrap items-center gap-5">
                                <div className="flex items-center gap-2">
                                    <img src="/images/locationIcon.png" alt="" className="w-4 h-4 object-contain" />
                                    <span className="text-sm text-[#707070]">{laporan.lokasi}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <img src="/images/calendar.png" alt="" className="w-4 h-4 object-contain" />
                                    <span className="text-sm text-[#707070]">{formatTanggal(laporan.created_at)}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4 text-[#707070]">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 0 0 6 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337Z" />
                                    </svg>
                                    <span className="text-sm text-[#707070]">{komentarList.length} Komentar</span>
                                </div>
                            </div>
                        </div>

                        {/* STATUS */}
                        <div className="w-full xl:w-[200px]">
                            <div className={`inline-flex px-4 py-2 rounded-full text-sm font-bold ${status.bg} ${status.text}`}>
                                {status.label}
                            </div>
                            <p className="mt-3 text-sm text-[#707070] leading-relaxed">{status.desc}</p>
                        </div>
                    </div>
                </div>

                {/* CONTENT */}
                <div className="mt-5 space-y-5">

                    {/* FOTO + MAP — sejajar, ukuran sama */}
                    <div className="bg-white border border-[#D9D9D9] rounded-[24px] p-4 md:p-5 shadow-sm">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                            {/* FOTO */}
                            <div>
                                <h2 className="text-[20px] font-bold text-black">Foto Laporan</h2>
                                <div className="mt-4 overflow-hidden rounded-[18px] bg-gray-100">
                                    {laporan.gambar ? (
                                        <img
                                            src={`http://localhost:5000/uploads/${laporan.gambar}`}
                                            alt={laporan.judul}
                                            className="w-full h-[300px] object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-[300px] flex items-center justify-center bg-[#F0F4EC]">
                                            <p className="text-sm text-[#707070]">Tidak ada foto</p>
                                        </div>
                                    )}
                                </div>

                                {/* TIPS FOTO */}
                                <div className="mt-4 rounded-[16px] bg-[#FFF6D8] px-4 py-3 flex items-start gap-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="#D28B00" className="w-5 h-5 shrink-0 mt-0.5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                                    </svg>
                                    <div>
                                        <p className="text-sm font-semibold text-[#D28B00]">Foto adalah bukti kondisi saat laporan dibuat</p>
                                        <span className="text-xs text-[#9D7A1A]">
                                            {formatTanggal(laporan.created_at)}, {formatWaktu(laporan.created_at)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* MAP */}
                            <div>
                                <h2 className="text-[20px] font-bold text-black">Lokasi Kejadian</h2>
                                <div className="mt-4 overflow-hidden rounded-[18px] border border-[#D9D9D9]">
                                    <iframe
                                        src={`https://maps.google.com/maps?q=${encodeURIComponent(laporan.lokasi)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                                        className="w-full h-[300px] border-0"
                                        loading="lazy"
                                    />
                                </div>
                                <div className="mt-4 flex items-start gap-2">
                                    <img src="/images/locationIcon.png" alt="" className="w-4 h-4 object-contain mt-0.5" />
                                    <span className="text-sm font-medium text-black">{laporan.lokasi}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* DESKRIPSI + HELP */}
                    <div className="grid grid-cols-1 xl:grid-cols-[1fr_220px] gap-5">

                        {/* DESKRIPSI */}
                        <div className="bg-white border border-[#D9D9D9] rounded-[24px] p-5 shadow-sm">
                            <h2 className="text-[22px] font-bold text-black">Deskripsi Laporan</h2>
                            <p className="mt-4 text-[#707070] leading-[32px] text-[15px]">{laporan.deskripsi}</p>
                        </div>

                        {/* HELP CARD */}
                        <div className="bg-[#FFF0D8] border border-[#FFD8A0] rounded-[24px] p-5 shadow-sm h-fit">
                            <div className="flex items-start gap-3">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="#FF9800" className="w-5 h-5 shrink-0 mt-0.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                                </svg>
                                <div>
                                    <h3 className="text-[18px] font-bold text-black">Butuh Bantuan?</h3>
                                    <p className="mt-2 text-sm text-[#707070] leading-relaxed">Jika ada informasi tambahan, segera hubungi pihak berwenang.</p>
                                </div>
                            </div>
                            <button className="mt-5 w-full h-[50px] rounded-[14px] bg-white hover:bg-[#FFF8EF] transition-all duration-300 text-[#4B8B3B] font-bold border border-[#FFD8A0]">
                                Hubungi
                            </button>
                        </div>
                    </div>

                    {/* KOMENTAR */}
                    <div className="bg-white border border-[#D9D9D9] rounded-[24px] p-5 shadow-sm">
                        <h2 className="text-[22px] font-bold text-black">Komentar ({komentarList.length})</h2>

                        {/* INPUT */}
                        <div className="mt-5">
                            {/* REPLY INDICATOR */}
                            {replyTo && (
                                <div className="mb-2 flex items-center gap-2 text-xs text-[#4B8B3B] font-medium px-1">
                                    <span>Membalas <strong>@{replyTo.username}</strong></span>
                                    <button onClick={() => setReplyTo(null)} className="text-[#FF3B30] hover:underline font-semibold">
                                        Batal
                                    </button>
                                </div>
                            )}

                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-full bg-[#E8F5E9] flex items-center justify-center shrink-0">
                                    <span className="text-lg font-bold text-[#4B8B3B]">{username?.[0]?.toUpperCase() ?? "?"}</span>
                                </div>
                                <div className="relative flex-1">
                                    <input
                                        type="text"
                                        value={komentar}
                                        onChange={(e) => setKomentar(e.target.value)}
                                        onKeyDown={(e) => e.key === "Enter" && handleKirimKomentar()}
                                        placeholder={replyTo ? `Balas @${replyTo.username}...` : "Tulis Komentar..."}
                                        className="w-full h-[54px] rounded-[16px] border border-[#D9D9D9] bg-white px-5 pr-14 text-sm outline-none focus:border-[#73B956]"
                                    />
                                    <button
                                        onClick={handleKirimKomentar}
                                        disabled={sendingKomentar || !komentar.trim()}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-[12px] bg-[#4B8B3B] hover:bg-[#3F752F] transition-all duration-300 flex items-center justify-center disabled:opacity-50"
                                    >
                                        <img src="/images/sendLapor.png" alt="" className="w-5 h-5 object-contain" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* LIST KOMENTAR */}
                        <div className="mt-7 space-y-6">
                            {komentarList.length === 0 ? (
                                <p className="text-sm text-[#707070] text-center py-4">Belum ada komentar.</p>
                            ) : (
                                komentarList.map((item) => (
                                    <div key={item.id_komentar}>
                                        <KomentarItem
                                            item={item}
                                            username={username}
                                            role={role}
                                            onReply={() => setReplyTo({ id_komentar: item.id_komentar, username: item.username })}
                                            onHapus={handleHapusKomentar}
                                            onEdit={handleEditKomentar}
                                        />

                                        {/* REPLIES */}
                                        {item.replies?.length > 0 && (
                                            <div className="ml-16 mt-4 space-y-4 border-l-2 border-[#E5E5E5] pl-4">
                                                {item.replies.map((reply) => (
                                                    <KomentarItem
                                                        key={reply.id_komentar}
                                                        item={reply}
                                                        username={username}
                                                        role={role}
                                                        isReply
                                                        onHapus={handleHapusKomentar}
                                                        onEdit={handleEditKomentar}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}