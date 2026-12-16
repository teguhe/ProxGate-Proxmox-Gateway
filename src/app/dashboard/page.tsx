import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import { Layers, Server, Cpu, Globe, ExternalLink, Star } from "lucide-react";

export const instant = false;

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/");

  const groups = await prisma.hypervisorGroup.findMany({
    orderBy: { name: "asc" },
    include: {
      nodes: {
        orderBy: { name: "asc" },
        include: {
          guests: {
            orderBy: { name: "asc" },
            include: {
              services: {
                orderBy: [{ isFavorite: "desc" }, { name: "asc" }],
              },
            },
          },
        },
      },
    },
  });

  const totalNodes = groups.reduce((acc, g) => acc + g.nodes.length, 0);
  const totalGuests = groups.reduce(
    (acc, g) => acc + g.nodes.reduce((nAcc, n) => nAcc + n.guests.length, 0),
    0
  );
  const totalServices = groups.reduce(
    (acc, g) =>
      acc +
      g.nodes.reduce(
        (nAcc, n) => nAcc + n.guests.reduce((gAcc, gu) => gAcc + gu.services.length, 0),
        0
      ),
    0
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar username={session.username} role={session.role} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Dashboard Infrastruktur</h1>
          <p className="mt-1 text-sm text-slate-400">
            Rekapitulasi bookmark per Hypervisor Group, Node, VM/LXC, dan Service.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Hypervisor Group</span>
              <Layers className="h-4 w-4 text-indigo-400" />
            </div>
            <p className="mt-2 text-3xl font-bold text-white">{groups.length}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Total Node</span>
              <Server className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-3xl font-bold text-white">{totalNodes}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">VM / LXC</span>
              <Cpu className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-2 text-3xl font-bold text-white">{totalGuests}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Service Bookmark</span>
              <Globe className="h-4 w-4 text-sky-400" />
            </div>
            <p className="mt-2 text-3xl font-bold text-white">{totalServices}</p>
          </div>
        </div>

        {/* Nested Hierarchy */}
        <div className="space-y-6">
          {groups.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
              Belum ada data Hypervisor Group. Silakan tambahkan melalui halaman Admin.
            </div>
          ) : (
            groups.map((group) => (
              <section
                key={group.id}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Layers className="h-5 w-5 text-indigo-400" />
                    <div>
                      <h2 className="text-lg font-bold text-white">{group.name}</h2>
                      {group.description && (
                        <p className="text-xs text-slate-400">{group.description}</p>
                      )}
                    </div>
                  </div>
                  <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
                    {group.type} • {group.nodes.length} Node
                  </span>
                </div>

                <div className="divide-y divide-slate-800/80 p-4 sm:p-6">
                  {group.nodes.length === 0 ? (
                    <p className="text-xs text-slate-500">Belum ada node di group ini.</p>
                  ) : (
                    group.nodes.map((node) => (
                      <div key={node.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <Server className="h-4 w-4 text-emerald-400" />
                            <span className="font-semibold text-white">{node.name}</span>
                            <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-300">
                              {node.ipAddress}:{node.managementPort}
                            </span>
                          </div>
                          {node.url && (
                            <a
                              href={node.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:underline"
                            >
                              Buka Web UI <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>

                        {/* Guests (VM/LXC) */}
                        <div className="ml-2 grid grid-cols-1 gap-3 border-l-2 border-slate-800 pl-4 md:grid-cols-2">
                          {node.guests.length === 0 ? (
                            <p className="text-xs text-slate-500">Belum ada VM/LXC di node ini.</p>
                          ) : (
                            node.guests.map((guest) => (
                              <div
                                key={guest.id}
                                className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                              >
                                <div className="mb-3 flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                        guest.type === "LXC"
                                          ? "bg-amber-500/20 text-amber-300"
                                          : "bg-sky-500/20 text-sky-300"
                                      }`}
                                    >
                                      {guest.type} {guest.vmid ? `#${guest.vmid}` : ""}
                                    </span>
                                    <span className="font-medium text-white">{guest.name}</span>
                                  </div>
                                  <span className="font-mono text-xs text-slate-400">
                                    {guest.ipAddress}
                                  </span>
                                </div>

                                {/* Services */}
                                <div className="space-y-2">
                                  {guest.services.length === 0 ? (
                                    <p className="text-xs text-slate-600">Tidak ada service.</p>
                                  ) : (
                                    guest.services.map((svc) => (
                                      <a
                                        key={svc.id}
                                        href={svc.url || `${svc.protocol}://${guest.ipAddress}:${svc.port}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900 px-3 py-2 text-xs transition hover:border-indigo-500/50 hover:bg-slate-800"
                                      >
                                        <div className="flex items-center gap-2">
                                          {svc.isFavorite && (
                                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                          )}
                                          <span className="font-medium text-slate-200">
                                            {svc.name}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <span className="font-mono text-indigo-300">
                                            :{svc.port}
                                          </span>
                                          <ExternalLink className="h-3 w-3 text-slate-500" />
                                        </div>
                                      </a>
                                    ))
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
