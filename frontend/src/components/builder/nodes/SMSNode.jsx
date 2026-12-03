import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const SMSNode = ({ data, selected }) => {
  const config = data.config || {};
  const to = config.to || 'Configure phone';
  const firstRecipient = Array.isArray(to) ? to[0] : String(to).split(',')[0];
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'SMS';

  return (
    <div className={`pro-node sms-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon sms-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
            <line x1="12" y1="18" x2="12.01" y2="18" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">{firstRecipient}</div>
        </div>
      </div>
      <div className="node-badge">SMS</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default SMSNode;
