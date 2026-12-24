"use client";

import { useEffect, useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Bell, BellRing } from "lucide-react";
import { AdminNotification } from "@/types/type";

const AdminNotificationHandler = () => {
  const { toast } = useToast();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const isAdmin = localStorage.getItem("userRole") === "Admin" || !!localStorage.getItem("adminName");

    if (!isLoggedIn || !isAdmin) return;

    audioRef.current = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
    
    const checkNotifications = async () => {
      try {
        const res = await fetch("/api/admin/notifications");
        const data = await res.json();

        if (data.notifications && data.notifications.length > 0) {
          data.notifications.forEach((notif: AdminNotification) => {
            if (audioRef.current) {
              audioRef.current.play().catch(() => console.log("Audio play blocked"));
            }

            toast({
              title: "🔔 Pesan Baru dari Website!",
              duration: 1000000,
              description: (
                <div className="mt-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                    <span className="font-black text-admin text-sm uppercase">{notif.name}</span>
                  </div>
                  <p className="text-xs text-slate-500 font-bold mb-2">{notif.email}</p>
                  <div className="bg-white p-2 rounded-lg border border-slate-100 italic text-[11px] text-slate-600">
                    &quot;{notif.subject}&quot;
                  </div>
                </div>
              ),
              variant: "default",
            });
          });
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    };

    const interval = setInterval(checkNotifications, 5000);
    checkNotifications();
    return () => clearInterval(interval);
  }, [toast]);

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 items-end">
      <div className="flex items-center gap-2 px-3 py-1.5 bg-white/80 backdrop-blur-md rounded-full border border-slate-200 shadow-sm">
        <div className="relative">
          <Bell size={14} className="text-slate-400" />
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full animate-ping" />
        </div>
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Monitoring Web Requests</span>
      </div>
    </div>
  );
};

export default AdminNotificationHandler;
