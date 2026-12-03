import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const AIVisionNode = ({ data, selected }) => {
  const operation = (data.config?.operation || 'analyze').toUpperCase();
  const source = (data.config?.image_source || 'url').toUpperCase();
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'AI Vision';

  return (
    <div className={`pro-node vision-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon vision-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">{`${operation} • ${source}`}</div>
        </div>
      </div>
      <div className="node-badge">{operation}</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default AIVisionNode;
