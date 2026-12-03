import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const SlackNode = ({ data, selected }) => {
  const config = data.config || {};
  const channel = config.channel || '#general';
  const displayChannel = channel.startsWith('#') || channel.startsWith('@') ? channel : `#${channel}`;
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'Slack';

  return (
    <div className={`pro-node slack-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon slack-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="4" y1="9" x2="20" y2="9" />
            <line x1="4" y1="15" x2="20" y2="15" />
            <line x1="10" y1="3" x2="8" y2="21" />
            <line x1="16" y1="3" x2="14" y2="21" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">{displayChannel}</div>
        </div>
      </div>
      <div className="node-badge">SLACK</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default SlackNode;
