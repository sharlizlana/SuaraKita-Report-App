"use client";

import { useState } from "react";

export default function KomentarItem({ item, username, role, isReply = false, onReply, onHapus, onEdit }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const isOwner = item.username === username;
    const isAdmin = role === "admin" || role === "super admin";
    const canModify = isOwner || isAdmin;

    return (
        <div className="flex items-start gap-4 relative">
            {/* AVATAR */}
            <div className={`${isReply ? "w-9 h-9" : "w-12 h-12"} rounded-full bg-[#E8F5E9] flex items-center justify-center shrink-0`}>
                <span className={`${isReply ? "text-sm" : "text-lg"} font-bold text-[#4B8B3B]`}>
                    {item.username?.[0]?.toUpperCase() ?? "?"}
                </span>
            </div>

            {/* CONTENT */}
            <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`font-bold text-black ${isReply ? "text-xs" : "text-sm"}`}>{item.username}</h3>
                    {item.role === "admin" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E8F4FF] text-[#1E88E5] text-[10px] font-bold">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3">
                                <path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0 1 12 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 0 1 3.498 1.307 4.491 4.491 0 0 1 1.307 3.497A4.49 4.49 0 0 1 21.75 12a4.49 4.49 0 0 1-1.549 3.397 4.491 4.491 0 0 1-1.307 3.497 4.491 4.491 0 0 1-3.497 1.307A4.49 4.49 0 0 1 12 21.75a4.49 4.49 0 0 1-3.397-1.549 4.491 4.491 0 0 1-3.497-1.307 4.491 4.491 0 0 1-1.307-3.497A4.49 4.49 0 0 1 2.25 12a4.49 4.49 0 0 1 1.549-3.397 4.491 4.491 0 0 1 1.307-3.497 4.491 4.491 0 0 1 3.497-1.307Zm7.007 6.387a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" clipRule="evenodd" />
                            </svg>
                            Admin
                        </span>
                    )}
                    {item.role === "super admin" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF0D8] text-[#FF9800] text-[10px] font-bold">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3">
                                <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z" clipRule="evenodd" />
                            </svg>
                            Super Admin
                        </span>
                    )}
                    <span className="text-xs text-[#909090]">
                        {item.tanggal ? new Date(item.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                    </span>
                </div>
                <p className="mt-1 text-sm text-[#707070] leading-relaxed">{item.isi_komentar}</p>
                {!isReply && onReply && (
                    <button onClick={onReply} className="mt-1 text-xs text-[#4B8B3B] font-semibold hover:underline">
                        Balas
                    </button>
                )}
            </div>

            {/* 3 TITIK */}
            {canModify && (
                <div className="relative shrink-0">
                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="w-8 h-8 flex items-center justify-center text-[#909090] hover:text-black rounded-full hover:bg-[#F5F5F5] transition-all"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-5 h-5">
                            <circle cx="12" cy="5" r="1.8" />
                            <circle cx="12" cy="12" r="1.8" />
                            <circle cx="12" cy="19" r="1.8" />
                        </svg>
                    </button>

                    {menuOpen && (
                        <div className="absolute right-0 top-9 z-50 bg-white border border-[#E5E5E5] rounded-[14px] shadow-lg overflow-hidden w-[120px]">
                            {isOwner && (
                                <button
                                    onClick={() => { onEdit(item); setMenuOpen(false); }}
                                    className="w-full px-4 py-3 text-sm text-left text-black hover:bg-[#F5F5F5] flex items-center gap-2"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
                                    </svg>
                                    Edit
                                </button>
                            )}
                            <button
                                onClick={() => { onHapus(item.id_komentar); setMenuOpen(false); }}
                                className="w-full px-4 py-3 text-sm text-left text-[#FF3B30] hover:bg-[#FFF5F5] flex items-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                </svg>
                                Hapus
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}