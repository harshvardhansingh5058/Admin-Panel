"use client";
import React, { useState } from "react";

const stores = [
  {
    id: 1,
    name: "ShopZen — Mumbai Flagship",
    address: "Level 3, Phoenix Palladium, Lower Parel, Mumbai 400013",
    phone: "+91 22 4900 8800",
    email: "mumbai@shopzen.in",
    hours: "Mon–Sun  10:00 AM – 10:00 PM",
    tag: "Flagship",
    tagColor: "#10b981",
    mapUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3772.1!2d72.825!3d18.994!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTjCsDU5JzM3LjciTiA3MsKwNDknMzAuMCJF!5e0!3m2!1sen!2sin!4v1700000000000",
  },
  {
    id: 2,
    name: "ShopZen — Delhi NCR",
    address: "Shop G-42, Select Citywalk, Saket, New Delhi 110017",
    phone: "+91 11 4100 7700",
    email: "delhi@shopzen.in",
    hours: "Mon–Sun  10:30 AM – 9:30 PM",
    tag: "Experience Centre",
    tagColor: "#6366f1",
    mapUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3505.2!2d77.218!3d28.528!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjjCsDMxJzQwLjgiTiA3N8KwMTMnMDQuOCJF!5e0!3m2!1sen!2sin!4v1700000000001",
  },
  {
    id: 3,
    name: "ShopZen — Bangalore",
    address: "UB City Mall, Vittal Mallya Rd, Bengaluru 560001",
    phone: "+91 80 4900 6600",
    email: "bangalore@shopzen.in",
    hours: "Mon–Sun  11:00 AM – 10:00 PM",
    tag: "Store",
    tagColor: "#f59e0b",
    mapUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.0!2d77.597!3d12.972!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTLCsDU4JzE5LjIiTiA3N8KwMzUnNDkuMiJF!5e0!3m2!1sen!2sin!4v1700000000002",
  },
  {
    id: 4,
    name: "ShopZen — Hyderabad",
    address: "Inorbit Mall, HITEC City, Hyderabad 500081",
    phone: "+91 40 4800 5500",
    email: "hyderabad@shopzen.in",
    hours: "Mon–Fri  10:00 AM – 9:00 PM  |  Sat–Sun  10:00 AM – 10:00 PM",
    tag: "Store",
    tagColor: "#f59e0b",
    mapUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3806.0!2d78.376!3d17.433!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTfCsDI2JzAwLjAiTiA3OMKwMjInMzMuNiJF!5e0!3m2!1sen!2sin!4v1700000000003",
  },
];

export default function Location() {
  const [active, setActive] = useState(stores[0]);

  return (
    <div style={styles.page}>
      {/* ── Hero ── */}
      <section style={styles.hero}>
        <div style={styles.heroBg} aria-hidden="true" />
        <div style={styles.heroContent}>
          <span style={styles.heroBadge}>📍 Find Us</span>
          <h1 style={styles.heroTitle}>Our Locations</h1>
          <p style={styles.heroSub}>
            Visit a ShopZen store near you — curated experiences, expert assistance, and
            same-day pickup available at every location.
          </p>
        </div>
      </section>

      {/* ── Store Grid + Map ── */}
      <section style={styles.mainSection}>
        <div style={styles.container}>
          {/* Store Cards */}
          <div style={styles.cardGrid}>
            {stores.map((store) => (
              <button
                key={store.id}
                style={{
                  ...styles.card,
                  ...(active.id === store.id ? styles.cardActive : {}),
                }}
                onClick={() => setActive(store)}
              >
                <span
                  style={{
                    ...styles.tag,
                    backgroundColor: store.tagColor + "22",
                    color: store.tagColor,
                    borderColor: store.tagColor + "44",
                  }}
                >
                  {store.tag}
                </span>
                <h2 style={styles.storeName}>{store.name}</h2>
                <p style={styles.storeAddress}>
                  <span style={styles.icon}>📍</span> {store.address}
                </p>
                <p style={styles.storeDetail}>
                  <span style={styles.icon}>📞</span> {store.phone}
                </p>
                <p style={styles.storeDetail}>
                  <span style={styles.icon}>⏰</span> {store.hours}
                </p>
                {active.id === store.id && (
                  <span style={styles.activeDot} />
                )}
              </button>
            ))}
          </div>

          {/* Map Panel */}
          <div style={styles.mapPanel}>
            <div style={styles.mapHeader}>
              <div>
                <p style={styles.mapLabel}>Viewing map for</p>
                <h3 style={styles.mapTitle}>{active.name}</h3>
              </div>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(active.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.dirBtn}
              >
                Get Directions ↗
              </a>
            </div>
            <div style={styles.mapFrame}>
              <iframe
                title={`Map of ${active.name}`}
                src={active.mapUrl}
                width="100%"
                height="100%"
                style={{ border: 0, borderRadius: "12px" }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            {/* Contact strip */}
            <div style={styles.contactStrip}>
              <a href={`tel:${active.phone}`} style={styles.contactItem}>
                <span style={styles.contactIcon}>📞</span>
                <span>{active.phone}</span>
              </a>
              <span style={styles.divider} />
              <a href={`mailto:${active.email}`} style={styles.contactItem}>
                <span style={styles.contactIcon}>✉️</span>
                <span>{active.email}</span>
              </a>
              <span style={styles.divider} />
              <span style={styles.contactItem}>
                <span style={styles.contactIcon}>⏰</span>
                <span>{active.hours.split("|")[0]}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats Strip ── */}
      <section style={styles.statsSection}>
        {[
          { n: "4+", label: "Stores Across India" },
          { n: "24/7", label: "Customer Support" },
          { n: "Same Day", label: "In-Store Pickup" },
          { n: "Free", label: "Click & Collect" },
        ].map((s) => (
          <div key={s.label} style={styles.stat}>
            <span style={styles.statNum}>{s.n}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </section>
    </div>
  );
}

/* ─────────────────────────── styles ─────────────────────────── */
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
    background: "linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 70%, #10b981 100%)",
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
    fontSize: "clamp(2.4rem, 5vw, 3.5rem)",
    fontWeight: 800,
    color: "#fff",
    margin: "0 0 16px",
    letterSpacing: "-0.03em",
    lineHeight: 1.1,
  },
  heroSub: {
    fontSize: "1.1rem",
    color: "rgba(255,255,255,0.8)",
    lineHeight: 1.7,
    margin: 0,
  },
  /* main section */
  mainSection: {
    padding: "64px 24px",
  },
  container: {
    maxWidth: 1200,
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "340px 1fr",
    gap: 28,
    alignItems: "start",
  },
  /* cards */
  cardGrid: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  card: {
    background: "#fff",
    border: "1.5px solid #e2e8f0",
    borderRadius: 16,
    padding: "22px 24px",
    textAlign: "left",
    cursor: "pointer",
    position: "relative",
    transition: "all 0.2s ease",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    width: "100%",
  },
  cardActive: {
    border: "1.5px solid #10b981",
    boxShadow: "0 0 0 4px rgba(16,185,129,0.12), 0 8px 24px rgba(0,0,0,0.1)",
    transform: "translateY(-1px)",
  },
  activeDot: {
    position: "absolute",
    top: 18,
    right: 18,
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: "#10b981",
    boxShadow: "0 0 0 3px rgba(16,185,129,0.3)",
  },
  tag: {
    display: "inline-block",
    fontSize: 11,
    fontWeight: 700,
    padding: "3px 10px",
    borderRadius: 999,
    border: "1px solid",
    marginBottom: 10,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  },
  storeName: {
    fontSize: "1rem",
    fontWeight: 700,
    color: "#0f172a",
    margin: "0 0 10px",
    lineHeight: 1.3,
  },
  storeAddress: {
    fontSize: "0.85rem",
    color: "#475569",
    margin: "0 0 6px",
    lineHeight: 1.5,
  },
  storeDetail: {
    fontSize: "0.82rem",
    color: "#64748b",
    margin: "0 0 4px",
  },
  icon: { marginRight: 5 },
  /* map panel */
  mapPanel: {
    background: "#fff",
    borderRadius: 20,
    border: "1.5px solid #e2e8f0",
    overflow: "hidden",
    boxShadow: "0 8px 32px rgba(0,0,0,0.07)",
  },
  mapHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "20px 24px",
    borderBottom: "1px solid #f1f5f9",
    flexWrap: "wrap",
    gap: 12,
  },
  mapLabel: {
    fontSize: 11,
    fontWeight: 600,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    margin: "0 0 4px",
  },
  mapTitle: {
    fontSize: "1.05rem",
    fontWeight: 700,
    color: "#0f172a",
    margin: 0,
  },
  dirBtn: {
    background: "linear-gradient(135deg, #059669, #047857)",
    color: "#fff",
    textDecoration: "none",
    fontSize: 13,
    fontWeight: 600,
    padding: "9px 20px",
    borderRadius: 999,
    boxShadow: "0 4px 12px rgba(5,150,105,0.35)",
    whiteSpace: "nowrap",
    transition: "transform 0.15s",
  },
  mapFrame: {
    height: 360,
    width: "100%",
    background: "#f1f5f9",
  },
  contactStrip: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    padding: "16px 24px",
    background: "#f8fafc",
    borderTop: "1px solid #f1f5f9",
  },
  contactItem: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: "0.82rem",
    color: "#334155",
    textDecoration: "none",
    fontWeight: 500,
  },
  contactIcon: { fontSize: 14 },
  divider: {
    width: 1,
    height: 18,
    background: "#e2e8f0",
    margin: "0 8px",
  },
  /* stats */
  statsSection: {
    background: "linear-gradient(135deg, #064e3b 0%, #047857 100%)",
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 0,
    padding: "48px 24px",
  },
  stat: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "0 48px",
    borderRight: "1px solid rgba(255,255,255,0.12)",
  },
  statNum: {
    fontSize: "2rem",
    fontWeight: 800,
    color: "#fff",
    lineHeight: 1.1,
  },
  statLabel: {
    fontSize: "0.82rem",
    color: "rgba(255,255,255,0.7)",
    marginTop: 6,
    letterSpacing: "0.04em",
  },
};
