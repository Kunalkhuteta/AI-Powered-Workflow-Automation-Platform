/**
 * BuilderToolbar - Enhanced with Saved Workflow Switcher & Live Execution Controls
 */

import React, { useState } from 'react';

const BuilderToolbar = ({
  workflowName,
  onNameChange,
  savedWorkflows = [],
  currentWorkflowId,
  onSelectWorkflow,
  onNew,
  onSave,
  onTemplates,
  onExecute,
  onToggleResults,
  hasResults,
  showResults,
  isSaving,
  isExecuting,
  canExecute,
  showGuide,
  onToggleGuide,
}) => {
  return (
    <div className="pro-toolbar">
      {/* Left Section - Workflow Info */}
      <div className="toolbar-left">
        <div className="workflow-name-container">
          <input
            type="text"
            value={workflowName}
            onChange={(e) => onNameChange(e.target.value)}
            className="workflow-name-input"
            placeholder="Untitled Workflow"
            spellCheck="false"
          />
          <div className="workflow-status">
            {isExecuting ? (
              <span className="status-badge saving">
                <span className="status-dot"></span> Executing Live...
              </span>
            ) : isSaving ? (
              <span className="status-badge saving">
                <span className="status-dot"></span> Saving...
              </span>
            ) : currentWorkflowId ? (
              <span className="status-badge saved">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                Saved
              </span>
            ) : (
              <span className="status-badge saving">
                Unsaved Draft
              </span>
            )}
          </div>
        </div>

        {savedWorkflows.length > 0 && onSelectWorkflow && (
          <select
            className="toolbar-workflow-select"
            value={currentWorkflowId || ''}
            onChange={(e) => {
              if (e.target.value) {
                onSelectWorkflow(e.target.value);
              }
            }}
            title="Switch between saved workflows"
          >
            <option value="" disabled>
              Select Saved Workflow ({savedWorkflows.length})
            </option>
            {savedWorkflows.map((wf) => (
              <option key={wf._id} value={wf._id}>
                {wf.name} ({wf.nodes?.length || 0} nodes)
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Right Section - Actions */}
      <div className="toolbar-right">
        <div className="toolbar-actions">
          <button
            onClick={onNew}
            className="toolbar-btn btn-secondary"
            title="Create new blank workflow"
            disabled={isExecuting}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="12" y1="18" x2="12" y2="12"/>
              <line x1="9" y1="15" x2="15" y2="15"/>
            </svg>
            <span>New</span>
          </button>

          <button
            onClick={onTemplates}
            className="toolbar-btn btn-secondary"
            title="Browse multi-tool templates"
            disabled={isExecuting}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7"/>
              <rect x="14" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/>
            </svg>
            <span>Templates</span>
          </button>

          <button
            onClick={onToggleGuide}
            className={`toolbar-btn ${showGuide ? 'btn-primary' : 'btn-secondary'}`}
            title="Toggle Quick Start Guide"
          >
            <span>Guide</span>
          </button>

          {hasResults && (
            <button
              onClick={onToggleResults}
              className={`toolbar-btn ${showResults ? 'btn-primary' : 'btn-secondary'}`}
              title="Toggle execution output panel"
            >
              <span>{showResults ? 'Hide Inspector' : 'Inspector'}</span>
            </button>
          )}

          <div className="toolbar-divider"></div>

          <button
            onClick={onSave}
            className="toolbar-btn btn-primary"
            disabled={isSaving || isExecuting}
            title="Save workflow"
          >
            {isSaving ? (
              <>
                <span className="btn-spinner"></span>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                  <polyline points="17 21 17 13 7 13 7 21"/>
                  <polyline points="7 3 7 8 15 8"/>
                </svg>
                <span>Save</span>
              </>
            )}
          </button>

          <button
            onClick={onExecute}
            className="toolbar-btn btn-success"
            disabled={!canExecute || isExecuting}
            title="Auto-save & execute workflow live on canvas"
          >
            {isExecuting ? (
              <>
                <span className="btn-spinner"></span>
                <span>Running...</span>
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
                <span>Run Live</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BuilderToolbar;
