"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import AdminSidebar from "@/app/components/AdminSideBar";
import { ambilSemuaLaporan } from "@/lib/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


const STATUS_CONFIG = {
    selesai: { bg: "bg-[#CFE8B8]", text: "text-[#4B8B3B]", label: "Selesai" },
    ditolak: { bg: "bg-[#FFC6C3]", text: "text-[#FF4A43]", label: "Ditolak" },
};

const KATEGORI_CONFIG = {
    "Infrastruktur": { bg: "bg-[#FFE0B3]", text: "text-[#FF9800]" },
    "Lingkungan": { bg: "bg-[#D8EDC9]", text: "text-[#73B956]" },
    "Sosial & Masyarakat": { bg: "bg-[#D6EBFF]", text: "text-[#2196F3]" },
    "Keamanan & Ketertiban": { bg: "bg-[#FFD8D8]", text: "text-[#FF5A52]" },
    "Utilitas Publik": { bg: "bg-[#FFF0B3]", text: "text-[#E5B800]" },
    "Lainnya": { bg: "bg-[#EAD8FF]", text: "text-[#9B51E0]" },
};

export default function DataLaporanPage() {
    const [laporan, setLaporan] = useState([]);
    const [loading, setLoading] = useState(true);
    const [kategori, setKategori] = useState("Semua Kategori");
    const [status, setStatus] = useState("Semua Status");
    const [sortBy, setSortBy] = useState("Terbaru");
    const [search, setSearch] = useState("");

    useEffect(() => {
        ambilSemuaLaporan()
            .then((res) => {
                const list = Array.isArray(res) ? res : res.data ?? [];
                // hanya tampilkan yang selesai atau ditolak
                setLaporan(list.filter((item) =>
                    item.status === "Selesai" || item.status === "Ditolak"
                ));
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const filtered = useMemo(() => {
        let list = laporan.filter((item) => {
            const matchKategori = kategori === "Semua Kategori" || item.nama_kategori === kategori;
            const matchStatus = status === "Semua Status" || item.status === status;
            const matchSearch = item.judul?.toLowerCase().includes(search.toLowerCase());
            return matchKategori && matchStatus && matchSearch;
        });
        return [...list].sort((a, b) => {
            const da = new Date(a.created_at ?? a.tanggal);
            const db = new Date(b.created_at ?? b.tanggal);
            return sortBy === "Terbaru" ? db - da : da - db;
        });
    }, [laporan, kategori, status, search, sortBy]);

     const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Data Laporan - Suara Kita", 14, 15);
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Diekspor pada: ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`, 14, 22);
        autoTable(doc, {
            startY: 28,
            head: [["No", "Judul Laporan", "Akun", "Lokasi", "Kategori", "Status", "Waktu"]],
            body: filtered.map((item, index) => [
                index + 1,
                item.judul ?? "—",
                item.username ?? "—",
                item.lokasi ?? "—",
                item.nama_kategori ?? "—",
                item.status ?? "—",
                item.created_at ? new Date(item.created_at).toLocaleDateString("id-ID", {
                    day: "numeric", month: "short", year: "numeric"
                }) : "—",
            ]),
            styles: { fontSize: 9 },
            headStyles: { fillColor: [75, 139, 59], textColor: 255, fontStyle: "bold" },
            alternateRowStyles: { fillColor: [245, 250, 245] },
        });
        doc.save("data-laporan-suarakita.pdf");
    };

    return (
        <main className="flex min-h-screen bg-[#F5F5F5]">
            <AdminSidebar />

            <section className="flex-1 lg:ml-[260px] p-4 md:p-6 pb-20 lg:pb-6">

                {/* TITLE */}
                <h1 className="text-[32px] md:text-[46px] font-bold text-black">Data Laporan</h1>
                <p className="mt-1 text-[#707070] text-sm md:text-base">Rekap laporan yang telah selesai atau ditolak.</p>

                {/* FILTER */}
                <div className="mt-6 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                    <div className="flex flex-wrap gap-3">

                        {/* KATEGORI */}
                        <div className="relative">
                            <select value={kategori} onChange={(e) => setKategori(e.target.value)}
                                className="h-[48px] rounded-[14px] border border-[#D9D9D9] bg-white pl-4 pr-10 text-sm outline-none appearance-none cursor-pointer">
                                <option>Semua Kategori</option>
                                <option>Infrastruktur</option>
                                <option>Lingkungan</option>
                                <option>Sosial & Masyarakat</option>
                                <option>Keamanan & Ketertiban</option>
                                <option>Utilitas Publik</option>
                                <option>Lainnya</option>
                            </select>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070] pointer-events-none">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                            </svg>
                        </div>

                        {/* STATUS */}
                        <div className="relative">
                            <select value={status} onChange={(e) => setStatus(e.target.value)}
                                className="h-[48px] rounded-[14px] border border-[#D9D9D9] bg-white pl-4 pr-10 text-sm outline-none appearance-none cursor-pointer">
                                <option>Semua Status</option>
                                <option>Selesai</option>
                                <option>Ditolak</option>
                            </select>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070] pointer-events-none">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                            </svg>
                        </div>

                        {/* SORT */}
                        <div className="relative">
                            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                                className="h-[48px] rounded-[14px] border border-[#D9D9D9] bg-white pl-4 pr-10 text-sm outline-none appearance-none cursor-pointer">
                                <option>Terbaru</option>
                                <option>Terlama</option>
                            </select>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070] pointer-events-none">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                            </svg>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* SEARCH */}
                        <div className="relative">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070]">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                            </svg>
                            <input type="text" placeholder="Cari laporan..." value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full md:w-[240px] h-[48px] rounded-[14px] border border-[#D9D9D9] bg-white pl-11 pr-4 text-sm outline-none" />
                        </div>

                        {/* EXPORT PDF */}
                        <button
                            onClick={handleExportPDF}
                            className="h-[48px] px-5 rounded-[14px] bg-[#4B8B3B] hover:bg-[#3D742F] transition-all active:scale-95 duration-150 text-white font-semibold text-sm whitespace-nowrap"
                        >
                            Export PDF
                        </button>
                    </div>
                </div>

                {/* TABLE */}
                <div className="mt-6 bg-white border border-[#D9D9D9] rounded-[22px] shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead>
                                <tr className="bg-[#F7F7F7] border-b border-[#E5E5E5]">
                                    <th className="py-4 px-4 text-left text-sm font-semibold text-black">No</th>
                                    <th className="py-4 px-4 text-left text-sm font-semibold text-black">Laporan</th>
                                    <th className="py-4 px-4 text-left text-sm font-semibold text-black">Akun</th>
                                    <th className="py-4 px-4 text-left text-sm font-semibold text-black">Lokasi</th>
                                    <th className="py-4 px-4 text-left text-sm font-semibold text-black">Kategori</th>
                                    <th className="py-4 px-4 text-left text-sm font-semibold text-black">Status</th>
                                    <th className="py-4 px-4 text-left text-sm font-semibold text-black">Waktu</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    Array.from({ length: 4 }).map((_, i) => (
                                        <tr key={i} className="border-b border-[#EAEAEA] animate-pulse">
                                            <td className="px-4 py-5"><div className="h-4 w-6 bg-gray-100 rounded" /></td>
                                            <td className="px-4 py-5">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-[78px] h-[78px] bg-gray-100 rounded-xl shrink-0" />
                                                    <div className="h-4 w-40 bg-gray-100 rounded" />
                                                </div>
                                            </td>
                                            <td className="px-4 py-5"><div className="h-4 w-24 bg-gray-100 rounded" /></td>
                                            <td className="px-4 py-5"><div className="h-4 w-32 bg-gray-100 rounded" /></td>
                                            <td className="px-4 py-5"><div className="h-6 w-20 bg-gray-100 rounded-full" /></td>
                                            <td className="px-4 py-5"><div className="h-6 w-16 bg-gray-100 rounded-full" /></td>
                                            <td className="px-4 py-5"><div className="h-4 w-28 bg-gray-100 rounded" /></td>
                                        </tr>
                                    ))
                                ) : filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-16 text-center text-[#707070] text-sm">
                                            Belum ada data laporan.
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((item, index) => {
                                        const statusKey = item.status?.toLowerCase();
                                        const statusCfg = STATUS_CONFIG[statusKey] ?? { bg: "bg-gray-100", text: "text-gray-500", label: item.status };
                                        const kat = item.nama_kategori ?? "—";
                                        const katCfg = KATEGORI_CONFIG[kat] ?? { bg: "bg-gray-100", text: "text-gray-500" };
                                        const gambarUrl = item.gambar
                                            ? item.gambar.startsWith("http") ? item.gambar : `http://localhost:5000/uploads/${item.gambar}`
                                            : null;
                                        const tanggal = item.created_at ?? item.tanggal;

                                        return (
                                            <tr key={item.id_laporan} className="border-b border-[#EAEAEA] hover:bg-[#FAFAFA] transition-colors">
                                                <td className="px-4 py-5 text-sm text-[#707070]">{index + 1}</td>

                                                <td className="px-4 py-5">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-[78px] h-[78px] shrink-0 rounded-xl overflow-hidden bg-gray-100">
                                                            {gambarUrl ? (
                                                                <img src={gambarUrl} alt={item.judul} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <div className="w-full h-full bg-[#F0F4EC] flex items-center justify-center">
                                                                    <span className="text-[#AAAAAA] text-xs text-center px-1">No img</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <Link href={`/laporan/${item.id_laporan}?from=data-laporan`}
                                                            className="font-semibold text-sm text-black hover:text-[#4B8B3B] hover:underline max-w-[200px] line-clamp-2">
                                                            {item.judul}
                                                        </Link>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-5 text-sm text-[#707070]">{item.username ?? "—"}</td>

                                                <td className="px-4 py-5 text-sm text-[#707070] max-w-[180px]">
                                                    <span style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                                                        {item.lokasi ?? "—"}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-5">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${katCfg.bg} ${katCfg.text}`}>
                                                        {kat}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-5">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusCfg.bg} ${statusCfg.text}`}>
                                                        {statusCfg.label}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-5 text-sm text-[#707070] whitespace-nowrap">
                                                    {tanggal ? new Date(tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
        </main>
    );
}