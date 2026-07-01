"use client";

import { useState } from "react";

export default function Avatar({ src, nama, size = 8 }) {
    const [err, setErr] = useState(false);
    const initials = nama?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() ?? "?";

    if (!src || err) {
        return (
            <div 
                className={`w-${size} h-${size} rounded-full bg-[#E8F5E9] flex items-center justify-center shrink-0`}
            >
                <span className="text-xs font-bold text-[#4B8B3B]">{initials}</span>
            </div>
        );
    }

    return (
        <img
            src={src.startsWith("http") ? src : `http://localhost:5000/uploads/${src}`}
            alt={nama}
            onError={() => setErr(true)}
            className={`w-${size} h-${size} rounded-full object-cover shrink-0`}
        />
    );
}