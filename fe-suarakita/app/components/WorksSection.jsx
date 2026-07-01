"use client";

import { useEffect, useRef, useState } from "react";

// HOOK COUNTER ANIMASI
function useCountUp(target, duration = 2000, start = false) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (!start) return;
        let startTime = null;
        const step = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, [start, target, duration]);

    return count;
}

// KOMPONEN STAT ITEM
function StatItem({ icon, value, suffix, label, border, started }) {
    const count = useCountUp(value, 2000, started);
    return (
        <div className={`text-center px-2 ${border ? "border-r border-[#F7941D]" : ""}`}>
            <img src={icon} alt="" className="w-14 h-14 mx-auto object-contain" />
            <h4 className="mt-2 text-[20px] font-bold text-black">
                {count.toLocaleString()}{suffix}
            </h4>
            <p className="mt-1 text-[15px] text-black leading-tight">{label}</p>
        </div>
    );
}

export default function WorksSection() {
    const [started, setStarted] = useState(false);
    const statRef = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setStarted(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.3 }
        );
        if (statRef.current) observer.observe(statRef.current);
        return () => observer.disconnect();
    }, []);

    const steps = [
        { number: "1", title: "Buat Laporan", desc: "Isi formulir laporan dengan lengkap dan jelas", icon: "/images/buatlaporland.png" },
        { number: "2", title: "Kirim Laporan", desc: "Isi formulir laporan dengan lengkap dan jelas", icon: "/images/kirimlaporland.png" },
        { number: "3", title: "Verifikasi", desc: "Isi formulir laporan dengan lengkap dan jelas", icon: "/images/visibleland.png" },
        { number: "4", title: "Selesai", desc: "Isi formulir laporan dengan lengkap dan jelas", icon: "/images/doneland.png" },
    ];

    const stats = [
        { icon: "/images/laporanland.png", value: 2986, suffix: "+", label: "Laporan Masuk", border: true },
        { icon: "/images/usersland.png", value: 2173, suffix: "+", label: "Laporan Ditindaklanjuti", border: true },
        { icon: "/images/bankland.png", value: 159, suffix: "+", label: "Instansi Terlibat", border: true },
        { icon: "/images/checkedland.png", value: 98, suffix: "%", label: "Tingkat Kepuasan", border: false },
    ];

    return (
        <section id="cara-kerja" className="w-full bg-white py-14 lg:py-18">
            <div className="max-w-[1280px] mx-auto px-6 md:px-10 lg:px-16">

                {/* Title */}
                <h2 className="text-center text-3xl md:text-4xl font-bold text-[#4B8B3B] font-['Poppins']">
                    Bagaimana Cara Kerjanya?
                </h2>

                {/* Steps */}
                <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-6 relative">
                    {steps.map((step, index) => (
                        <div
                            key={index}
                            className="relative flex flex-col items-center text-center group cursor-pointer"
                        >
                            {/* Garis */}
                            {index !== steps.length - 1 && (
                                <div className="hidden lg:block absolute top-[42px] left-[70%] w-[68%] border-t-2 border-dashed border-[#FFA02E] transition-all duration-300 group-hover:border-[#4B8B3B]" />
                            )}

                            {/* ICON WRAPPER — efek hover */}
                            <div className="relative z-10 transition-all duration-300 group-hover:-translate-y-3 group-hover:drop-shadow-[0_12px_20px_rgba(75,139,59,0.25)]">
                                <img
                                    src={step.icon}
                                    alt={step.title}
                                    className="w-24 h-24 object-contain transition-transform duration-300 group-hover:scale-110"
                                />
                            </div>

                            {/* Number */}
                            <div className="mt-2 w-9 h-9 rounded-full bg-[#4B8B3B] text-white flex items-center justify-center font-semibold text-sm transition-all duration-300 group-hover:bg-[#FFA02E] group-hover:scale-110">
                                {step.number}
                            </div>

                            {/* Glow card background on hover */}
                            <div className="absolute inset-0 rounded-[20px] bg-[#F7FFF2] opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 scale-95 group-hover:scale-100" />

                            {/* Text */}
                            <h3 className="mt-4 text-[28px] font-bold text-black font-[Poppins] transition-colors duration-300 group-hover:text-[#4B8B3B]">
                                {step.title}
                            </h3>

                            <p className="mt-2 text-sm text-[#6B6B6B] leading-relaxed max-w-[220px] transition-colors duration-300 group-hover:text-[#4B8B3B]">
                                {step.desc}
                            </p>

                            {/* Tooltip on hover */}
                            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 translate-y-full opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none z-20">
                                <div className="bg-[#4B8B3B] text-white text-xs font-semibold px-3 py-1.5 rounded-full whitespace-nowrap shadow-lg mt-2">
                                    Langkah {step.number} dari {steps.length}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* STAT CARD */}
                <div
                    ref={statRef}
                    className="mt-16 bg-[#FFD8A8] rounded-[28px] w-full lg:w-[120%] relative lg:left-1/2 lg:-translate-x-1/2 px-8 md:px-10 lg:px-12 py-10 md:py-12"
                >
                    <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_3.6fr] gap-8 items-center">

                        {/* LEFT */}
                        <div className="text-center lg:text-left">
                            <h3 className="text-[20px] md:text-[24px] leading-[1.3] font-bold text-[#F7941D] font-['Poppins']">
                                Bersama Kita wujudkan Lingkungan yang Lebih Baik
                            </h3>
                            <p className="mt-3 text-[14px] text-[#6B6B6B] leading-relaxed max-w-[400px]">
                                Setiap laporan Anda akan sangat berarti untuk membangun komunitas yang lebih peduli dan responsif
                            </p>
                        </div>

                        {/* RIGHT STATS */}
                        <div className="grid grid-cols-2 md:grid-cols-4 items-center gap-y-6 md:gap-y-0">
                            {stats.map((stat, i) => (
                                <StatItem key={i} {...stat} started={started} />
                            ))}
                        </div>

                    </div>
                </div>

            </div>
        </section>
    );
}