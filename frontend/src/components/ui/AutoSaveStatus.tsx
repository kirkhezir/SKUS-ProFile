import React from 'react';
import { cn } from '../../utils';
import { AutoSaveState, formatRelativeTime } from '../../hooks/useAutoSave';

export interface AutoSaveStatusProps {
  autoSaveState: AutoSaveState;
  className?: string;
  showDetails?: boolean;
}

/**
 * Component to show auto-save status with visual indicators
 */
export const AutoSaveStatus: React.FC<AutoSaveStatusProps> = ({
  autoSaveState,
  className,
  showDetails = false,
}) => {
  const { isSaving, lastSaved, hasUnsavedChanges } = autoSaveState;

  if (!hasUnsavedChanges && !lastSaved) return null;

  return (
    <div className={cn('text-xs text-gray-500', className)}>
      {isSaving ? (
        <span className="inline-flex items-center">
          <div className="w-2 h-2 bg-blue-400 rounded-full mr-1 animate-pulse" />
          Saving...
        </span>
      ) : hasUnsavedChanges ? (
        <span className="inline-flex items-center">
          <div className="w-2 h-2 bg-yellow-400 rounded-full mr-1" />
          Unsaved changes
        </span>
      ) : lastSaved ? (
        <span className="inline-flex items-center">
          <div className="w-2 h-2 bg-green-400 rounded-full mr-1" />
          Saved {formatRelativeTime(lastSaved)}
        </span>
      ) : null}

      {showDetails && lastSaved && (
        <div className="mt-1 text-xs text-gray-400">
          Last saved: {lastSaved.toLocaleTimeString()}
        </div>
      )}
    </div>
  );
};

export interface DraftIndicatorProps {
  hasDraft: boolean;
  onLoadDraft: () => void;
  onClearDraft: () => void;
  className?: string;
}

/**
 * Component to show draft status and actions
 */
export const DraftIndicator: React.FC<DraftIndicatorProps> = ({
  hasDraft,
  onLoadDraft,
  onClearDraft,
  className,
}) => {
  if (!hasDraft) return null;

  return (
    <div
      className={cn(
        'flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-md',
        className
      )}
    >
      <div className="flex items-center">
        <div className="w-2 h-2 bg-blue-400 rounded-full mr-2" />
        <span className="text-sm text-blue-800">
          You have unsaved draft changes
        </span>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onLoadDraft}
          className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
        >
          Load Draft
        </button>
        <button
          type="button"
          onClick={onClearDraft}
          className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
        >
          Discard
        </button>
      </div>
    </div>
  );
};

export interface FormStatusBarProps {
  autoSaveState?: AutoSaveState;
  hasDraft?: boolean;
  onLoadDraft?: () => void;
  onClearDraft?: () => void;
  className?: string;
}

/**
 * Combined status bar showing auto-save and draft information
 */
export const FormStatusBar: React.FC<FormStatusBarProps> = ({
  autoSaveState,
  hasDraft = false,
  onLoadDraft,
  onClearDraft,
  className,
}) => {
  return (
    <div className={cn('space-y-2', className)}>
      {hasDraft && onLoadDraft && onClearDraft && (
        <DraftIndicator
          hasDraft={hasDraft}
          onLoadDraft={onLoadDraft}
          onClearDraft={onClearDraft}
        />
      )}

      {autoSaveState && (
        <AutoSaveStatus autoSaveState={autoSaveState} showDetails />
      )}
    </div>
  );
};
