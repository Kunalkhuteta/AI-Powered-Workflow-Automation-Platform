import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const HTTPNode = ({ data, selected }) => {
  const method = (data.config?.method || 'GET').toUpperCase();
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'HTTP Request';

  const formatEndpoint = (rawUrl) => {
    if (!rawUrl) return 'Configure endpoint';
    try {
      const parsed = new URL(rawUrl);
      return `${parsed.host}${parsed.pathname !== '/' ? parsed.pathname : ''}`;
    } catch {
      return rawUrl;
    }
  };

  return (
    <div className={`pro-node http-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon http-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">{formatEndpoint(data.config?.url)}</div>
        </div>
      </div>
      <div className="node-badge">{method}</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default HTTPNode;
