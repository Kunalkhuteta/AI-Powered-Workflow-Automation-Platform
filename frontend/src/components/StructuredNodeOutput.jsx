import React, { useState } from "react";
import toast from "react-hot-toast";

const PYTHON_FILES_BASE =
  import.meta.env.VITE_PYTHON_URL || "http://localhost:8000";

/**
 * Download any workflow-generated artifact (CSV, Excel, PDF, Markdown/Text, Image)
 * reliably using Blob URLs or the Python engine /api/files/download endpoint.
 */
export async function triggerArtifactDownload(artifact) {
  try {
    const filename = artifact.filename || "workflow_output.dat";

    // 1. Direct text/CSV content available in memory
    if (artifact.content && artifact.kind === "csv") {
      const blob = new Blob([artifact.content], {
        type: "text/csv;charset=utf-8;",
      });
      saveBlob(blob, filename);
      toast.success(`Downloaded ${filename}`);
      return;
    }

    // 2. Base64 binary payload available in memory (e.g. Excel .xlsx or CSV)
    if (artifact.base64) {
      const byteChars = atob(artifact.base64);
      const byteNumbers = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteNumbers[i] = byteChars.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const mime =
        artifact.kind === "excel"
          ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          : artifact.kind === "csv"
          ? "text/csv"
          : "application/octet-stream";
      saveBlob(new Blob([byteArray], { type: mime }), filename);
      toast.success(`Downloaded ${filename}`);
      return;
    }

    // 3. Fetch binary file from Python execution engine storage
    const url =
      artifact.downloadUrl ||
      `${PYTHON_FILES_BASE}/api/files/download/${encodeURIComponent(filename)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Download failed (${response.status})`);
    }
    const blob = await response.blob();
    saveBlob(blob, filename);
    toast.success(`Downloaded ${filename}`);
  } catch (err) {
    console.error("Artifact download error:", err);
    toast.error(`Could not download file: ${err.message}`);
  }
}

function saveBlob(blob, filename) {
  const blobUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1500);
}

/**
 * Scan all node execution results and return downloadable file artifacts
 */
export function extractDownloadableArtifacts(nodeResults = {}) {
  const artifacts = [];
  for (const [nodeId, res] of Object.entries(nodeResults || {})) {
    const out = res?.output;
    if (!out || typeof out !== "object") continue;

    if (out.operation === "write_csv" || out.type === "csv_artifact") {
      artifacts.push({
        nodeId,
        kind: "csv",
        badge: "CSV",
        filename: out.filename || `${nodeId}_export.csv`,
        content: out.content,
        base64: out.base64,
        downloadUrl: out.download_url?.startsWith("http")
          ? out.download_url
          : null,
        meta: `${out.row_count ?? 0} rows`,
      });
    } else if (out.operation === "write_excel" || out.type === "excel_artifact") {
      artifacts.push({
        nodeId,
        kind: "excel",
        badge: "XLSX",
        filename: out.filename || `${nodeId}_export.xlsx`,
        base64: out.base64,
        downloadUrl: out.download_url?.startsWith("http")
          ? out.download_url
          : null,
        meta: `${out.row_count ?? 0} rows`,
      });
    } else if (
      out.type === "pdf_artifact" ||
      (out.action === "generate" && String(out.filename || "").endsWith(".pdf"))
    ) {
      artifacts.push({
        nodeId,
        kind: "pdf",
        badge: "PDF",
        filename: out.filename,
        downloadUrl:
          out.download_url ||
          `${PYTHON_FILES_BASE}/api/files/download/${encodeURIComponent(out.filename)}`,
        previewUrl:
          out.preview_url ||
          `${PYTHON_FILES_BASE}/api/files/preview/${encodeURIComponent(out.filename)}`,
        meta: out.size_bytes
          ? `${(out.size_bytes / 1024).toFixed(1)} KB`
          : "PDF Document",
      });
    } else if (
      out.type === "file_artifact" ||
      (out.action === "write" && out.filename)
    ) {
      artifacts.push({
        nodeId,
        kind: "file",
        badge: out.filename.split(".").pop()?.toUpperCase() || "FILE",
        filename: out.filename,
        downloadUrl:
          out.download_url ||
          `${PYTHON_FILES_BASE}/api/files/download/${encodeURIComponent(out.filename)}`,
        meta: out.bytes_written ? `${out.bytes_written} B` : "Saved File",
      });
    } else if (out.output_file) {
      artifacts.push({
        nodeId,
        kind: "image",
        badge: "IMG",
        filename: out.output_file,
        downloadUrl: `${PYTHON_FILES_BASE}/api/files/download/${encodeURIComponent(out.output_file)}`,
        meta: `${out.width || ""}x${out.height || ""}`,
      });
    }
  }
  return artifacts;
}

/**
 * Render an array of dicts as a clean responsive Data Table
 */
function MiniDataTable({ rows }) {
  if (!Array.isArray(rows) || rows.length === 0) return null;
  const dictRows = rows.filter((r) => r && typeof r === "object" && !Array.isArray(r));
  if (dictRows.length === 0) return null;

  const columns = Array.from(
    dictRows.slice(0, 10).reduce((set, row) => {
      Object.keys(row).forEach((k) => set.add(k));
      return set;
    }, new Set())
  ).slice(0, 8);

  return (
    <div className="struct-table-wrap">
      <table className="struct-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col}>{col.replace(/_/g, " ")}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dictRows.slice(0, 12).map((row, idx) => (
            <tr key={idx}>
              {columns.map((col) => {
                const v = row[col];
                const display =
                  v === null || v === undefined
                    ? "—"
                    : typeof v === "object"
                    ? JSON.stringify(v)
                    : String(v);
                return <td key={col}>{display}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {dictRows.length > 12 && (
        <div className="struct-table-more">
          Showing 12 of {dictRows.length} rows
        </div>
      )}
    </div>
  );
}

/**
 * Render scalar key-value pairs as sleek KPI tiles / rows
 */
function KeyValueGrid({ data, excludeKeys = [] }) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const entries = Object.entries(data).filter(
    ([k, v]) =>
      !excludeKeys.includes(k) &&
      v !== null &&
      v !== undefined &&
      typeof v !== "object"
  );
  if (entries.length === 0) return null;

  return (
    <div className="struct-kv-grid">
      {entries.map(([k, v]) => (
        <div key={k} className="struct-kv-item">
          <span className="struct-kv-label">{k.replace(/_/g, " ")}</span>
          <span className="struct-kv-val">
            {typeof v === "boolean" ? (v ? "Yes" : "No") : String(v)}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Parse CSV string into array of objects if rows_preview is absent
 */
function parseCsvPreview(csvText) {
  if (!csvText || typeof csvText !== "string") return [];
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",");
  return lines.slice(1, 15).map((line) => {
    const vals = line.split(",");
    const obj = {};
    headers.forEach((h, i) => {
      obj[h.trim()] = vals[i]?.trim() ?? "";
    });
    return obj;
  });
}

/**
 * StructuredNodeOutput - Renders any node execution result in a clean, structured UI
 * with optional Raw JSON toggle and 1-click file downloads.
 */
const StructuredNodeOutput = ({ nodeId, label, res }) => {
  const [showRawJson, setShowRawJson] = useState(false);

  const out = res?.output;

  const renderStructuredBody = () => {
    if (!out) return null;
    if (typeof out !== "object") {
      return <div className="struct-prose">{String(out)}</div>;
    }

    // 1. LLM Response
    if (out.type === "llm_response" || (out.text && out.model)) {
      const providerBadge =
        out.provider === "smart-local" || out.metadata?.mock_mode
          ? "Offline Fallback"
          : out.provider === "free-live-ai"
          ? `Live AI • ${out.model}`
          : `${(out.provider || "LLM").toUpperCase()} • ${out.model}`;
      return (
        <div className="struct-section">
          <div className="struct-meta-row">
            <span className="struct-pill pill-blue">{providerBadge}</span>
            {out.metadata?.output_tokens && (
              <span className="struct-pill pill-muted">
                {out.metadata.output_tokens} tokens
              </span>
            )}
          </div>
          <div className="struct-prose">{out.text}</div>
        </div>
      );
    }

    // 2. AI Vision Result
    if (out.type === "vision_result") {
      return (
        <div className="struct-section">
          <div className="struct-meta-row">
            <span className="struct-pill pill-blue">
              Vision • {out.operation}
            </span>
          </div>
          {out.result?.description && (
            <div className="struct-prose">{out.result.description}</div>
          )}
          {out.result?.extracted_text && (
            <div className="struct-prose">{out.result.extracted_text}</div>
          )}
          {Array.isArray(out.result?.objects) && (
            <MiniDataTable rows={out.result.objects} />
          )}
        </div>
      );
    }

    // 3. CSV / Excel Export or Read
    if (
      out.operation === "write_csv" ||
      out.operation === "write_excel" ||
      out.type === "csv_artifact" ||
      out.type === "excel_artifact"
    ) {
      const isExcel = out.operation === "write_excel" || out.type === "excel_artifact";
      const filename =
        out.filename || (isExcel ? `${nodeId}_export.xlsx` : `${nodeId}_export.csv`);
      const previewRows =
        Array.isArray(out.rows_preview) && out.rows_preview.length > 0
          ? out.rows_preview
          : parseCsvPreview(out.content);

      return (
        <div className="struct-section">
          <div className="struct-artifact-card">
            <div className="struct-artifact-info">
              <span className="struct-file-badge">{isExcel ? "XLSX" : "CSV"}</span>
              <div>
                <div className="struct-artifact-name">{filename}</div>
                <div className="struct-artifact-sub">
                  {out.row_count ?? previewRows.length} rows •{" "}
                  {out.size_bytes ? `${out.size_bytes} bytes` : "Ready"}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="struct-download-btn"
              onClick={() =>
                triggerArtifactDownload({
                  kind: isExcel ? "excel" : "csv",
                  filename,
                  content: out.content,
                  base64: out.base64,
                  downloadUrl: out.download_url?.startsWith("http")
                    ? out.download_url
                    : null,
                })
              }
            >
              Download {isExcel ? "Excel" : "CSV"}
            </button>
          </div>
          {previewRows.length > 0 && <MiniDataTable rows={previewRows} />}
        </div>
      );
    }

    if (out.operation === "read_csv" || out.operation === "parse_csv_text" || out.operation === "read_excel") {
      return (
        <div className="struct-section">
          <div className="struct-meta-row">
            <span className="struct-pill pill-green">Parsed {out.count || 0} rows</span>
          </div>
          {Array.isArray(out.rows) && <MiniDataTable rows={out.rows} />}
        </div>
      );
    }

    // 4. PDF Artifact (Generate or Extract)
    if (
      out.type === "pdf_artifact" ||
      (out.action === "generate" && String(out.filename || "").endsWith(".pdf"))
    ) {
      const previewUrl =
        out.preview_url ||
        `${PYTHON_FILES_BASE}/api/files/preview/${encodeURIComponent(out.filename)}`;
      return (
        <div className="struct-section">
          <div className="struct-artifact-card">
            <div className="struct-artifact-info">
              <span className="struct-file-badge badge-pdf">PDF</span>
              <div>
                <div className="struct-artifact-name">{out.filename}</div>
                <div className="struct-artifact-sub">
                  {out.size_bytes
                    ? `${(out.size_bytes / 1024).toFixed(1)} KB PDF Report`
                    : "Generated PDF Report"}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="struct-preview-btn"
              >
                Preview
              </a>
              <button
                type="button"
                className="struct-download-btn"
                onClick={() =>
                  triggerArtifactDownload({
                    kind: "pdf",
                    filename: out.filename,
                    downloadUrl: out.download_url,
                  })
                }
              >
                Download PDF
              </button>
            </div>
          </div>
          {out.content_preview && (
            <div className="struct-prose struct-prose-compact">
              {out.content_preview}
            </div>
          )}
        </div>
      );
    }

    // 5. File Ops Artifact
    if (out.type === "file_artifact" || (out.action && out.filename)) {
      return (
        <div className="struct-section">
          <div className="struct-artifact-card">
            <div className="struct-artifact-info">
              <span className="struct-file-badge">
                {out.filename.split(".").pop()?.toUpperCase() || "FILE"}
              </span>
              <div>
                <div className="struct-artifact-name">{out.filename}</div>
                <div className="struct-artifact-sub">
                  Action: {out.action} •{" "}
                  {out.bytes_written ?? out.bytes_read ?? 0} bytes
                </div>
              </div>
            </div>
            {out.action !== "delete" && (
              <button
                type="button"
                className="struct-download-btn"
                onClick={() =>
                  triggerArtifactDownload({
                    kind: "file",
                    filename: out.filename,
                    downloadUrl: out.download_url,
                  })
                }
              >
                Download
              </button>
            )}
          </div>
          {(out.content_preview || out.content) && (
            <div className="struct-prose struct-prose-compact">
              {out.content_preview || out.content}
            </div>
          )}
        </div>
      );
    }

    // 6. Code Executor Result
    if (out.type === "code_execution_result") {
      const codeOut = out.output;
      return (
        <div className="struct-section">
          <div className="struct-meta-row">
            <span className="struct-pill pill-blue">
              {out.language?.toUpperCase()}
            </span>
            {out.execution_time !== undefined && (
              <span className="struct-pill pill-muted">
                {(out.execution_time * 1000).toFixed(0)}ms
              </span>
            )}
          </div>
          {codeOut && typeof codeOut === "object" && !Array.isArray(codeOut) ? (
            <>
              <KeyValueGrid data={codeOut} excludeKeys={["markdown_report"]} />
              {Object.entries(codeOut).map(([k, v]) =>
                Array.isArray(v) && v.length > 0 && typeof v[0] === "object" ? (
                  <div key={k} style={{ marginTop: "8px" }}>
                    <div className="struct-sub-heading">{k.replace(/_/g, " ")}</div>
                    <MiniDataTable rows={v} />
                  </div>
                ) : null
              )}
              {codeOut.markdown_report && (
                <div className="struct-prose struct-prose-compact">
                  {codeOut.markdown_report}
                </div>
              )}
            </>
          ) : Array.isArray(codeOut) ? (
            <MiniDataTable rows={codeOut} />
          ) : codeOut !== null && codeOut !== undefined ? (
            <div className="struct-prose">{String(codeOut)}</div>
          ) : null}
          {out.stdout && (
            <div className="struct-prose struct-prose-compact">{out.stdout}</div>
          )}
        </div>
      );
    }

    // 7. HTTP Request / Webhook Result
    if (out.type === "http_response" || (out.status_code && (out.url || out.metadata?.url))) {
      const url = out.url || out.metadata?.url || "";
      const method = out.method || out.metadata?.method || "GET";
      const payload = out.data ?? out.response;
      return (
        <div className="struct-section">
          <div className="struct-meta-row">
            <span className="struct-pill pill-green">
              {method} • {out.status_code} OK
            </span>
            {payload?.receipt_id && (
              <span className="struct-pill pill-blue">
                Receipt: {payload.receipt_id}
              </span>
            )}
          </div>
          <div className="struct-endpoint-line">{url}</div>
          {payload && typeof payload === "object" && !Array.isArray(payload) && (
            <>
              <KeyValueGrid data={payload} excludeKeys={["payload_received"]} />
              {Object.entries(payload).map(([k, v]) =>
                Array.isArray(v) && v.length > 0 && typeof v[0] === "object" ? (
                  <div key={k} style={{ marginTop: "8px" }}>
                    <div className="struct-sub-heading">{k} ({v.length})</div>
                    <MiniDataTable rows={v} />
                  </div>
                ) : null
              )}
            </>
          )}
          {Array.isArray(payload) && <MiniDataTable rows={payload} />}
        </div>
      );
    }

    // 8. Conditional Result
    if ("branch_taken" in out && "condition_result" in out) {
      const isTrue = out.condition_result;
      return (
        <div className="struct-section">
          <div className="struct-meta-row">
            <span className={`struct-pill ${isTrue ? "pill-green" : "pill-amber"}`}>
              {isTrue ? "TRUE Branch Active" : "FALSE Branch Active"}
            </span>
          </div>
          {out.evaluation && (
            <div className="struct-eval-box">
              <code>
                {String(out.evaluation.left)} {out.evaluation.operator}{" "}
                {String(out.evaluation.right)}
              </code>
              <span>= {String(out.evaluation.result).toUpperCase()}</span>
            </div>
          )}
          {out.output && typeof out.output === "object" && (
            <KeyValueGrid data={out.output} />
          )}
        </div>
      );
    }

    // 9. Loop Result
    if (out.type === "loop_result") {
      return (
        <div className="struct-section">
          <div className="struct-meta-row">
            <span className="struct-pill pill-blue">
              {out.loop_type} • {out.iterations_completed} / {out.total_items} items
            </span>
          </div>
          {Array.isArray(out.items) && <MiniDataTable rows={out.items} />}
        </div>
      );
    }

    // 10. Transform Result
    if ("operation" in out && "result" in out) {
      return (
        <div className="struct-section">
          <div className="struct-meta-row">
            <span className="struct-pill pill-blue">
              Transform • {out.operation}
            </span>
          </div>
          {Array.isArray(out.result) ? (
            <MiniDataTable rows={out.result} />
          ) : typeof out.result === "object" && out.result !== null ? (
            <KeyValueGrid data={out.result} />
          ) : (
            <div className="struct-prose">{String(out.result)}</div>
          )}
        </div>
      );
    }

    // 11. Logger / Delay / Generic Dict
    if (out.type === "log_entry" || out.delayed) {
      return (
        <div className="struct-prose struct-prose-compact">
          {out.message || `Delayed ${out.duration_display}`}
        </div>
      );
    }

    return <KeyValueGrid data={out} />;
  };

  return (
    <div className="executor-node-output struct-node-card">
      <div className="node-output-header">
        <div>
          <strong className="struct-node-title">
            {label ? label : nodeId}
          </strong>
          <span className="struct-node-id-chip">{nodeId}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {out && (
            <button
              type="button"
              className="struct-json-toggle"
              onClick={() => setShowRawJson((v) => !v)}
              title="Toggle raw JSON view"
            >
              {showRawJson ? "Structured" : "{ } JSON"}
            </button>
          )}
          <span className={`node-output-status status-${res.status}`}>
            {res.status}
          </span>
        </div>
      </div>

      {res.skippedReason && (
        <div className="struct-skip-note">Skipped: {res.skippedReason}</div>
      )}

      {out && (showRawJson ? (
        <pre className="node-output-data">{JSON.stringify(out, null, 2)}</pre>
      ) : (
        renderStructuredBody()
      ))}

      {res.error && <div className="node-output-error">{res.error}</div>}
    </div>
  );
};

export default StructuredNodeOutput;
