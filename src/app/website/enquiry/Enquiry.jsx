"use client";
import React, { useState } from "react";

const SUBJECTS = [
  "Order & Delivery",
  "Returns & Refunds",
  "Product Enquiry",
  "Payment Issue",
  "Account Help",
  "Partnership / B2B",
  "Other",
];

const CHANNELS = [
  { icon: "💬", label: "Live Chat", sub: "Avg reply < 2 min", cta: "Start Chat", href: "#" },
  { icon: "📧", label: "Email Us", sub: "Reply within 4 hours", cta: "Send Email", href: "mailto:support@shopzen.in" },
  { icon: "📞", label: "Call Us", sub: "Mon–Sun  9 AM – 9 PM", cta: "+91 1800-SHOPZEN", href: "tel:+911800SHOPZEN" },
  { icon: "🐦", label: "Twitter / X", sub: "Social support  24/7", cta: "@ShopZenHQ", href: "https://twitter.com" },
];

export default function Enquiry() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    orderId: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [focused, setFocused] = useState("");

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div style={styles.page}>
      {/* ── Hero ── */}
      <section style={styles.hero}>
        <div style={styles.heroBg} aria-hidden="true" />
        <div style={styles.heroContent}>
          <span style={styles.heroBadge}>✉️ Enquiry</span>
          <h1 style={styles.heroTitle}>We'd Love to Hear From You</h1>
          <p style={styles.heroSub}>
            Whether it's about an order, a product, or just a question — our team is
            here to help you every step of the way.
          </p>
        </div>
      </section>

      {/* ── Channels ── */}
      <section style={styles.channelSection}>
        <div style={styles.channelGrid}>
          {CHANNELS.map((ch) => (
            <a key={ch.label} href={ch.href} style={styles.channelCard}>
              <span style={styles.channelIcon}>{ch.icon}</span>
              <div>
                <p style={styles.channelLabel}>{ch.label}</p>
                <p style={styles.channelSub}>{ch.sub}</p>
                <span style={styles.channelCta}>{ch.cta} →</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ── Form + Sidebar ── */}
      <section style={styles.mainSection}>
        <div style={styles.container}>
          {/* Form */}
          <div style={styles.formCard}>
            {submitted ? (
              <div style={styles.successBox}>
                <span style={styles.successEmoji}>🎉</span>
                <h2 style={styles.successTitle}>Message Received!</h2>
                <p style={styles.successText}>
                  Thank you <strong>{form.name || "there"}</strong>! Our team will get back
                  to you at <strong>{form.email || "your email"}</strong> within 4 business
                  hours.
                </p>
                <button
                  style={styles.resetBtn}
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: "", email: "", phone: "", subject: "", message: "", orderId: "" });
                  }}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <>
                <h2 style={styles.formTitle}>Send a Message</h2>
                <p style={styles.formSub}>Fill in the details below and we'll respond promptly.</p>
                <form onSubmit={handleSubmit} style={styles.form} noValidate>
                  <div style={styles.row}>
                    <div style={styles.fieldGroup}>
                      <label style={styles.label} htmlFor="enq-name">Full Name *</label>
                      <input
                        id="enq-name"
                        name="name"
                        type="text"
                        required
                        placeholder="Arjun Sharma"
                        value={form.name}
                        onChange={handleChange}
                        onFocus={() => setFocused("name")}
                        onBlur={() => setFocused("")}
                        style={{ ...styles.input, ...(focused === "name" ? styles.inputFocus : {}) }}
                      />
                    </div>
                    <div style={styles.fieldGroup}>
                      <label style={styles.label} htmlFor="enq-email">Email Address *</label>
                      <input
                        id="enq-email"
                        name="email"
                        type="email"
                        required
                        placeholder="arjun@example.com"
                        value={form.email}
                        onChange={handleChange}
                        onFocus={() => setFocused("email")}
                        onBlur={() => setFocused("")}
                        style={{ ...styles.input, ...(focused === "email" ? styles.inputFocus : {}) }}
                      />
                    </div>
                  </div>
                  <div style={styles.row}>
                    <div style={styles.fieldGroup}>
                      <label style={styles.label} htmlFor="enq-phone">Phone Number</label>
                      <input
                        id="enq-phone"
                        name="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={form.phone}
                        onChange={handleChange}
                        onFocus={() => setFocused("phone")}
                        onBlur={() => setFocused("")}
                        style={{ ...styles.input, ...(focused === "phone" ? styles.inputFocus : {}) }}
                      />
                    </div>
                    <div style={styles.fieldGroup}>
                      <label style={styles.label} htmlFor="enq-order">Order ID (optional)</label>
                      <input
                        id="enq-order"
                        name="orderId"
                        type="text"
                        placeholder="SZ-2024-XXXXXX"
                        value={form.orderId}
                        onChange={handleChange}
                        onFocus={() => setFocused("orderId")}
                        onBlur={() => setFocused("")}
                        style={{ ...styles.input, ...(focused === "orderId" ? styles.inputFocus : {}) }}
                      />
                    </div>
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label} htmlFor="enq-subject">Subject *</label>
                    <select
                      id="enq-subject"
                      name="subject"
                      required
                      value={form.subject}
                      onChange={handleChange}
                      onFocus={() => setFocused("subject")}
                      onBlur={() => setFocused("")}
                      style={{ ...styles.input, ...(focused === "subject" ? styles.inputFocus : {}) }}
                    >
                      <option value="">— Select a subject —</option>
                      {SUBJECTS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label} htmlFor="enq-message">Your Message *</label>
                    <textarea
                      id="enq-message"
                      name="message"
                      required
                      rows={5}
                      placeholder="Describe your query in detail so we can help you faster..."
                      value={form.message}
                      onChange={handleChange}
                      onFocus={() => setFocused("message")}
                      onBlur={() => setFocused("")}
                      style={{ ...styles.input, ...styles.textarea, ...(focused === "message" ? styles.inputFocus : {}) }}
                    />
                  </div>
                  <button type="submit" style={styles.submitBtn}>
                    Send Message &nbsp;🚀
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Sidebar */}
          <aside style={styles.sidebar}>
            <div style={styles.sideCard}>
              <h3 style={styles.sideTitle}>Quick Help</h3>
              {[
                ["📦 Track your order", "Use your order ID at the top"],
                ["🔄 Start a return", "Returns accepted within 30 days"],
                ["💳 Payment failed?", "Check our payment FAQ"],
                ["🎁 Apply promo code", "Codes can be added at checkout"],
              ].map(([t, d]) => (
                <div key={t} style={styles.sideItem}>
                  <p style={styles.sideItemTitle}>{t}</p>
                  <p style={styles.sideItemDesc}>{d}</p>
                </div>
              ))}
            </div>

            <div style={styles.sideCard}>
              <h3 style={styles.sideTitle}>Business Hours</h3>
              {[
                ["Mon – Fri", "9:00 AM – 9:00 PM"],
                ["Saturday", "10:00 AM – 8:00 PM"],
                ["Sunday", "10:00 AM – 6:00 PM"],
              ].map(([day, time]) => (
                <div key={day} style={styles.hourRow}>
                  <span style={styles.day}>{day}</span>
                  <span style={styles.time}>{time}</span>
                </div>
              ))}
              <p style={styles.sideNote}>🕐 All times are IST. Live chat available 24/7.</p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

/* ─────────────────────────── styles ─────────────────────────── */
const emerald = "#10b981";
const emeraldDark = "#047857";

const styles = {
  page: {
    fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
    minHeight: "100vh",
    background: "#f8fafc",
    color: "#0f172a",
  },
  /* hero */
  hero: {
    position: "relative",
    padding: "96px 24px 80px",
    textAlign: "center",
    overflow: "hidden",
  },
  heroBg: {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4f46e5 70%, #6366f1 100%)",
    zIndex: 0,
  },
  heroContent: {
    position: "relative",
    zIndex: 1,
    maxWidth: 680,
    margin: "0 auto",
  },
  heroBadge: {
    display: "inline-block",
    background: "rgba(255,255,255,0.15)",
    backdropFilter: "blur(8px)",
    color: "#fff",
    fontSize: 13,
    fontWeight: 600,
    padding: "6px 16px",
    borderRadius: 999,
    border: "1px solid rgba(255,255,255,0.25)",
    marginBottom: 20,
    letterSpacing: "0.05em",
  },
  heroTitle: {
    fontSize: "clamp(2.2rem, 5vw, 3.2rem)",
    fontWeight: 800,
    color: "#fff",
    margin: "0 0 16px",
    letterSpacing: "-0.03em",
    lineHeight: 1.15,
  },
  heroSub: {
    fontSize: "1.1rem",
    color: "rgba(255,255,255,0.8)",
    lineHeight: 1.7,
    margin: 0,
  },
  /* channels */
  channelSection: {
    maxWidth: 1100,
    margin: "0 auto",
    padding: "40px 24px 0",
  },
  channelGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 16,
  },
  channelCard: {
    display: "flex",
    alignItems: "flex-start",
    gap: 16,
    background: "#fff",
    border: "1.5px solid #e2e8f0",
    borderRadius: 16,
    padding: "20px 22px",
    textDecoration: "none",
    color: "#0f172a",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  channelIcon: { fontSize: 28 },
  channelLabel: { fontWeight: 700, fontSize: "0.95rem", margin: "0 0 2px" },
  channelSub: { fontSize: "0.8rem", color: "#64748b", margin: "0 0 8px" },
  channelCta: { fontSize: "0.83rem", fontWeight: 600, color: emerald },
  /* main */
  mainSection: { padding: "40px 24px 80px" },
  container: {
    maxWidth: 1100,
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "1fr 320px",
    gap: 28,
    alignItems: "start",
  },
  /* form card */
  formCard: {
    background: "#fff",
    border: "1.5px solid #e2e8f0",
    borderRadius: 20,
    padding: "40px 40px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.06)",
  },
  formTitle: { fontSize: "1.5rem", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" },
  formSub: { fontSize: "0.9rem", color: "#64748b", margin: "0 0 32px" },
  form: { display: "flex", flexDirection: "column", gap: 20 },
  row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  fieldGroup: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: "0.82rem", fontWeight: 600, color: "#374151", letterSpacing: "0.02em" },
  input: {
    border: "1.5px solid #e2e8f0",
    borderRadius: 10,
    padding: "11px 14px",
    fontSize: "0.9rem",
    color: "#0f172a",
    background: "#fff",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    width: "100%",
    boxSizing: "border-box",
  },
  inputFocus: {
    borderColor: emerald,
    boxShadow: `0 0 0 3px rgba(16,185,129,0.15)`,
  },
  textarea: { resize: "vertical", minHeight: 120 },
  submitBtn: {
    background: `linear-gradient(135deg, ${emerald}, ${emeraldDark})`,
    color: "#fff",
    border: "none",
    borderRadius: 12,
    padding: "14px 28px",
    fontSize: "1rem",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 16px rgba(16,185,129,0.35)",
    transition: "transform 0.15s",
    alignSelf: "flex-start",
  },
  /* success */
  successBox: {
    textAlign: "center",
    padding: "24px 0",
  },
  successEmoji: { fontSize: 56 },
  successTitle: { fontSize: "1.8rem", fontWeight: 800, margin: "16px 0 10px", color: "#0f172a" },
  successText: { fontSize: "1rem", color: "#475569", lineHeight: 1.7, marginBottom: 28 },
  resetBtn: {
    background: "#f1f5f9",
    border: "1.5px solid #e2e8f0",
    borderRadius: 10,
    padding: "10px 22px",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
    color: "#334155",
  },
  /* sidebar */
  sidebar: { display: "flex", flexDirection: "column", gap: 16 },
  sideCard: {
    background: "#fff",
    border: "1.5px solid #e2e8f0",
    borderRadius: 16,
    padding: "24px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  sideTitle: { fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.06em" },
  sideItem: { marginBottom: 14 },
  sideItemTitle: { fontSize: "0.88rem", fontWeight: 600, color: "#0f172a", margin: "0 0 2px" },
  sideItemDesc: { fontSize: "0.8rem", color: "#64748b", margin: 0 },
  hourRow: { display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9" },
  day: { fontSize: "0.85rem", fontWeight: 600, color: "#334155" },
  time: { fontSize: "0.85rem", color: "#10b981", fontWeight: 500 },
  sideNote: { fontSize: "0.78rem", color: "#94a3b8", marginTop: 12, lineHeight: 1.6 },
};
