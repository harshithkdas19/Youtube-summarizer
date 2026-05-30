import { useState } from "react";

const API_BASE = "http://localhost:8000";

// ── Icons ─────────────────────────────────────────────────────────────────────
const PlayIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
);
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>
);
const CloseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/></svg>
);
const YoutubeIcon = () => (
  <svg width="28" height="20" viewBox="0 0 28 20" fill="#FF0000">
    <path d="M27.4 3.1a3.5 3.5 0 0 0-2.5-2.5C22.8 0 14 0 14 0S5.2 0 3.1.6A3.5 3.5 0 0 0 .6 3.1C0 5.2 0 10 0 10s0 4.8.6 6.9a3.5 3.5 0 0 0 2.5 2.5C5.2 20 14 20 14 20s8.8 0 10.9-.6a3.5 3.5 0 0 0 2.5-2.5C28 14.8 28 10 28 10s0-4.8-.6-6.9z"/>
    <path d="M11 14.3V5.7L18.5 10 11 14.3z" fill="white"/>
  </svg>
);

// ── Tab Button ─────────────────────────────────────────────────────────────────
function Tab({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: "10px 20px", border: "none", cursor: "pointer",
      background: "transparent", color: active ? "#fff" : "#aaa",
      borderBottom: active ? "3px solid #FF0000" : "3px solid transparent",
      fontSize: 14, fontWeight: active ? 600 : 400,
      transition: "all 0.2s", fontFamily: "inherit",
    }}>
      {label}
    </button>
  );
}

// ── Quiz Component ─────────────────────────────────────────────────────────────
function Quiz({ questions }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  function select(qi, oi) {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qi]: oi }));
  }

  function submit() {
    let s = 0;
    questions.forEach((q, i) => { if (answers[i] === q.answer) s++; });
    setScore(s);
    setSubmitted(true);
  }

  function reset() {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  }

  return (
    <div>
      {submitted && (
        <div style={{
          background: score >= questions.length / 2 ? "rgba(0,200,100,0.1)" : "rgba(255,50,50,0.1)",
          border: `1px solid ${score >= questions.length / 2 ? "rgba(0,200,100,0.3)" : "rgba(255,50,50,0.3)"}`,
          borderRadius: 12, padding: "16px 20px", marginBottom: 24,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <p style={{ color: "#fff", fontWeight: 600, fontSize: 16, margin: 0 }}>
              {score >= questions.length / 2 ? "🎉 Great job!" : "📚 Keep learning!"}
            </p>
            <p style={{ color: "#aaa", fontSize: 13, margin: "4px 0 0" }}>
              You scored {score} out of {questions.length}
            </p>
          </div>
          <button onClick={reset} style={{
            padding: "8px 16px", background: "#333", border: "none",
            borderRadius: 8, color: "#fff", cursor: "pointer", fontSize: 13,
          }}>Retry</button>
        </div>
      )}

      {questions.map((q, qi) => {
        const selected = answers[qi];
        const correct = q.answer;
        const isCorrect = selected === correct;

        return (
          <div key={qi} style={{
            background: "#1a1a1a", borderRadius: 12, padding: 20,
            marginBottom: 16, border: "1px solid #2a2a2a",
          }}>
            <p style={{ color: "#fff", fontWeight: 500, fontSize: 15, margin: "0 0 14px" }}>
              {qi + 1}. {q.question}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {q.options.map((opt, oi) => {
                let bg = "#252525";
                let border = "#333";
                let color = "#ccc";
                if (submitted) {
                  if (oi === correct) { bg = "rgba(0,200,100,0.15)"; border = "rgba(0,200,100,0.5)"; color = "#4ade80"; }
                  else if (oi === selected && !isCorrect) { bg = "rgba(255,50,50,0.15)"; border = "rgba(255,50,50,0.5)"; color = "#f87171"; }
                } else if (selected === oi) {
                  bg = "rgba(255,0,0,0.15)"; border = "#FF0000"; color = "#fff";
                }

                return (
                  <div key={oi} onClick={() => select(qi, oi)} style={{
                    padding: "10px 14px", borderRadius: 8, cursor: submitted ? "default" : "pointer",
                    background: bg, border: `1px solid ${border}`, color,
                    fontSize: 14, display: "flex", alignItems: "center",
                    justifyContent: "space-between", transition: "all 0.15s",
                  }}>
                    <span>{opt}</span>
                    {submitted && oi === correct && <CheckIcon />}
                    {submitted && oi === selected && !isCorrect && <CloseIcon />}
                  </div>
                );
              })}
            </div>
            {submitted && q.explanation && (
              <p style={{ color: "#888", fontSize: 12, margin: "10px 0 0", lineHeight: 1.5 }}>
                💡 {q.explanation}
              </p>
            )}
          </div>
        );
      })}

      {!submitted && Object.keys(answers).length > 0 && (
        <button onClick={submit} style={{
          width: "100%", padding: 12,
          background: "#FF0000", border: "none", borderRadius: 10,
          color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer",
        }}>
          Submit Answers ({Object.keys(answers).length}/{questions.length})
        </button>
      )}
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("summary");
  const [imgError, setImgError] = useState(false);

  async function handleSubmit() {
    if (!url.trim() || loading) return;
    setLoading(true);
    setError("");
    setResult(null);
    setTab("summary");
    setImgError(false);

    try {
      const res = await fetch(`${API_BASE}/summarize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Something went wrong");
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e) {
    if (e.key === "Enter") handleSubmit();
  }

  const EXAMPLES = [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtu.be/aircAruvnKk",
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Roboto', sans-serif; background: #0f0f0f; color: #fff; min-height: 100vh; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:0.4} 50%{opacity:1} }
      `}</style>

      {/* Header */}
      <header style={{
        background: "#212121", borderBottom: "1px solid #303030",
        padding: "14px 32px", display: "flex", alignItems: "center",
        justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <YoutubeIcon />
          <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: -0.5 }}>
            AI <span style={{ color: "#FF0000" }}>Summarizer</span>
          </span>
        </div>
        <span style={{ fontSize: 12, color: "#666", background: "#1a1a1a", padding: "4px 10px", borderRadius: 20, border: "1px solid #333" }}>
          Powered by Groq + Llama 3.3
        </span>
      </header>

      <main style={{ maxWidth: 860, margin: "0 auto", padding: "40px 20px" }}>

        {/* Hero */}
        {!result && !loading && (
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🎬</div>
            <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 12 }}>
              Summarize Any YouTube Video
            </h1>
            <p style={{ color: "#aaa", fontSize: 16, marginBottom: 0 }}>
              Get AI-powered summaries, key points, timestamps, and quiz in seconds
            </p>
          </div>
        )}

        {/* Input */}
        <div style={{
          background: "#212121", border: "1px solid #303030",
          borderRadius: 14, padding: 20, marginBottom: 32,
        }}>
          <div style={{ display: "flex", gap: 10 }}>
            <input
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Paste YouTube URL here... (e.g. https://youtube.com/watch?v=...)"
              style={{
                flex: 1, background: "#181818", border: "1px solid #303030",
                borderRadius: 10, padding: "12px 16px", color: "#fff",
                fontSize: 14, outline: "none", fontFamily: "inherit",
              }}
            />
            <button onClick={handleSubmit} disabled={loading || !url.trim()} style={{
              padding: "12px 24px", background: loading ? "#555" : "#FF0000",
              border: "none", borderRadius: 10, color: "#fff",
              fontSize: 14, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap",
              transition: "background 0.2s",
            }}>
              {loading ? (
                <>
                  <div style={{ width: 14, height: 14, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                  Analyzing...
                </>
              ) : (
                <><PlayIcon /> Summarize</>
              )}
            </button>
          </div>

          {/* Example URLs */}
          {!result && (
            <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 12, color: "#666" }}>Try:</span>
              {EXAMPLES.map((ex, i) => (
                <button key={i} onClick={() => setUrl(ex)} style={{
                  fontSize: 11, color: "#FF0000", background: "rgba(255,0,0,0.08)",
                  border: "1px solid rgba(255,0,0,0.2)", borderRadius: 6,
                  padding: "3px 8px", cursor: "pointer", fontFamily: "inherit",
                }}>
                  Example {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: "rgba(255,50,50,0.1)", border: "1px solid rgba(255,50,50,0.3)",
            borderRadius: 12, padding: "14px 18px", marginBottom: 24, color: "#f87171", fontSize: 14,
          }}>
            ⚠ {error}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <div style={{ width: 48, height: 48, border: "3px solid #333", borderTopColor: "#FF0000", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 20px" }} />
            <p style={{ color: "#aaa", fontSize: 15 }}>Fetching transcript and generating analysis...</p>
            <p style={{ color: "#555", fontSize: 13, marginTop: 6 }}>This may take 10-20 seconds</p>
          </div>
        )}

        {/* Result */}
        {result && (
          <div>
            {/* Video card */}
            <div style={{
              background: "#212121", border: "1px solid #303030",
              borderRadius: 14, overflow: "hidden", marginBottom: 24,
              display: "flex", gap: 0,
            }}>
              {!imgError ? (
                <img
                  src={result.thumbnail}
                  onError={() => setImgError(true)}
                  alt="thumbnail"
                  style={{ width: 240, height: 135, objectFit: "cover", flexShrink: 0 }}
                />
              ) : (
                <div style={{ width: 240, height: 135, background: "#181818", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <YoutubeIcon />
                </div>
              )}
              <div style={{ padding: "16px 20px", flex: 1 }}>
                <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 8, lineHeight: 1.4 }}>{result.title}</h2>
                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 12, color: "#aaa" }}>📝 {result.transcript_length?.toLocaleString()} words</span>
                  <span style={{ fontSize: 12, color: "#aaa" }}>⏱ {result.timestamps?.length} sections</span>
                  <span style={{ fontSize: 12, color: "#aaa" }}>🎯 {result.key_points?.length} key points</span>
                  <span style={{ fontSize: 12, color: "#aaa" }}>❓ {result.quiz?.length} quiz questions</span>
                </div>
                <a href={result.video_url} target="_blank" rel="noreferrer" style={{
                  display: "inline-flex", alignItems: "center", gap: 6, marginTop: 10,
                  fontSize: 12, color: "#FF0000", textDecoration: "none",
                  background: "rgba(255,0,0,0.1)", padding: "4px 10px", borderRadius: 6,
                  border: "1px solid rgba(255,0,0,0.2)",
                }}>
                  <PlayIcon /> Watch on YouTube
                </a>
              </div>
            </div>

            {/* Tabs */}
            <div style={{ borderBottom: "1px solid #303030", marginBottom: 24, display: "flex" }}>
              <Tab label="📋 Summary" active={tab === "summary"} onClick={() => setTab("summary")} />
              <Tab label="💡 Key Points" active={tab === "keypoints"} onClick={() => setTab("keypoints")} />
              <Tab label="⏱ Timestamps" active={tab === "timestamps"} onClick={() => setTab("timestamps")} />
              <Tab label="❓ Quiz" active={tab === "quiz"} onClick={() => setTab("quiz")} />
            </div>

            {/* Summary Tab */}
            {tab === "summary" && (
              <div style={{ background: "#1a1a1a", borderRadius: 12, padding: 24, border: "1px solid #2a2a2a" }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14, color: "#FF0000" }}>Video Summary</h3>
                <p style={{ color: "#ddd", lineHeight: 1.8, fontSize: 15 }}>{result.summary}</p>
              </div>
            )}

            {/* Key Points Tab */}
            {tab === "keypoints" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {result.key_points?.map((point, i) => (
                  <div key={i} style={{
                    background: "#1a1a1a", borderRadius: 12, padding: "16px 20px",
                    border: "1px solid #2a2a2a", display: "flex", gap: 14, alignItems: "flex-start",
                  }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%", background: "#FF0000",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 12, fontWeight: 700, flexShrink: 0,
                    }}>
                      {i + 1}
                    </div>
                    <p style={{ color: "#ddd", fontSize: 14, lineHeight: 1.6, margin: 0 }}>{point}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Timestamps Tab */}
            {tab === "timestamps" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {result.timestamps?.map((ts, i) => (
                  <a key={i}
                    href={`https://www.youtube.com/watch?v=${result.video_id}&t=${ts.time.replace(":", "m")}s`}
                    target="_blank" rel="noreferrer"
                    style={{
                      background: "#1a1a1a", borderRadius: 12, padding: "14px 18px",
                      border: "1px solid #2a2a2a", display: "flex", gap: 16,
                      alignItems: "flex-start", textDecoration: "none",
                      transition: "border-color 0.15s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = "#FF0000"}
                    onMouseLeave={e => e.currentTarget.style.borderColor = "#2a2a2a"}
                  >
                    <span style={{
                      background: "#FF0000", color: "#fff", padding: "3px 10px",
                      borderRadius: 6, fontSize: 13, fontWeight: 600, flexShrink: 0,
                      fontFamily: "monospace",
                    }}>
                      {ts.time}
                    </span>
                    <div>
                      <p style={{ color: "#fff", fontWeight: 500, fontSize: 14, margin: "0 0 4px" }}>{ts.title}</p>
                      <p style={{ color: "#888", fontSize: 13, margin: 0, lineHeight: 1.5 }}>{ts.description}</p>
                    </div>
                  </a>
                ))}
              </div>
            )}

            {/* Quiz Tab */}
            {tab === "quiz" && result.quiz && <Quiz questions={result.quiz} />}

            {/* New video button */}
            <button onClick={() => { setResult(null); setUrl(""); setError(""); }} style={{
              marginTop: 24, width: "100%", padding: 12,
              background: "transparent", border: "1px solid #333",
              borderRadius: 10, color: "#aaa", fontSize: 14, cursor: "pointer",
              fontFamily: "inherit", transition: "all 0.2s",
            }}
              onMouseEnter={e => { e.target.style.borderColor = "#FF0000"; e.target.style.color = "#fff"; }}
              onMouseLeave={e => { e.target.style.borderColor = "#333"; e.target.style.color = "#aaa"; }}
            >
              + Summarize Another Video
            </button>
          </div>
        )}
      </main>
    </>
  );
}
