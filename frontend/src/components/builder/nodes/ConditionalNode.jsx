import React from 'react';
import { Handle, Position } from 'reactflow';
import '../../../styles/nodes.css';

const ConditionalNode = ({ data, selected }) => {
  const customTitle = data.label && !data.label.endsWith('Node') ? data.label : 'Conditional';
  const op = data.config?.operator || '==';
  const right = data.config?.right_value ? ` ${data.config.right_value}` : '';

  return (
    <div className={`pro-node conditional-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle node-handle-target" />
      <div className="pro-node-main">
        <div className="node-icon conditional-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="16 3 21 3 21 8" />
            <line x1="4" y1="20" x2="21" y2="3" />
            <polyline points="21 16 21 21 16 21" />
            <line x1="15" y1="15" x2="21" y2="21" />
          </svg>
        </div>
        <div className="node-content">
          <div className="node-title">{customTitle}</div>
          <div className="node-subtitle">{`Check (${op}${right})`}</div>
        </div>
      </div>

      <div className="conditional-branches">
        <div className="branch-label branch-true">TRUE</div>
        <div className="branch-label branch-false">FALSE</div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        className="node-handle node-handle-source handle-true"
        style={{ left: '30%' }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="false"
        className="node-handle node-handle-source handle-false"
        style={{ left: '70%' }}
      />
    </div>
  );
};

export default ConditionalNode;
