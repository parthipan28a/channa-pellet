"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, Volume2, VolumeX, MailCheck, AlertTriangle } from "lucide-react";

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Ignore browser autoplay restrictions
  }
}

export default function AdminNotificationBell() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const prevUnreadRef = useRef<number | null>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const nextUnread = data.unreadCount || 0;
      if (
        soundEnabled &&
        prevUnreadRef.current !== null &&
        nextUnread > prevUnreadRef.current
      ) {
        playChime();
      }
      prevUnreadRef.current = nextUnread;
      setNotifications(data.notifications || []);
      setUnreadCount(nextUnread);
    } catch {
      // Silent retry on next poll
    }
  }, [soundEnabled]);

  useEffect(() => {
    fetchNotifications();
    const timer = setInterval(fetchNotifications, 10000);
    return () => clearInterval(timer);
  }, [fetchNotifications]);

  const markAsRead = async (id: string, orderNumber?: string) => {
    try {
      await fetch(`/api/notifications/${id}`, { method: "PATCH" });
      fetchNotifications();
      setOpen(false);
      if (orderNumber) {
        router.push(`/admin/orders?search=${encodeURIComponent(orderNumber)}`);
      }
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      await fetch("/api/notifications", { method: "PATCH" });
      fetchNotifications();
    } catch {
      // ignore
    }
  };

  const retryEmail = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await fetch(`/api/notifications/${id}/retry`, { method: "POST" });
      fetchNotifications();
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative flex items-center gap-2">
      <button
        type="button"
        onClick={() => setSoundEnabled((s) => !s)}
        title={soundEnabled ? "Mute order chime" : "Enable order sound alert"}
        className="p-2 rounded-xl bg-aquatic-850 border border-aquatic-700/80 text-slate-400 hover:text-aqua-neon transition-colors"
      >
        {soundEnabled ? <Volume2 className="w-4 h-4 text-aqua-neon" /> : <VolumeX className="w-4 h-4" />}
      </button>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Order Notifications"
        className="relative flex items-center gap-2 px-3 py-2 rounded-xl bg-aquatic-850 border border-aquatic-700/80 hover:border-aqua-neon/50 text-slate-200 transition-all"
      >
        <Bell className={`w-4 h-4 ${unreadCount > 0 ? "text-gold-400 animate-pulse" : "text-aqua-neon"}`} />
        <span className="text-xs font-semibold hidden sm:inline">Notifications</span>
        {unreadCount > 0 && (
          <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-gold-500 text-black text-[11px] font-black flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 sm:w-96 rounded-2xl bg-aquatic-900 border border-aquatic-700 shadow-2xl z-50 overflow-hidden">
          <div className="p-3.5 border-b border-aquatic-800 flex items-center justify-between">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Order Alerts ({unreadCount} unread)
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-[11px] text-aqua-neon hover:underline flex items-center gap-1 font-semibold"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-aquatic-800/70">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No order notifications yet.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  className={`p-3.5 hover:bg-aquatic-800/50 transition-colors space-y-1 ${
                    !n.isRead ? "bg-aquatic-800/40" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => markAsRead(n._id, n.orderNumber)}
                    className="w-full text-left space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        {!n.isRead && <span className="w-2 h-2 rounded-full bg-gold-400" />}
                        {n.title}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(n.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300">{n.message}</p>
                  </button>
                  <div className="flex items-center justify-between gap-2 text-[10px] pt-0.5">
                    {n.type === "system" ? (
                      <span
                        className="text-amber-500 flex items-center gap-1"
                        title={n.emailError || undefined}
                      >
                        <AlertTriangle className="w-3 h-3" /> Action required — review in Orders
                      </span>
                    ) : n.emailStatus === "sent" ? (
                      <span className="text-emerald-500 flex items-center gap-1">
                        <MailCheck className="w-3 h-3" /> Email sent
                      </span>
                    ) : n.emailStatus === "pending" ? (
                      <span className="text-slate-400 flex items-center gap-1">
                        <MailCheck className="w-3 h-3" /> Email sending…
                      </span>
                    ) : (
                      <>
                        <span
                          className="text-amber-500 flex items-center gap-1"
                          title={n.emailError || undefined}
                        >
                          <AlertTriangle className="w-3 h-3" />
                          {n.emailStatus === "skipped_unconfigured"
                            ? "Email not configured"
                            : n.emailStatus === "failed"
                              ? "Email delivery failed"
                              : "Email not sent"}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => retryEmail(e, String(n._id))}
                          className="text-aqua-neon hover:underline font-semibold"
                        >
                          Retry Email
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
