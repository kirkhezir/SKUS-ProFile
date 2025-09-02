import React from 'react';
import { FieldValues, UseFormReturn } from 'react-hook-form';
import { useToastHelpers } from './useToast';

export interface UseAutoSaveOptions<TFormValues extends FieldValues> {
  onSave: (data: TFormValues) => Promise<void>;
  delay?: number;
  enabled?: boolean;
  saveOnValid?: boolean;
  showToasts?: boolean;
}

export interface AutoSaveState {
  isSaving: boolean;
  lastSaved: Date | null;
  saveCount: number;
  hasUnsavedChanges: boolean;
}

/**
 * Hook for auto-saving form data with configurable delay and validation
 */
export const useAutoSave = <TFormValues extends FieldValues>(
  form: UseFormReturn<TFormValues>,
  options: UseAutoSaveOptions<TFormValues>
): AutoSaveState => {
  const {
    onSave,
    delay = 2000,
    enabled = true,
    saveOnValid = true,
    showToasts = true,
  } = options;

  const { showSuccess, showError } = useToastHelpers();
  const [isSaving, setIsSaving] = React.useState(false);
  const [lastSaved, setLastSaved] = React.useState<Date | null>(null);
  const [saveCount, setSaveCount] = React.useState(0);

  const {
    watch,
    formState: { isDirty, isValid, errors },
  } = form;

  const watchedData = watch();
  const hasUnsavedChanges = isDirty && enabled;

  // Auto-save effect
  React.useEffect(() => {
    if (!enabled || !isDirty) return;
    if (saveOnValid && (!isValid || Object.keys(errors).length > 0)) return;

    const timeoutId = setTimeout(async () => {
      setIsSaving(true);

      try {
        await onSave(watchedData as TFormValues);
        setLastSaved(new Date());
        setSaveCount(prev => prev + 1);

        if (showToasts) {
          showSuccess('Changes saved automatically');
        }
      } catch (error) {
        if (showToasts) {
          showError('Auto-save failed. Please save manually.');
        }
        console.error('Auto-save error:', error);
      } finally {
        setIsSaving(false);
      }
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [
    watchedData,
    enabled,
    isDirty,
    isValid,
    errors,
    saveOnValid,
    delay,
    onSave,
    showToasts,
    showSuccess,
    showError,
  ]);

  return {
    isSaving,
    lastSaved,
    saveCount,
    hasUnsavedChanges,
  };
};

/**
 * Hook for manual save operations with loading states
 */
export const useFormSave = <TFormValues extends FieldValues>(
  onSave: (data: TFormValues) => Promise<void>,
  options?: {
    showToasts?: boolean;
    resetFormOnSave?: boolean;
  }
) => {
  const { showSuccess, showError } = useToastHelpers();
  const [isSaving, setIsSaving] = React.useState(false);
  const [lastSaved, setLastSaved] = React.useState<Date | null>(null);

  const { showToasts = true, resetFormOnSave = false } = options || {};

  const saveForm = React.useCallback(
    async (data: TFormValues, form?: UseFormReturn<TFormValues>) => {
      setIsSaving(true);

      try {
        await onSave(data);
        setLastSaved(new Date());

        if (resetFormOnSave && form) {
          form.reset();
        }

        if (showToasts) {
          showSuccess('Saved successfully!');
        }

        return { success: true };
      } catch (error) {
        if (showToasts) {
          showError('Save failed. Please try again.');
        }
        console.error('Save error:', error);
        return { success: false, error };
      } finally {
        setIsSaving(false);
      }
    },
    [onSave, resetFormOnSave, showToasts, showSuccess, showError]
  );

  return {
    saveForm,
    isSaving,
    lastSaved,
  };
};

/**
 * Hook for form draft management with local storage
 */
export const useFormDraft = <TFormValues extends FieldValues>(
  formId: string,
  form: UseFormReturn<TFormValues>,
  options?: {
    autoDraft?: boolean;
    draftDelay?: number;
    clearOnSubmit?: boolean;
  }
) => {
  const { autoDraft = true, draftDelay = 5000 } = options || {};

  const { watch, reset } = form;
  const watchedData = watch();

  const [hasDraft, setHasDraft] = React.useState(false);
  const draftKey = `form-draft-${formId}`;

  // Load draft on mount
  React.useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(draftKey);
      if (savedDraft) {
        const draftData = JSON.parse(savedDraft);
        setHasDraft(true);
        return draftData;
      }
    } catch (error) {
      console.error('Error loading draft:', error);
    }
    return null;
  }, [draftKey]);

  // Auto-save draft
  React.useEffect(() => {
    if (!autoDraft) return;

    const timeoutId = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(watchedData));
        setHasDraft(true);
      } catch (error) {
        console.error('Error saving draft:', error);
      }
    }, draftDelay);

    return () => clearTimeout(timeoutId);
  }, [watchedData, autoDraft, draftDelay, draftKey]);

  const loadDraft = React.useCallback(() => {
    try {
      const savedDraft = localStorage.getItem(draftKey);
      if (savedDraft) {
        const draftData = JSON.parse(savedDraft);
        reset(draftData);
        return true;
      }
    } catch (error) {
      console.error('Error loading draft:', error);
    }
    return false;
  }, [draftKey, reset]);

  const clearDraft = React.useCallback(() => {
    try {
      localStorage.removeItem(draftKey);
      setHasDraft(false);
    } catch (error) {
      console.error('Error clearing draft:', error);
    }
  }, [draftKey]);

  const saveDraft = React.useCallback(() => {
    try {
      localStorage.setItem(draftKey, JSON.stringify(watchedData));
      setHasDraft(true);
    } catch (error) {
      console.error('Error saving draft:', error);
    }
  }, [draftKey, watchedData]);

  return {
    hasDraft,
    loadDraft,
    clearDraft,
    saveDraft,
  };
};

/**
 * Component to show auto-save status
 */
export interface AutoSaveStatusProps {
  autoSaveState: AutoSaveState;
  className?: string;
  showDetails?: boolean;
}

/**
 * Utility function to format relative time
 */
export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (seconds < 60) {
    return 'just now';
  } else if (minutes < 60) {
    return `${minutes}m ago`;
  } else if (hours < 24) {
    return `${hours}h ago`;
  } else {
    return date.toLocaleDateString();
  }
}
