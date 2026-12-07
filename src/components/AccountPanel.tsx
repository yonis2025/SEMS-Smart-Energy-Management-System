"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import SemsNavigation from "@/components/SemsNavigation";

type User = { id: string; fullName: string; email?: string; role: string };
type Result = { success: boolean; user?: User; users?: User[]; message?: string };

const field = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-[#082542] focus:outline-none focus:ring-2 focus:ring-green-500";

export default function AccountPanel({ directory = false }: { directory?: boolean }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch("/api/users/me", { credentials: "include", cache: "no-store" });
        if (response.status === 401) { if (active) router.replace("/login"); return; }
        const data: Result = await response.json();
        if (!response.ok || !data.user) throw new Error(data.message || "Unable to load profile.");
        if (!active) return;
        setUser(data.user);
        setName(data.user.fullName);
        setEmail(data.user.email || "");
        if (directory) {
          const list = await fetch("/api/users", { credentials: "include", cache: "no-store" });
          const result: Result = await list.json();
          if (!list.ok) throw new Error(result.message || "Unable to load users.");
          if (active) setUsers(result.users || []);
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Unable to connect.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [directory, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(""); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/users/me", {
        method: "PUT", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: name, email, currentPassword: password, newPassword })
      });
      if (response.status === 401) { router.replace("/login"); return; }
      const data: Result = await response.json();
      if (!response.ok || !data.user) throw new Error(data.message || "Update failed.");
      setUser(data.user); setName(data.user.fullName); setEmail(data.user.email || "");
      setPassword(""); setNewPassword(""); setMessage(data.message || "Profile updated successfully.");
    } catch (err) { setError(err instanceof Error ? err.message : "Update failed."); }
    finally { setBusy(false); }
  }

  async function deleteAccount() {
    setError(""); setMessage("");
    if (!password) { setError("Enter your current password before deleting your account."); return; }
    if (!window.confirm("Delete your SEMS account? Sign-in will be disabled. Your existing readings will be retained.")) return;
    setBusy(true);
    try {
      const response = await fetch("/api/users/me", {
        method: "DELETE", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: password })
      });
      if (response.status === 401) { router.replace("/login"); return; }
      const data: Result = await response.json();
      if (!response.ok) throw new Error(data.message || "Deletion failed.");
      router.replace("/login");
    } catch (err) { setError(err instanceof Error ? err.message : "Deletion failed."); }
    finally { setBusy(false); }
  }

  if (loading) return <main className="p-10 text-center text-slate-600">Loading SEMS...</main>;
  if (!user) return <main className="p-10 text-center text-red-700">{error || "Please sign in."}</main>;

  const filtered = users.filter(item => (item.fullName + " " + (item.email || "") + " " + item.role).toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="min-h-screen bg-[#f4f8fa] text-[#082542]">
      <SemsNavigation />
      <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#328c19]">SEMS / Account</p>
        <h1 className="mt-3 text-4xl font-extrabold">{directory ? "Users" : "My Profile"}</h1>
        <p className="mt-3 text-slate-600">{directory ? "Find active members of the SEMS community." : "Manage your personal account and sign-in details."}</p>
        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
        {message && <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-green-800">{message}</p>}
        {directory ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <label htmlFor="user-search" className="text-sm font-semibold">Search users</label>
            <input id="user-search" className={field} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or role" />
            <p className="my-4 text-sm text-slate-500">{filtered.length} active member(s)</p>
            <ul className="divide-y divide-slate-100">
              {filtered.map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div><p className="font-bold">{item.fullName}{item.id === user.id && " (You)"}</p>{item.email && <p className="text-sm text-slate-500">{item.email}</p>}</div>
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold uppercase text-green-800">{item.role}</span>
              </li>)}
            </ul>
            {filtered.length === 0 && <p className="py-5 text-slate-500">No matching users.</p>}
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
            <div className="rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-800">Account role: {user.role}</div>
            <label className="block text-sm font-semibold" htmlFor="profile-name">Full name<input id="profile-name" className={field} value={name} onChange={e => setName(e.target.value)} required minLength={2} maxLength={100} /></label>
            <label className="block text-sm font-semibold" htmlFor="profile-email">Email address<input id="profile-email" className={field} type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
            <label className="block text-sm font-semibold" htmlFor="profile-password">Current password<input id="profile-password" className={field} type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
            <label className="block text-sm font-semibold" htmlFor="profile-new-password">New password (optional)<input id="profile-new-password" className={field} type="password" autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} minLength={8} /></label>
            <button type="submit" disabled={busy} className="rounded-xl bg-[#328c19] px-6 py-3 text-sm font-bold text-white disabled:opacity-50">Save profile</button>
            <div className="border-t border-slate-200 pt-5">
              <h2 className="font-bold text-red-800">Delete account</h2>
              <p className="my-2 text-sm text-slate-600">Disables your account and removes it from the active member directory. Existing readings are retained.</p>
              <button type="button" disabled={busy} onClick={deleteAccount} className="rounded-xl border border-red-300 px-4 py-3 text-sm font-semibold text-red-700 disabled:opacity-50">Delete account</button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
