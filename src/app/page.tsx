"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Server, Layers, Cpu, Globe, Lock, ArrowRight, ShieldCheck } from "lucide-react";

export default function LandingLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login gagal");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 lg:grid-cols-12">
        {/* Left: Landing Hero */}
        <div className="flex flex-col justify-center px-6 py-12 lg:col-span-7 lg:px-12">
          <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <ShieldCheck className="h-4 w-4" />
            SafeBM — Infrastructure Bookmark Manager
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Kelola Semua Node, VM/LXC, dan Port Service dalam Satu Tempat.
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-400">
            Tidak perlu lagi lupa port service atau bingung mencari VM mana yang menjalankan aplikasi tertentu.
            SafeBM memetakan infrastruktur Anda secara hierarkis dan melacak parent setiap service hingga ke node hypervisor-nya.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <Layers className="mb-2 h-5 w-5 text-indigo-400" />
              <h3 className="font-semibold text-white">Hierarki Terstruktur</h3>
              <p className="mt-1 text-xs text-slate-400">
                Group Hypervisor (Proxmox, VMware) → Node → VM / LXC → Service & Port.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <Server className="mb-2 h-5 w-5 text-emerald-400" />
              <h3 className="font-semibold text-white">Pelacakan Parent</h3>
              <p className="mt-1 text-xs text-slate-400">
                Ketahui secara instan di VM/LXC dan Node mana sebuah service berjalan.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <Cpu className="mb-2 h-5 w-5 text-amber-400" />
              <h3 className="font-semibold text-white">Log & Audit Aktivitas</h3>
              <p className="mt-1 text-xs text-slate-400">
                Setiap perubahan bookmark, login, dan backup tercatat rapi di halaman log.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <Globe className="mb-2 h-5 w-5 text-sky-400" />
              <h3 className="font-semibold text-white">Backup & Restore</h3>
              <p className="mt-1 text-xs text-slate-400">
                Ekspor dan pulihkan database SQLite (.db) maupun JSON kapan saja dari panel Admin.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Login Card */}
        <div className="flex items-center justify-center border-t border-slate-800/80 bg-slate-900/40 px-6 py-12 lg:col-span-5 lg:border-l lg:border-t-0">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Masuk ke SafeBM</h2>
                <p className="text-xs text-slate-400">Gunakan akun Anda untuk mengakses bookmark</p>
              </div>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-400">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
              >
                {loading ? "Memproses..." : "Masuk"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400">
              Default admin: <span className="font-mono text-slate-200">admin</span> /{" "}
              <span className="font-mono text-slate-200">admin123</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
