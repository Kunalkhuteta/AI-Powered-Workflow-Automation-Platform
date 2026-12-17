import React, { useState } from 'react';

/**
 * StarterGuide - Interactive 3-step instructor for new users in Workflow Builder.
 * Tracks progress across selecting a starter workflow, running it live, and inspecting live data.
 */
const StarterGuide = ({
  savedWorkflows = [],
  currentWorkflowId,
  hasNodes,
  isExecuting,
  hasResults,
  showInspector,
  onSelectWorkflow,
  onExecute,
  onOpenInspector,
  onDismiss,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const step1Done = Boolean(currentWorkflowId && hasNodes);
  const step2Done = Boolean(isExecuting || hasResults);
  const step3Done = Boolean(hasResults);

  const activeStep = !step1Done ? 1 : !step2Done ? 2 : !step3Done ? 3 : 4;
  const firstStarter = savedWorkflows[0];

  if (collapsed) {
    return (
      <div className="starter-guide starter-guide-collapsed">
        <button
          type="button"
          className="starter-guide-pill"
          onClick={() => setCollapsed(false)}
          title="Expand Quick Start Guide"
        >
          <span className="starter-guide-dot" />
          <span>Quick Start Guide ({Math.min(activeStep, 3)}/3)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="starter-guide" role="region" aria-label="Quick Start Guide">
      <div className="starter-guide-header">
        <div className="starter-guide-title">
          <span className="starter-guide-dot" />
          <span>Quick Start Guide</span>
        </div>
        <div className="starter-guide-controls">
          <button
            type="button"
            className="starter-guide-icon-btn"
            onClick={() => setCollapsed(true)}
            title="Minimize guide"
            aria-label="Minimize guide"
          >
            −
          </button>
          <button
            type="button"
            className="starter-guide-icon-btn"
            onClick={onDismiss}
            title="Dismiss guide"
            aria-label="Dismiss guide"
          >
            ×
          </button>
        </div>
      </div>

      <div className="starter-guide-steps">
        <div className={`starter-step ${step1Done ? 'done' : activeStep === 1 ? 'active' : ''}`}>
          <div className="starter-step-badge">{step1Done ? '✓' : '1'}</div>
          <div className="starter-step-body">
            <div className="starter-step-title">Select a Default Workflow</div>
            <p className="starter-step-desc">
              Use the <strong>Saved Workflow</strong> dropdown in the top bar to pick a starter workflow.
            </p>
            {!step1Done && firstStarter && (
              <button
                type="button"
                className="starter-step-action"
                onClick={() => onSelectWorkflow(firstStarter._id)}
              >
                Load &ldquo;{firstStarter.name}&rdquo;
              </button>
            )}
          </div>
        </div>

        <div className={`starter-step ${step2Done ? 'done' : activeStep === 2 ? 'active' : ''}`}>
          <div className="starter-step-badge">{step2Done ? '✓' : '2'}</div>
          <div className="starter-step-body">
            <div className="starter-step-title">Click &ldquo;Run Live&rdquo;</div>
            <p className="starter-step-desc">
              Click the green <strong>Run Live</strong> button in the top-right toolbar to execute the workflow.
            </p>
            {step1Done && !step2Done && (
              <button
                type="button"
                className="starter-step-action starter-step-action-green"
                onClick={onExecute}
                disabled={isExecuting}
              >
                Run Live Now
              </button>
            )}
          </div>
        </div>

        <div className={`starter-step ${step3Done ? 'done' : activeStep === 3 ? 'active' : ''}`}>
          <div className="starter-step-badge">{step3Done ? '✓' : '3'}</div>
          <div className="starter-step-body">
            <div className="starter-step-title">See Data Live</div>
            <p className="starter-step-desc">
              Watch nodes light up on the canvas and view live <strong>Logs</strong> &amp;{' '}
              <strong>Node Outputs</strong> in the Execution Inspector.
            </p>
            {hasResults && !showInspector && (
              <button
                type="button"
                className="starter-step-action"
                onClick={onOpenInspector}
              >
                Open Inspector
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StarterGuide;
