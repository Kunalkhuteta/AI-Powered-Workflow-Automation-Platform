import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const LoggerNode = ({ data, selected }) => {
  const level = (data.config?.level || 'info').toUpperCase();
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'Logger';

  return (
    <div className={`pro-node logger-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon logger-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="4 17 10 11 4 5" />
            <line x1="12" y1="19" x2="20" y2="19" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">{data.config?.message || 'Log output'}</div>
        </div>
      </div>
      <div className="node-badge">{level}</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default LoggerNode;
