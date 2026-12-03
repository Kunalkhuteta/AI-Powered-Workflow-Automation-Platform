import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const ImageNode = ({ data, selected }) => {
  const action = (data.config?.action || 'resize').toUpperCase();
  const filename = data.config?.filename || 'Configure image';
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'Image Processor';

  return (
    <div className={`pro-node image-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon image-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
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

export default ImageNode;
