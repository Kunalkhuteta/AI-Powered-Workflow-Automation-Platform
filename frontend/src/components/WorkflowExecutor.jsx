/**
 * Enhanced WorkflowExecutor - Renders All 19 Custom React Flow Nodes
 * Supports conditional/loop handles, branch edge colors, and accurate skipped/failed playback
 */

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow';
import 'reactflow/dist/style.css';
import { apiService } from '../services/api';
import StructuredNodeOutput, {
  extractDownloadableArtifacts,
  triggerArtifactDownload,
} from './StructuredNodeOutput';
import '../styles/executor.css';
import '../styles/nodes.css';

import LLMNode from './builder/nodes/LLMNode';
import HTTPNode from './builder/nodes/HTTPNode';
import LoggerNode from './builder/nodes/LoggerNode';
import ConditionalNode from './builder/nodes/ConditionalNode';
import TransformNode from './builder/nodes/TransformNode';
import DelayNode from './builder/nodes/DelayNode';
import WebhookNode from './builder/nodes/WebhookNode';
import DatabaseNode from './builder/nodes/DatabaseNode';
import GoogleSheetsNode from './builder/nodes/GoogleSheetsNode';
import CSVExcelNode from './builder/nodes/CSVExcelNode';
import EmailNode from './builder/nodes/EmailNode';
import SlackNode from './builder/nodes/SlackNode';
import SMSNode from './builder/nodes/SMSNode';
import LoopNode from './builder/nodes/LoopNode';
import CodeExecutorNode from './builder/nodes/CodeExecutorNode';
import AIVisionNode from './builder/nodes/AIVisionNode';
import FileOpsNode from './builder/nodes/FileOpsNode';
import PDFNode from './builder/nodes/PDFNode';
import ImageNode from './builder/nodes/ImageNode';

const nodeTypes = {
  llm: LLMNode,
  http: HTTPNode,
  logger: LoggerNode,
  conditional: ConditionalNode,
  transform: TransformNode,
  delay: DelayNode,
  webhook: WebhookNode,
  database: DatabaseNode,
  google_sheets: GoogleSheetsNode,
  csv_excel: CSVExcelNode,
  email: EmailNode,
  slack: SlackNode,
  sms: SMSNode,
  loop: LoopNode,
  code_executor: CodeExecutorNode,
  ai_vision: AIVisionNode,
  file_ops: FileOpsNode,
  pdf: PDFNode,
  image: ImageNode,
};

const getEdgeVisuals = (rawLabel) => {
  const lbl = String(rawLabel || 'default').toLowerCase();
  if (lbl === 'true') {
    return {
      label: 'TRUE',
      style: { stroke: '#10b981', strokeWidth: 2.5 },
      labelStyle: { fill: '#10b981', fontWeight: 700, fontSize: '11px' },
    };
  }
  if (lbl === 'false') {
    return {
      label: 'FALSE',
      style: { stroke: '#ef4444', strokeWidth: 2.5 },
      labelStyle: { fill: '#ef4444', fontWeight: 700, fontSize: '11px' },
    };
  }
  if (lbl === 'loop_body') {
    return {
      label: 'BODY',
      style: { stroke: '#0ea5e9', strokeWidth: 2.5 },
      labelStyle: { fill: '#0ea5e9', fontWeight: 700, fontSize: '11px' },
    };
  }
  if (lbl === 'loop_done') {
    return {
      label: 'DONE',
      style: { stroke: '#10b981', strokeWidth: 2.5 },
      labelStyle: { fill: '#10b981', fontWeight: 700, fontSize: '11px' },
    };
  }
  return {
    label: undefined,
    style: { stroke: '#2563eb', strokeWidth: 2 },
    labelStyle: undefined,
  };
};

const WorkflowExecutor = ({ workflowId: propWorkflowId }) => {
  const [searchParams] = useSearchParams();
  const workflowId = propWorkflowId || searchParams.get('id');

  const [workflow, setWorkflow] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [logs, setLogs] = useState([]);
  const [results, setResults] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('logs');

  useEffect(() => {
    if (workflowId) {
      loadWorkflow();
    } else {
      setLoading(false);
      addLog('error', 'No workflow ID provided');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workflowId]);

  const addLog = (level, message) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { level, message, timestamp }]);
  };

  const loadWorkflow = async () => {
    try {
      setLoading(true);
      setResults(null);
      setLogs([]);
      addLog('info', `Loading workflow ${workflowId}...`);

      const response = await apiService.getWorkflow(workflowId);
      const workflowData = response.data?.data || response.data;

      if (!workflowData || !Array.isArray(workflowData.nodes)) {
        throw new Error('Invalid workflow structure');
      }

      setWorkflow(workflowData);

      const flowNodes = workflowData.nodes.map((node) => ({
        id: node.id,
        type: nodeTypes[node.type] ? node.type : 'default',
        position: node.data?.position || { x: 100, y: 100 },
        data: {
          label: node.data?.label || `${(node.type || '').toUpperCase()} Node`,
          config: node.config || node.data?.config || {},
        },
        className: 'rf-exec-idle',
      }));

      const flowEdges = (workflowData.edges || []).map((edge, index) => {
        const visuals = getEdgeVisuals(edge.label);
        return {
          id: edge.id || `edge-${edge.source}-${edge.target}-${index}`,
          source: edge.source,
          target: edge.target,
          sourceHandle: edge.sourceHandle || (edge.label === 'true' || edge.label === 'false' || edge.label === 'loop_body' || edge.label === 'loop_done' ? edge.label : undefined),
          targetHandle: edge.targetHandle,
          type: 'smoothstep',
          label: visuals.label,
          style: visuals.style,
          labelStyle: visuals.labelStyle,
        };
      });

      setNodes(flowNodes);
      setEdges(flowEdges);
      addLog('success', `Loaded "${workflowData.name}" (${flowNodes.length} nodes)`);
    } catch (error) {
      addLog('error', `Failed to load: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const updateNodeStatus = (nodeId, status) => {
    setNodes((prev) =>
      prev.map((node) =>
        node.id === nodeId ? { ...node, className: `rf-exec-${status}` } : node
      )
    );
  };

  const setEdgesAnimated = (animated) => {
    setEdges((prev) => prev.map((e) => ({ ...e, animated })));
  };

  const executeWorkflow = async () => {
    if (isExecuting || !workflowId) return;

    setIsExecuting(true);
    setResults(null);
    setLogs([]);
    setActiveTab('logs');
    addLog('info', 'Starting DAG execution...');

    nodes.forEach((node) => updateNodeStatus(node.id, 'idle'));
    setEdgesAnimated(true);

    try {
      const response = await apiService.post(`/workflows/${workflowId}/execute`);
      const result = response.data?.data || response.data;

      if (result.executionOrder) {
        for (const nodeId of result.executionOrder) {
          const nodeRes = result.nodeResults?.[nodeId];
          const nodeLabel = nodes.find((n) => n.id === nodeId)?.data?.label || nodeId;

          if (nodeRes?.status === 'skipped') {
            updateNodeStatus(nodeId, 'skipped');
            addLog('info', `[SKIP] ${nodeId} (${nodeLabel}): ${nodeRes.skippedReason || 'inactive branch'}`);
            await new Promise((r) => setTimeout(r, 180));
            continue;
          }

          updateNodeStatus(nodeId, 'running');
          addLog('info', `[RUN] ${nodeId} (${nodeLabel})...`);
          await new Promise((r) => setTimeout(r, 300));

          if (nodeRes?.status === 'failed') {
            updateNodeStatus(nodeId, 'failed');
            addLog('error', `[FAIL] ${nodeId}: ${nodeRes.error}`);
          } else {
            updateNodeStatus(nodeId, 'success');
            const elapsed = nodeRes?.executionTime ? ` (${(nodeRes.executionTime * 1000).toFixed(0)}ms)` : '';
            addLog('success', `[DONE] ${nodeId} (${nodeLabel})${elapsed}`);
          }
        }
      }

      setResults(result);
      if (result.status === 'failed') {
        addLog('error', `Workflow failed: ${result.error || 'Node error'}`);
      } else {
        addLog('success', `Workflow completed in ${result.totalExecutionTime?.toFixed(2)}s`);
        setActiveTab('results');
      }
    } catch (error) {
      addLog('error', `Failed: ${error.response?.data?.message || error.message}`);
    } finally {
      setEdgesAnimated(false);
      setIsExecuting(false);
    }
  };

  if (loading) return <div className="executor-loading">Loading workflow...</div>;
  if (!workflowId) return <div className="executor-loading">No workflow ID selected</div>;
  if (!workflow) return <div className="executor-loading">Failed to load workflow</div>;

  return (
    <div className="executor-container">
      {/* Header */}
      <div className="executor-header">
        <div className="executor-header-info">
          <h2>{workflow.name}</h2>
          <p>{workflow.description}</p>
        </div>
        <button
          onClick={executeWorkflow}
          disabled={isExecuting}
          className={`executor-run-btn ${isExecuting ? 'executing' : ''}`}
        >
          {isExecuting ? 'Executing...' : 'Run Workflow'}
        </button>
      </div>

      {/* Main Content */}
      <div className="executor-body">
        {/* Graph Panel */}
        <div className="executor-graph-panel">
          <h3 className="executor-panel-title">Workflow Execution Graph</h3>
          <div className="executor-graph-canvas">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              fitView
              nodesDraggable={false}
              nodesConnectable={false}
            >
              <Background />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </div>
        </div>

        {/* Results Panel */}
        <div className="executor-results-panel">
          <div className="executor-tabs">
            <button
              onClick={() => setActiveTab('logs')}
              className={`executor-tab ${activeTab === 'logs' ? 'active' : ''}`}
            >
              Logs {logs.length > 0 ? `(${logs.length})` : ''}
            </button>
            <button
              onClick={() => setActiveTab('results')}
              disabled={!results}
              className={`executor-tab ${activeTab === 'results' ? 'active' : ''} ${!results ? 'disabled' : ''}`}
            >
              Results
            </button>
          </div>

          <div className="executor-tab-content">
            {activeTab === 'logs' && (
              <div className="executor-logs">
                {logs.length === 0 ? (
                  <p className="executor-empty-message">
                    No logs yet. Click "Run Workflow" to start.
                  </p>
                ) : (
                  logs.map((log, i) => (
                    <div key={i} className={`executor-log-entry log-${log.level}`}>
                      <span className="log-timestamp">{log.timestamp}</span>
                      <span className="log-message">{log.message}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'results' && results && (
              <div className="executor-results">
                <div className="executor-result-summary">
                  <div className="result-stat">
                    <strong>Status:</strong>
                    <span className={`result-status status-${results.status}`}>
                      {results.status}
                    </span>
                  </div>
                  <div className="result-stat">
                    <strong>Time:</strong>
                    <span>{results.totalExecutionTime?.toFixed(2)}s</span>
                  </div>
                  <div className="result-stat">
                    <strong>Executed:</strong>
                    <span>
                      {Object.values(results.nodeResults || {}).filter((r) => r.status === 'success').length}
                      {results.skippedNodes?.length ? ` (${results.skippedNodes.length} skipped)` : ''}
                    </span>
                  </div>
                </div>

                {results.nodeResults && (
                  <>
                    {(() => {
                      const artifacts = extractDownloadableArtifacts(results.nodeResults);
                      if (artifacts.length === 0) return null;
                      return (
                        <div className="struct-downloads-bar">
                          <div className="struct-downloads-title">
                            Generated Artifacts ({artifacts.length})
                          </div>
                          <div className="struct-downloads-list">
                            {artifacts.map((art, idx) => (
                              <button
                                key={`${art.nodeId}-${idx}`}
                                type="button"
                                className="struct-download-btn"
                                onClick={() => triggerArtifactDownload(art)}
                              >
                                <span>Download {art.filename}</span>
                                <span className="struct-dl-badge">{art.badge}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    <div className="executor-node-results">
                      <h4>Structured Node Outputs:</h4>
                      {Object.entries(results.nodeResults).map(([nodeId, result]) => {
                        const label = nodes.find((n) => n.id === nodeId)?.data?.label;
                        return (
                          <StructuredNodeOutput
                            key={nodeId}
                            nodeId={nodeId}
                            label={label}
                            res={result}
                          />
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkflowExecutor;
