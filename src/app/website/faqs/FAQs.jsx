"use client";
import React, { useState } from "react";

const CATEGORIES = [
  "All",
  "Orders & Delivery",
  "Returns & Refunds",
  "Payments",
  "Account",
  "Products",
  "Shipping",
];

const ALL_FAQS = [
  {
    cat: "Orders & Delivery",
    q: "How do I track my ShopZen order?",
    a: "Once your order is shipped, you'll receive an SMS and email with a tracking link. You can also go to My Account → Orders → Track, and enter your Order ID. Real-time updates are refreshed every 30 minutes.",
  },
  {
    cat: "Orders & Delivery",
    q: "Can I change or cancel my order after placing it?",
    a: "You can cancel or modify your order within 30 minutes of placing it from My Account → Orders. After that, the order enters our fulfilment pipeline and changes may not be possible. Contact support immediately if you need urgent help.",
  },
  {
    cat: "Orders & Delivery",
    q: "What are the estimated delivery timeframes?",
    a: "Standard delivery: 3–5 business days. Express delivery: 1–2 business days. Same-day delivery (select pin codes): before 8 PM if ordered before 12 noon. Delivery timelines may vary during sale events and public holidays.",
  },
  {
    cat: "Returns & Refunds",
    q: "What is ShopZen's return policy?",
    a: "We offer a hassle-free 30-day return window for most products. Items must be unused, in original packaging with all tags intact. Some categories (innerwear, personalised items, digital downloads) are non-returnable. Initiate a return from My Account → Orders → Return.",
  },
  {
    cat: "Returns & Refunds",
    q: "How long does a refund take?",
    a: "Once we receive and inspect the returned item (usually 2–3 days), the refund is processed within 5–7 business days to your original payment method. For UPI and wallet payments, refunds typically arrive within 48 hours.",
  },
  {
    cat: "Returns & Refunds",
    q: "Can I exchange a product instead of returning it?",
    a: "Yes! ShopZen supports direct exchanges for a different size or colour of the same product, subject to availability. Go to My Account → Orders → Exchange to start the process.",
  },
  {
    cat: "Payments",
    q: "What payment methods does ShopZen accept?",
    a: "We accept UPI (GPay, PhonePe, Paytm), all major credit/debit cards (Visa, MasterCard, RuPay, Amex), net banking, EMI (no-cost on 3/6/12 months for cards), ShopZen Wallet, and Cash on Delivery (COD).",
  },
  {
    cat: "Payments",
    q: "My payment failed but money was deducted. What do I do?",
    a: "Don't worry — if your payment failed, any deducted amount will be automatically refunded to your account within 5–7 business days, depending on your bank. If it doesn't reflect after that, email us at payments@shopzen.in with your transaction reference.",
  },
  {
    cat: "Payments",
    q: "How do I apply a promo or coupon code?",
    a: "On the checkout page, look for the 'Have a coupon?' field above the payment summary. Enter your code and click Apply. Discounts are applied instantly. Note: only one coupon can be used per order.",
  },
  {
    cat: "Account",
    q: "How do I create a ShopZen account?",
    a: "Click Sign Up on the homepage, enter your mobile number or email, and verify with OTP. You can also sign in instantly using Google or Apple ID. Your cart and wishlist are saved even if you browse as a guest.",
  },
  {
    cat: "Account",
    q: "I forgot my password. How do I reset it?",
    a: "Click Forgot Password on the login page, enter your registered email or phone, and you'll receive a reset link/OTP. The link expires in 15 minutes. If you signed up with Google/Apple, use those sign-in options instead.",
  },
  {
    cat: "Products",
    q: "Are all products on ShopZen genuine?",
    a: "100% yes. ShopZen sources directly from brands and authorised distributors. Every product is QC-checked before dispatch. We have a zero-tolerance policy for counterfeits and offer a full refund + authenticity dispute process if you have concerns.",
  },
  {
    cat: "Products",
    q: "How do I know which size to order?",
    a: "Every product page has a size chart specific to that brand. Hover or tap on any size to see its measurements in both Indian and international standards. You can also use our AI Size Advisor (beta) by entering your measurements.",
  },
  {
    cat: "Shipping",
    q: "Does ShopZen ship internationally?",
    a: "Currently ShopZen ships to all 29 states and 7 Union Territories in India. International shipping to UAE, UK, and USA is in beta — join the waitlist at shopzen.in/global to be notified when it launches in your country.",
  },
  {
    cat: "Shipping",
    q: "Is there a minimum order for free shipping?",
    a: "Free standard shipping on all orders above ₹499. Orders below ₹499 have a flat ₹49 shipping fee. ShopZen Plus members (subscription) get unlimited free shipping on all orders, regardless of value.",
  },
];

export default function FAQs() {
  const [activecat, setActivecat] = useState("All");
  const [openIdx, setOpenIdx] = useState(null);
  const [search, setSearch] = useState("");

  const filtered = ALL_FAQS.filter((f) => {
    const inCat = activecat === "All" || f.cat === activecat;
    const inSearch =
      !search ||
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase());
    return inCat && inSearch;
  });

  return (
    <div style={styles.page}>
      {/* ── Hero ── */}
      <section style={styles.hero}>
        <div style={styles.heroBg} aria-hidden="true" />
        <div style={styles.heroContent}>
          <span style={styles.heroBadge}>❓ Help Centre</span>
          <h1 style={styles.heroTitle}>Frequently Asked Questions</h1>
          <p style={styles.heroSub}>
            Quick answers to the most common questions about shopping on ShopZen.
          </p>
          {/* Search */}
          <div style={styles.searchWrap}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              id="faq-search"
              type="text"
              placeholder="Search FAQs…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setOpenIdx(null); }}
              style={styles.searchInput}
            />
            {search && (
              <button style={styles.clearBtn} onClick={() => setSearch("")} aria-label="Clear search">
                ✕
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ── Category Tabs ── */}
      <section style={styles.tabSection}>
        <div style={styles.tabScroll}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              style={{ ...styles.tab, ...(activecat === cat ? styles.tabActive : {}) }}
              onClick={() => { setActivecat(cat); setOpenIdx(null); }}
            >
              {cat}
              <span style={{ ...styles.tabCount, ...(activecat === cat ? styles.tabCountActive : {}) }}>
                {cat === "All" ? ALL_FAQS.length : ALL_FAQS.filter((f) => f.cat === cat).length}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ── FAQ Accordion ── */}
      <section style={styles.accordionSection}>
        <div style={styles.container}>
          {filtered.length === 0 ? (
            <div style={styles.empty}>
              <span style={{ fontSize: 48 }}>🔎</span>
              <p style={styles.emptyText}>No results for "<strong>{search}</strong>"</p>
              <button style={styles.clearBtn2} onClick={() => setSearch("")}>Clear search</button>
            </div>
          ) : (
            <div style={styles.accordion}>
              {filtered.map((faq, i) => {
                const isOpen = openIdx === i;
                return (
                  <div key={i} style={{ ...styles.item, ...(isOpen ? styles.itemOpen : {}) }}>
                    <button
                      style={styles.question}
                      onClick={() => setOpenIdx(isOpen ? null : i)}
                      aria-expanded={isOpen}
                    >
                      <span style={styles.qText}>{faq.q}</span>
                      <span style={{ ...styles.chevron, ...(isOpen ? styles.chevronOpen : {}) }}>
                        ‹
                      </span>
                    </button>
                    {isOpen && (
                      <div style={styles.answer}>
                        <span style={styles.catPill}>{faq.cat}</span>
                        <p style={styles.answerText}>{faq.a}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Still need help? */}
          <div style={styles.helpCard}>
            <div style={styles.helpLeft}>
              <span style={{ fontSize: 36 }}>🤔</span>
              <div>
                <h3 style={styles.helpTitle}>Still have questions?</h3>
                <p style={styles.helpSub}>
                  Our support team is available 7 days a week and typically replies within 4 hours.
                </p>
              </div>
            </div>
            <div style={styles.helpBtns}>
              <a href="/website/enquiry" style={styles.helpBtn}>✉️ Send a Message</a>
              <a href="tel:+911800SHOPZEN" style={styles.helpBtnOutline}>📞 Call Us</a>
            </div>
          </div>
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
    padding: "96px 24px 64px",
    textAlign: "center",
    overflow: "hidden",
  },
  heroBg: {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(135deg, #0c0a09 0%, #1c1917 35%, #292524 65%, #44403c 100%)",
    zIndex: 0,
  },
  heroContent: {
    position: "relative",
    zIndex: 1,
    maxWidth: 700,
    margin: "0 auto",
  },
  heroBadge: {
    display: "inline-block",
    background: "rgba(255,255,255,0.1)",
    backdropFilter: "blur(8px)",
    color: "#fff",
    fontSize: 13,
    fontWeight: 600,
    padding: "6px 16px",
    borderRadius: 999,
    border: "1px solid rgba(255,255,255,0.2)",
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
    color: "rgba(255,255,255,0.7)",
    lineHeight: 1.7,
    margin: "0 0 32px",
  },
  /* search */
  searchWrap: {
    position: "relative",
    maxWidth: 520,
    margin: "0 auto",
  },
  searchIcon: {
    position: "absolute",
    left: 16,
    top: "50%",
    transform: "translateY(-50%)",
    fontSize: 18,
    pointerEvents: "none",
  },
  searchInput: {
    width: "100%",
    padding: "14px 48px 14px 48px",
    borderRadius: 999,
    border: "none",
    fontSize: "0.95rem",
    background: "rgba(255,255,255,0.95)",
    color: "#0f172a",
    outline: "none",
    boxShadow: "0 8px 32px rgba(0,0,0,0.35)",
    boxSizing: "border-box",
  },
  clearBtn: {
    position: "absolute",
    right: 14,
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    fontSize: 14,
    color: "#94a3b8",
    cursor: "pointer",
    padding: "4px 6px",
    borderRadius: "50%",
  },
  /* tabs */
  tabSection: {
    maxWidth: 1000,
    margin: "0 auto",
    padding: "32px 24px 0",
  },
  tabScroll: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
  },
  tab: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    background: "#fff",
    border: "1.5px solid #e2e8f0",
    borderRadius: 999,
    padding: "8px 18px",
    fontSize: "0.85rem",
    fontWeight: 600,
    cursor: "pointer",
    color: "#475569",
    transition: "all 0.15s",
    whiteSpace: "nowrap",
  },
  tabActive: {
    background: emerald,
    border: `1.5px solid ${emerald}`,
    color: "#fff",
    boxShadow: "0 4px 12px rgba(16,185,129,0.35)",
  },
  tabCount: {
    fontSize: 11,
    fontWeight: 700,
    background: "#f1f5f9",
    color: "#94a3b8",
    borderRadius: 999,
    padding: "1px 7px",
    minWidth: 20,
    textAlign: "center",
  },
  tabCountActive: {
    background: "rgba(255,255,255,0.25)",
    color: "#fff",
  },
  /* accordion */
  accordionSection: { padding: "24px 24px 80px" },
  container: { maxWidth: 1000, margin: "0 auto" },
  accordion: { display: "flex", flexDirection: "column", gap: 10 },
  item: {
    background: "#fff",
    border: "1.5px solid #e2e8f0",
    borderRadius: 14,
    overflow: "hidden",
    transition: "box-shadow 0.2s",
  },
  itemOpen: {
    border: `1.5px solid ${emerald}`,
    boxShadow: `0 0 0 4px rgba(16,185,129,0.08), 0 8px 24px rgba(0,0,0,0.07)`,
  },
  question: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    padding: "20px 24px",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    textAlign: "left",
  },
  qText: {
    fontSize: "0.97rem",
    fontWeight: 600,
    color: "#0f172a",
    lineHeight: 1.5,
  },
  chevron: {
    fontSize: 20,
    color: "#94a3b8",
    transform: "rotate(-90deg)",
    transition: "transform 0.25s ease",
    flexShrink: 0,
    display: "inline-block",
  },
  chevronOpen: { transform: "rotate(90deg)", color: emerald },
  answer: {
    padding: "0 24px 22px",
    borderTop: "1px solid #f1f5f9",
  },
  catPill: {
    display: "inline-block",
    fontSize: 11,
    fontWeight: 700,
    color: emerald,
    background: "rgba(16,185,129,0.1)",
    borderRadius: 999,
    padding: "3px 10px",
    marginTop: 14,
    marginBottom: 10,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
  },
  answerText: {
    fontSize: "0.9rem",
    color: "#475569",
    lineHeight: 1.75,
    margin: 0,
  },
  /* empty */
  empty: {
    textAlign: "center",
    padding: "64px 24px",
  },
  emptyText: { fontSize: "1.1rem", color: "#475569", margin: "16px 0 24px" },
  clearBtn2: {
    background: emerald,
    color: "#fff",
    border: "none",
    borderRadius: 10,
    padding: "10px 24px",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  /* help card */
  helpCard: {
    marginTop: 40,
    background: "linear-gradient(135deg, #064e3b 0%, #065f46 60%, #047857 100%)",
    borderRadius: 20,
    padding: "32px 36px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 24,
    boxShadow: "0 8px 32px rgba(4,120,87,0.25)",
  },
  helpLeft: { display: "flex", alignItems: "center", gap: 18 },
  helpTitle: { fontSize: "1.2rem", fontWeight: 800, color: "#fff", margin: "0 0 4px" },
  helpSub: { fontSize: "0.87rem", color: "rgba(255,255,255,0.75)", margin: 0, lineHeight: 1.55 },
  helpBtns: { display: "flex", gap: 12, flexWrap: "wrap" },
  helpBtn: {
    background: "#fff",
    color: emeraldDark,
    textDecoration: "none",
    fontWeight: 700,
    fontSize: "0.9rem",
    padding: "11px 22px",
    borderRadius: 10,
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    whiteSpace: "nowrap",
  },
  helpBtnOutline: {
    background: "rgba(255,255,255,0.12)",
    border: "1.5px solid rgba(255,255,255,0.3)",
    color: "#fff",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "0.9rem",
    padding: "11px 22px",
    borderRadius: 10,
    backdropFilter: "blur(4px)",
    whiteSpace: "nowrap",
  },
};
