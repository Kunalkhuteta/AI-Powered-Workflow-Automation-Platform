import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const CSVExcelNode = ({ data, selected }) => {
  const config = data.config || {};
  const operation = config.operation || 'read_csv';
  const isExcel = operation.includes('excel');
  const isRead = operation.includes('read') || operation.includes('parse');
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'CSV / Excel';

  return (
    <div className={`pro-node csv-excel-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon csv-excel-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <line x1="3" y1="9" x2="21" y2="9" />
            <line x1="3" y1="15" x2="21" y2="15" />
            <line x1="9" y1="3" x2="9" y2="21" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">
            {config.filename || (isRead ? 'Parse tabular data' : 'Export tabular file')}
          </div>
        </div>
      </div>
      <div className="node-badge">{isExcel ? 'XLSX' : 'CSV'}</div>
      <Handle type="source" position={Position.Bottom} className="node-handle node-handle-source" />
    </div>
  );
};

export default CSVExcelNode;
