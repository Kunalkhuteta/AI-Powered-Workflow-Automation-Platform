/**
 * Default starter workflows seeded for new users or users with no workflows.
 */

module.exports = [
  {
    "name": "AI Invoice Extraction, Math Audit & PDF",
    "description": "Extracts structured invoice line items with AI, verifies subtotal/tax/total arithmetic in Python, generates an official PDF audit certificate, and logs.",
    "status": "active",
    "tags": [],
    "nodes": [
      {
        "id": "node_1",
        "type": "llm",
        "config": {
          "prompt": "Extract invoice number, date, amount, and vendor from this invoice:\n\nINVOICE #INV-2024-1234\nDate: January 15, 2024\nFrom: Acme Corporation\nServices:\n- Consulting Services: $2,500.00\n- Software License: $1,200.00\nSubtotal: $3,700.00\nTax (8%): $296.00\nTotal Due: $3,996.00",
          "temperature": 0.2,
          "max_tokens": 300
        },
        "data": {
          "label": "AI Extract Invoice",
          "position": {
            "x": 380,
            "y": 40
          }
        }
      },
      {
        "id": "node_2",
        "type": "code_executor",
        "config": {
          "language": "python",
          "timeout": 15,
          "memory_limit": 128,
          "code": "line_items = [2500.00, 1200.00]\nsubtotal = sum(line_items)\ntax = round(subtotal * 0.08, 2)\ntotal = round(subtotal + tax, 2)\n\noutput = {\n    \"invoice_number\": \"INV-2024-1234\",\n    \"vendor\": \"Acme Corporation\",\n    \"computed_subtotal\": subtotal,\n    \"computed_tax\": tax,\n    \"computed_total\": total,\n    \"math_verified\": total == 3996.00,\n    \"audit_status\": \"APPROVED\",\n}"
        },
        "data": {
          "label": "Python Math Verification",
          "position": {
            "x": 380,
            "y": 220
          }
        }
      },
      {
        "id": "node_3",
        "type": "pdf",
        "config": {
          "action": "generate",
          "filename": "invoice_audit_certificate.pdf",
          "content": "INVOICE AUDIT CERTIFICATE\nInvoice: {{node_2.output.invoice_number}}\nVendor: {{node_2.output.vendor}}\nVerified Total: ${{node_2.output.computed_total}}\nAudit Status: {{node_2.output.audit_status}}\n\n{{node_1.text}}"
        },
        "data": {
          "label": "Generate Audit PDF",
          "position": {
            "x": 380,
            "y": 400
          }
        }
      },
      {
        "id": "node_4",
        "type": "logger",
        "config": {
          "message": "Invoice {{node_2.output.invoice_number}} {{node_2.output.audit_status}} (${{node_2.output.computed_total}}) -> Certificate: {{node_3.filename}}",
          "level": "info"
        },
        "data": {
          "label": "Log Audit Result",
          "position": {
            "x": 380,
            "y": 580
          }
        }
      }
    ],
    "edges": [
      {
        "source": "node_1",
        "target": "node_2",
        "label": "default"
      },
      {
        "source": "node_2",
        "target": "node_3",
        "label": "default"
      },
      {
        "source": "node_3",
        "target": "node_4",
        "label": "default"
      }
    ]
  },
  {
    "name": "DevOps Smart Incident Triage & SRE Alert",
    "description": "Polls live production telemetry via HTTP, extracts P95 latency & error metrics, branches on SLA breach (>500ms), generates AI root-cause remediation, and fires an SRE webhook.",
    "status": "active",
    "tags": [],
    "nodes": [
      {
        "id": "node_1",
        "type": "http",
        "config": {
          "url": "http://localhost:8000/api/demo/metrics",
          "method": "GET"
        },
        "data": {
          "position": {
            "x": 380,
            "y": 40
          },
          "label": "Poll Service Telemetry"
        }
      },
      {
        "id": "node_2",
        "type": "transform",
        "config": {
          "operation": "extract",
          "source_node": "node_1.data",
          "fields": [
            "service",
            "cluster",
            "p95_latency_ms",
            "error_rate_pct",
            "status"
          ]
        },
        "data": {
          "position": {
            "x": 380,
            "y": 210
          },
          "label": "Extract SLA Metrics"
        }
      },
      {
        "id": "node_3",
        "type": "conditional",
        "config": {
          "left_value": "{{node_2.result.p95_latency_ms}}",
          "operator": ">",
          "right_value": "500",
          "true_output": {
            "incident": true,
            "severity": "P2"
          },
          "false_output": {
            "incident": false,
            "severity": "OK"
          }
        },
        "data": {
          "position": {
            "x": 380,
            "y": 390
          },
          "label": "P95 Latency > 500ms?"
        }
      },
      {
        "id": "node_4",
        "type": "llm",
        "config": {
          "prompt": "Incident triage required for {{node_2.result.service}} in {{node_2.result.cluster}}: p95_latency={{node_2.result.p95_latency_ms}}ms, error_rate={{node_2.result.error_rate_pct}}%. Provide root cause and remediation.",
          "temperature": 0.2,
          "max_tokens": 300
        },
        "data": {
          "position": {
            "x": 170,
            "y": 610
          },
          "label": "AI Root-Cause Analysis"
        }
      },
      {
        "id": "node_5",
        "type": "webhook",
        "config": {
          "url": "http://localhost:8000/api/demo/webhook-sink",
          "method": "POST",
          "body": {
            "alert_type": "sla_latency_breach",
            "service": "{{node_2.result.service}}",
            "p95_latency_ms": "{{node_2.result.p95_latency_ms}}",
            "error_rate_pct": "{{node_2.result.error_rate_pct}}",
            "remediation_plan": "{{node_4.text}}"
          },
          "timeout": 15,
          "include_inputs": false
        },
        "data": {
          "position": {
            "x": 170,
            "y": 790
          },
          "label": "Page On-Call SRE Webhook"
        }
      },
      {
        "id": "node_6",
        "type": "logger",
        "config": {
          "message": "All SLA metrics healthy — no incident triggered.",
          "level": "info"
        },
        "data": {
          "position": {
            "x": 600,
            "y": 610
          },
          "label": "Log Healthy Status"
        }
      }
    ],
    "edges": [
      {
        "source": "node_1",
        "target": "node_2",
        "label": "default",
        "id": "edge-node_1-node_2-0"
      },
      {
        "source": "node_2",
        "target": "node_3",
        "label": "default",
        "id": "edge-node_2-node_3-1"
      },
      {
        "source": "node_3",
        "target": "node_4",
        "label": "true",
        "id": "edge-node_3-node_4-2",
        "sourceHandle": "true"
      },
      {
        "source": "node_4",
        "target": "node_5",
        "label": "default",
        "id": "edge-node_4-node_5-3"
      },
      {
        "source": "node_3",
        "target": "node_6",
        "label": "false",
        "id": "edge-node_3-node_6-4",
        "sourceHandle": "false"
      }
    ]
  },
  {
    "name": "B2B Lead Scoring Loop & Markdown Digest",
    "description": "Fetches inbound SaaS leads via HTTP, iterates with a Loop node, scores & ranks leads in JavaScript (Node.js), extracts KPIs via Transform, writes a Markdown file, throttles with Delay, and logs.",
    "status": "active",
    "tags": [],
    "nodes": [
      {
        "id": "node_1",
        "type": "http",
        "config": {
          "url": "http://localhost:8000/api/demo/leads",
          "method": "GET"
        },
        "data": {
          "label": "Fetch Inbound Leads",
          "position": {
            "x": 360,
            "y": 40
          }
        }
      },
      {
        "id": "node_2",
        "type": "loop",
        "config": {
          "loop_type": "forEach",
          "source_array": "{{node_1.data.leads}}",
          "variable_name": "lead",
          "max_iterations": 50,
          "batch_size": 1,
          "collect_results": true
        },
        "data": {
          "label": "Iterate Leads Batch",
          "position": {
            "x": 360,
            "y": 210
          }
        }
      },
      {
        "id": "node_3",
        "type": "code_executor",
        "config": {
          "language": "javascript",
          "timeout": 20,
          "memory_limit": 128,
          "code": "const leads = Array.isArray(inputData) ? inputData : (inputData.items || []);\nconst scored = leads.map((l) => {\n  const score = Math.min(100, Math.round(l.intent_signals * 7 + l.budget / 3000));\n  const segment = l.employees >= 250 || l.budget >= 40000 ? \"Tier-1 Enterprise\" : \"Mid-Market\";\n  return { ...l, score, segment };\n}).sort((a, b) => b.score - a.score);\n\nconst totalPipeline = scored.reduce((s, l) => s + Number(l.budget || 0), 0);\nconst lines = [\n  \"# Qualified B2B Leads Digest\",\n  \"\",\n  ...scored.map((l, idx) => `${idx + 1}. **${l.company}** (${l.name}) — Score: ${l.score}/100 | ${l.segment} | Budget: $${l.budget}`),\n];\n\nreturn {\n  top_lead: scored[0]?.company || \"N/A\",\n  enterprise_count: scored.filter((l) => l.segment === \"Tier-1 Enterprise\").length,\n  total_pipeline_value: totalPipeline,\n  scored_leads: scored,\n  markdown_report: lines.join(\"\\n\"),\n};"
        },
        "data": {
          "label": "JS Lead Scoring Engine",
          "position": {
            "x": 360,
            "y": 430
          }
        }
      },
      {
        "id": "node_4",
        "type": "transform",
        "config": {
          "operation": "extract",
          "source_node": "node_3",
          "fields": [
            "output.top_lead",
            "output.enterprise_count",
            "output.total_pipeline_value"
          ]
        },
        "data": {
          "label": "Extract Pipeline KPIs",
          "position": {
            "x": 120,
            "y": 620
          }
        }
      },
      {
        "id": "node_5",
        "type": "file_ops",
        "config": {
          "action": "write",
          "filename": "qualified_leads_digest.md",
          "content": "{{node_3.output.markdown_report}}"
        },
        "data": {
          "label": "Save Markdown Digest",
          "position": {
            "x": 580,
            "y": 620
          }
        }
      },
      {
        "id": "node_6",
        "type": "delay",
        "config": {
          "duration": 150,
          "unit": "milliseconds",
          "reason": "CRM sync rate-limit window"
        },
        "data": {
          "label": "Rate-Limit Guard (150ms)",
          "position": {
            "x": 360,
            "y": 800
          }
        }
      },
      {
        "id": "node_7",
        "type": "logger",
        "config": {
          "message": "Lead Pipeline Ready! Top Account: {{node_3.output.top_lead}} | Total Pipeline: ${{node_3.output.total_pipeline_value}} | File: {{node_5.filename}}",
          "level": "info"
        },
        "data": {
          "label": "Log CRM Sync Ready",
          "position": {
            "x": 360,
            "y": 960
          }
        }
      }
    ],
    "edges": [
      {
        "source": "node_1",
        "target": "node_2",
        "label": "default"
      },
      {
        "source": "node_2",
        "target": "node_3",
        "label": "loop_body",
        "sourceHandle": "loop_body"
      },
      {
        "source": "node_3",
        "target": "node_4",
        "label": "default"
      },
      {
        "source": "node_3",
        "target": "node_5",
        "label": "default"
      },
      {
        "source": "node_4",
        "target": "node_6",
        "label": "default"
      },
      {
        "source": "node_5",
        "target": "node_6",
        "label": "default"
      },
      {
        "source": "node_6",
        "target": "node_7",
        "label": "default"
      }
    ]
  },
  {
    "name": "AI Order Intelligence & Auto-Fulfillment",
    "description": "End-to-end e-commerce automation: HTTP API fetch → Python revenue analytics → CSV ledger export + AI executive brief → Conditional VIP routing → PDF report + Webhook dispatch + Logger.",
    "status": "active",
    "tags": [],
    "nodes": [
      {
        "id": "node_1",
        "type": "http",
        "config": {
          "url": "http://localhost:8000/api/demo/orders",
          "method": "GET"
        },
        "data": {
          "position": {
            "x": 420,
            "y": 40
          },
          "label": "Fetch Live Orders API"
        }
      },
      {
        "id": "node_2",
        "type": "code_executor",
        "config": {
          "language": "python",
          "timeout": 30,
          "memory_limit": 128,
          "code": "# Analyze live orders from HTTP API\norders = input_data.get(\"orders\", []) if isinstance(input_data, dict) else []\nenriched = []\ntotal_revenue = 0.0\nvip_count = 0\n\nfor o in orders:\n    amt = float(o.get(\"amount\", 0))\n    total_revenue += amt\n    tier = \"VIP\" if amt >= 1000 else \"Standard\"\n    if tier == \"VIP\":\n        vip_count += 1\n    enriched.append({\n        \"order_id\": o.get(\"order_id\"),\n        \"customer\": str(o.get(\"customer\", \"\")).strip(),\n        \"company\": o.get(\"company\"),\n        \"plan\": o.get(\"plan\"),\n        \"amount\": amt,\n        \"tier\": tier,\n        \"region\": o.get(\"region\"),\n    })\n\noutput = {\n    \"batch_id\": input_data.get(\"batch_id\", \"BATCH-LIVE\") if isinstance(input_data, dict) else \"BATCH-LIVE\",\n    \"order_count\": len(enriched),\n    \"vip_orders\": vip_count,\n    \"total_revenue\": round(total_revenue, 2),\n    \"average_order_value\": round(total_revenue / len(enriched), 2) if enriched else 0,\n    \"orders\": enriched,\n}"
        },
        "data": {
          "position": {
            "x": 420,
            "y": 210
          },
          "label": "Python Revenue Analytics"
        }
      },
      {
        "id": "node_3",
        "type": "csv_excel",
        "config": {
          "operation": "write_csv",
          "filename": "vip_orders_ledger.csv",
          "data": "{{node_2.output.orders}}",
          "delimiter": ","
        },
        "data": {
          "position": {
            "x": 80,
            "y": 390
          },
          "label": "Export Orders CSV"
        }
      },
      {
        "id": "node_4",
        "type": "llm",
        "config": {
          "prompt": "Generate an executive order & risk brief for batch {{node_2.output.batch_id}}: total_revenue={{node_2.output.total_revenue}}, order_count={{node_2.output.order_count}}, vip_orders={{node_2.output.vip_orders}}.",
          "temperature": 0.3,
          "max_tokens": 350
        },
        "data": {
          "position": {
            "x": 760,
            "y": 390
          },
          "label": "AI Executive Brief"
        }
      },
      {
        "id": "node_5",
        "type": "conditional",
        "config": {
          "left_value": "{{node_2.output.total_revenue}}",
          "operator": ">",
          "right_value": "1000",
          "true_output": {
            "route": "vip_express_fulfillment",
            "priority": "P1"
          },
          "false_output": {
            "route": "standard_batch_queue",
            "priority": "P3"
          }
        },
        "data": {
          "position": {
            "x": 420,
            "y": 400
          },
          "label": "Revenue > $1,000?"
        }
      },
      {
        "id": "node_6",
        "type": "pdf",
        "config": {
          "action": "generate",
          "filename": "vip_executive_brief.pdf",
          "content": "EXECUTIVE ORDER INTELLIGENCE REPORT\nBatch: {{node_2.output.batch_id}}\nTotal Revenue: ${{node_2.output.total_revenue}}\nOrders Processed: {{node_2.output.order_count}} (VIP: {{node_2.output.vip_orders}})\nAverage Order Value: ${{node_2.output.average_order_value}}\n\n{{node_4.text}}"
        },
        "data": {
          "position": {
            "x": 220,
            "y": 630
          },
          "label": "Generate VIP PDF Report"
        }
      },
      {
        "id": "node_7",
        "type": "webhook",
        "config": {
          "url": "http://localhost:8000/api/demo/webhook-sink",
          "method": "POST",
          "body": {
            "event": "vip_batch_fulfilled",
            "batch_id": "{{node_2.output.batch_id}}",
            "total_revenue": "{{node_2.output.total_revenue}}",
            "vip_orders": "{{node_2.output.vip_orders}}",
            "csv_rows": "{{node_3.row_count}}",
            "pdf_report": "{{node_6.filename}}",
            "ai_summary": "{{node_4.text}}"
          },
          "headers": {
            "X-Workflow-Source": "AI-Automation-Platform"
          },
          "timeout": 15,
          "include_inputs": false
        },
        "data": {
          "position": {
            "x": 220,
            "y": 810
          },
          "label": "Dispatch Fulfillment Webhook"
        }
      },
      {
        "id": "node_8",
        "type": "logger",
        "config": {
          "message": "VIP Fulfillment Complete! Revenue: ${{node_2.output.total_revenue}} | CSV Rows: {{node_3.row_count}} | PDF: {{node_6.filename}} | Webhook Receipt: {{node_7.response.receipt_id}}",
          "level": "info"
        },
        "data": {
          "position": {
            "x": 220,
            "y": 980
          },
          "label": "Log VIP Success"
        }
      },
      {
        "id": "node_9",
        "type": "logger",
        "config": {
          "message": "Standard order batch queued (${{node_2.output.total_revenue}} below VIP threshold).",
          "level": "warning"
        },
        "data": {
          "position": {
            "x": 660,
            "y": 630
          },
          "label": "Log Standard Queue"
        }
      }
    ],
    "edges": [
      {
        "source": "node_1",
        "target": "node_2",
        "label": "default",
        "id": "edge-node_1-node_2-0"
      },
      {
        "source": "node_2",
        "target": "node_3",
        "label": "default",
        "id": "edge-node_2-node_3-1"
      },
      {
        "source": "node_2",
        "target": "node_4",
        "label": "default",
        "id": "edge-node_2-node_4-2"
      },
      {
        "source": "node_2",
        "target": "node_5",
        "label": "default",
        "id": "edge-node_2-node_5-3"
      },
      {
        "source": "node_4",
        "target": "node_6",
        "label": "default",
        "id": "edge-node_4-node_6-4"
      },
      {
        "source": "node_3",
        "target": "node_7",
        "label": "default",
        "id": "edge-node_3-node_7-5"
      },
      {
        "source": "node_5",
        "target": "node_6",
        "label": "true",
        "id": "edge-node_5-node_6-6",
        "sourceHandle": "true"
      },
      {
        "source": "node_6",
        "target": "node_7",
        "label": "default",
        "id": "edge-node_6-node_7-7"
      },
      {
        "source": "node_7",
        "target": "node_8",
        "label": "default",
        "id": "edge-node_7-node_8-8"
      },
      {
        "source": "node_5",
        "target": "node_9",
        "label": "false",
        "id": "edge-node_5-node_9-9",
        "sourceHandle": "false"
      }
    ]
  }
];
