"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { ScrollText } from "lucide-react";

interface LogItem {
  id: string;
  username: string;
  action: string;
  entityType: string;
  details: string;
  createdAt: string;
}

export default function LogsPage() {
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [actionFilter, setActionFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => d.user && setUser(d.user));
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = actionFilter ? `?action=${actionFilter}` : "";
    fetch(`/api/logs${qs}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.logs) setLogs(d.logs);
        setLoading(false);
      });
  }, [actionFilter]);

  const badgeColor = (action: string) => {
    switch (action) {
      case "CREATE":
        return "bg-emerald-500/20 text-emerald-300";
      case "UPDATE":
        return "bg-amber-500/20 text-amber-300";
      case "DELETE":
        return "bg-red-500/20 text-red-300";
      case "BACKUP":
      case "RESTORE":
        return "bg-sky-500/20 text-sky-300";
      default:
        return "bg-indigo-500/20 text-indigo-300";
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar username={user?.username || "..."} role={user?.role || "USER"} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
              <ScrollText className="h-6 w-6 text-indigo-400" />
              Log Aktivitas
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Riwayat login, perubahan data bookmark, serta backup & restore database.
            </p>
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Semua Aksi</option>
            <option value="LOGIN">LOGIN</option>
            <option value="CREATE">CREATE</option>
            <option value="UPDATE">UPDATE</option>
            <option value="DELETE">DELETE</option>
            <option value="BACKUP">BACKUP</option>
            <option value="RESTORE">RESTORE</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Aksi</th>
                  <th className="px-4 py-3">Entitas</th>
                  <th className="px-4 py-3">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                      Memuat log...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                      Belum ada catatan aktivitas.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/40">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-400">
                        {new Date(log.createdAt).toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-3 font-medium text-white">{log.username}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-semibold ${badgeColor(
                            log.action
                          )}`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-300">{log.entityType}</td>
                      <td className="px-4 py-3 text-slate-300">{log.details}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
