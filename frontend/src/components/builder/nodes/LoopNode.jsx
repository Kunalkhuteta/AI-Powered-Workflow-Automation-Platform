import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const LoopNode = ({ data, selected }) => {
  const loopType = data.config?.loop_type || 'forEach';
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'Loop';

  return (
    <div className={`pro-node loop-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />

      <div className="pro-node-main">
        <div className="node-icon loop-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="17 1 21 5 17 9" />
            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
            <polyline points="7 23 3 19 7 15" />
            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">{`${loopType} • batch ${data.config?.batch_size || 1}`}</div>
        </div>
      </div>

      <div className="loop-branches-container">
        <div className="loop-done-label">DONE (Bottom)</div>
        <div className="loop-body-label">BODY (Right)</div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        id="loop_body"
        className="node-handle node-handle-source handle-loop-body"
        style={{ top: '50%' }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="loop_done"
        className="node-handle node-handle-source handle-loop-done"
      />
    </div>
  );
};

export default LoopNode;
