import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const PDFNode = ({ data, selected }) => {
  const action = data.config?.action === 'generate' ? 'GENERATE' : 'EXTRACT';
  const filename = data.config?.filename || 'Configure PDF';
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'PDF Document';

  return (
    <div className={`pro-node pdf-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon pdf-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <path d="M9 15v-4h3a1.5 1.5 0 0 1 0 3H9" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">{filename}</div>
        </div>
      </div>
      <div className="node-badge">{action}</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default PDFNode;
