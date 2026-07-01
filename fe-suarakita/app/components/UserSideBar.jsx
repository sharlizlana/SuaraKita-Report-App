"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ModalLogout from "@/app/components/ModalLogout";
import { ambilUnreadNotifikasi } from "@/lib/api";

export default function UserSidebar() {
    const pathname = usePathname();
    const [modalLogout, setModalLogout] = useState(false);
    const [unread, setUnread] = useState(0);

    useEffect(() => {
        // ambil unread count
        const fetchUnread = async () => {
            try {
                const res = await ambilUnreadNotifikasi();
                setUnread(res.total_unread ?? res.count ?? res.data?.count ?? 0);
            } catch (_) { }
        };
        fetchUnread();
        // polling setiap 30 detik
        const interval = setInterval(fetchUnread, 30000);
        return () => clearInterval(interval);
    }, []);

    const menus = [
        { title: "Beranda", icon: "/images/home.png", href: "/home" },
        { title: "Laporan Saya", icon: "/images/form.png", href: "/laporan-saya" },
        { title: "Buat Laporan", icon: "/images/add.png", href: "/buat-laporan" },
        { title: "Notifikasi", icon: "/images/notification.png", href: "/notifikasi", badge: unread },
        { title: "Profil", icon: "/images/user.png", href: "/profil" },
    ];

    return (
        <>
            {modalLogout && <ModalLogout onCancel={() => setModalLogout(false)} />}
            <aside className="fixed left-0 top-0 z-50 w-[260px] h-screen bg-[#326C20] text-white flex flex-col">

                {/* LOGO */}
                <div className="px-8 pt-10 pb-8">
                    <img src="/images/logowhite.png" alt="Suara Kita" className="w-[170px] object-contain" />
                </div>

                {/* MENU */}
                <nav className="flex-1 pl-5 pr-0 py-6">
                    <div className="space-y-4">
                        {menus.map((menu, index) => {
                            const isActive = pathname === menu.href;
                            return (
                                <Link key={index} href={menu.href}
                                    className={`flex items-center gap-5 w-full py-3 pl-6 pr-4 rounded-l-4xl transition-all duration-300 ease-in-out font-[Poppins] group
                                        ${isActive ? "bg-[#4B8B3B]" : "hover:bg-[#4B8B3B]/70"}`}>
                                    <img src={menu.icon} alt={menu.title} className="w-6 h-6 object-contain shrink-0" />
                                    <span className="text-[17px] font-semibold flex-1">{menu.title}</span>

                                    {/* BADGE */}
                                    {menu.badge > 0 && (
                                        <span className="w-5 h-5 rounded-full bg-[#FF3B30] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                            {menu.badge > 99 ? "99+" : menu.badge}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}

                        {/* KELUAR */}
                        <button
                            onClick={() => setModalLogout(true)}
                            className="flex items-center gap-5 w-full py-3 pl-6 pr-4 rounded-l-4xl transition-all duration-300 hover:bg-[#4B8B3B]/70"
                        >
                            <img src="/images/exit.png" alt="Keluar" className="w-6 h-6 object-contain shrink-0" />
                            <span className="text-[17px] font-semibold">Keluar</span>
                        </button>
                    </div>
                </nav>
            </aside>
        </>
    );
}