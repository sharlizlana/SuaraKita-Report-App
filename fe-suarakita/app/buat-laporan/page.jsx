"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import UserSidebar from "../components/UserSideBar";
import { ambilKategori } from "@/lib/api";
import { XCircle, CheckCircle, X } from "lucide-react";
import dynamic from "next/dynamic";

const MapPicker = dynamic(() => import("../components/MapPicker"), { ssr: false });

const KATEGORI_ICON_MAP = {
    "Keamanan & Ketertiban": "/images/kategoriKeamanan.png",
    "Infrastruktur":         "/images/kategoriInfrastruktur.png",
    "Utilitas Publik":       "/images/kategoriUtilitas.png",
    "Lingkungan":            "/images/kategoriLingkungan.png",
    "Sosial & Masyarakat":   "/images/kategoriSosial.png",
    "Lainnya":               "/images/kategoriLainnya.png",
};

// =====================
// TOAST NOTIFICATION
// =====================
function Toast({ type, message, onClose }) {
    useEffect(() => {
        const t = setTimeout(onClose, 4000);
        return () => clearTimeout(t);
    }, []);

    const isSuccess = type === "success";

    return (
        <div className={`
            fixed top-6 right-6 z-[9999]
            flex items-start gap-4
            min-w-[320px] max-w-[420px]
            rounded-[20px] px-5 py-4
            shadow-[0_8px_32px_rgba(0,0,0,0.15)]
            border
            animate-[slideIn_0.3s_ease-out]
            ${isSuccess
                ? "bg-white border-[#73B956]"
                : "bg-white border-red-400"
            }
        `}
        style={{ animation: "slideIn 0.3s ease-out" }}
        >
            {/* Icon lingkaran */}
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isSuccess ? "bg-[#F0FAE8]" : "bg-red-50"}`}>
                {isSuccess
                    ? <CheckCircle size={22} className="text-[#4A8F32]" />
                    : <XCircle size={22} className="text-red-500" />
                }
            </div>

            {/* Teks */}
            <div className="flex-1 min-w-0">
                <p className={`text-sm font-bold ${isSuccess ? "text-[#2E5B1A]" : "text-red-600"}`}>
                    {isSuccess ? "Laporan Berhasil Dikirim!" : "Gagal Mengirim Laporan"}
                </p>
                <p className="text-xs text-[#707070] mt-0.5 leading-relaxed">{message}</p>

                {/* Progress bar */}
                <div className={`mt-3 h-1 rounded-full overflow-hidden ${isSuccess ? "bg-[#D8F0C5]" : "bg-red-100"}`}>
                    <div
                        className={`h-full rounded-full ${isSuccess ? "bg-[#73B956]" : "bg-red-400"}`}
                        style={{ animation: "shrink 4s linear forwards" }}
                    />
                </div>
            </div>

            {/* Close button */}
            <button onClick={onClose} className="text-[#AAAAAA] hover:text-black transition-colors shrink-0 mt-0.5">
                <X size={16} />
            </button>

            <style>{`
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(60px); }
                    to   { opacity: 1; transform: translateX(0);    }
                }
                @keyframes shrink {
                    from { width: 100%; }
                    to   { width: 0%;   }
                }
            `}</style>
        </div>
    );
}

// =====================
// MODAL SUKSES
// =====================
function ModalSukses({ onClose }) {
    return (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
            <div className="bg-white rounded-[28px] p-8 max-w-[400px] w-full shadow-2xl text-center animate-[popIn_0.3s_ease-out]">

                {/* Ilustrasi */}
                <div className="w-24 h-24 rounded-full bg-[#F0FAE8] flex items-center justify-center mx-auto">
                    <CheckCircle size={52} className="text-[#4A8F32]" strokeWidth={1.5} />
                </div>

                <h2 className="mt-5 text-[24px] font-bold text-black">Laporan Terkirim!</h2>
                <p className="mt-2 text-[#707070] text-sm leading-relaxed">
                    Laporan kamu sudah berhasil dikirim dan sedang menunggu ditindaklanjuti oleh petugas.
                </p>

                {/* Info box */}
                <div className="mt-5 bg-[#F7FFF2] border border-[#C5E8AF] rounded-[16px] px-4 py-3 text-left flex items-start gap-3">
                    <img src="/images/informasiLapor.png" alt="" className="w-5 h-5 object-contain mt-0.5 shrink-0" />
                    <p className="text-xs text-[#4A6F35] leading-relaxed">
                        Kamu bisa memantau status laporan di halaman <strong>Laporan Saya</strong>. Kami akan memberikan notifikasi jika ada pembaruan.
                    </p>
                </div>

                {/* Buttons */}
                <div className="mt-6 flex flex-col gap-3">
                    <button
                        onClick={onClose}
                        className="w-full h-[52px] rounded-[16px] bg-[#4A8F32] hover:bg-[#3E7A2A] transition-all text-white font-bold text-sm"
                    >
                        Lihat Laporan Saya
                    </button>
                    <button
                        onClick={() => window.location.reload()}
                        className="w-full h-[52px] rounded-[16px] border border-[#D9D9D9] hover:bg-[#FAFAFA] transition-all text-black font-semibold text-sm"
                    >
                        Buat Laporan Lagi
                    </button>
                </div>
            </div>

            <style>{`
                @keyframes popIn {
                    from { opacity: 0; transform: scale(0.85); }
                    to   { opacity: 1; transform: scale(1);    }
                }
            `}</style>
        </div>
    );
}

// =====================
// HALAMAN UTAMA
// =====================
export default function BuatLaporanPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [kategoriList, setKategoriList] = useState([]);
    const [selectedKategori, setSelectedKategori] = useState(null);
    const [judul, setJudul] = useState("");
    const [deskripsi, setDeskripsi] = useState("");
    const [lokasi, setLokasi] = useState("");
    const [tanggal, setTanggal] = useState("");
    const [waktu, setWaktu] = useState("");
    const [gambar, setGambar] = useState(null);
    const [preview, setPreview] = useState(null);
    const [position, setPosition] = useState([-6.9175, 107.6191]);
    const [loading, setLoading] = useState(false);

    // Toast & modal state
    const [toast, setToast] = useState(null);   // { type: "success"|"error", message: string }
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        const now = new Date();
        setTanggal(now.toISOString().split("T")[0]);
        setWaktu(now.toTimeString().slice(0, 5));

        ambilKategori()
            .then((res) => {
                const list = (res.data ?? []).map((item) => ({
                    ...item,
                    icon: KATEGORI_ICON_MAP[item.nama_kategori] ?? "/images/kategoriLainnya.png",
                }));
                setKategoriList(list);

                const kategoriParam = searchParams.get("kategori");
                if (kategoriParam) {
                    const found = list.find((k) => k.id_kategori === parseInt(kategoriParam));
                    if (found) setSelectedKategori(found);
                } else {
                    setSelectedKategori(list[0]);
                }
            })
            .catch(console.error);
    }, []);

    const handleGambar = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setGambar(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async () => {
        if (!judul || !deskripsi || !lokasi || !selectedKategori || !tanggal || !waktu) {
            setToast({ type: "error", message: "Semua field wajib diisi sebelum mengirim laporan." });
            return;
        }

        try {
            setLoading(true);

            const token = localStorage.getItem("token");
            const formData = new FormData();
            formData.append("id_kategori", selectedKategori.id_kategori);
            formData.append("judul", judul);
            formData.append("deskripsi", deskripsi);
            formData.append("lokasi", lokasi);
            formData.append("tanggal", tanggal);
            formData.append("waktu", waktu);
            if (gambar) formData.append("gambar", gambar);

            const res = await fetch("http://localhost:5000/api/laporan", {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                setToast({ type: "error", message: data.message || "Gagal mengirim laporan." });
                return;
            }

            // Sukses → tampilkan modal
            setShowModal(true);

        } catch {
            setToast({ type: "error", message: "Tidak dapat terhubung ke server. Coba lagi." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen bg-[#F5F5F5]">
            <UserSidebar />

            {/* TOAST */}
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            {/* MODAL SUKSES */}
            {showModal && (
                <ModalSukses onClose={() => { setShowModal(false); router.push("/laporan-saya"); }} />
            )}

            <section className="flex-1 lg:ml-[260px] p-4 md:p-6 pb-20 lg:pb-6">

                {/* HEADER */}
                <div>
                    <h1 className="text-[30px] md:text-[42px] font-bold text-black">Buat Laporan</h1>
                    <p className="text-[#707070] mt-1 text-sm md:text-base">Laporkan masalah di lingkungan sekitar Anda.</p>
                </div>

                {/* CONTENT */}
                <div className="mt-6 grid grid-cols-1 xl:grid-cols-[1.5fr_0.7fr] gap-5">

                    {/* LEFT */}
                    <div className="space-y-5">

                        {/* INFORMASI */}
                        <div className="bg-[#FBFBFB] border border-[#D9D9D9] rounded-[22px] p-4 md:p-5">
                            <div className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded-full bg-[#9DD56D] flex items-center justify-center text-sm font-bold text-[#2E5B1A]">1</div>
                                <h2 className="text-[24px] font-bold text-black">Informasi Laporan</h2>
                            </div>

                            {/* JUDUL */}
                            <div className="mt-6">
                                <label className="text-sm font-semibold text-black">Judul Laporan</label>
                                <input
                                    type="text"
                                    placeholder="Contoh: Jalan rusak di depan SMA 2"
                                    maxLength={100}
                                    value={judul}
                                    onChange={(e) => setJudul(e.target.value)}
                                    className="mt-2 w-full h-[52px] rounded-[14px] border border-[#D9D9D9] bg-white px-4 text-sm outline-none focus:border-[#73B956]"
                                />
                                <div className="mt-1 text-right text-xs text-[#707070]">{judul.length}/100</div>
                            </div>

                            {/* KATEGORI */}
                            <div className="mt-5">
                                <label className="text-sm font-semibold text-black">Kategori Laporan</label>
                                <p className="text-[#707070] text-sm mt-1">Pilih kategori yang sesuai dengan permasalahan Anda.</p>
                                <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {kategoriList.map((item) => (
                                        <button
                                            key={item.id_kategori}
                                            onClick={() => setSelectedKategori(item)}
                                            className={`h-[150px] rounded-[18px] border flex flex-col items-center justify-center gap-4 px-4 transition-all duration-200 ${
                                                selectedKategori?.id_kategori === item.id_kategori
                                                    ? "border-[#73B956] bg-[#F7FFF2]"
                                                    : "border-[#D9D9D9] bg-white hover:bg-[#FAFAFA]"
                                            }`}
                                        >
                                            <img src={item.icon} alt={item.nama_kategori} className="w-[64px] h-[64px] object-contain" />
                                            <span className="text-sm font-semibold text-center leading-tight">{item.nama_kategori}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* DESKRIPSI */}
                            <div className="mt-6">
                                <label className="text-sm font-semibold text-black">Deskripsi Laporan</label>
                                <p className="text-[#707070] text-sm mt-1">Jelaskan laporan secara jelas dan rinci agar mudah dipahami.</p>
                                <textarea
                                    rows={6}
                                    maxLength={600}
                                    placeholder="Tuliskan deskripsi laporan disini..."
                                    value={deskripsi}
                                    onChange={(e) => setDeskripsi(e.target.value)}
                                    className="mt-3 w-full rounded-[14px] border border-[#D9D9D9] bg-white p-4 text-sm resize-none outline-none focus:border-[#73B956]"
                                />
                                <div className="mt-1 text-right text-xs text-[#707070]">{deskripsi.length}/600</div>
                            </div>
                        </div>

                        {/* LAMPIRAN */}
                        <div className="bg-[#FBFBFB] border border-[#D9D9D9] rounded-[22px] p-4 md:p-5">
                            <div className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded-full bg-[#9DD56D] flex items-center justify-center text-sm font-bold text-[#2E5B1A]">2</div>
                                <h2 className="text-[24px] font-bold text-black">Lampiran Bukti</h2>
                            </div>
                            <p className="text-[#707070] text-sm mt-2">Upload foto sebagai bukti pendukung laporan Anda.</p>

                            <label className="mt-5 border-2 border-dashed border-[#CFCFCF] rounded-[18px] bg-white h-[180px] flex flex-col items-center justify-center cursor-pointer hover:border-[#73B956] transition-all overflow-hidden">
                                <input type="file" accept="image/*" className="hidden" onChange={handleGambar} />
                                {preview ? (
                                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <>
                                        <img src="/images/uploadLapor.png" alt="" className="w-14 h-14 object-contain" />
                                        <p className="mt-3 text-sm font-semibold text-black">Klik atau seret file ke sini untuk upload</p>
                                        <p className="text-xs text-[#707070] mt-1">PNG, JPG, JPEG maks 5MB</p>
                                    </>
                                )}
                            </label>

                            {preview && (
                                <button
                                    onClick={() => { setGambar(null); setPreview(null); }}
                                    className="mt-2 text-sm text-red-500 hover:underline"
                                >
                                    Hapus gambar
                                </button>
                            )}

                            <div className="mt-4 bg-[#F9F0C5] rounded-[14px] p-4 flex items-start gap-3">
                                <img src="/images/tipsLapor.png" alt="" className="w-5 h-5 object-contain mt-[2px]" />
                                <p className="text-[#A26B00] text-sm leading-relaxed">
                                    Pastikan laporan tidak mengandung ujaran kebencian, SARA, atau informasi yang tidak benar
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT */}
                    <div className="space-y-5">

                        {/* LOKASI */}
                        <div className="bg-[#FBFBFB] border border-[#D9D9D9] rounded-[22px] p-4 md:p-5">
                            <div className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded-full bg-[#9DD56D] flex items-center justify-center text-sm font-bold text-[#2E5B1A]">3</div>
                                <h2 className="text-[24px] font-bold text-black">Lokasi Kejadian</h2>
                            </div>
                            <p className="text-[#707070] text-sm mt-3">
                                Ketik alamat di kolom pencarian atau klik langsung di peta.
                            </p>

                            {/* MAP dengan search di dalamnya */}
                            <div className="mt-4 h-[360px]">
                                <MapPicker
                                    position={position}
                                    setPosition={setPosition}
                                    setLokasi={setLokasi}
                                />
                            </div>
{/* ALAMAT HASIL — card style */}
                            <div className="mt-4 border border-[#D9D9D9] rounded-[16px] bg-white px-4 py-3 flex items-start gap-3">
                                <img src="/images/locationIcon.png" alt="" className="w-5 h-5 object-contain mt-[2px] shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-black">Lokasi terpilih</p>
                                    {lokasi ? (
                                        <p className="text-sm text-[#444444] mt-1 leading-relaxed">{lokasi}</p>
                                    ) : (
                                        <p className="text-sm text-[#AAAAAA] mt-1">Klik peta atau cari alamat di atas</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* TIPS */}
                        <div className="bg-[#F7D9A8] rounded-[20px] p-5">
                            <div className="flex items-center gap-3">
                                <img src="/images/informasiLapor.png" alt="" className="w-6 h-6 object-contain" />
                                <h3 className="text-[18px] font-bold text-black">Tips Melaporkan</h3>
                            </div>
                            <div className="mt-4 space-y-3">
                                {[
                                    "Gunakan judul yang singkat dan jelas",
                                    "Berikan deskripsi selengkap mungkin",
                                    "Lampirkan foto untuk memperjelas laporan",
                                    "Pastikan lokasi sudah tepat",
                                ].map((item, i) => (
                                    <div key={i} className="flex items-start gap-3">
                                        <span className="text-black mt-[1px]">✓</span>
                                        <p className="text-sm text-[#6D5735] leading-relaxed">{item}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* BUTTON KIRIM */}
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="w-full h-[64px] rounded-[18px] bg-[#4A8F32] hover:bg-[#3E7A2A] transition-all duration-300 flex items-center justify-center gap-3 shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <svg className="w-5 h-5 text-white animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                </svg>
                            ) : (
                                <img src="/images/sendLapor.png" alt="" className="w-5 h-5 object-contain" />
                            )}
                            <span className="text-white text-lg font-bold">
                                {loading ? "Mengirim..." : "Kirim Laporan"}
                            </span>
                        </button>
                    </div>
                </div>
            </section>
        </main>
    );
}
