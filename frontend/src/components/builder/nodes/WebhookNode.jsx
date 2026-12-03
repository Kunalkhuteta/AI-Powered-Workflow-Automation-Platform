import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const WebhookNode = ({ data, selected }) => {
  const config = data.config || {};
  const method = (config.method || 'POST').toUpperCase();
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'Webhook';

  const getDomain = (urlString) => {
    if (!urlString) return 'Set webhook URL';
    try {
      const urlObj = new URL(urlString);
      return `${urlObj.host}${urlObj.pathname !== '/' ? urlObj.pathname : ''}`;
    } catch {
      return urlString;
    }
  };

  return (
    <div className={`pro-node webhook-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon webhook-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">{getDomain(config.url)}</div>
        </div>
      </div>
      <div className="node-badge">{method}</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default WebhookNode;
