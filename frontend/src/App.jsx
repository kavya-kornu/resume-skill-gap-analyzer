import { useState, useMemo, useRef } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function MatchMeter({ score }) {
  const segments = 20;
  const filled = Math.round((score / 100) * segments);

  return (
    <div className="meter">
      <div className="meter-row">
        {Array.from({ length: segments }).map((_, i) => (
          <span
            key={i}
            className={`meter-seg ${i < filled ? "meter-seg--on" : ""}`}
            style={{ transitionDelay: `${i * 18}ms` }}
          />
        ))}
      </div>
      <div className="meter-readout">
        <span className="meter-value">{score.toFixed(1)}</span>
        <span className="meter-unit">% MATCH</span>
      </div>
    </div>
  );
}

function SkillTag({ skill, variant }) {
  return <span className={`tag tag--${variant}`}>{skill}</span>;
}

function buildChartData(result) {
  const byCategory = {};
  const bucket = (list, key) => {
    list.forEach(({ category }) => {
      byCategory[category] = byCategory[category] || { category, matched: 0, missing: 0, bonus: 0 };
      byCategory[category][key] += 1;
    });
  };
  bucket(result.matched, "matched");
  bucket(result.missing, "missing");
  bucket(result.bonus, "bonus");
  return Object.values(byCategory);
}

export default function App() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  const chartData = useMemo(() => (result ? buildChartData(result) : []), [result]);

  async function handleAnalyze(e) {
    e.preventDefault();
    setError(null);

    if (!resumeFile) {
      setError("Upload a resume PDF first.");
      return;
    }
    if (!jdText.trim()) {
      setError("Paste the job description text.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("resume_file", resumeFile);
      formData.append("jd_text", jdText);

      const res = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || "Analysis failed. Is the backend running?");
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <span className="eyebrow">01 · SKILL GAP AUDIT</span>
        <h1>
          Every job posting is a checklist.
          <br />
          See exactly what your resume clears — and what it doesn&rsquo;t.
        </h1>
        <p className="hero-sub">
          Upload a resume and paste a job description. The audit extracts technical
          skills from both and reports the overlap, the gaps, and the extras.
        </p>
      </header>

      <main className="panel-grid">
        <form className="panel" onSubmit={handleAnalyze}>
          <div className="panel-section">
            <span className="section-label">02 · RESUME</span>
            <div
              className={`dropzone ${resumeFile ? "dropzone--filled" : ""}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) setResumeFile(file);
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                hidden
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              />
              {resumeFile ? (
                <span className="dropzone-filename">{resumeFile.name}</span>
              ) : (
                <span className="dropzone-hint">Drop a PDF or click to browse</span>
              )}
            </div>
          </div>

          <div className="panel-section">
            <span className="section-label">03 · JOB DESCRIPTION</span>
            <textarea
              className="jd-input"
              placeholder="Paste the job description text here…"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              rows={10}
            />
          </div>

          {error && <div className="error-banner">{error}</div>}

          <button className="analyze-btn" type="submit" disabled={loading}>
            {loading ? "Analyzing…" : "Run audit"}
          </button>
        </form>

        <section className="panel results-panel">
          <span className="section-label">04 · RESULT</span>

          {!result && !loading && (
            <div className="empty-state">
              <p>Run an audit to see your match score, gap breakdown, and skill overlap here.</p>
            </div>
          )}

          {loading && <div className="empty-state">Extracting skills…</div>}

          {result && (
            <>
              <MatchMeter score={result.score} />

              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-line)" horizontal={false} />
                    <XAxis type="number" stroke="var(--paper-dim)" fontSize={11} allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="category"
                      stroke="var(--paper-dim)"
                      fontSize={11}
                      width={90}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--ink-raised)",
                        border: "1px solid var(--ink-line)",
                        borderRadius: 4,
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="matched" stackId="a" fill="var(--amber)" name="Matched" />
                    <Bar dataKey="missing" stackId="a" fill="var(--rose)" name="Missing" />
                    <Bar dataKey="bonus" stackId="a" fill="var(--teal)" name="Bonus" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="skill-columns">
                <div className="skill-col">
                  <h3 className="skill-col-title tag--matched">Matched</h3>
                  <div className="tag-list">
                    {result.matched.length === 0 && <span className="tag-empty">None yet</span>}
                    {result.matched.map((s) => (
                      <SkillTag key={s.skill} skill={s.skill} variant="matched" />
                    ))}
                  </div>
                </div>
                <div className="skill-col">
                  <h3 className="skill-col-title tag--missing">Missing</h3>
                  <div className="tag-list">
                    {result.missing.length === 0 && <span className="tag-empty">No gaps found</span>}
                    {result.missing.map((s) => (
                      <SkillTag key={s.skill} skill={s.skill} variant="missing" />
                    ))}
                  </div>
                </div>
                <div className="skill-col">
                  <h3 className="skill-col-title tag--bonus">Bonus</h3>
                  <div className="tag-list">
                    {result.bonus.length === 0 && <span className="tag-empty">None</span>}
                    {result.bonus.map((s) => (
                      <SkillTag key={s.skill} skill={s.skill} variant="bonus" />
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      </main>

      <footer className="footer">
        Resume Skill Gap Analyzer — FastAPI · spaCy · React · Recharts
      </footer>
    </div>
  );
}
