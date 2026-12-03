import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const GoogleSheetsNode = ({ data, selected }) => {
  const config = data.config || {};
  const operation = (config.operation || 'read').toUpperCase();
  const spreadsheetId = config.spreadsheet_id || 'Configure sheet';
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'Google Sheets';

  return (
    <div className={`pro-node sheets-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon sheets-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="8" y1="13" x2="16" y2="13" />
            <line x1="8" y1="17" x2="16" y2="17" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">{spreadsheetId}</div>
        </div>
      </div>
      <div className="node-badge">{operation}</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default GoogleSheetsNode;
