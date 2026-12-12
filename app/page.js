
"use client";

import { useState } from "react";

export default function Home() {
  const [password, setPassword] = useState("");
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [model, setModel] = useState("");
  const [responseTime, setResponseTime] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function testGemini() {
    setError("");
    setResponse("");
    setModel("");
    setResponseTime(null);

    if (!password.trim()) {
      setError("Access password is required.");
      return;
    }

    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }

    setLoading(true);
    const startTime = Date.now();

    try {
      const res = await fetch("/api/test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          password,
          prompt
        })
      });

      const data = await res.json();

      setResponseTime(
        data.responseTime ?? Date.now() - startTime
      );

      if (!res.ok) {
        setError(data.error || "API request failed.");
        setModel(data.model || "");
        return;
      }

      setResponse(data.response || "");
      setModel(data.model || "Unknown");

    } catch (err) {
      setError("Network error. Please try again.");
      setResponseTime(Date.now() - startTime);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <div className="container">
        <header className="header">
          <div className="logo">G</div>
          <div>
            <h1>Gemini API Lab</h1>
            <p>Secure API Testing Dashboard</p>
          </div>
        </header>

        <section className="panel">
          <div className="section-heading">
            <h2>Test Gemini API</h2>
            <span className="status">
              <span className="dot"></span>
              Ready to test
            </span>
          </div>

          <label htmlFor="password">
            Access Password
          </label>

          <input
            id="password"
            type="password"
            placeholder="Enter your access password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="off"
          />

          <label htmlFor="prompt">
            Your Prompt
          </label>

          <textarea
            id="prompt"
            placeholder="Write something to test Gemini..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            maxLength={4000}
            rows={7}
          />

          <div className="counter">
            {prompt.length}/4000 characters
          </div>

          <button
            onClick={testGemini}
            disabled={loading}
          >
            {loading ? "Testing Gemini..." : "Test Gemini API"}
          </button>

          {loading && (
            <p className="loading">
              Waiting for Gemini response...
            </p>
          )}
        </section>

        {(response || error || responseTime !== null) && (
          <section className="panel result-panel">
            <div className="section-heading">
              <h2>Test Results</h2>
              <span className={error ? "failed" : "success"}>
                {error ? "Failed" : "Completed"}
              </span>
            </div>

            <div className="stats">
              <div className="stat">
                <span>Model</span>
                <strong>{model || "—"}</strong>
              </div>

              <div className="stat">
                <span>Response Time</span>
                <strong>
                  {responseTime !== null
                    ? `${responseTime} ms`
                    : "—"}
                </strong>
              </div>
            </div>

            {error && (
              <div className="error-box">
                <strong>Error</strong>
                <p>{error}</p>
              </div>
            )}

            {response && (
              <div className="response-box">
                <strong>Gemini Response</strong>
                <p>{response}</p>
              </div>
            )}
          </section>
        )}

        <footer>
          Gemini API Lab · Private Testing Environment
        </footer>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .page {
          min-height: 100vh;
          background: #080d18;
          color: #edf2ff;
          padding: 35px 16px;
          font-family: Arial, sans-serif;
        }

        .container {
          width: 100%;
          max-width: 720px;
          margin: auto;
        }

        .header {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 28px;
        }

        .logo {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #243b66;
          color: #9cc4ff;
          font-size: 25px;
          font-weight: bold;
        }

        h1 {
          font-size: 23px;
          margin: 0 0 5px;
        }

        .header p {
          color: #8c9ab3;
          font-size: 13px;
          margin: 0;
        }

        .panel {
          background: #111a2b;
          border: 1px solid #26344c;
          border-radius: 16px;
          padding: 22px;
          margin-bottom: 18px;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 23px;
        }

        h2 {
          font-size: 18px;
          margin: 0;
        }

        .status,
        .success,
        .failed {
          font-size: 12px;
          color: #9baac2;
        }

        .dot {
          display: inline-block;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #42cf91;
          margin-right: 5px;
        }

        label {
          display: block;
          font-size: 13px;
          font-weight: bold;
          margin: 18px 0 9px;
        }

        input,
        textarea {
          width: 100%;
          background: #0a1221;
          border: 1px solid #30415d;
          border-radius: 10px;
          padding: 13px;
          color: white;
          font-size: 14px;
          outline: none;
          font-family: inherit;
        }

        input:focus,
        textarea:focus {
          border-color: #6c9df4;
        }

        textarea {
          resize: vertical;
          line-height: 1.6;
        }

        .counter {
          color: #8492aa;
          text-align: right;
          font-size: 11px;
          margin-top: 7px;
        }

        button {
          width: 100%;
          border: 0;
          border-radius: 10px;
          padding: 14px;
          margin-top: 20px;
          background: #3978e8;
          color: white;
          font-weight: bold;
          font-size: 14px;
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .loading {
          text-align: center;
          color: #9eb8e5;
          font-size: 13px;
          margin-bottom: 0;
        }

        .stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 18px;
        }

        .stat {
          background: #0a1221;
          padding: 14px;
          border-radius: 10px;
          min-width: 0;
        }

        .stat span {
          display: block;
          color: #8999b3;
          font-size: 12px;
          margin-bottom: 8px;
        }

        .stat strong {
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .success {
          color: #55d6a0;
        }

        .failed {
          color: #ff8585;
        }

        .response-box,
        .error-box {
          padding: 15px;
          border-radius: 10px;
          background: #0a1221;
          border: 1px solid #30415d;
        }

        .error-box {
          border-color: #8b4141;
          margin-bottom: 14px;
        }

        .error-box strong {
          color: #ff9292;
        }

        .response-box strong {
          color: #9dc0ff;
        }

        .response-box p,
        .error-box p {
          font-size: 14px;
          line-height: 1.8;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          margin-bottom: 0;
        }

        footer {
          text-align: center;
          color: #64738c;
          font-size: 11px;
          padding: 18px 0;
        }

        @media (max-width: 480px) {
          .panel {
            padding: 17px;
          }

          h1 {
            font-size: 20px;
          }
        }
      `}</style>
    </main>
  );
}
