"use client";

import { useState, useEffect } from "react";
import { perbaruiLaporan, ambilKategori } from "@/lib/api";

export default function ModalEditLaporan({ isOpen, onClose, data, onSuccess }) {
    const [form, setForm] = useState({
        judul: data?.judul ?? "",
        id_kategori: data?.id_kategori ?? "",
        deskripsi: data?.deskripsi ?? "",
        lokasi: data?.lokasi ?? "",
    });
    const [kategoriList, setKategoriList] = useState([]);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(
        data?.gambar
            ? data.gambar.startsWith("http") ? data.gambar : `http://localhost:5000/uploads/${data.gambar}`
            : "/images/no-image.png"
    );
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        ambilKategori()
            .then((res) => setKategoriList(Array.isArray(res) ? res : res.data ?? []))
            .catch(console.error);
    }, []);

    if (!isOpen) return null;

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleImage = (e) => {
        const f = e.target.files[0];
        if (!f) return;
        setFile(f);
        setPreview(URL.createObjectURL(f));
    };

    const handleSubmit = async () => {
        setError("");
        if (!form.judul || !form.id_kategori || !form.deskripsi || !form.lokasi) {
            setError("Semua field wajib diisi.");
            return;
        }
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("judul", form.judul);
            formData.append("id_kategori", form.id_kategori);
            formData.append("deskripsi", form.deskripsi);
            formData.append("lokasi", form.lokasi);
            if (file) formData.append("gambar", file);

            await perbaruiLaporan(data.id_laporan ?? data.id, formData);
            onSuccess?.("Laporan berhasil diperbarui!");
            onClose();
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[999] bg-black/20 backdrop-blur-[2px] flex items-center justify-center px-4">
            <div className="relative w-full max-w-[980px] rounded-[28px] bg-[#F8F8F8] border border-[#D9D9D9] shadow-[0_10px_30px_rgba(0,0,0,0.12)] p-5 md:p-7 overflow-y-auto max-h-[92vh]">

                {/* CLOSE */}
                <button onClick={onClose}
                    className="absolute top-5 right-5 w-10 h-10 rounded-full hover:bg-[#ECECEC] transition-all flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[#707070]">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* TITLE */}
                <div>
                    <h1 className="text-[28px] md:text-[38px] font-bold text-black">Edit Laporan</h1>
                    <p className="mt-1 text-[#707070] text-sm">Perbarui informasi laporan yang ingin Anda ubah</p>
                </div>

                {/* ERROR */}
                {error && (
                    <div className="mt-4 px-4 py-3 rounded-[12px] bg-[#FFF0F0] border border-[#FFCDD2] text-[#C62828] text-sm font-medium">
                        {error}
                    </div>
                )}

                {/* CONTENT */}
                <div className="mt-6 flex flex-col lg:flex-row gap-5">

                    {/* LEFT */}
                    <div className="flex-1">

                        {/* JUDUL */}
                        <div>
                            <label className="text-sm font-semibold text-black">Judul Laporan</label>
                            <input type="text" name="judul" value={form.judul} onChange={handleChange}
                                maxLength={100} placeholder="Contoh: Jalan rusak di depan SMA 2"
                                className="mt-2 w-full h-[52px] rounded-[14px] border border-[#D9D9D9] bg-white px-4 text-sm outline-none focus:border-[#73B956]" />
                            <div className="mt-1 text-right text-xs text-[#909090]">{form.judul.length}/100</div>
                        </div>

                        {/* KATEGORI */}
                        <div className="mt-4">
                            <label className="text-sm font-semibold text-black">Kategori Laporan</label>
                            <div className="relative mt-2">
                                <select name="id_kategori" value={form.id_kategori} onChange={handleChange}
                                    className="w-full h-[52px] rounded-[14px] border border-[#D9D9D9] bg-white pl-4 pr-10 text-sm outline-none focus:border-[#73B956] appearance-none cursor-pointer">
                                    <option value="">Pilih kategori</option>
                                    {kategoriList.map((k) => (
                                        <option key={k.id_kategori} value={k.id_kategori}>{k.nama_kategori}</option>
                                    ))}
                                </select>
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070] pointer-events-none">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                                </svg>
                            </div>
                        </div>

                        {/* DESKRIPSI */}
                        <div className="mt-4">
                            <label className="text-sm font-semibold text-black">Deskripsi Laporan</label>
                            <textarea rows={5} name="deskripsi" value={form.deskripsi} onChange={handleChange}
                                maxLength={400} placeholder="Tuliskan deskripsi laporan disini..."
                                className="mt-2 w-full rounded-[14px] border border-[#D9D9D9] bg-white p-4 text-sm resize-none outline-none focus:border-[#73B956]" />
                            <div className="mt-1 text-right text-xs text-[#909090]">{form.deskripsi.length}/400</div>
                        </div>

                        {/* LOKASI */}
                        <div className="mt-4">
                            <label className="text-sm font-semibold text-black">Lokasi Kejadian</label>
                            <input type="text" name="lokasi" value={form.lokasi} onChange={handleChange}
                                placeholder="Contoh: Jl Melati No 12, Depok"
                                className="mt-2 w-full h-[52px] rounded-[14px] border border-[#D9D9D9] bg-white px-4 text-sm outline-none focus:border-[#73B956]" />
                        </div>

                        {/* MAP */}
                        <div className="mt-4 overflow-hidden rounded-[18px] border border-[#D9D9D9]">
                            <iframe
                                src="https://maps.google.com/maps?q=depok&t=&z=13&ie=UTF8&iwloc=&output=embed"
                                className="w-full h-[220px] border-0" loading="lazy" />
                        </div>
                    </div>

                    {/* RIGHT */}
                    <div className="w-full lg:w-[260px] shrink-0 flex flex-col">
                        <label className="text-sm font-semibold text-black">Foto Laporan</label>

                        <div className="mt-2 overflow-hidden rounded-[18px] border border-[#D9D9D9] bg-white">
                            <img src={preview} alt="Preview"
                                className="w-full h-[260px] object-cover"
                                onError={(e) => { e.target.src = "/images/no-image.png"; }} />
                        </div>

                        <label className="mt-4 h-[52px] rounded-[14px] border border-[#73B956] bg-white hover:bg-[#F6FFF1] transition-all flex items-center justify-center gap-2 cursor-pointer">
                            <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
                            <img src="/images/cameraIcon.png" alt="" className="w-5 h-5 object-contain"
                                onError={(e) => e.target.style.display="none"} />
                            <span className="text-[#4B8B3B] font-semibold text-sm">Ganti Foto</span>
                        </label>

                        <button onClick={handleSubmit} disabled={loading}
                            className={`mt-auto w-full h-[58px] rounded-[18px] transition-all flex items-center justify-center gap-3 shadow-md
                                ${loading ? "bg-[#AAAAAA] cursor-not-allowed" : "bg-[#4B8B3B] hover:bg-[#3F752F] cursor-pointer"}`}>
                            <img src="/images/sendLapor.png" alt="" className="w-5 h-5 object-contain"
                                onError={(e) => e.target.style.display="none"} />
                            <span className="text-white text-base font-bold">
                                {loading ? "Menyimpan..." : "Simpan Perubahan"}
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}