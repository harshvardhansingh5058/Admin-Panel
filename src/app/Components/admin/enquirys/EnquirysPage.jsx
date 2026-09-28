'use client'

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass, faEye, faTrash, faChevronLeft, faChevronRight,
  faXmark, faClipboardQuestion, faPhone, faEnvelope, faUser, faTag,
} from "@fortawesome/free-solid-svg-icons";
import { Input } from "@/components/ui/input";

// ── Static seed data ──────────────────────────────────────────────────────────
const seedEnquiries = [
  { id: "ENQ-001", name: "Riya Sharma",    email: "riya@example.com",   phone: "+91 98765 43210", subject: "Order & Delivery",  message: "My order SZ-2024-00891 was supposed to arrive 3 days ago. Please help.",          status: "Open",     date: "24 Sep 2026" },
  { id: "ENQ-002", name: "Arjun Mehta",    email: "arjun@example.com",  phone: "+91 90123 45678", subject: "Returns & Refunds", message: "I returned item on 18 Sep but haven't received my refund yet.",                   status: "Pending",  date: "23 Sep 2026" },
  { id: "ENQ-003", name: "Priya Nair",     email: "priya@example.com",  phone: "+91 91234 56789", subject: "Payment Issue",     message: "Payment was deducted twice for order SZ-2024-01023. Please refund the extra.",   status: "Resolved", date: "22 Sep 2026" },
  { id: "ENQ-004", name: "Vikram Singh",   email: "vikram@example.com", phone: "+91 88765 43210", subject: "Product Enquiry",   message: "Is the Nike Air Max 270 available in size 42? The website shows out of stock.", status: "Open",     date: "21 Sep 2026" },
  { id: "ENQ-005", name: "Sneha Kulkarni", email: "sneha@example.com",  phone: "+91 77654 32109", subject: "Account Help",      message: "I forgot my password and OTP is not coming to my registered mobile.",            status: "Pending",  date: "20 Sep 2026" },
  { id: "ENQ-006", name: "Rahul Das",      email: "rahul@example.com",  phone: "+91 70987 65432", subject: "Partnership / B2B", message: "We are a retailer in Pune looking to partner with ShopZen for B2B supply.",     status: "Open",     date: "19 Sep 2026" },
  { id: "ENQ-007", name: "Meena Reddy",    email: "meena@example.com",  phone: "+91 80123 45670", subject: "Returns & Refunds", message: "I want to exchange my shirt (M) for size L. Same colour, same product.",         status: "Resolved", date: "18 Sep 2026" },
  { id: "ENQ-008", name: "Karan Joshi",    email: "karan@example.com",  phone: "+91 99988 77665", subject: "Other",             message: "Please add a dark mode to the ShopZen website. It hurts my eyes at night.",     status: "Closed",   date: "17 Sep 2026" },
];

const STATUSES  = ["All", "Open", "Pending", "Resolved", "Closed"];
const SUBJECTS  = ["All", "Order & Delivery", "Returns & Refunds", "Payment Issue", "Product Enquiry", "Account Help", "Partnership / B2B", "Other"];
const PER_PAGE  = 6;

const statusCls = {
  Open:     "bg-blue-50 text-blue-700 border-blue-200",
  Pending:  "bg-amber-50 text-amber-700 border-amber-200",
  Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Closed:   "bg-gray-100 text-gray-500 border-gray-200",
};
const statusDot = {
  Open:     "bg-blue-500",
  Pending:  "bg-amber-500",
  Resolved: "bg-emerald-500",
  Closed:   "bg-gray-400",
};

const NEXT_STATUS = { Open: "Pending", Pending: "Resolved", Resolved: "Closed", Closed: "Open" };

export default function EnquirysPage() {
  const [rows, setRows]         = useState(seedEnquiries);
  const [search, setSearch]     = useState("");
  const [statusF, setStatusF]   = useState("All");
  const [subjectF, setSubjectF] = useState("All");
  const [page, setPage]         = useState(1);
  const [view, setView]         = useState(null);   // full enquiry view
  const [delTarget, setDelTarget] = useState(null);

  // ── filter ───────────────────────────────────────────────────────────────────
  const filtered = rows.filter((r) => {
    const q = search.toLowerCase();
    const matchQ = !q || r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q) || r.id.toLowerCase().includes(q);
    return matchQ && (statusF === "All" || r.status === statusF) && (subjectF === "All" || r.subject === subjectF);
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const pageRows   = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const counts = Object.fromEntries(STATUSES.slice(1).map((s) => [s, rows.filter((r) => r.status === s).length]));

  const cycleStatus = (id) => setRows((p) => p.map((r) => r.id === id ? { ...r, status: NEXT_STATUS[r.status] } : r));
  const confirmDelete = () => {
    setRows((p) => p.filter((r) => r.id !== delTarget.id));
    if (pageRows.length === 1 && page > 1) setPage((p) => p - 1);
    setDelTarget(null);
  };

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-800">Enquiries</h1>
          <p className="text-xs text-gray-400 mt-0.5">{rows.length} total · {filtered.length} shown</p>
        </div>
      </div>

      {/* ── KPI strip ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Open",     count: counts.Open,     color: "text-blue-600",   bg: "bg-blue-50",   border: "border-blue-100" },
          { label: "Pending",  count: counts.Pending,  color: "text-amber-600",  bg: "bg-amber-50",  border: "border-amber-100" },
          { label: "Resolved", count: counts.Resolved, color: "text-emerald-600",bg: "bg-emerald-50",border: "border-emerald-100" },
          { label: "Closed",   count: counts.Closed,   color: "text-gray-500",   bg: "bg-gray-50",   border: "border-gray-100" },
        ].map((k) => (
          <div key={k.label} className={`${k.bg} border ${k.border} rounded-xl px-4 py-3`}>
            <p className={`text-2xl font-bold ${k.color}`}>{k.count ?? 0}</p>
            <p className="text-xs text-gray-500 mt-0.5">{k.label}</p>
          </div>
        ))}
      </div>

      {/* ── Table Card ── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 border-b border-gray-100 flex-wrap">
          <div className="relative flex-1 max-w-xs">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
            <Input placeholder="Search name, email or ID…" value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-8 h-8 text-xs" />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {STATUSES.map((s) => (
              <button key={s} onClick={() => { setStatusF(s); setPage(1); }}
                className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors ${statusF === s ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-500 border-gray-200 hover:border-indigo-300"}`}>
                {s}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <select value={subjectF} onChange={(e) => { setSubjectF(e.target.value); setPage(1); }}
              className="border border-gray-200 rounded-lg px-2 py-1 text-xs text-gray-600 focus:outline-none focus:ring-1 focus:ring-indigo-400">
              {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                {["ID", "Customer", "Subject", "Message Preview", "Status", "Date", "Actions"].map((h) => (
                  <th key={h} className="text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pageRows.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-sm text-gray-400">No enquiries found.</td></tr>
              ) : pageRows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-4 py-3 text-xs font-mono text-gray-400">{row.id}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 font-bold text-xs flex items-center justify-center shrink-0">
                        {row.name[0]}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-800 whitespace-nowrap">{row.name}</p>
                        <p className="text-[10px] text-gray-400">{row.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-50 text-gray-600 border border-gray-200 whitespace-nowrap">
                      <FontAwesomeIcon icon={faTag} className="text-[9px]" />{row.subject}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 max-w-[220px]">
                    <p className="truncate">{row.message}</p>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => cycleStatus(row.id)} title="Click to advance status"
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border cursor-pointer transition-opacity hover:opacity-80 ${statusCls[row.status] ?? ""}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusDot[row.status]}`} />
                      {row.status}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{row.date}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setView(row)} title="View full enquiry"
                        className="w-7 h-7 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-100 transition-colors">
                        <FontAwesomeIcon icon={faEye} className="text-xs" />
                      </button>
                      <button onClick={() => setDelTarget(row)} title="Delete enquiry"
                        className="w-7 h-7 rounded-md bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors">
                        <FontAwesomeIcon icon={faTrash} className="text-xs" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-400">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="w-7 h-7 rounded-md border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
                <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                <button key={pg} onClick={() => setPage(pg)}
                  className={`w-7 h-7 rounded-md text-xs font-medium border transition-colors ${page === pg ? "bg-indigo-600 text-white border-indigo-600" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                  {pg}
                </button>
              ))}
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="w-7 h-7 rounded-md border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
                <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── View Modal ── */}
      {view && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center">
                  <FontAwesomeIcon icon={faClipboardQuestion} className="text-sm" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-gray-800">{view.id}</h2>
                  <p className="text-[10px] text-gray-400">{view.date}</p>
                </div>
              </div>
              <button onClick={() => setView(null)} className="w-7 h-7 rounded-md hover:bg-gray-100 text-gray-400 flex items-center justify-center">
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 font-bold flex items-center justify-center text-sm">{view.name[0]}</div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{view.name}</p>
                  <p className="text-xs text-gray-500">{view.email} · {view.phone}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-50 border border-gray-200 text-gray-600">
                  <FontAwesomeIcon icon={faTag} className="text-[9px]" />{view.subject}
                </span>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusCls[view.status]}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${statusDot[view.status]}`} />{view.status}
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Message</p>
                <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">{view.message}</p>
              </div>
            </div>
            <div className="px-6 pb-5">
              <button onClick={() => setView(null)} className="w-full py-2 rounded-xl border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {delTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="w-11 h-11 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4">
              <FontAwesomeIcon icon={faTrash} />
            </div>
            <h3 className="text-sm font-semibold text-gray-800 text-center mb-1">Delete Enquiry?</h3>
            <p className="text-xs text-gray-500 text-center mb-6">
              Enquiry from <strong>{delTarget.name}</strong> ({delTarget.id}) will be permanently removed.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDelTarget(null)} className="flex-1 px-4 py-2 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
              <button onClick={confirmDelete} className="flex-1 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-semibold transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
