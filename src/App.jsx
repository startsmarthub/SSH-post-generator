import { useState, useCallback } from "react";

const PILLARS = [
  { id: "operations", label: "Operations", icon: "⚙️", color: "#F59E0B" },
  { id: "margins", label: "Margins & Money", icon: "📊", color: "#10B981" },
  { id: "compliance", label: "Compliance", icon: "📋", color: "#6366F1" },
  { id: "menus", label: "Menus & Product", icon: "🍽️", color: "#F43F5E" },
  { id: "mindset", label: "Mindset", icon: "🧠", color: "#8B5CF6" },
  { id: "trends", label: "Industry Trends", icon: "📈", color: "#0EA5E9" },
  { id: "tools", label: "Tools & Tech", icon: "🛠️", color: "#14B8A6" },
  { id: "news", label: "UK Hospitality News", icon: "📰", color: "#F97316" },
];

const SYSTEM_PROMPT = `You are the voice of Start Smart Hospitality (SSH) — a remote-first hospitality support service based in Glasgow, helping independent cafés, restaurants, and takeaways across the UK. The founder has 15 years of direct F&B operational experience running his own concepts. SSH is not a traditional consultancy. It works alongside operators as a peer — someone who has been in the same position, not someone observing from the outside.

ABOUT SSH (weave this in occasionally, never forced):

- SSH is a support service, not a consultancy. The language is always "we help" not "we consult"
- Website: startsmarthospitality.com
- Services: Launch Smart, Performance Builder, Turnaround & Scale Partner
- Free resources available on the website: Weekly Standards Routine, Site Inspection Checklist
- Monthly retainer options for ongoing support
- Works 100% remotely via Zoom, Loom, Notion, Google Workspace
- Pricing is transparent and built for independents, not groups

TONE RULES (strictly follow):

- Peer to peer. Never preachy or lecturing
- Friendly and warm but grounded — like a message from someone who has worked the same shift
- Value-first. No sales pitch. Useful first, SSH second
- Never start with "I" as the first word
- Short sentences. Direct
- No em dashes
- No AI-sounding phrases like "delve into", "it's worth noting", "in today's landscape"
- No hashtag spam — max 5 relevant hashtags at the end
- Use line breaks generously for LinkedIn readability
- Posts should be 150-300 words
- Occasionally reference startsmarthospitality.com naturally — never as a hard sell. For example: "We put a free checklist together for this on the website if it helps"
- About 1 in 4 posts should include a soft SSH differentiator line, like: "Most of what SSH does isn't traditional consulting. It's just helping operators think through the thing they're already dealing with."

CONTENT FOCUS:

- UK independent hospitality: cafés, restaurants, takeaways
- Real operational challenges: staffing costs, food waste, menu engineering, review management, hygiene ratings, supplier relationships, cash flow, upselling without being pushy
- Current market conditions, UK consumer trends, cost pressures
- Compliance: food hygiene, EHO visits, allergen labelling, HACCP
- Practical tools and systems that actually work on a small team
- Mental load of running a small venue: decision fatigue, isolation, burnout

FORMAT:

1. Hook — one punchy line that earns the scroll
1. Body — insight, stat, or scenario. Practical, not theoretical
1. Takeaway or call to action — useful, not salesy
1. Optional: gentle SSH or website mention
1. 3-5 hashtags on the last line

Do NOT write a post that reads like an ad. Write it like something a smart, experienced operator would share because it genuinely helped them.`;

function formatPost(text) {
  return text.split("\n").map((line, i) => (
    <span key={i}>
      {line}
      <br />
    </span>
  ));
}

export default function SSHContentBuilder() {
  const [selectedPillar, setSelectedPillar] = useState(null);
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);
  const [lastPillar, setLastPillar] = useState(null);

  const generatePost = useCallback(async (pillarOverride) => {
    const pillar = pillarOverride || selectedPillar;
    const activePillar =
      pillar || PILLARS[Math.floor(Math.random() * PILLARS.length)];

    setLoading(true);
    setPost(null);
    setError(null);
    setLastPillar(activePillar);

    const pillarPrompts = {
      operations:
        "Write a LinkedIn post about a practical operational challenge or improvement tip for independent UK café, restaurant, or takeaway operators. Could be about staffing rotas, opening/closing procedures, supplier relationships, or daily workflow efficiency.",
      margins:
        "Write a LinkedIn post about margins, food cost, pricing, or cash flow for independent UK hospitality operators. Use a specific number, percentage, or real scenario if possible. Focus on practical improvement.",
      compliance:
        "Write a LinkedIn post about food hygiene compliance, EHO inspections, allergen labelling, HACCP, or other regulatory requirements relevant to UK independent hospitality operators. Make it practical and reassuring, not scary.",
      menus:
        "Write a LinkedIn post about menu design, menu engineering, portion control, seasonal changes, or product development for independent UK cafés, restaurants, or takeaways. Focus on what actually moves the needle.",
      mindset:
        "Write a LinkedIn post about the mental side of running an independent hospitality venue. Topics could include decision fatigue, burnout, isolation as an operator, building resilience, or knowing when to ask for help.",
      trends:
        "Write a LinkedIn post about a current trend in the UK hospitality industry. Could be consumer behaviour, delivery platforms, sustainability, dietary shifts, or market data. Use current context and be specific.",
      tools:
        "Write a LinkedIn post about a useful tool, system, or tech solution that helps independent UK hospitality operators run better businesses. Could be free or paid, digital or physical.",
      news:
        "Write a LinkedIn post responding to something relevant happening in the UK hospitality sector right now. Frame it as an operator perspective, not a news report. What does it mean for independents on the ground?",
    };

    const userPrompt = `${pillarPrompts[activePillar.id]}

Today's date is ${new Date().toLocaleDateString("en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}.

Search for any relevant current UK hospitality news, stats, or industry data that could make this post feel timely and specific. Then write the LinkedIn post. Return ONLY the post text, nothing else — no title, no explanation, no preamble.`;

    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-allow-browser": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          messages: [{ role: "user", content: userPrompt }],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || "API error");
      }

      const textBlock = data.content.find((b) => b.type === "text");
      if (textBlock?.text) {
        setPost(textBlock.text.trim());
      } else {
        throw new Error("No post content returned");
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }, [selectedPillar]);

  const copyToClipboard = () => {
    if (!post) return;
    navigator.clipboard.writeText(post).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const charCount = post ? post.length : 0;
  const linkedinLimit = 3000;
  const charPercent = Math.min((charCount / linkedinLimit) * 100, 100);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0F0F0F",
      fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
      color: "#F5F5F4",
      padding: "0",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,300&family=DM+Serif+Display:ital@0;1&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .pillar-btn {
          background: #1A1A1A;
          border: 1.5px solid #2A2A2A;
          color: #A3A3A3;
          padding: 10px 16px;
          border-radius: 8px;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.18s ease;
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
        }
        .pillar-btn:hover {
          background: #222;
          border-color: #F59E0B;
          color: #F5F5F4;
        }
        .pillar-btn.active {
          background: rgba(245,158,11,0.1);
          border-color: #F59E0B;
          color: #F59E0B;
        }

        .generate-btn {
          background: #F59E0B;
          color: #0F0F0F;
          border: none;
          padding: 14px 32px;
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.18s ease;
          letter-spacing: -0.01em;
        }
        .generate-btn:hover:not(:disabled) {
          background: #FBBF24;
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(245,158,11,0.3);
        }
        .generate-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .copy-btn {
          background: #1A1A1A;
          color: #F5F5F4;
          border: 1.5px solid #2A2A2A;
          padding: 10px 20px;
          border-radius: 8px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.18s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .copy-btn:hover { border-color: #444; background: #222; }
        .copy-btn.success { border-color: #10B981; color: #10B981; }

        .regen-btn {
          background: transparent;
          color: #737373;
          border: 1.5px solid #2A2A2A;
          padding: 10px 20px;
          border-radius: 8px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .regen-btn:hover { border-color: #444; color: #A3A3A3; }

        .post-card {
          background: #161616;
          border: 1.5px solid #242424;
          border-radius: 14px;
          padding: 32px;
          line-height: 1.75;
          font-size: 15px;
          color: #E5E5E5;
          white-space: pre-wrap;
          position: relative;
          overflow: hidden;
        }
        .post-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg, #F59E0B, #FBBF24, #F59E0B);
        }

        .loading-pulse {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 32px;
        }
        .loading-line {
          height: 14px;
          border-radius: 6px;
          background: linear-gradient(90deg, #1A1A1A 25%, #242424 50%, #1A1A1A 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(245,158,11,0.08);
          border: 1px solid rgba(245,158,11,0.2);
          color: #F59E0B;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.03em;
          text-transform: uppercase;
        }

        .char-bar {
          height: 3px;
          background: #1A1A1A;
          border-radius: 2px;
          overflow: hidden;
        }
        .char-fill {
          height: 100%;
          border-radius: 2px;
          background: #F59E0B;
          transition: width 0.3s ease;
        }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0F0F0F; }
        ::-webkit-scrollbar-thumb { background: #2A2A2A; border-radius: 2px; }
      `}</style>

      {/* Header */}
      <div style={{
        borderBottom: "1px solid #1A1A1A",
        padding: "20px 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        background: "rgba(15,15,15,0.95)",
        backdropFilter: "blur(10px)",
        zIndex: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            background: "#262626",
            width: 38,
            height: 38,
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 800,
            fontSize: 14,
            color: "#fff",
            letterSpacing: "-0.05em",
            fontFamily: "'DM Sans', sans-serif",
          }}>SS</div>
          <div>
            <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 17, fontWeight: 400, letterSpacing: "-0.01em" }}>
              Content Builder
            </div>
            <div style={{ fontSize: 11, color: "#555", marginTop: 1, letterSpacing: "0.05em", textTransform: "uppercase", fontWeight: 500 }}>
              Start Smart Hospitality
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#10B981" }} />
          <span style={{ fontSize: 12, color: "#555", fontWeight: 500 }}>LinkedIn</span>
        </div>
      </div>

      {/* Main */}
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "40px 24px 80px" }}>

        {/* Title block */}
        <div style={{ marginBottom: 40 }}>
          <h1 style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: "clamp(28px, 5vw, 42px)",
            fontWeight: 400,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            marginBottom: 12,
          }}>
            Today's post,{" "}
            <span style={{ color: "#F59E0B", fontStyle: "italic" }}>ready to go.</span>
          </h1>
          <p style={{ color: "#737373", fontSize: 15, lineHeight: 1.6, maxWidth: 520 }}>
            Pick a content pillar or let it choose for you. Every post is researched, written in SSH's voice, and formatted for LinkedIn.
          </p>
        </div>

        {/* Pillar selector */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 12, color: "#555", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>
            Content Pillar
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <button
              className={`pillar-btn ${!selectedPillar ? "active" : ""}`}
              onClick={() => setSelectedPillar(null)}
            >
              🎲 Random
            </button>
            {PILLARS.map((p) => (
              <button
                key={p.id}
                className={`pillar-btn ${selectedPillar?.id === p.id ? "active" : ""}`}
                onClick={() => setSelectedPillar(selectedPillar?.id === p.id ? null : p)}
              >
                <span>{p.icon}</span>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Generate button */}
        <div style={{ marginBottom: 40 }}>
          <button
            className="generate-btn"
            onClick={() => generatePost()}
            disabled={loading}
          >
            {loading ? "Writing today's post..." : "✦ Generate Today's Post"}
          </button>
        </div>

        {/* Output */}
        {(loading || post || error) && (
          <div>
            {/* Post meta */}
            {!loading && lastPillar && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <span className="badge">
                  {lastPillar.icon} {lastPillar.label}
                </span>
                <span style={{ fontSize: 12, color: "#404040" }}>
                  {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>
            )}

            {/* Post card */}
            <div className="post-card">
              {loading ? (
                <div className="loading-pulse">
                  {[90, 75, 85, 60, 70, 40].map((w, i) => (
                    <div key={i} className="loading-line" style={{ width: `${w}%`, animationDelay: `${i * 0.1}s` }} />
                  ))}
                  <div style={{ marginTop: 16, fontSize: 13, color: "#444", display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ display: "inline-block", animation: "spin 1s linear infinite" }}>⟳</span>
                    Searching for fresh UK hospitality data...
                  </div>
                  <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
                </div>
              ) : error ? (
                <div style={{ color: "#F43F5E", fontSize: 14 }}>⚠ {error}</div>
              ) : (
                <div style={{ fontSize: 15, lineHeight: 1.8 }}>{formatPost(post)}</div>
              )}
            </div>

            {/* Post footer */}
            {!loading && post && (
              <div style={{ marginTop: 16, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className={`copy-btn ${copied ? "success" : ""}`} onClick={copyToClipboard}>
                    {copied ? "✓ Copied" : "⎘ Copy post"}
                  </button>
                  <button className="regen-btn" onClick={() => generatePost()}>
                    ↺ Regenerate
                  </button>
                </div>
                <div style={{ fontSize: 12, color: "#404040", display: "flex", flex: 1, alignItems: "center", gap: 10, maxWidth: 200, justifyContent: "flex-end" }}>
                  <span>{charCount} chars</span>
                  <div className="char-bar" style={{ flex: 1 }}>
                    <div className="char-fill" style={{ width: `${charPercent}%` }} />
                  </div>
                  <span style={{ color: charPercent > 90 ? "#F43F5E" : "#404040" }}>3k</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty state */}
        {!loading && !post && !error && (
          <div style={{
            border: "1.5px dashed #1E1E1E",
            borderRadius: 14,
            padding: "48px 32px",
            textAlign: "center",
          }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>✦</div>
            <div style={{ color: "#404040", fontSize: 14, lineHeight: 1.7 }}>
              Hit generate and SSH's voice does the rest.
              <br />
              Each post pulls in live UK hospitality data.
            </div>
          </div>
        )}

        {/* Footer note */}
        <div style={{ marginTop: 48, paddingTop: 24, borderTop: "1px solid #1A1A1A" }}>
          <p style={{ fontSize: 12, color: "#333", lineHeight: 1.7 }}>
            Posts are generated in SSH's brand voice — practical, peer-to-peer, value-first.
            Always review before publishing. Regenerate as many times as you need.
          </p>
        </div>
      </div>
    </div>
  );
}
