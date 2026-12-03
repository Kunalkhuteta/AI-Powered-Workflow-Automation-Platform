import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const DatabaseNode = ({ data, selected }) => {
  const config = data.config || {};
  const operation = (config.operation || 'select').toUpperCase();
  const table = config.table || config.connection?.database || 'SQL Query';
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'Database';

  return (
    <div className={`pro-node database-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon database-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">{table}</div>
        </div>
      </div>
      <div className="node-badge">{operation}</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default DatabaseNode;
