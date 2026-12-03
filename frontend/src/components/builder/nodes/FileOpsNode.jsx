import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const FileOpsNode = ({ data, selected }) => {
  const action = (data.config?.action || 'read').toUpperCase();
  const filename = data.config?.filename || 'Configure filename';
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'File Storage';

  return (
    <div className={`pro-node file-ops-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon file-ops-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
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

export default FileOpsNode;
