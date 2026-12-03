import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const EmailNode = ({ data, selected }) => {
  const config = data.config || {};
  const provider = (config.provider || 'smtp').toUpperCase();
  const to = config.to || 'Configure recipient';
  const firstRecipient = Array.isArray(to) ? to[0] : String(to).split(',')[0];
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'Email';

  return (
    <div className={`pro-node email-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon email-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">{firstRecipient}</div>
        </div>
      </div>
      <div className="node-badge">{provider}</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default EmailNode;
