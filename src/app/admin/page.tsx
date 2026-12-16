"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Shield, Plus, Trash2, Pencil, Download, Upload, Database, CheckCircle2, AlertCircle } from "lucide-react";

type Tab = "groups" | "nodes" | "guests" | "services" | "users" | "backup";

export default function AdminPage() {
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);
  const [tab, setTab] = useState<Tab>("groups");
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [groups, setGroups] = useState<any[]>([]);
  const [nodes, setNodes] = useState<any[]>([]);
  const [guests, setGuests] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  // Form states
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [gName, setGName] = useState("");
  const [gType, setGType] = useState("Proxmox");
  const [gDesc, setGDesc] = useState("");

  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [nGroupId, setNGroupId] = useState("");
  const [nName, setNName] = useState("");
  const [nIp, setNIp] = useState("");
  const [nPort, setNPort] = useState("8006");

  const [editingGuestId, setEditingGuestId] = useState<string | null>(null);
  const [guNodeId, setGuNodeId] = useState("");
  const [guName, setGuName] = useState("");
  const [guType, setGuType] = useState("VM");
  const [guVmid, setGuVmid] = useState("");
  const [guIp, setGuIp] = useState("");

  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [sGuestId, setSGuestId] = useState("");
  const [sName, setSName] = useState("");
  const [sPort, setSPort] = useState("");
  const [sProto, setSProto] = useState("http");
  const [sDesc, setSDesc] = useState("");
  const [sFav, setSFav] = useState(false);

  const [uName, setUName] = useState("");
  const [uPass, setUPass] = useState("");
  const [uRole, setURole] = useState("USER");

  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restoring, setRestoring] = useState(false);

  const notify = (type: "ok" | "err", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const loadAll = async () => {
    const [me, g, n, gu, s, u] = await Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/groups").then((r) => r.json()),
      fetch("/api/nodes").then((r) => r.json()),
      fetch("/api/guests").then((r) => r.json()),
      fetch("/api/services").then((r) => r.json()),
      fetch("/api/users").then((r) => r.json()),
    ]);
    if (me.user) setUser(me.user);
    if (g.groups) {
      setGroups(g.groups);
      if (!nGroupId && g.groups[0]) setNGroupId(g.groups[0].id);
    }
    if (n.nodes) {
      setNodes(n.nodes);
      if (!guNodeId && n.nodes[0]) setGuNodeId(n.nodes[0].id);
    }
    if (gu.guests) {
      setGuests(gu.guests);
      if (!sGuestId && gu.guests[0]) setSGuestId(gu.guests[0].id);
    }
    if (s.services) setServices(s.services);
    if (u.users) setUsers(u.users);
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingGroupId ? "PUT" : "POST";
    const res = await fetch("/api/groups", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editingGroupId, name: gName, type: gType, description: gDesc }),
    });
    if (res.ok) {
      setEditingGroupId(null);
      setGName("");
      setGDesc("");
      notify("ok", editingGroupId ? "Hypervisor Group diperbarui" : "Hypervisor Group ditambahkan");
      loadAll();
    } else notify("err", "Gagal menyimpan group");
  };

  const handleCreateNode = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingNodeId ? "PUT" : "POST";
    const res = await fetch("/api/nodes", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editingNodeId, groupId: nGroupId, name: nName, ipAddress: nIp, managementPort: nPort }),
    });
    if (res.ok) {
      setEditingNodeId(null);
      setNName("");
      setNIp("");
      notify("ok", editingNodeId ? "Node diperbarui" : "Node ditambahkan");
      loadAll();
    } else notify("err", "Gagal menyimpan node");
  };

  const handleCreateGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingGuestId ? "PUT" : "POST";
    const res = await fetch("/api/guests", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editingGuestId, nodeId: guNodeId, name: guName, type: guType, vmid: guVmid, ipAddress: guIp }),
    });
    if (res.ok) {
      setEditingGuestId(null);
      setGuName("");
      setGuVmid("");
      setGuIp("");
      notify("ok", editingGuestId ? "VM/LXC diperbarui" : "VM/LXC ditambahkan");
      loadAll();
    } else notify("err", "Gagal menyimpan VM/LXC");
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingServiceId ? "PUT" : "POST";
    const res = await fetch("/api/services", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingServiceId,
        guestId: sGuestId,
        name: sName,
        port: sPort,
        protocol: sProto,
        description: sDesc,
        isFavorite: sFav,
      }),
    });
    if (res.ok) {
      setEditingServiceId(null);
      setSName("");
      setSPort("");
      setSDesc("");
      setSFav(false);
      notify("ok", editingServiceId ? "Service Bookmark diperbarui" : "Service Bookmark ditambahkan");
      loadAll();
    } else notify("err", "Gagal menyimpan service");
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: uName, password: uPass, role: uRole }),
    });
    if (res.ok) {
      setUName("");
      setUPass("");
      notify("ok", "User ditambahkan");
      loadAll();
    } else {
      const d = await res.json();
      notify("err", d.error || "Gagal menambah user");
    }
  };

  const handleDelete = async (endpoint: string, id: string) => {
    if (!confirm("Yakin ingin menghapus data ini?")) return;
    const res = await fetch(`${endpoint}?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("ok", "Data berhasil dihapus");
      loadAll();
    } else {
      const d = await res.json();
      notify("err", d.error || "Gagal menghapus data");
    }
  };

  const handleRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restoreFile) return;
    if (!confirm("Restore akan menimpa data saat ini. Lanjutkan?")) return;
    setRestoring(true);
    const fd = new FormData();
    fd.append("file", restoreFile);
    const res = await fetch("/api/admin/restore", { method: "POST", body: fd });
    const data = await res.json();
    setRestoring(false);
    if (res.ok) {
      notify("ok", data.message || "Restore berhasil");
      setRestoreFile(null);
      loadAll();
    } else {
      notify("err", data.error || "Restore gagal");
    }
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "groups", label: "Hypervisor Group" },
    { id: "nodes", label: "Node" },
    { id: "guests", label: "VM / LXC" },
    { id: "services", label: "Service Bookmark" },
    { id: "users", label: "Users" },
    { id: "backup", label: "Backup & Restore" },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar username={user?.username || "..."} role={user?.role || "ADMIN"} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
            <Shield className="h-6 w-6 text-indigo-400" />
            Panel Admin
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Kelola data hierarki bookmark, pengguna, serta backup & restore database.
          </p>
        </div>

        {message && (
          <div
            className={`mb-6 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
              message.type === "ok"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-red-500/30 bg-red-500/10 text-red-300"
            }`}
          >
            {message.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            {message.text}
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab: Groups */}
        {tab === "groups" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCreateGroup}
              className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <h2 className="font-bold text-white">
                {editingGroupId ? "Edit Hypervisor Group" : "Tambah Hypervisor Group"}
              </h2>
              <input
                required
                value={gName}
                onChange={(e) => setGName(e.target.value)}
                placeholder="Nama Group (misal: Proxmox Cluster)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <select
                value={gType}
                onChange={(e) => setGType(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="Proxmox">Proxmox</option>
                <option value="VMware">VMware</option>
                <option value="ESXi">ESXi</option>
                <option value="Hyper-V">Hyper-V</option>
                <option value="Other">Other</option>
              </select>
              <input
                value={gDesc}
                onChange={(e) => setGDesc(e.target.value)}
                placeholder="Deskripsi (opsional)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <div className="flex gap-2">
                <button className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
                  <Plus className="h-4 w-4" /> {editingGroupId ? "Update Group" : "Simpan Group"}
                </button>
                {editingGroupId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGroupId(null);
                      setGName("");
                      setGDesc("");
                    }}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-2 lg:col-span-2">
              {groups.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-4"
                >
                  <div>
                    <div className="font-semibold text-white">
                      {g.name}{" "}
                      <span className="ml-2 rounded bg-indigo-500/20 px-2 py-0.5 text-xs text-indigo-300">
                        {g.type}
                      </span>
                    </div>
                    {g.description && <p className="text-xs text-slate-400">{g.description}</p>}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingGroupId(g.id);
                        setGName(g.name);
                        setGType(g.type);
                        setGDesc(g.description || "");
                      }}
                      className="rounded-lg p-2 text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-400"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete("/api/groups", g.id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Nodes */}
        {tab === "nodes" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCreateNode}
              className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <h2 className="font-bold text-white">{editingNodeId ? "Edit Node" : "Tambah Node"}</h2>
              <select
                required
                value={nGroupId}
                onChange={(e) => setNGroupId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <input
                required
                value={nName}
                onChange={(e) => setNName(e.target.value)}
                placeholder="Nama Node (misal: pve-node-01)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                required
                value={nIp}
                onChange={(e) => setNIp(e.target.value)}
                placeholder="IP Address (misal: 10.10.10.11)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                value={nPort}
                onChange={(e) => setNPort(e.target.value)}
                placeholder="Port Management (8006)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <div className="flex gap-2">
                <button className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
                  <Plus className="h-4 w-4" /> {editingNodeId ? "Update Node" : "Simpan Node"}
                </button>
                {editingNodeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNodeId(null);
                      setNName("");
                      setNIp("");
                      setNPort("8006");
                    }}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-2 lg:col-span-2">
              {nodes.map((n) => (
                <div
                  key={n.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-4"
                >
                  <div>
                    <div className="font-semibold text-white">
                      {n.name}{" "}
                      <span className="ml-2 font-mono text-xs text-emerald-400">
                        {n.ipAddress}:{n.managementPort}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">Group: {n.group?.name}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingNodeId(n.id);
                        setNGroupId(n.groupId);
                        setNName(n.name);
                        setNIp(n.ipAddress);
                        setNPort(String(n.managementPort));
                      }}
                      className="rounded-lg p-2 text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-400"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete("/api/nodes", n.id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Guests */}
        {tab === "guests" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCreateGuest}
              className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <h2 className="font-bold text-white">
                {editingGuestId ? "Edit VM / LXC" : "Tambah VM / LXC"}
              </h2>
              <select
                required
                value={guNodeId}
                onChange={(e) => setGuNodeId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.group?.name} → {n.name}
                  </option>
                ))}
              </select>
              <select
                value={guType}
                onChange={(e) => setGuType(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="VM">VM</option>
                <option value="LXC">LXC</option>
              </select>
              <input
                required
                value={guName}
                onChange={(e) => setGuName(e.target.value)}
                placeholder="Nama VM/LXC"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                value={guVmid}
                onChange={(e) => setGuVmid(e.target.value)}
                placeholder="VMID (opsional, misal: 101)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                required
                value={guIp}
                onChange={(e) => setGuIp(e.target.value)}
                placeholder="IP Address (misal: 10.10.10.101)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <div className="flex gap-2">
                <button className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
                  <Plus className="h-4 w-4" /> {editingGuestId ? "Update VM/LXC" : "Simpan VM/LXC"}
                </button>
                {editingGuestId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGuestId(null);
                      setGuName("");
                      setGuVmid("");
                      setGuIp("");
                    }}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-2 lg:col-span-2">
              {guests.map((gu) => (
                <div
                  key={gu.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-4"
                >
                  <div>
                    <div className="font-semibold text-white">
                      <span className="mr-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-xs text-amber-300">
                        {gu.type} {gu.vmid ? `#${gu.vmid}` : ""}
                      </span>
                      {gu.name}
                    </div>
                    <p className="text-xs text-slate-400">
                      Node: {gu.node?.name} • IP: {gu.ipAddress}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingGuestId(gu.id);
                        setGuNodeId(gu.nodeId);
                        setGuName(gu.name);
                        setGuType(gu.type);
                        setGuVmid(gu.vmid ? String(gu.vmid) : "");
                        setGuIp(gu.ipAddress);
                      }}
                      className="rounded-lg p-2 text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-400"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete("/api/guests", gu.id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Services */}
        {tab === "services" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCreateService}
              className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <h2 className="font-bold text-white">
                {editingServiceId ? "Edit Service Bookmark" : "Tambah Service Bookmark"}
              </h2>
              <select
                required
                value={sGuestId}
                onChange={(e) => setSGuestId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                {guests.map((gu) => (
                  <option key={gu.id} value={gu.id}>
                    {gu.node?.name} → {gu.name} ({gu.ipAddress})
                  </option>
                ))}
              </select>
              <input
                required
                value={sName}
                onChange={(e) => setSName(e.target.value)}
                placeholder="Nama Service (misal: Portainer)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={sProto}
                  onChange={(e) => setSProto(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  <option value="http">http</option>
                  <option value="https">https</option>
                  <option value="ssh">ssh</option>
                  <option value="tcp">tcp</option>
                </select>
                <input
                  required
                  type="number"
                  value={sPort}
                  onChange={(e) => setSPort(e.target.value)}
                  placeholder="Port (9000)"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <input
                value={sDesc}
                onChange={(e) => setSDesc(e.target.value)}
                placeholder="Deskripsi (opsional)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={sFav}
                  onChange={(e) => setSFav(e.target.checked)}
                />
                Tandai sebagai Favorit
              </label>
              <div className="flex gap-2">
                <button className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
                  <Plus className="h-4 w-4" /> {editingServiceId ? "Update Service" : "Simpan Service"}
                </button>
                {editingServiceId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingServiceId(null);
                      setSName("");
                      setSPort("");
                      setSDesc("");
                      setSFav(false);
                    }}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-2 lg:col-span-2">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-4"
                >
                  <div>
                    <div className="font-semibold text-white">
                      {s.name}{" "}
                      <span className="ml-2 font-mono text-xs text-sky-400">:{s.port}</span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {s.guest?.node?.group?.name} → {s.guest?.node?.name} → {s.guest?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingServiceId(s.id);
                        setSGuestId(s.guestId);
                        setSName(s.name);
                        setSPort(String(s.port));
                        setSProto(s.protocol);
                        setSDesc(s.description || "");
                        setSFav(Boolean(s.isFavorite));
                      }}
                      className="rounded-lg p-2 text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-400"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete("/api/services", s.id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Users */}
        {tab === "users" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCreateUser}
              className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <h2 className="font-bold text-white">Tambah User</h2>
              <input
                required
                value={uName}
                onChange={(e) => setUName(e.target.value)}
                placeholder="Username"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                required
                type="password"
                value={uPass}
                onChange={(e) => setUPass(e.target.value)}
                placeholder="Password"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <select
                value={uRole}
                onChange={(e) => setURole(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
              <button className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
                <Plus className="h-4 w-4" /> Simpan User
              </button>
            </form>

            <div className="space-y-2 lg:col-span-2">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-4"
                >
                  <div>
                    <span className="font-semibold text-white">{u.username}</span>
                    <span className="ml-2 rounded bg-indigo-500/20 px-2 py-0.5 text-xs text-indigo-300">
                      {u.role}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDelete("/api/users", u.id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Backup & Restore */}
        {tab === "backup" && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
                <Database className="h-5 w-5 text-emerald-400" />
                Backup Database
              </div>
              <p className="mb-6 text-sm text-slate-400">
                Unduh salinan database SQLite (.db) secara penuh atau ekspor data bookmark dalam format JSON.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="/api/admin/backup?format=db"
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
                >
                  <Download className="h-4 w-4" />
                  Download SQLite (.db)
                </a>
                <a
                  href="/api/admin/backup?format=json"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                >
                  <Download className="h-4 w-4" />
                  Export JSON (.json)
                </a>
              </div>
            </div>

            <form
              onSubmit={handleRestore}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <div className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
                <Upload className="h-5 w-5 text-amber-400" />
                Restore Database
              </div>
              <p className="mb-4 text-sm text-slate-400">
                Unggah file backup <span className="font-mono text-slate-200">.db</span> atau{" "}
                <span className="font-mono text-slate-200">.json</span> untuk memulihkan data.
              </p>
              <input
                type="file"
                accept=".db,.json"
                required
                onChange={(e) => setRestoreFile(e.target.files?.[0] || null)}
                className="mb-4 block w-full text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-800 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-slate-700"
              />
              <button
                type="submit"
                disabled={!restoreFile || restoring}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-500 disabled:opacity-50"
              >
                <Upload className="h-4 w-4" />
                {restoring ? "Memulihkan..." : "Restore Sekarang"}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
