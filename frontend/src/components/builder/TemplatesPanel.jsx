import React from 'react';

export const workflowTemplates = [
  {
    id: 'ai-order-fulfillment-pipeline',
    name: 'AI Order Intelligence & Auto-Fulfillment',
    category: 'E-Commerce',
    badge: '9 Nodes • 8 Tools',
    description:
      'End-to-end e-commerce automation: HTTP API fetch → Python revenue analytics → CSV ledger export + AI executive brief → Conditional VIP routing → PDF report + Webhook dispatch + Logger.',
    nodes: [
      {
        id: 'node_1',
        type: 'http',
        config: {
          url: 'http://localhost:8000/api/demo/orders',
          method: 'GET',
          headers: {},
          body: {},
        },
        data: { label: 'Fetch Live Orders API', position: { x: 420, y: 40 } },
      },
      {
        id: 'node_2',
        type: 'code_executor',
        config: {
          language: 'python',
          timeout: 30,
          memory_limit: 128,
          code: `# Analyze live orders from HTTP API
orders = input_data.get("orders", []) if isinstance(input_data, dict) else []
enriched = []
total_revenue = 0.0
vip_count = 0

for o in orders:
    amt = float(o.get("amount", 0))
    total_revenue += amt
    tier = "VIP" if amt >= 1000 else "Standard"
    if tier == "VIP":
        vip_count += 1
    enriched.append({
        "order_id": o.get("order_id"),
        "customer": str(o.get("customer", "")).strip(),
        "company": o.get("company"),
        "plan": o.get("plan"),
        "amount": amt,
        "tier": tier,
        "region": o.get("region"),
    })

output = {
    "batch_id": input_data.get("batch_id", "BATCH-LIVE") if isinstance(input_data, dict) else "BATCH-LIVE",
    "order_count": len(enriched),
    "vip_orders": vip_count,
    "total_revenue": round(total_revenue, 2),
    "average_order_value": round(total_revenue / len(enriched), 2) if enriched else 0,
    "orders": enriched,
}`,
        },
        data: { label: 'Python Revenue Analytics', position: { x: 420, y: 210 } },
      },
      {
        id: 'node_3',
        type: 'csv_excel',
        config: {
          operation: 'write_csv',
          filename: 'vip_orders_ledger.csv',
          data: '{{node_2.output.orders}}',
          delimiter: ',',
        },
        data: { label: 'Export Orders CSV', position: { x: 80, y: 390 } },
      },
      {
        id: 'node_4',
        type: 'llm',
        config: {
          prompt:
            'Generate an executive order & risk brief for batch {{node_2.output.batch_id}}: total_revenue={{node_2.output.total_revenue}}, order_count={{node_2.output.order_count}}, vip_orders={{node_2.output.vip_orders}}.',
          temperature: 0.3,
          max_tokens: 350,
        },
        data: { label: 'AI Executive Brief', position: { x: 760, y: 390 } },
      },
      {
        id: 'node_5',
        type: 'conditional',
        config: {
          left_value: '{{node_2.output.total_revenue}}',
          operator: '>',
          right_value: '1000',
          true_output: { route: 'vip_express_fulfillment', priority: 'P1' },
          false_output: { route: 'standard_batch_queue', priority: 'P3' },
        },
        data: { label: 'Revenue > $1,000?', position: { x: 420, y: 400 } },
      },
      {
        id: 'node_6',
        type: 'pdf',
        config: {
          action: 'generate',
          filename: 'vip_executive_brief.pdf',
          content:
            'EXECUTIVE ORDER INTELLIGENCE REPORT\nBatch: {{node_2.output.batch_id}}\nTotal Revenue: ${{node_2.output.total_revenue}}\nOrders Processed: {{node_2.output.order_count}} (VIP: {{node_2.output.vip_orders}})\nAverage Order Value: ${{node_2.output.average_order_value}}\n\n{{node_4.text}}',
        },
        data: { label: 'Generate VIP PDF Report', position: { x: 220, y: 630 } },
      },
      {
        id: 'node_7',
        type: 'webhook',
        config: {
          url: 'http://localhost:8000/api/demo/webhook-sink',
          method: 'POST',
          body: {
            event: 'vip_batch_fulfilled',
            batch_id: '{{node_2.output.batch_id}}',
            total_revenue: '{{node_2.output.total_revenue}}',
            vip_orders: '{{node_2.output.vip_orders}}',
            csv_rows: '{{node_3.row_count}}',
            pdf_report: '{{node_6.filename}}',
            ai_summary: '{{node_4.text}}',
          },
          headers: { 'X-Workflow-Source': 'AI-Automation-Platform' },
          timeout: 15,
          include_inputs: false,
        },
        data: { label: 'Dispatch Fulfillment Webhook', position: { x: 220, y: 810 } },
      },
      {
        id: 'node_8',
        type: 'logger',
        config: {
          message:
            'VIP Fulfillment Complete! Revenue: ${{node_2.output.total_revenue}} | CSV Rows: {{node_3.row_count}} | PDF: {{node_6.filename}} | Webhook Receipt: {{node_7.response.receipt_id}}',
          level: 'info',
        },
        data: { label: 'Log VIP Success', position: { x: 220, y: 980 } },
      },
      {
        id: 'node_9',
        type: 'logger',
        config: {
          message: 'Standard order batch queued (${{node_2.output.total_revenue}} below VIP threshold).',
          level: 'warning',
        },
        data: { label: 'Log Standard Queue', position: { x: 660, y: 630 } },
      },
    ],
    edges: [
      { source: 'node_1', target: 'node_2', label: 'default' },
      { source: 'node_2', target: 'node_3', label: 'default' },
      { source: 'node_2', target: 'node_4', label: 'default' },
      { source: 'node_2', target: 'node_5', label: 'default' },
      { source: 'node_4', target: 'node_6', label: 'default' },
      { source: 'node_3', target: 'node_7', label: 'default' },
      { source: 'node_5', target: 'node_6', sourceHandle: 'true', label: 'true' },
      { source: 'node_6', target: 'node_7', label: 'default' },
      { source: 'node_7', target: 'node_8', label: 'default' },
      { source: 'node_5', target: 'node_9', sourceHandle: 'false', label: 'false' },
    ],
  },
  {
    id: 'b2b-lead-enrichment-loop',
    name: 'B2B Lead Scoring Loop & Markdown Digest',
    category: 'Revenue Ops',
    badge: '7 Nodes • 7 Tools',
    description:
      'Fetches inbound SaaS leads via HTTP, iterates with a Loop node, scores & ranks leads in JavaScript (Node.js), extracts KPIs via Transform, writes a Markdown file, throttles with Delay, and logs.',
    nodes: [
      {
        id: 'node_1',
        type: 'http',
        config: {
          url: 'http://localhost:8000/api/demo/leads',
          method: 'GET',
          headers: {},
          body: {},
        },
        data: { label: 'Fetch Inbound Leads', position: { x: 360, y: 40 } },
      },
      {
        id: 'node_2',
        type: 'loop',
        config: {
          loop_type: 'forEach',
          source_array: '{{node_1.data.leads}}',
          variable_name: 'lead',
          max_iterations: 50,
          batch_size: 1,
          collect_results: true,
        },
        data: { label: 'Iterate Leads Batch', position: { x: 360, y: 210 } },
      },
      {
        id: 'node_3',
        type: 'code_executor',
        config: {
          language: 'javascript',
          timeout: 20,
          memory_limit: 128,
          code: `const leads = Array.isArray(inputData) ? inputData : (inputData.items || []);
const scored = leads.map((l) => {
  const score = Math.min(100, Math.round(l.intent_signals * 7 + l.budget / 3000));
  const segment = l.employees >= 250 || l.budget >= 40000 ? "Tier-1 Enterprise" : "Mid-Market";
  return { ...l, score, segment };
}).sort((a, b) => b.score - a.score);

const totalPipeline = scored.reduce((s, l) => s + Number(l.budget || 0), 0);
const lines = [
  "# Qualified B2B Leads Digest",
  "",
  ...scored.map((l, idx) => \`\${idx + 1}. **\${l.company}** (\${l.name}) — Score: \${l.score}/100 | \${l.segment} | Budget: $\${l.budget}\`),
];

return {
  top_lead: scored[0]?.company || "N/A",
  enterprise_count: scored.filter((l) => l.segment === "Tier-1 Enterprise").length,
  total_pipeline_value: totalPipeline,
  scored_leads: scored,
  markdown_report: lines.join("\\n"),
};`,
        },
        data: { label: 'JS Lead Scoring Engine', position: { x: 360, y: 430 } },
      },
      {
        id: 'node_4',
        type: 'transform',
        config: {
          operation: 'extract',
          source_node: 'node_3',
          fields: ['output.top_lead', 'output.enterprise_count', 'output.total_pipeline_value'],
        },
        data: { label: 'Extract Pipeline KPIs', position: { x: 120, y: 620 } },
      },
      {
        id: 'node_5',
        type: 'file_ops',
        config: {
          action: 'write',
          filename: 'qualified_leads_digest.md',
          content: '{{node_3.output.markdown_report}}',
        },
        data: { label: 'Save Markdown Digest', position: { x: 580, y: 620 } },
      },
      {
        id: 'node_6',
        type: 'delay',
        config: {
          duration: 150,
          unit: 'milliseconds',
          reason: 'CRM sync rate-limit window',
        },
        data: { label: 'Rate-Limit Guard (150ms)', position: { x: 360, y: 800 } },
      },
      {
        id: 'node_7',
        type: 'logger',
        config: {
          message:
            'Lead Pipeline Ready! Top Account: {{node_3.output.top_lead}} | Total Pipeline: ${{node_3.output.total_pipeline_value}} | File: {{node_5.filename}}',
          level: 'info',
        },
        data: { label: 'Log CRM Sync Ready', position: { x: 360, y: 960 } },
      },
    ],
    edges: [
      { source: 'node_1', target: 'node_2', label: 'default' },
      { source: 'node_2', target: 'node_3', sourceHandle: 'loop_body', label: 'loop_body' },
      { source: 'node_3', target: 'node_4', label: 'default' },
      { source: 'node_3', target: 'node_5', label: 'default' },
      { source: 'node_4', target: 'node_6', label: 'default' },
      { source: 'node_5', target: 'node_6', label: 'default' },
      { source: 'node_6', target: 'node_7', label: 'default' },
    ],
  },
  {
    id: 'devops-incident-triage',
    name: 'DevOps Smart Incident Triage & SRE Alert',
    category: 'Site Reliability',
    badge: '6 Nodes • 5 Tools',
    description:
      'Polls live production telemetry via HTTP, extracts P95 latency & error metrics, branches on SLA breach (>500ms), generates AI root-cause remediation, and fires an SRE webhook.',
    nodes: [
      {
        id: 'node_1',
        type: 'http',
        config: {
          url: 'http://localhost:8000/api/demo/metrics',
          method: 'GET',
          headers: {},
          body: {},
        },
        data: { label: 'Poll Service Telemetry', position: { x: 380, y: 40 } },
      },
      {
        id: 'node_2',
        type: 'transform',
        config: {
          operation: 'extract',
          source_node: 'node_1.data',
          fields: ['service', 'cluster', 'p95_latency_ms', 'error_rate_pct', 'status'],
        },
        data: { label: 'Extract SLA Metrics', position: { x: 380, y: 210 } },
      },
      {
        id: 'node_3',
        type: 'conditional',
        config: {
          left_value: '{{node_2.result.p95_latency_ms}}',
          operator: '>',
          right_value: '500',
          true_output: { incident: true, severity: 'P2' },
          false_output: { incident: false, severity: 'OK' },
        },
        data: { label: 'P95 Latency > 500ms?', position: { x: 380, y: 390 } },
      },
      {
        id: 'node_4',
        type: 'llm',
        config: {
          prompt:
            'Incident triage required for {{node_2.result.service}} in {{node_2.result.cluster}}: p95_latency={{node_2.result.p95_latency_ms}}ms, error_rate={{node_2.result.error_rate_pct}}%. Provide root cause and remediation.',
          temperature: 0.2,
          max_tokens: 300,
        },
        data: { label: 'AI Root-Cause Analysis', position: { x: 170, y: 610 } },
      },
      {
        id: 'node_5',
        type: 'webhook',
        config: {
          url: 'http://localhost:8000/api/demo/webhook-sink',
          method: 'POST',
          body: {
            alert_type: 'sla_latency_breach',
            service: '{{node_2.result.service}}',
            p95_latency_ms: '{{node_2.result.p95_latency_ms}}',
            error_rate_pct: '{{node_2.result.error_rate_pct}}',
            remediation_plan: '{{node_4.text}}',
          },
          headers: {},
          timeout: 15,
          include_inputs: false,
        },
        data: { label: 'Page On-Call SRE Webhook', position: { x: 170, y: 790 } },
      },
      {
        id: 'node_6',
        type: 'logger',
        config: {
          message: 'All SLA metrics healthy — no incident triggered.',
          level: 'info',
        },
        data: { label: 'Log Healthy Status', position: { x: 600, y: 610 } },
      },
    ],
    edges: [
      { source: 'node_1', target: 'node_2', label: 'default' },
      { source: 'node_2', target: 'node_3', label: 'default' },
      { source: 'node_3', target: 'node_4', sourceHandle: 'true', label: 'true' },
      { source: 'node_4', target: 'node_5', label: 'default' },
      { source: 'node_3', target: 'node_6', sourceHandle: 'false', label: 'false' },
    ],
  },
  {
    id: 'invoice-audit-pdf',
    name: 'AI Invoice Extraction, Math Audit & PDF',
    category: 'Finance',
    badge: '4 Nodes • 4 Tools',
    description:
      'Extracts structured invoice line items with AI, verifies subtotal/tax/total arithmetic in Python, generates an official PDF audit certificate, and logs.',
    nodes: [
      {
        id: 'node_1',
        type: 'llm',
        config: {
          prompt:
            'Extract invoice number, date, amount, and vendor from this invoice:\n\nINVOICE #INV-2024-1234\nDate: January 15, 2024\nFrom: Acme Corporation\nServices:\n- Consulting Services: $2,500.00\n- Software License: $1,200.00\nSubtotal: $3,700.00\nTax (8%): $296.00\nTotal Due: $3,996.00',
          temperature: 0.2,
          max_tokens: 300,
        },
        data: { label: 'AI Extract Invoice', position: { x: 380, y: 40 } },
      },
      {
        id: 'node_2',
        type: 'code_executor',
        config: {
          language: 'python',
          timeout: 15,
          memory_limit: 128,
          code: `line_items = [2500.00, 1200.00]
subtotal = sum(line_items)
tax = round(subtotal * 0.08, 2)
total = round(subtotal + tax, 2)

output = {
    "invoice_number": "INV-2024-1234",
    "vendor": "Acme Corporation",
    "computed_subtotal": subtotal,
    "computed_tax": tax,
    "computed_total": total,
    "math_verified": total == 3996.00,
    "audit_status": "APPROVED",
}`,
        },
        data: { label: 'Python Math Verification', position: { x: 380, y: 220 } },
      },
      {
        id: 'node_3',
        type: 'pdf',
        config: {
          action: 'generate',
          filename: 'invoice_audit_certificate.pdf',
          content:
            'INVOICE AUDIT CERTIFICATE\nInvoice: {{node_2.output.invoice_number}}\nVendor: {{node_2.output.vendor}}\nVerified Total: ${{node_2.output.computed_total}}\nAudit Status: {{node_2.output.audit_status}}\n\n{{node_1.text}}',
        },
        data: { label: 'Generate Audit PDF', position: { x: 380, y: 400 } },
      },
      {
        id: 'node_4',
        type: 'logger',
        config: {
          message:
            'Invoice {{node_2.output.invoice_number}} {{node_2.output.audit_status}} (${{node_2.output.computed_total}}) -> Certificate: {{node_3.filename}}',
          level: 'info',
        },
        data: { label: 'Log Audit Result', position: { x: 380, y: 580 } },
      },
    ],
    edges: [
      { source: 'node_1', target: 'node_2', label: 'default' },
      { source: 'node_2', target: 'node_3', label: 'default' },
      { source: 'node_3', target: 'node_4', label: 'default' },
    ],
  },
];

const TemplatesPanel = ({ onClose, onImport }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '820px' }}>
        <div className="modal-header">
          <h2>Workflow Templates</h2>
          <button onClick={onClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="templates-grid">
          {workflowTemplates.map((template) => (
            <div key={template.id} className="template-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span className="template-category-chip">{template.category || 'Automation'}</span>
                {template.badge && (
                  <span className="template-badge-chip">{template.badge}</span>
                )}
              </div>
              <h3>{template.name}</h3>
              <p>{template.description}</p>
              <button
                onClick={() => onImport(template)}
                className="btn btn-primary"
              >
                Load into React Flow
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TemplatesPanel;
