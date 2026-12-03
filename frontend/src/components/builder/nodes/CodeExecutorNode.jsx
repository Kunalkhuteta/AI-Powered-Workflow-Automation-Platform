import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const CodeExecutorNode = ({ data, selected }) => {
  const language = data.config?.language || 'python';
  const badge = language === 'javascript' ? 'JS' : 'PY';
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'Code Executor';

  return (
    <div className={`pro-node code-executor-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />

      <div className="pro-node-main">
        <div className="node-icon code-executor-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">
            {data.config?.code
              ? `${language} • ${data.config.code.split('\n').length} lines`
              : 'Configure script'}
          </div>
        </div>
      </div>

      <div className="code-preview-bar">
        <div className="code-lang-badge" data-lang={language}>
          {badge}
        </div>
        <div className="code-preview-text">
          {data.config?.code
            ? data.config.code.substring(0, 36).replace(/\n/g, ' ')
            : 'output = input_data'}
        </div>
      </div>

      <div className="node-badge">{badge}</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default CodeExecutorNode;
