/**
 * NodePalette.jsx - Clean, Structured, Emoji-Free Tool Library
 * All 19 tools organized into collapsible categories with uniform geometric SVG icons
 */

import React, { useState } from "react";
import "../../styles/node-palette.css";

const NodePalette = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedCategories, setCollapsedCategories] = useState({});

  const toggleCategory = (id) => {
    setCollapsedCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  const nodeCategories = [
    {
      id: "ai",
      label: "AI & Flow Control",
      nodes: [
        {
          type: "llm",
          label: "AI Model",
          description: "Generate, analyze, and summarize text",
          color: "#2563eb",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              <path d="M8 10h.01M12 10h.01M16 10h.01" />
            </svg>
          ),
        },
        {
          type: "ai_vision",
          label: "AI Vision",
          description: "Image analysis, OCR, and classification",
          color: "#0ea5e9",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          ),
        },
        {
          type: "conditional",
          label: "Conditional",
          description: "If / else branching on dynamic values",
          color: "#0284c7",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="16 3 21 3 21 8" />
              <line x1="4" y1="20" x2="21" y2="3" />
              <polyline points="21 16 21 21 16 21" />
              <line x1="15" y1="15" x2="21" y2="21" />
            </svg>
          ),
        },
        {
          type: "loop",
          label: "Loop",
          description: "Iterate over arrays and batch records",
          color: "#0d9488",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="17 1 21 5 17 9" />
              <path d="M3 11V9a4 4 0 0 1 4-4h14" />
              <polyline points="7 23 3 19 7 15" />
              <path d="M21 13v2a4 4 0 0 1-4 4H3" />
            </svg>
          ),
        },
        {
          type: "code_executor",
          label: "Code Executor",
          description: "Execute custom Python or JavaScript",
          color: "#10b981",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          ),
        },
      ],
    },
    {
      id: "integration",
      label: "APIs & Integrations",
      nodes: [
        {
          type: "http",
          label: "HTTP Request",
          description: "GET, POST, PUT, DELETE REST calls",
          color: "#10b981",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          ),
        },
        {
          type: "webhook",
          label: "Webhook",
          description: "Dispatch payloads to external endpoints",
          color: "#059669",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
          ),
        },
      ],
    },
    {
      id: "data",
      label: "Data & Spreadsheets",
      nodes: [
        {
          type: "transform",
          label: "Transform",
          description: "Extract, map, filter, and merge JSON",
          color: "#0ea5e9",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          ),
        },
        {
          type: "csv_excel",
          label: "CSV / Excel",
          description: "Parse and export CSV or XLSX tables",
          color: "#10b981",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <line x1="3" y1="9" x2="21" y2="9" />
              <line x1="3" y1="15" x2="21" y2="15" />
              <line x1="9" y1="3" x2="9" y2="21" />
            </svg>
          ),
        },
        {
          type: "database",
          label: "Database",
          description: "PostgreSQL and MySQL queries",
          color: "#2563eb",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
            </svg>
          ),
        },
        {
          type: "google_sheets",
          label: "Google Sheets",
          description: "Read and append cloud spreadsheets",
          color: "#059669",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="8" y1="13" x2="16" y2="13" />
              <line x1="8" y1="17" x2="16" y2="17" />
            </svg>
          ),
        },
      ],
    },
    {
      id: "media",
      label: "Documents & Files",
      nodes: [
        {
          type: "pdf",
          label: "PDF Document",
          description: "Generate formatted PDFs or extract text",
          color: "#2563eb",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <path d="M9 15v-4h3a1.5 1.5 0 0 1 0 3H9" />
            </svg>
          ),
        },
        {
          type: "file_ops",
          label: "File Storage",
          description: "Read, write, copy, and manage files",
          color: "#0d9488",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
          ),
        },
        {
          type: "image",
          label: "Image Processor",
          description: "Resize, crop, and filter images",
          color: "#0ea5e9",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          ),
        },
      ],
    },
    {
      id: "communication",
      label: "Messaging",
      nodes: [
        {
          type: "email",
          label: "Email",
          description: "Send SMTP or SendGrid emails",
          color: "#2563eb",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
          ),
        },
        {
          type: "slack",
          label: "Slack",
          description: "Post notifications to Slack channels",
          color: "#0ea5e9",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="4" y1="9" x2="20" y2="9" />
              <line x1="4" y1="15" x2="20" y2="15" />
              <line x1="10" y1="3" x2="8" y2="21" />
              <line x1="16" y1="3" x2="14" y2="21" />
            </svg>
          ),
        },
        {
          type: "sms",
          label: "SMS",
          description: "Send mobile text alerts via Twilio",
          color: "#10b981",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
              <line x1="12" y1="18" x2="12.01" y2="18" />
            </svg>
          ),
        },
      ],
    },
    {
      id: "utility",
      label: "System Utilities",
      nodes: [
        {
          type: "delay",
          label: "Delay",
          description: "Throttle or pause execution flow",
          color: "#0284c7",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          ),
        },
        {
          type: "logger",
          label: "Logger",
          description: "Record structured audit log entries",
          color: "#10b981",
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="4 17 10 11 4 5" />
              <line x1="12" y1="19" x2="20" y2="19" />
            </svg>
          ),
        },
      ],
    },
  ];

  const allNodes = nodeCategories.flatMap((cat) =>
    cat.nodes.map((node) => ({ ...node, category: cat.label }))
  );

  const filteredNodes = searchQuery
    ? allNodes.filter(
        (node) =>
          node.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          node.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allNodes;

  return (
    <div className="pro-node-palette">
      <div className="palette-header">
        <h3>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
          </svg>
          <span>Tool Library</span>
        </h3>
        <span className="palette-total-count">{allNodes.length}</span>
      </div>

      <div className="palette-search">
        <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          placeholder="Filter tools..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
        {searchQuery && (
          <button className="search-clear" onClick={() => setSearchQuery("")} aria-label="Clear search">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      <div className="palette-content">
        {searchQuery ? (
          <div className="palette-category">
            <div className="category-header static">
              <span className="category-title">Results ({filteredNodes.length})</span>
            </div>
            <div className="category-nodes">
              {filteredNodes.length === 0 ? (
                <div className="no-results">
                  <p>No matching tools</p>
                  <small>Try another keyword</small>
                </div>
              ) : (
                filteredNodes.map((node) => (
                  <div
                    key={node.type}
                    className="palette-node"
                    draggable
                    onDragStart={(e) => onDragStart(e, node.type)}
                  >
                    <div
                      className="node-icon-wrapper"
                      style={{ backgroundColor: `${node.color}18`, color: node.color }}
                    >
                      {node.icon}
                    </div>
                    <div className="node-info">
                      <div className="node-label">{node.label}</div>
                      <div className="node-description">{node.description}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          nodeCategories.map((category) => {
            const isCollapsed = !!collapsedCategories[category.id];
            return (
              <div key={category.id} className="palette-category">
                <button
                  type="button"
                  className="category-header"
                  onClick={() => toggleCategory(category.id)}
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    style={{
                      transform: isCollapsed ? "rotate(-90deg)" : "rotate(0deg)",
                      transition: "transform 0.18s ease",
                    }}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                  <span className="category-title">{category.label}</span>
                  <span className="category-count">{category.nodes.length}</span>
                </button>

                {!isCollapsed && (
                  <div className="category-nodes">
                    {category.nodes.map((node) => (
                      <div
                        key={node.type}
                        className="palette-node"
                        draggable
                        onDragStart={(e) => onDragStart(e, node.type)}
                      >
                        <div
                          className="node-icon-wrapper"
                          style={{ backgroundColor: `${node.color}18`, color: node.color }}
                        >
                          {node.icon}
                        </div>
                        <div className="node-info">
                          <div className="node-label">{node.label}</div>
                          <div className="node-description">{node.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="palette-tips">
        <div className="tip">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
          <span>Drag any tool onto the canvas</span>
        </div>
      </div>
    </div>
  );
};

export default NodePalette;
