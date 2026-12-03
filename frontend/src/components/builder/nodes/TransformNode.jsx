import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const TransformNode = ({ data, selected }) => {
  const operation = data.config?.operation || 'extract';
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'Transform';

  return (
    <div className={`pro-node transform-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon transform-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">
            {`${operation.toUpperCase()} • ${data.config?.fields?.length || 0} fields`}
          </div>
        </div>
      </div>
      <div className="node-badge">{operation.toUpperCase()}</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default TransformNode;
