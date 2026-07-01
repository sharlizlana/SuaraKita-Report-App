"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminSidebar from "../../components/AdminSideBar";
import { ambilStatistikAdmin, ambilTrenLaporan, ambilStatistikKategori, ambilSemuaLaporan, } from "@/lib/api";
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";

// =====================
// STATUS BADGE
// =====================
const STATUS_CONFIG = {
    menunggu: { label: "Menunggu", bg: "bg-[#E8F4FD]", text: "text-[#2196F3]" },
    diproses: { label: "DiProses", bg: "bg-[#FFF8E1]", text: "text-[#FF9800]" },
    selesai: { label: "Disetujui", bg: "bg-[#E8F5E9]", text: "text-[#4CAF50]" },
    ditolak: { label: "Ditolak", bg: "bg-[#FFEBEE]", text: "text-[#F44336]" },
};

function StatusBadge({ status }) {
    const s = STATUS_CONFIG[status?.toLowerCase()] ?? { label: status, bg: "bg-gray-100", text: "text-gray-500" };
    return (
        <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${s.bg} ${s.text}`}>
            {s.label}
        </span>
    );
}

// CUSTOM TOOLTIP CHART
function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-[#E0E0E0] rounded-[12px] px-4 py-3 shadow-lg text-sm">
            <p className="font-semibold text-black mb-1">{label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ color: p.color }} className="font-medium">{p.name}: {p.value}</p>
            ))}
        </div>
    );
}

const PIE_COLORS = ["#FEE501", "#FF362F", "#FFA02E", "#A148DA", "#1492E7", "#7BBA6A"];


// DASHBOARD PAGE
export default function AdminDashboardPage() {
    const [statistik, setStatistik] = useState({ ditolak: 0, diproses: 0, selesai: 0, total: 0 });
    const [trenData, setTrenData] = useState([]);
    const [kategoriData, setKategoriData] = useState([]);
    const [laporanTerbaru, setLaporanTerbaru] = useState([]);
    const [loading, setLoading] = useState(true);
    const [adminName, setAdminName] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split(".")[1]));
                setAdminName(payload.username ?? "Admin");
            } catch (_) { }
        }

        Promise.all([
            ambilStatistikAdmin(),
            ambilTrenLaporan(),
            ambilStatistikKategori(),
            ambilSemuaLaporan(),
        ])
            .then(([stat, tren, kat, laporan]) => {
                setStatistik(stat.data ?? stat);

                const trenList = Array.isArray(tren) ? tren : tren.data ?? [];
                setTrenData(trenList.map((t) => ({
                    tanggal: t.tanggal ?? t.date ?? t.hari ?? "",
                    jumlah: t.jumlah ?? t.count ?? 0,
                })));

                const katList = Array.isArray(kat) ? kat : kat.data ?? [];
                setKategoriData(katList.map((k) => ({
                    nama: k.nama_kategori ?? k.nama ?? k.kategori ?? "",
                    jumlah: k.jumlah ?? k.count ?? 0,
                })));

                const lapList = Array.isArray(laporan) ? laporan : laporan.data ?? [];
                // filter hanya Selesai & Ditolak
                setLaporanTerbaru(lapList.filter((item) =>
                    item.status === "Selesai" || item.status === "Ditolak"
                ).slice(0, 5));
            })
            .catch(console.error)
            .finally(() => setLoading(false));

    }, []);

    const KATEGORI_CONFIG = {
        "Infrastruktur": { bg: "bg-[#FFE3BA]", text: "text-[#E8722A]" },
        "Keamanan & Ketertiban": { bg: "bg-[#FFE8E8]", text: "text-[#E83A3A]" },
        "Utilitas Publik": { bg: "bg-[#FFFBE6]", text: "text-[#D4A017]" },
        "Lingkungan": { bg: "bg-[#E8F5E9]", text: "text-[#4CAF50]" },
        "Sosial & Masyarakat": { bg: "bg-[#E3F2FD]", text: "text-[#2196F3]" },
        "Lainnya": { bg: "bg-[#F3E8FF]", text: "text-[#9C27B0]" },
    };

    const statsCard = [
        { icon: "/images/laporTolak.png", label: "Ditolak", value: statistik.ditolak, color: "text-[#F44336]" },
        { icon: "/images/laporProses.png", label: "DiProses", value: statistik.diproses, color: "text-[#FF9800]" },
        { icon: "/images/laporSelesai.png", label: "Selesai", value: statistik.selesai, color: "text-[#4CAF50]" },
        { icon: "/images/totalLapor.png", label: "Total Laporan", value: statistik.total, color: "text-black" },
    ];

    const barData = [
        { name: "Selesai", value: statistik.selesai, fill: "#4CAF50" },
        { name: "Diproses", value: statistik.diproses, fill: "#FFA02E" },
        { name: "Ditolak", value: statistik.ditolak, fill: "#F44336" },
    ];

    return (
        <main className="flex min-h-screen bg-[#F5F5F5]">
            <AdminSidebar />

            <section className="flex-1 lg:ml-[260px] p-5 md:p-7 pb-12">

                {/* HEADER */}
                <div className="mb-7">
                    <h1 className="text-[32px] md:text-[40px] font-bold text-black leading-tight">Dashboard</h1>
                    <p className="text-[#707070] text-sm mt-1">
                        Selamat datang, <span className="font-semibold text-[#2F741C]">{adminName}</span>
                    </p>
                </div>

                {/* STATS CARDS */}
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                    {statsCard.map((item) => (
                        <div key={item.label} className="bg-white rounded-[20px] border border-[#ECECEC] px-5 py-5 flex items-center gap-4 shadow-sm">
                            <img src={item.icon} alt={item.label} className="w-[58px] h-[58px] object-contain shrink-0" />
                            <div>
                                <p className="text-[#707070] text-xs">{item.label}</p>
                                <h3 className={`text-[34px] font-bold leading-none ${item.color}`}>
                                    {loading ? <span className="text-[#CCC]">—</span> : item.value}
                                </h3>
                                <span className="text-[#707070] text-xs">Laporan</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* STATISTIK */}
                <div className="bg-white rounded-[22px] border border-[#ECECEC] p-5 md:p-6 mb-6 shadow-sm">
                    <h2 className="text-[20px] font-bold text-black mb-5">Statistik Laporan</h2>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* TREN LINE CHART */}
                        <div>
                            <p className="text-sm font-semibold text-[#444] mb-3">Tren Laporan (7 Hari Terakhir)</p>
                            {loading ? (
                                <div className="h-[200px] bg-gray-100 rounded-[14px] animate-pulse" />
                            ) : (
                                <ResponsiveContainer width="100%" height={200}>
                                    <LineChart data={trenData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                                        <XAxis dataKey="tanggal" tick={{ fontSize: 10, fill: "#999" }} tickLine={false} axisLine={false} />
                                        <YAxis tick={{ fontSize: 10, fill: "#999" }} tickLine={false} axisLine={false} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Line type="monotone" dataKey="jumlah" name="Jumlah Laporan" stroke="#4CAF50" strokeWidth={2.5} dot={{ fill: "#4CAF50", r: 4 }} activeDot={{ r: 6 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        {/* BAR CHART STATUS */}
                        <div>
                            <p className="text-sm font-semibold text-[#444] mb-3">Laporan per Status</p>
                            {loading ? (
                                <div className="h-[200px] bg-gray-100 rounded-[14px] animate-pulse" />
                            ) : (
                                <ResponsiveContainer width="100%" height={200}>
                                    <BarChart data={barData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#999" }} tickLine={false} axisLine={false} />
                                        <YAxis tick={{ fontSize: 10, fill: "#999" }} tickLine={false} axisLine={false} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Bar dataKey="value" name="Jumlah" radius={[8, 8, 0, 0]}>
                                            {barData.map((entry, i) => (
                                                <Cell key={i} fill={entry.fill} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        {/* PIE CHART KATEGORI */}
                        <div>
                            <p className="text-sm font-semibold text-[#444] mb-3">Laporan per Kategori</p>
                            {loading ? (
                                <div className="h-[200px] bg-gray-100 rounded-[14px] animate-pulse" />
                            ) : (
                                <div className="flex flex-col md:flex-row items-center gap-4">
                                    <ResponsiveContainer width={160} height={160}>
                                        <PieChart>
                                            <Pie data={kategoriData} dataKey="jumlah" nameKey="nama" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3}>
                                                {kategoriData.map((_, i) => (
                                                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip formatter={(val, name) => [val, name]} />
                                        </PieChart>
                                    </ResponsiveContainer>

                                    <div className="flex flex-col gap-1.5 text-xs flex-1">
                                        {kategoriData.map((k, i) => {
                                            const total = kategoriData.reduce((s, x) => s + x.jumlah, 0);
                                            const pct = total ? Math.round((k.jumlah / total) * 100) : 0;
                                            return (
                                                <div key={i} className="flex items-center gap-2">
                                                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                                                    <span className="text-[#444] leading-tight truncate">{k.nama}</span>
                                                    <span className="text-[#888] ml-auto pl-2 shrink-0">{k.jumlah} ({pct}%)</span>
                                                </div>
                                            );
                                        })}
                                        {kategoriData.length > 0 && (
                                            <div className="flex items-center gap-2 border-t border-[#EEE] pt-1.5 mt-0.5 font-semibold">
                                                <span className="text-[#444]">Total</span>
                                                <span className="text-black ml-auto pl-2">{kategoriData.reduce((s, x) => s + x.jumlah, 0)}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* DATA LAPORAN TABLE */}
                <div className="bg-white rounded-[22px] border border-[#ECECEC] p-5 md:p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-[20px] font-bold text-black">Data Laporan</h2>
                        <Link href="/admin/data-laporan" className="text-[#2F741C] font-semibold text-sm hover:underline flex items-center gap-1">
                            Lihat Semua
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
                            </svg>
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-[#F0F0F0]">
                                    {["No", "Laporan", "Akun", "Lokasi", "Kategori", "Status", "Waktu"].map((h) => (
                                        <th key={h} className="text-left text-xs font-semibold text-[#909090] pb-3 pr-4 whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    Array.from({ length: 4 }).map((_, i) => (
                                        <tr key={i} className="border-b border-[#F8F8F8]">
                                            {Array.from({ length: 7 }).map((_, j) => (
                                                <td key={j} className="py-4 pr-4">
                                                    <div className="h-3 bg-gray-100 rounded animate-pulse w-[80%]" />
                                                </td>
                                            ))}
                                        </tr>
                                    ))
                                ) : laporanTerbaru.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-10 text-center text-[#AAAAAA] text-sm">Belum ada laporan.</td>
                                    </tr>
                                ) : (
                                    laporanTerbaru.map((lap, i) => (
                                        <tr key={lap.id ?? i} className="border-b border-[#F8F8F8] hover:bg-[#FAFFF7] transition-colors">
                                            <td className="py-4 pr-4 text-[#707070] font-medium">{i + 1}</td>

                                            <td className="py-4 pr-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-[52px] h-[52px] rounded-[10px] overflow-hidden bg-[#F0F4EC] shrink-0">
                                                        {lap.foto || lap.gambar ? (
                                                            <img
                                                                src={
                                                                    lap.gambar.startsWith("http")
                                                                        ? lap.gambar
                                                                        : `http://localhost:5000/uploads/${lap.gambar}`
                                                                }
                                                                onError={(e) => { e.target.style.display = "none"; }}
                                                                alt={lap.judul}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center">
                                                                <img src="/images/totalLapor.png" alt="" className="w-6 h-6 object-contain opacity-30" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <span className="font-semibold text-black leading-snug line-clamp-2 max-w-[160px]">{lap.judul}</span>
                                                </div>
                                            </td>

                                            <td className="py-4 pr-4 text-[#444] whitespace-nowrap">{lap.username ?? lap.nama_user ?? "—"}</td>

                                            <td className="py-4 pr-4 text-[#707070] max-w-[120px]">
                                                <span className="line-clamp-2 text-xs">{lap.lokasi ?? lap.alamat ?? "—"}</span>
                                            </td>

                                            <td className="py-4 pr-4">
                                                {(() => {
                                                    const kat = lap.nama_kategori ?? lap.kategori ?? "—";
                                                    const cfg = KATEGORI_CONFIG[kat] ?? { bg: "bg-[#F5F5F5]", text: "text-[#757575]" };
                                                    return (
                                                        <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${cfg.bg} ${cfg.text}`}>
                                                            {kat}
                                                        </span>
                                                    );
                                                })()}
                                            </td>

                                            <td className="py-4 pr-4">
                                                <StatusBadge status={lap.status} />
                                            </td>

                                            <td className="py-4 text-xs text-[#909090] whitespace-nowrap">
                                                {(() => {
                                                    const raw = lap.tanggal ?? lap.created_at ?? lap.waktu_laporan;
                                                    if (!raw) return "—";
                                                    const d = new Date(raw);
                                                    if (isNaN(d)) return "—";
                                                    return (
                                                        <>
                                                            {d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                                                            <br />
                                                            {d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                                                        </>
                                                    );
                                                })()}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </section>
        </main>
    );
}
