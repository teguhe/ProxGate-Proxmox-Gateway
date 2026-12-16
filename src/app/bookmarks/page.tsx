"use client";

import { useEffect, useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import { Search, ExternalLink, Copy, Check, Star, ChevronRight } from "lucide-react";

interface ServiceItem {
  id: string;
  name: string;
  port: number;
  protocol: string;
  url: string | null;
  description: string | null;
  tags: string | null;
  isFavorite: boolean;
  guest: {
    id: string;
    name: string;
    type: string;
    vmid: number | null;
    ipAddress: string;
    node: {
      id: string;
      name: string;
      ipAddress: string;
      group: {
        id: string;
        name: string;
        type: string;
      };
    };
  };
}

export default function BookmarksPage() {
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("ALL");
  const [guestTypeFilter, setGuestTypeFilter] = useState("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/services").then((r) => r.json()),
    ]).then(([meData, svcData]) => {
      if (meData.user) setUser(meData.user);
      if (svcData.services) setServices(svcData.services);
      setLoading(false);
    });
  }, []);

  const groups = useMemo(() => {
    const map = new Map<string, string>();
    services.forEach((s) => map.set(s.guest.node.group.id, s.guest.node.group.name));
    return Array.from(map.entries());
  }, [services]);

  const filtered = useMemo(() => {
    return services.filter((s) => {
      const matchGroup = groupFilter === "ALL" || s.guest.node.group.id === groupFilter;
      const matchType = guestTypeFilter === "ALL" || s.guest.type === guestTypeFilter;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        String(s.port).includes(q) ||
        s.guest.name.toLowerCase().includes(q) ||
        s.guest.ipAddress.includes(q) ||
        s.guest.node.name.toLowerCase().includes(q) ||
        s.guest.node.group.name.toLowerCase().includes(q);
      return matchGroup && matchType && matchSearch;
    });
  }, [services, groupFilter, guestTypeFilter, search]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar username={user?.username || "..."} role={user?.role || "USER"} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Daftar Bookmark & Pelacakan Parent</h1>
          <p className="mt-1 text-sm text-slate-400">
            Cari service berdasarkan nama, port, IP, atau filter berdasarkan Hypervisor Group dan VM/LXC.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari service, port, IP, VM/LXC, atau node..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">Semua Hypervisor Group</option>
            {groups.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={guestTypeFilter}
            onChange={(e) => setGuestTypeFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">Semua Tipe (VM & LXC)</option>
            <option value="VM">VM saja</option>
            <option value="LXC">LXC saja</option>
          </select>
        </div>

        {/* List */}
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-400">Memuat bookmark...</div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
            Tidak ada bookmark yang cocok dengan filter.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((svc) => {
              const targetUrl =
                svc.url || `${svc.protocol}://${svc.guest.ipAddress}:${svc.port}`;
              const ipPort = `${svc.guest.ipAddress}:${svc.port}`;

              return (
                <div
                  key={svc.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4 transition hover:border-slate-700 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    {/* Parent Tracking Breadcrumb */}
                    <div className="flex flex-wrap items-center gap-1 text-xs text-slate-400">
                      <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 font-medium text-indigo-300">
                        {svc.guest.node.group.name}
                      </span>
                      <ChevronRight className="h-3 w-3 text-slate-600" />
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-medium text-emerald-300">
                        {svc.guest.node.name}
                      </span>
                      <ChevronRight className="h-3 w-3 text-slate-600" />
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-medium text-amber-300">
                        {svc.guest.type} {svc.guest.vmid ? `#${svc.guest.vmid}` : ""} ({svc.guest.name})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {svc.isFavorite && (
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      )}
                      <h3 className="text-base font-bold text-white">{svc.name}</h3>
                      <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-sky-300">
                        {ipPort}
                      </span>
                    </div>

                    {svc.description && (
                      <p className="text-xs text-slate-400">{svc.description}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => handleCopy(svc.id, ipPort)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                    >
                      {copiedId === svc.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy IP:Port
                        </>
                      )}
                    </button>

                    <a
                      href={targetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      Buka
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
