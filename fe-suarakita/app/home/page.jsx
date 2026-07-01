"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import UserSidebar from "../components/UserSideBar";
import { ambilStatistikSaya, ambilSemuaLaporan, ambilKategori } from "@/lib/api";

const STATUS_CONFIG = {
    menunggu: { label: "Menunggu", bg: "bg-[#E8F4FD]", text: "text-[#2196F3]" },
    dikerjakan: { label: "Dikerjakan", bg: "bg-[#FFF8E1]", text: "text-[#FF9800]" },
    selesai: { label: "Selesai", bg: "bg-[#E8F5E9]", text: "text-[#4CAF50]" },
    ditolak: { label: "Ditolak", bg: "bg-[#FFEBEE]", text: "text-[#F44336]" },
};

const KATEGORI_ICON_MAP = {
    "Keamanan & Ketertiban": {
        icon: "/images/kategoriKeamanan.png",
        iconLarge: "/images/kategoriKeamanan.png",
        image: "/images/contoh-keamanan.png",
        tips: "Sertakan lokasi yang jelas dan foto kondisi agar laporan lebih cepat ditindaklanjuti.",
    },
    "Infrastruktur": {
        icon: "/images/kategoriInfrastruktur.png",
        iconLarge: "/images/kategoriInfrastruktur.png",
        image: "/images/contoh-infrastruktur.png",
        tips: "Foto kerusakan dari beberapa sudut agar lebih jelas.",
    },
    "Utilitas Publik": {
        icon: "/images/kategoriUtilitas.png",
        iconLarge: "/images/kategoriUtilitas.png",
        image: "/images/contoh-utilitas.png",
        tips: "Tambahkan waktu kejadian dan lokasi detail.",
    },
    "Lingkungan": {
        icon: "/images/kategoriLingkungan.png",
        iconLarge: "/images/kategoriLingkungan.png",
        image: "/images/contoh-lingkungan.png",
        tips: "Foto dari jarak dekat dan jauh agar skala masalah terlihat jelas.",
    },
    "Sosial & Masyarakat": {
        icon: "/images/kategoriSosial.png",
        iconLarge: "/images/kategoriSosial.png",
        image: "/images/contoh-sosial.png",
        tips: "Hindari memotret wajah orang tanpa izin untuk menjaga privasi.",
    },
    "Lainnya": {
        icon: "/images/kategoriLainnya.png",
        iconLarge: "/images/kategoriLainnya.png",
        image: "/images/contoh-lainnya.png",
        tips: "Jelaskan masalah sedetail mungkin agar petugas bisa menindaklanjuti.",
    },
};

function StatusBadge({ status }) {
    const s = STATUS_CONFIG[status?.toLowerCase()] ?? { label: status, bg: "bg-gray-100", text: "text-gray-500" };
    return (
        <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${s.bg} ${s.text}`}>
            {s.label}
        </span>
    );
}

export default function UserHomePage() {
    const [statistik, setStatistik] = useState({ ditolak: 0, diproses: 0, selesai: 0, total: 0 });
    const [username, setUsername] = useState("");
    const [kategoriList, setKategoriList] = useState([]);
    const [selectedKategori, setSelectedKategori] = useState(null);
    const [semuaLaporan, setSemuaLaporan] = useState([]);
    const [loadingLaporan, setLoadingLaporan] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split(".")[1]));
                setUsername(payload.username);
            } catch (_) { }
        }

        ambilStatistikSaya()
            .then((res) => setStatistik(res.data))
            .catch(console.error);

        ambilKategori()
            .then((res) => {
                const list = (res.data ?? []).map((item) => ({
                    ...item,
                    ...(KATEGORI_ICON_MAP[item.nama_kategori] ?? {
                        icon: "/images/kategoriLainnya.png",
                        iconLarge: "/images/kategoriLainnya.png",
                        image: "/images/contoh-lainnya.png",
                        tips: "Jelaskan masalah sedetail mungkin.",
                    }),
                    contoh: item.contoh_masalah?.split(",").map((c) => c.trim()) ?? [],
                    slug: item.nama_kategori.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-"),
                }));
                setKategoriList(list);
                if (list.length > 0) setSelectedKategori(list[0]);
            })
            .catch(console.error);

        ambilSemuaLaporan()
            .then((res) => {
                const list = Array.isArray(res) ? res : res.data ?? [];
                setSemuaLaporan(list.slice(0, 4));
            })
            .catch(console.error)
            .finally(() => setLoadingLaporan(false));
    }, []);

    const statsCard = [
        // sesudah — tambahkan fallback 0
        { icon: "/images/laporTolak.png", label: "Ditolak", value: statistik?.ditolak ?? 0 },
        { icon: "/images/laporProses.png", label: "Sedang Diproses", value: statistik?.diproses ?? 0 },
        { icon: "/images/laporSelesai.png", label: "Selesai", value: statistik?.selesai ?? 0 },
        { icon: "/images/totalLapor.png", label: "Total Laporan", value: statistik?.total ?? 0 },
    ];

    return (
        <main className="flex min-h-screen bg-[#F5F5F5]">
            <UserSidebar />

            <section className="flex-1 lg:ml-[260px] overflow-hidden pb-20 lg:pb-0">

                {/* HERO */}
                <div className="relative">
                    <div className="relative overflow-hidden bg-[#FEFCF5] min-h-[280px] md:min-h-[360px]">
                        <img
                            src="/images/bg-home.png"
                            alt=""
                            className="absolute left-1/2 bottom-[-40px] -translate-x-1/2 w-[90%] md:w-[100%] max-w-none h-auto object-contain z-0"
                        />
                        <div className="relative z-10 px-5 sm:px-7 md:px-10 pt-6 md:pt-9">
                            <h1 className="text-[22px] sm:text-[26px] md:text-[42px] font-bold leading-tight text-black font-[Poppins]">
                                Halo, {username || "..."}!
                            </h1>
                            <p className="mt-1 text-[#707070] text-xs sm:text-sm font-medium md:text-[16px] max-w-[620px]">
                                Terima kasih sudah berkontribusi untuk lingkungan yang lebih baik
                            </p>
                            <Link
                                href="/buat-laporan"
                                className="mt-4 md:mt-7 inline-flex items-center gap-2 bg-[#FFA02E] hover:bg-[#f2911e] transition-all duration-300 text-white font-semibold text-xs sm:text-sm md:text-base px-3 sm:px-4 md:px-5 py-2.5 sm:py-3 md:py-4 rounded-xl md:rounded-2xl shadow-md hover:-translate-y-1"
                            >
                                <img src="/images/add.png" alt="" className="w-4 h-4 md:w-5 md:h-5 object-contain" />
                                Laporkan Sekarang
                            </Link>
                        </div>
                    </div>

                    {/* FLOATING STATS */}
                    <div className="relative md:absolute md:left-1/2 md:-translate-x-1/2 md:-bottom-16 mt-5 md:mt-0 w-[97%] mx-auto bg-[#FFFFFF] rounded-[24px] md:rounded-[28px] border border-[#D9D9D9]  px-4 sm:px-6 md:px-8 py-5 md:py-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 md:gap-7">
                            {statsCard.map((item) => (
                                <div key={item.label} className="flex items-center gap-3 md:gap-4">
                                    <img src={item.icon} alt={item.label} className="w-[58px] h-[58px] md:w-[68px] md:h-[68px] object-contain shrink-0" />
                                    <div>
                                        <p className="text-[#707070] text-xs md:text-sm">{item.label}</p>
                                        <h3 className="text-[30px] md:text-[38px] font-bold leading-none">{item.value}</h3>
                                        <span className="text-[#707070] text-xs md:text-sm">Laporan</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="hidden md:block h-20" />

                {/* MAIN CONTENT */}
                <div className="px-4 md:px-6 pb-10 mt-5 md:mt-0">
                    <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_0.8fr] gap-5">

                        {/* KATEGORI LAPORAN */}
                        <div className="bg-[#FFFFFF] border border-[#D9D9D9] rounded-[28px] p-4 md:p-5">
                            <div>
                                <h2 className="text-[20px] font-bold text-black">Kategori Laporan</h2>
                                <p className="text-[#707070] text-sm mt-1">
                                    Pilih kategori untuk melihat penjelasan, contoh, dan tips pelaporan
                                </p>
                            </div>

                            <div className="mt-5 flex flex-col lg:flex-row gap-4">

                                {/* LIST KATEGORI */}
                                <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 shrink-0">
                                    {kategoriList.map((item) => {
                                        const active = selectedKategori?.id_kategori === item.id_kategori;
                                        return (
                                            <button
                                                key={item.id_kategori}
                                                onClick={() => setSelectedKategori(item)}
                                                className={`min-w-[160px] lg:min-w-0 lg:w-[210px] flex items-center justify-between gap-3 px-4 py-3 rounded-[16px] border transition-all duration-200 text-left ${active ? "border-[#7DBE63] bg-[#F7FFF2]" : "border-[#D9D9D9] bg-white hover:bg-[#FAFAFA]"
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={item.icon}
                                                        alt={item.nama_kategori}
                                                        className="w-[38px] h-[38px] object-contain shrink-0"
                                                    />
                                                    <span className="text-sm font-semibold text-black leading-tight">
                                                        {item.nama_kategori}
                                                    </span>
                                                </div>
                                                {active && (
                                                    <img src="/images/green-arrow.png" alt="" className="w-4 h-4 object-contain shrink-0" />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                {selectedKategori && (
                                    <div className="flex-1 border border-[#D9D9D9] rounded-[18px] bg-white p-4">

                                        {/* Baris 1: icon + judul + deskripsi */}
                                        <div className="flex items-start gap-3 mb-4">
                                            <img
                                                src={selectedKategori.iconLarge}
                                                alt={selectedKategori.nama_kategori}
                                                className="w-[52px] h-[52px] object-contain shrink-0"
                                            />
                                            <div>
                                                <h3 className="text-[20px] md:text-[22px] font-bold text-black leading-tight">
                                                    {selectedKategori.nama_kategori}
                                                </h3>
                                                <p className="text-[#707070] text-sm mt-1 leading-relaxed">
                                                    {selectedKategori.deskripsi}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Baris 2: contoh masalah (kiri) + gambar (kanan) */}
                                        <div className="flex flex-col md:flex-row gap-4">
                                            {/* Kiri: contoh masalah */}
                                            <div className="flex-1">
                                                <h4 className="text-[15px] font-bold text-black mb-3">Contoh masalah</h4>
                                                <div className="space-y-2">
                                                    {(selectedKategori.contoh ?? []).map((c, i) => (
                                                        <div key={i} className="flex items-center gap-2">
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4D9134" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                                                                <polyline points="20 6 9 17 4 12" />
                                                            </svg>
                                                            <span className="text-sm text-black">{c}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Kanan: gambar */}
                                            <div className="w-full md:w-[260px] shrink-0">
                                                <img
                                                    src={selectedKategori.image}
                                                    alt={selectedKategori.nama_kategori}
                                                    className="w-full h-[160px] md:h-[200px] object-cover rounded-[14px]"
                                                />
                                            </div>
                                        </div>

                                        {/* Tips */}
                                        <div className="mt-4 bg-[#D8EDC9] rounded-[14px] p-3 flex items-start gap-3">
                                            <img src="/images/idea-green.png" alt="" className="w-9 h-9 object-contain shrink-0" />
                                            <div>
                                                <h5 className="text-sm font-bold text-[#2D6120]">Tips melaporkan</h5>
                                                <p className="text-xs text-[#5D7554] mt-1">{selectedKategori.tips}</p>
                                            </div>
                                        </div>

                                        {/* CTA */}
                                        <Link
                                            href={`/buat-laporan?kategori=${selectedKategori.id_kategori}`}
                                            className="mt-4 w-full bg-[#4D9134] hover:bg-[#40792b] transition-all duration-300 rounded-[14px] py-4 flex items-center justify-center gap-3"
                                        >
                                            <img src="/images/edit-white.png" alt="" className="w-5 h-5 object-contain" />
                                            <div className="text-left">
                                                <h5 className="text-white text-sm font-bold">
                                                    Buat laporan {selectedKategori.nama_kategori.toLowerCase()}
                                                </h5>
                                                <p className="text-[#D8EDC9] text-xs">
                                                    Kategori akan otomatis dipilih di form laporan
                                                </p>
                                            </div>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* SEMUA LAPORAN */}
                        <div className="bg-[#FFFFFF] border border-[#D9D9D9] rounded-[24px] p-4 md:p-5 flex flex-col">
                            <h2 className="text-[20px] font-bold text-black">Semua Laporan</h2>

                            <div className="mt-4 flex flex-col gap-3 flex-1">
                                {loadingLaporan ? (
                                    Array.from({ length: 4 }).map((_, i) => (
                                        <div key={i} className="flex gap-3 bg-white rounded-[16px] p-3 animate-pulse">
                                            <div className="w-[72px] h-[72px] bg-gray-200 rounded-[12px] shrink-0" />
                                            <div className="flex-1 space-y-2 pt-1">
                                                <div className="h-3.5 bg-gray-200 rounded w-3/4" />
                                                <div className="h-3 bg-gray-200 rounded w-1/2" />
                                                <div className="h-5 bg-gray-200 rounded w-1/4 mt-1" />
                                            </div>
                                        </div>
                                    ))
                                ) : semuaLaporan.length === 0 ? (
                                    <p className="text-sm text-[#707070] text-center py-8">Belum ada laporan.</p>
                                ) : (
                                    semuaLaporan.map((laporan) => (
                                        <Link
                                            key={laporan.id_laporan}
                                            href={`/laporan/${laporan.id_laporan}?from=home`}
                                            className="flex gap-3 bg-white rounded-[16px] p-3 border border-[#EFEFEF] hover:border-[#C8E6B0] hover:shadow-sm transition-all duration-200"
                                        >
                                            <div className="w-[72px] h-[72px] shrink-0 rounded-[12px] overflow-hidden bg-gray-100">
                                                {laporan.gambar ? (
                                                    <img
                                                        src={`http://localhost:5000/uploads/${laporan.gambar}`}
                                                        alt={laporan.judul}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-[#F0F4EC]">
                                                        <img src="/images/totalLapor.png" alt="" className="w-8 h-8 object-contain opacity-40" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-black leading-snug line-clamp-1">{laporan.judul}</p>
                                                <p className="text-xs text-[#909090] mt-0.5 line-clamp-1">{laporan.lokasi ?? "—"}</p>
                                                <div className="mt-2">
                                                    <StatusBadge status={laporan.status} />
                                                </div>
                                            </div>
                                        </Link>
                                    ))
                                )}
                            </div>

                            <Link
                                href="/semua-laporan"
                                className="mt-4 w-full border border-[#4D9134] text-[#4D9134] hover:bg-[#F0F9EB] transition-all duration-200 rounded-[14px] py-3 flex items-center justify-center gap-2 font-semibold text-sm"
                            >
                                Lihat Semua
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M9 18l6-6-6-6" />
                                </svg>
                            </Link>
                        </div>

                    </div>

                    {/* GREEN CARD */}
                    <div className="relative overflow-hidden mt-5 bg-[#CFE8BF] rounded-[24px] min-h-[170px] px-6 md:px-8 py-7 flex items-center">

                        <div className="relative z-10 max-w-[590px]">
                            <h2 className="text-[20px] md:text-[28px] font-bold text-black leading-tight">
                                Yuk, bersama jaga lingkungan kita!
                            </h2>
                            <p className="mt-3 text-[#5F6D57] text-sm md:text-[15px] leading-relaxed">
                                Laporkan masalah di sekitar Anda dan bantu ciptakan lingkungan yang lebih baik.
                            </p>
                        </div>

                        <img
                            src="/images/inbox.png"
                            alt="Inbox"
                            className="absolute right-35 top-[-1px] w-[270px] sm:w-[310px] md:w-[350px] lg:w-[390px] object-contain pointer-events-none"
                        />
                    </div>
                </div>

            </section>
        </main>
    );
}