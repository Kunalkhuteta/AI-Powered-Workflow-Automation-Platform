/**
 * WorkflowBuilder.jsx - Full React Flow Visual Builder + Live Canvas Execution
 * Supports:
 * - Drag-and-drop 19 custom tools
 * - Conditional (TRUE/FALSE) & Loop (BODY/DONE) branch handle routing & colors
 * - Saved workflow switcher + 4 multi-tool showcase templates
 * - Auto-save & live step-by-step execution right on the React Flow canvas
 */

import React, { useState, useCallback, useRef, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  MiniMap,
} from "reactflow";
import "reactflow/dist/style.css";
import toast, { Toaster } from "react-hot-toast";

import NodePalette from "./Nodepalette";
import NodeConfigPanel from "./Nodeconfigpanel";
import BuilderToolbar from "./BuilderToolbar";
import TemplatesPanel from "./TemplatesPanel";
import StarterGuide from "./StarterGuide";
import StructuredNodeOutput, {
  extractDownloadableArtifacts,
  triggerArtifactDownload,
} from "../StructuredNodeOutput";
import { apiService } from "../../services/api";
import "../../styles/builder.css";
import "../../styles/node-palette.css";
import "../../styles/toolbar.css";
import "../../styles/executor.css";

import LLMNode from "./nodes/LLMNode";
import HTTPNode from "./nodes/HTTPNode";
import LoggerNode from "./nodes/LoggerNode";
import ConditionalNode from "./nodes/ConditionalNode";
import TransformNode from "./nodes/TransformNode";
import DelayNode from "./nodes/DelayNode";
import WebhookNode from "./nodes/WebhookNode";
import DatabaseNode from "./nodes/DatabaseNode";
import GoogleSheetsNode from "./nodes/GoogleSheetsNode";
import CSVExcelNode from "./nodes/CSVExcelNode";
import EmailNode from "./nodes/EmailNode";
import SlackNode from "./nodes/SlackNode";
import SMSNode from "./nodes/SMSNode";
import LoopNode from "./nodes/LoopNode";
import CodeExecutorNode from "./nodes/CodeExecutorNode";
import AIVisionNode from "./nodes/AIVisionNode";
import FileOpsNode from "./nodes/FileOpsNode";
import PDFNode from "./nodes/PDFNode";
import ImageNode from "./nodes/ImageNode";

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

const getBranchEdgeStyling = (rawLabel) => {
  const lbl = String(rawLabel || "default").toLowerCase();
  if (lbl === "true") {
    return {
      normalizedLabel: "true",
      displayLabel: "TRUE",
      style: { stroke: "#10b981", strokeWidth: 2.5 },
      labelStyle: { fill: "#10b981", fontWeight: 700, fontSize: "11px" },
    };
  }
  if (lbl === "false") {
    return {
      normalizedLabel: "false",
      displayLabel: "FALSE",
      style: { stroke: "#ef4444", strokeWidth: 2.5 },
      labelStyle: { fill: "#ef4444", fontWeight: 700, fontSize: "11px" },
    };
  }
  if (lbl === "loop_body") {
    return {
      normalizedLabel: "loop_body",
      displayLabel: "BODY",
      style: { stroke: "#0ea5e9", strokeWidth: 2.5 },
      labelStyle: { fill: "#0ea5e9", fontWeight: 700, fontSize: "11px" },
    };
  }
  if (lbl === "loop_done") {
    return {
      normalizedLabel: "loop_done",
      displayLabel: "DONE",
      style: { stroke: "#10b981", strokeWidth: 2.5 },
      labelStyle: { fill: "#10b981", fontWeight: 700, fontSize: "11px" },
    };
  }
  return {
    normalizedLabel: "default",
    displayLabel: undefined,
    style: { stroke: "#2563eb", strokeWidth: 2 },
    labelStyle: undefined,
  };
};

const WorkflowBuilder = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const [selectedNode, setSelectedNode] = useState(null);
  const [showConfigPanel, setShowConfigPanel] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showGuide, setShowGuide] = useState(
    () => localStorage.getItem("wf_starter_guide_dismissed") !== "true"
  );
  const [workflowName, setWorkflowName] = useState("Untitled Workflow");
  const [workflowDescription, setWorkflowDescription] = useState("Created with visual builder");
  const [workflowId, setWorkflowId] = useState(null);
  const [savedWorkflows, setSavedWorkflows] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Live execution state right on the React Flow canvas
  const [isExecuting, setIsExecuting] = useState(false);
  const [showExecDrawer, setShowExecDrawer] = useState(false);
  const [execTab, setExecTab] = useState("logs");
  const [execLogs, setExecLogs] = useState([]);
  const [execResults, setExecResults] = useState(null);

  const { id: routeWorkflowId } = useParams();
  const [searchParams] = useSearchParams();
  const isNewBlank = searchParams.get("new") === "1";
  const navigate = useNavigate();

  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const nodeIdCounter = useRef(1);

  const setNodeIdCounterFromNodes = (nodesList) => {
    const maxId = (nodesList || []).reduce((max, node) => {
      const match = String(node.id).match(/node_(\d+)$/);
      const num = match ? parseInt(match[1], 10) : null;
      return num && num > max ? num : max;
    }, 0);
    nodeIdCounter.current = Math.max(maxId + 1, (nodesList || []).length + 1);
  };

  const refreshSavedWorkflows = useCallback(async () => {
    try {
      const res = await apiService.getWorkflows();
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setSavedWorkflows(list);
      return list;
    } catch (err) {
      console.error("Failed to fetch saved workflows", err);
      return [];
    }
  }, []);

  const hydrateGraph = useCallback(
    (wfNodes, wfEdges) => {
      const loadedNodes = (wfNodes || []).map((node) => ({
        id: node.id,
        type: node.type,
        position: node.data?.position || node.position || { x: 100, y: 100 },
        data: {
          label: node.data?.label || `${(node.type || "").toUpperCase()} Node`,
          config: node.config || node.data?.config || {},
        },
        className: "rf-exec-idle",
      }));

      const loadedEdges = (wfEdges || []).map((edge, idx) => {
        const rawLabel = edge.data?.label || edge.label || edge.sourceHandle || "default";
        const styling = getBranchEdgeStyling(rawLabel);
        const inferredHandle =
          edge.sourceHandle ||
          (["true", "false", "loop_body", "loop_done"].includes(styling.normalizedLabel)
            ? styling.normalizedLabel
            : undefined);

        return {
          id: edge.id || `edge-${edge.source}-${edge.target}-${idx}`,
          source: edge.source,
          target: edge.target,
          sourceHandle: inferredHandle,
          targetHandle: edge.targetHandle,
          type: "smoothstep",
          label: styling.displayLabel,
          style: styling.style,
          labelStyle: styling.labelStyle,
          data: { label: styling.normalizedLabel },
        };
      });

      setNodes(loadedNodes);
      setEdges(loadedEdges);
      setNodeIdCounterFromNodes(loadedNodes);

      setTimeout(() => {
        reactFlowInstance?.fitView({ padding: 0.18, duration: 350 });
      }, 80);
    },
    [setNodes, setEdges, reactFlowInstance]
  );

  const loadWorkflowById = useCallback(
    async (id) => {
      setIsLoading(true);
      try {
        const response = await apiService.getWorkflow(id);
        const wf = response.data?.data || response.data;
        if (!wf) throw new Error("Workflow not found");

        setWorkflowId(wf._id || id);
        setWorkflowName(wf.name || "Untitled Workflow");
        setWorkflowDescription(wf.description || "Created with visual builder");
        setExecResults(null);
        setExecLogs([]);
        hydrateGraph(wf.nodes, wf.edges);
      } catch (err) {
        console.error("Failed to load workflow", err);
        toast.error(err.response?.data?.message || "Failed to load workflow");
        navigate("/builder?new=1", { replace: true });
      } finally {
        setIsLoading(false);
      }
    },
    [hydrateGraph, navigate]
  );

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const list = await refreshSavedWorkflows();
      if (!mounted) return;

      if (routeWorkflowId) {
        await loadWorkflowById(routeWorkflowId);
      } else if (!isNewBlank && list.length > 0 && nodes.length === 0) {
        // Automatically open the primary showcase workflow on initial entry so the user sees a complete live flow immediately
        navigate(`/builder/${list[0]._id}`, { replace: true });
      }
    };
    init();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeWorkflowId, isNewBlank]);

  const getNodeId = () => {
    const id = `node_${nodeIdCounter.current}`;
    nodeIdCounter.current += 1;
    return id;
  };

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      if (!reactFlowInstance) return;

      const type = event.dataTransfer.getData("application/reactflow");
      if (!type) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: getNodeId(),
        type,
        position,
        data: {
          label: `${type.toUpperCase()} Node`,
          config: getDefaultConfig(type),
        },
        className: "rf-exec-idle",
      };

      setNodes((nds) => nds.concat(newNode));
      toast.success(`${type.toUpperCase()} node added!`);
    },
    [reactFlowInstance, setNodes]
  );

  const getDefaultConfig = (type) => {
    switch (type) {
      case "llm":
        return { prompt: "", temperature: 0.7, max_tokens: 500 };
      case "http":
        return { url: "", method: "GET", headers: {}, body: {} };
      case "logger":
        return { message: "", level: "info" };
      case "conditional":
        return {
          left_value: "",
          operator: "==",
          right_value: "",
          true_output: { result: true },
          false_output: { result: false },
        };
      case "transform":
        return {
          operation: "extract",
          fields: [],
          mapping: {},
          source_node: "",
        };
      case "delay":
        return { duration: 1, unit: "seconds", reason: "" };
      case "webhook":
        return {
          url: "",
          method: "POST",
          body: {},
          headers: {},
          timeout: 30,
          include_inputs: false,
        };
      case "database":
        return {
          connection: {
            type: "postgresql",
            host: "",
            port: 5432,
            database: "",
            user: "",
            password: "",
          },
          operation: "select",
          table: "",
          columns: ["*"],
          where: {},
          limit: null,
          order_by: "",
        };
      case "google_sheets":
        return {
          spreadsheet_id: "",
          sheet_name: "",
          operation: "read",
          range: "A1:Z1000",
        };
      case "csv_excel":
        return {
          operation: "read_csv",
          file_path: "",
          delimiter: ",",
          has_headers: true,
        };
      case "email":
        return {
          provider: "smtp",
          smtp_config: { host: "", port: 587, username: "", password: "", use_tls: true },
          to: "",
          subject: "",
          body: "",
          from_email: "",
          html: true,
        };
      case "slack":
        return { channel: "", message: "", token: "" };
      case "sms":
        return { to: "", message: "", from_number: "" };
      case "loop":
        return {
          loop_type: "forEach",
          source_array: "",
          variable_name: "item",
          max_iterations: 100,
          batch_size: 1,
          condition: "",
          collect_results: true,
        };
      case "code_executor":
        return {
          language: "python",
          code: "# Write your code here\n# Access input data via 'input_data' variable\n# Return result via 'output' variable\n\noutput = input_data",
          timeout: 30,
          memory_limit: 128,
        };
      case "ai_vision":
        return {
          operation: "analyze",
          image_source: "url",
          image_url: "",
          prompt: "Describe this image in detail",
          model: "",
          confidence_threshold: 0.7,
          ocr_language: "eng",
          max_results: 10,
        };
      case "file_ops":
        return {
          action: "read",
          filename: "",
          content: "",
          source_path: "",
          destination_path: "",
        };
      case "pdf":
        return {
          action: "extract_text",
          filename: "",
          content: "",
          max_pages: 0,
        };
      case "image":
        return {
          action: "resize",
          filename: "",
          output_filename: "",
          width: 800,
          height: 600,
          filter_type: "grayscale",
        };
      default:
        return {};
    }
  };

  /**
   * Auto-label and color edges from conditional and loop nodes
   */
  const onConnect = useCallback(
    (params) => {
      const sourceNode = nodes.find((n) => n.id === params.source);
      let rawBranch = "default";

      if (sourceNode?.type === "conditional") {
        const handleId = (params.sourceHandle || "").toLowerCase();
        if (handleId.includes("true")) {
          rawBranch = "true";
        } else if (handleId.includes("false")) {
          rawBranch = "false";
        } else {
          const existingEdges = edges.filter((e) => e.source === params.source);
          if (existingEdges.length === 0) rawBranch = "true";
          else if (existingEdges.length === 1) rawBranch = "false";
          else {
            toast.error("Conditional node already has both branches");
            return;
          }
        }
      } else if (sourceNode?.type === "loop") {
        const handleId = (params.sourceHandle || "").toLowerCase();
        if (handleId.includes("body")) rawBranch = "loop_body";
        else if (handleId.includes("done")) rawBranch = "loop_done";
      }

      const styling = getBranchEdgeStyling(rawBranch);

      const newEdge = {
        id: `${params.source}-${params.sourceHandle || "main"}-${params.target}-${params.targetHandle || "main"}-${Date.now()}`,
        ...params,
        type: "smoothstep",
        label: styling.displayLabel,
        style: styling.style,
        labelStyle: styling.labelStyle,
        data: { label: styling.normalizedLabel },
      };

      setEdges((eds) => addEdge(newEdge, eds));

      if (styling.normalizedLabel !== "default") {
        toast.success(`Connected ${styling.displayLabel} branch`);
      } else {
        toast.success("Nodes connected!");
      }
    },
    [setEdges, nodes, edges]
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
    setShowConfigPanel(true);
  }, []);

  const updateNodeConfig = (nodeId, newConfig) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, config: newConfig } }
          : node
      )
    );
    toast.success("Node configuration updated!");
  };

  const deleteNode = (nodeId) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) =>
      eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
    );
    setShowConfigPanel(false);
    setSelectedNode(null);
    toast.success("Node deleted!");
  };

  const persistWorkflow = async ({ silent = false } = {}) => {
    const cleanName = workflowName.trim() || "Untitled Workflow";
    if (cleanName.length < 3) {
      toast.error("Workflow name must be at least 3 characters");
      return null;
    }
    if (nodes.length === 0) {
      toast.error("Add at least one node first");
      return null;
    }

    setIsSaving(true);
    try {
      const formattedNodes = nodes.map((node) => ({
        id: node.id,
        type: node.type,
        config: node.data.config,
        data: {
          position: node.position,
          label: node.data.label,
        },
      }));

      const formattedEdges = edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        sourceHandle: edge.sourceHandle,
        targetHandle: edge.targetHandle,
        label: String(edge.data?.label || edge.label || "default").toLowerCase(),
      }));

      const workflowData = {
        name: cleanName,
        description: workflowDescription || "Created with visual builder",
        nodes: formattedNodes,
        edges: formattedEdges,
      };

      let savedId = workflowId;
      if (workflowId) {
        await apiService.put(`/workflows/${workflowId}`, workflowData);
        if (!silent) toast.success("Workflow saved!");
      } else {
        const response = await apiService.post("/workflows", workflowData);
        savedId = response.data?.data?._id || response.data?._id;
        setWorkflowId(savedId);
        navigate(`/builder/${savedId}`, { replace: true });
        if (!silent) toast.success("Workflow created & saved!");
      }

      await refreshSavedWorkflows();
      return savedId;
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error.response?.data?.message || "Failed to save workflow");
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const saveWorkflow = () => persistWorkflow({ silent: false });

  const importTemplate = (template) => {
    setWorkflowName(template.name);
    setWorkflowDescription(template.description || "Created from template");
    setWorkflowId(null);
    setExecResults(null);
    setExecLogs([]);
    setShowTemplates(false);
    navigate("/builder?new=1", { replace: true });
    hydrateGraph(template.nodes, template.edges);
    toast.success(`Loaded "${template.name}"! Click Run Live to execute.`);
  };

  const createNew = () => {
    setNodes([]);
    setEdges([]);
    setWorkflowName("Untitled Workflow");
    setWorkflowDescription("Created with visual builder");
    setWorkflowId(null);
    setExecResults(null);
    setExecLogs([]);
    setShowExecDrawer(false);
    setShowConfigPanel(false);
    setSelectedNode(null);
    nodeIdCounter.current = 1;
    navigate("/builder?new=1", { replace: true });
    toast.success("Blank canvas ready!");
  };

  const addExecLog = (level, message) => {
    setExecLogs((prev) => [
      ...prev,
      { level, message, timestamp: new Date().toLocaleTimeString() },
    ]);
  };

  const setNodeExecStatus = (nodeId, status) => {
    setNodes((nds) =>
      nds.map((n) => (n.id === nodeId ? { ...n, className: `rf-exec-${status}` } : n))
    );
  };

  /**
   * Auto-save & execute live right inside the React Flow Builder!
   */
  const executeWorkflowLive = async () => {
    if (isExecuting) return;
    if (nodes.length === 0) {
      toast.error("Add or import a workflow first");
      return;
    }

    setShowConfigPanel(false);
    setShowExecDrawer(true);
    setExecTab("logs");
    setExecLogs([]);
    setExecResults(null);

    // Step 1: Ensure latest canvas edits are saved to MongoDB
    const activeId = await persistWorkflow({ silent: true });
    if (!activeId) return;

    setIsExecuting(true);
    setNodes((nds) => nds.map((n) => ({ ...n, className: "rf-exec-idle" })));
    setEdges((eds) => eds.map((e) => ({ ...e, animated: true })));
    addExecLog("info", `Starting DAG execution for "${workflowName}"...`);

    try {
      const response = await apiService.post(`/workflows/${activeId}/execute`);
      const result = response.data?.data || response.data;

      if (result.executionOrder) {
        for (const nodeId of result.executionOrder) {
          const nodeRes = result.nodeResults?.[nodeId];
          const nodeObj = nodes.find((n) => n.id === nodeId);
          const nodeLabel = nodeObj?.data?.label || nodeId;

          if (nodeRes?.status === "skipped") {
            setNodeExecStatus(nodeId, "skipped");
            addExecLog(
              "info",
              `[SKIP] ${nodeId} (${nodeLabel}) — ${nodeRes.skippedReason || "inactive branch"}`
            );
            await new Promise((r) => setTimeout(r, 180));
            continue;
          }

          setNodeExecStatus(nodeId, "running");
          addExecLog("info", `[RUN] ${nodeId}: ${nodeLabel}...`);
          await new Promise((r) => setTimeout(r, 260));

          if (nodeRes?.status === "failed") {
            setNodeExecStatus(nodeId, "failed");
            addExecLog("error", `[FAIL] ${nodeId} (${nodeLabel}): ${nodeRes.error}`);
          } else {
            setNodeExecStatus(nodeId, "success");
            const ms = nodeRes?.executionTime ? ` (${(nodeRes.executionTime * 1000).toFixed(0)}ms)` : "";
            addExecLog("success", `[DONE] ${nodeId} (${nodeLabel})${ms}`);
          }
        }
      }

      setExecResults(result);
      if (result.status === "failed") {
        addExecLog("error", `Execution failed: ${result.error || "Node failure"}`);
        toast.error("Workflow execution failed — inspect logs");
      } else {
        addExecLog(
          "success",
          `Workflow completed in ${result.totalExecutionTime?.toFixed(2)}s`
        );
        setExecTab("results");
        toast.success("Workflow executed successfully!");
      }
    } catch (error) {
      const msg =
        error.response?.data?.error?.detail ||
        error.response?.data?.message ||
        error.message;
      addExecLog("error", `Engine error: ${msg}`);
      toast.error(`Execution error: ${msg}`);
    } finally {
      setEdges((eds) => eds.map((e) => ({ ...e, animated: false })));
      setIsExecuting(false);
    }
  };

  return (
    <div className="workflow-builder">
      <Toaster position="top-right" />

      {isLoading && (
        <div className="builder-loading-overlay">
          <div className="builder-loading-content">
            <div className="builder-spinner" />
            <span>Loading workflow...</span>
          </div>
        </div>
      )}

      <BuilderToolbar
        workflowName={workflowName}
        onNameChange={setWorkflowName}
        savedWorkflows={savedWorkflows}
        currentWorkflowId={workflowId}
        onSelectWorkflow={(id) => navigate(`/builder/${id}`)}
        onNew={createNew}
        onSave={saveWorkflow}
        onTemplates={() => setShowTemplates(true)}
        onExecute={executeWorkflowLive}
        onToggleResults={() => setShowExecDrawer((v) => !v)}
        hasResults={!!execResults || execLogs.length > 0}
        showResults={showExecDrawer}
        isSaving={isSaving}
        isExecuting={isExecuting}
        canExecute={nodes.length > 0}
        showGuide={showGuide}
        onToggleGuide={() => {
          setShowGuide((prev) => {
            const next = !prev;
            if (next) {
              localStorage.removeItem("wf_starter_guide_dismissed");
            } else {
              localStorage.setItem("wf_starter_guide_dismissed", "true");
            }
            return next;
          });
        }}
      />

      <div className="builder-content">
        <NodePalette />

        <div className="builder-canvas" ref={reactFlowWrapper}>
          <ReactFlowProvider>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={onNodeClick}
              onInit={setReactFlowInstance}
              onDrop={onDrop}
              onDragOver={onDragOver}
              nodeTypes={nodeTypes}
              fitView
            >
              <Background />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </ReactFlowProvider>

          {showGuide && (
            <StarterGuide
              savedWorkflows={savedWorkflows}
              currentWorkflowId={workflowId}
              hasNodes={nodes.length > 0}
              isExecuting={isExecuting}
              hasResults={!!execResults}
              showInspector={showExecDrawer}
              onSelectWorkflow={(id) => navigate(`/builder/${id}`)}
              onExecute={executeWorkflowLive}
              onOpenInspector={() => setShowExecDrawer(true)}
              onDismiss={() => {
                setShowGuide(false);
                localStorage.setItem("wf_starter_guide_dismissed", "true");
              }}
            />
          )}
        </div>

        {showConfigPanel && selectedNode && (
          <NodeConfigPanel
            node={selectedNode}
            onClose={() => {
              setShowConfigPanel(false);
              setSelectedNode(null);
            }}
            onUpdate={updateNodeConfig}
            onDelete={deleteNode}
          />
        )}

        {showExecDrawer && (
          <div className="executor-results-panel builder-exec-drawer">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 16px",
                borderBottom: "1px solid var(--border-primary)",
                background: "var(--bg-tertiary)",
              }}
            >
              <strong style={{ fontSize: "13px", letterSpacing: "0.02em", color: "var(--text-primary)" }}>
                Execution Inspector
              </strong>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                {workflowId && (
                  <button
                    onClick={() => navigate(`/executor?id=${workflowId}`)}
                    className="btn btn-secondary"
                    style={{ padding: "4px 10px", fontSize: "12px" }}
                    title="Open dedicated Executor view"
                  >
                    Full View
                  </button>
                )}
                <button
                  onClick={() => setShowExecDrawer(false)}
                  aria-label="Close inspector"
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    color: "var(--text-secondary)",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="executor-tabs">
              <button
                onClick={() => setExecTab("logs")}
                className={`executor-tab ${execTab === "logs" ? "active" : ""}`}
              >
                Logs ({execLogs.length})
              </button>
              <button
                onClick={() => setExecTab("results")}
                disabled={!execResults}
                className={`executor-tab ${execTab === "results" ? "active" : ""} ${!execResults ? "disabled" : ""}`}
              >
                Node Outputs
              </button>
            </div>

            <div className="executor-tab-content">
              {execTab === "logs" && (
                <div className="executor-logs">
                  {execLogs.length === 0 ? (
                    <p className="executor-empty-message">
                      Click "Run Live" in the toolbar to execute this workflow.
                    </p>
                  ) : (
                    execLogs.map((log, i) => (
                      <div key={i} className={`executor-log-entry log-${log.level}`}>
                        <span className="log-timestamp">{log.timestamp}</span>
                        <span className="log-message">{log.message}</span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {execTab === "results" && execResults && (
                <div className="executor-results">
                  <div className="executor-result-summary">
                    <div className="result-stat">
                      <strong>Status:</strong>
                      <span className={`result-status status-${execResults.status}`}>
                        {execResults.status}
                      </span>
                    </div>
                    <div className="result-stat">
                      <strong>Time:</strong>
                      <span>{execResults.totalExecutionTime?.toFixed(2)}s</span>
                    </div>
                    <div className="result-stat">
                      <strong>Executed:</strong>
                      <span>
                        {Object.values(execResults.nodeResults || {}).filter((r) => r.status === "success").length}
                        {execResults.skippedNodes?.length
                          ? ` (${execResults.skippedNodes.length} skipped)`
                          : ""}
                      </span>
                    </div>
                  </div>

                  {(() => {
                    const artifacts = extractDownloadableArtifacts(execResults.nodeResults);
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
                    <h4>Structured Step Outputs:</h4>
                    {Object.entries(execResults.nodeResults || {}).map(([nodeId, res]) => {
                      const label = nodes.find((n) => n.id === nodeId)?.data?.label;
                      return (
                        <StructuredNodeOutput
                          key={nodeId}
                          nodeId={nodeId}
                          label={label}
                          res={res}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {showTemplates && (
        <TemplatesPanel
          onClose={() => setShowTemplates(false)}
          onImport={importTemplate}
        />
      )}
    </div>
  );
};

export default WorkflowBuilder;
