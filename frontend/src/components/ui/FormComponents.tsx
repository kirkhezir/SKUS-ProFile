import React from 'react';
import { useForm, SubmitHandler, FieldValues } from 'react-hook-form';
import { cn } from '../../utils';
import { LoadingSpinner, ProgressIndicator } from './Progress';
import { useToastHelpers } from '../../hooks/useToast';

export interface FormWrapperProps<TFormValues extends FieldValues> {
  onSubmit: SubmitHandler<TFormValues>;
  children: React.ReactNode;
  className?: string;
  isLoading?: boolean;
  loadingText?: string;
  submitButtonText?: string;
  resetButtonText?: string;
  showResetButton?: boolean;
  progress?: number; // 0-100 for progress indicator
  showProgress?: boolean;
  disabled?: boolean;
  validation?: 'onSubmit' | 'onChange' | 'onBlur';
  autoSave?: boolean;
  autoSaveDelay?: number;
}

/**
 * Enhanced Form Wrapper with loading states and progress feedback
 */
export const FormWrapper = <TFormValues extends FieldValues>({
  onSubmit,
  children,
  className,
  isLoading = false,
  loadingText = 'Submitting...',
  submitButtonText = 'Submit',
  resetButtonText = 'Reset',
  showResetButton = false,
  progress,
  showProgress = false,
  disabled = false,
  validation = 'onSubmit',
  autoSave = false,
  autoSaveDelay = 2000,
}: FormWrapperProps<TFormValues>) => {
  const { showError } = useToastHelpers();

  const methods = useForm<TFormValues>({
    mode: validation,
  });

  const {
    handleSubmit,
    reset,
    formState: { isSubmitting, isDirty, isValid },
    watch,
  } = methods;

  // Auto-save functionality
  const watchedData = watch();

  React.useEffect(() => {
    if (!autoSave || !isDirty) return;

    const timeoutId = setTimeout(async () => {
      if (isValid) {
        try {
          const formData = watchedData as TFormValues;
          await onSubmit(formData);
        } catch {
          showError('Auto-save failed');
        }
      }
    }, autoSaveDelay);

    return () => clearTimeout(timeoutId);
  }, [
    watchedData,
    autoSave,
    autoSaveDelay,
    isDirty,
    isValid,
    onSubmit,
    showError,
  ]);

  const handleFormSubmit: SubmitHandler<TFormValues> = async data => {
    try {
      await onSubmit(data);
    } catch {
      showError('Form submission failed. Please try again.');
    }
  };

  const isFormDisabled = disabled || isLoading || isSubmitting;

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className={cn('space-y-6', className)}
      noValidate
    >
      {showProgress && progress !== undefined && (
        <ProgressIndicator
          value={progress}
          showLabel
          label="Form Progress"
          className="mb-4"
        />
      )}

      <fieldset disabled={isFormDisabled} className="space-y-4">
        {children}
      </fieldset>

      {(isLoading || isSubmitting) && (
        <div className="flex items-center justify-center py-4">
          <LoadingSpinner size="sm" className="mr-2" />
          <span className="text-sm text-gray-600">{loadingText}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        <button
          type="submit"
          disabled={isFormDisabled}
          className={cn(
            'flex-1 sm:flex-none px-6 py-2 bg-blue-600 text-white rounded-md font-medium',
            'hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
            'disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed',
            'transition-colors duration-200'
          )}
        >
          {(isLoading || isSubmitting) && (
            <LoadingSpinner size="xs" variant="white" className="mr-2" />
          )}
          {submitButtonText}
        </button>

        {showResetButton && (
          <button
            type="button"
            onClick={() => reset()}
            disabled={isFormDisabled || !isDirty}
            className={cn(
              'flex-1 sm:flex-none px-6 py-2 bg-gray-100 text-gray-700 rounded-md font-medium',
              'hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2',
              'disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed',
              'transition-colors duration-200'
            )}
          >
            {resetButtonText}
          </button>
        )}
      </div>

      {autoSave && isDirty && (
        <div className="text-xs text-gray-500 text-center">
          <span className="inline-flex items-center">
            <div className="w-2 h-2 bg-yellow-400 rounded-full mr-1 animate-pulse" />
            Changes will be auto-saved in {autoSaveDelay / 1000} seconds
          </span>
        </div>
      )}
    </form>
  );
};

export interface QuickFormProps<TFormValues extends FieldValues> {
  fields: React.ReactNode;
  onSubmit: SubmitHandler<TFormValues>;
  title?: string;
  description?: string;
  submitText?: string;
  isLoading?: boolean;
  className?: string;
}

/**
 * Quick Form Component for simple forms with minimal setup
 */
export const QuickForm = <TFormValues extends FieldValues>({
  fields,
  onSubmit,
  title,
  description,
  submitText = 'Submit',
  isLoading = false,
  className,
}: QuickFormProps<TFormValues>) => {
  return (
    <div
      className={cn(
        'max-w-md mx-auto bg-white p-6 rounded-lg shadow-sm border',
        className
      )}
    >
      {title && (
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          {description && (
            <p className="mt-1 text-sm text-gray-600">{description}</p>
          )}
        </div>
      )}

      <FormWrapper
        onSubmit={onSubmit}
        isLoading={isLoading}
        submitButtonText={submitText}
        showResetButton
        validation="onChange"
      >
        {fields}
      </FormWrapper>
    </div>
  );
};

export interface MultiStepFormProps<TFormValues extends FieldValues> {
  steps: Array<{
    title: string;
    description?: string;
    fields: React.ReactNode;
    validation?: object;
  }>;
  onSubmit: SubmitHandler<TFormValues>;
  onStepChange?: (step: number) => void;
  className?: string;
  isLoading?: boolean;
}

/**
 * Multi-Step Form Component with progress tracking
 */
export const MultiStepForm = <TFormValues extends FieldValues>({
  steps,
  onSubmit,
  onStepChange,
  className,
  isLoading = false,
}: MultiStepFormProps<TFormValues>) => {
  const [currentStep, setCurrentStep] = React.useState(0);
  const progress = ((currentStep + 1) / steps.length) * 100;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      onStepChange?.(nextStep);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      onStepChange?.(prevStep);
    }
  };

  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;
  const currentStepData = steps[currentStep];

  return (
    <div
      className={cn(
        'max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-sm border',
        className
      )}
    >
      {/* Progress Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-semibold text-gray-900">
            {currentStepData.title}
          </h2>
          <span className="text-sm text-gray-500">
            Step {currentStep + 1} of {steps.length}
          </span>
        </div>

        {currentStepData.description && (
          <p className="text-sm text-gray-600 mb-4">
            {currentStepData.description}
          </p>
        )}

        <ProgressIndicator
          value={progress}
          showLabel
          label={`Progress: ${Math.round(progress)}%`}
        />
      </div>

      {/* Form Content */}
      <FormWrapper
        onSubmit={onSubmit}
        isLoading={isLoading}
        submitButtonText={isLastStep ? 'Complete' : 'Next'}
        showProgress={false}
        validation="onChange"
        className="space-y-6"
      >
        {currentStepData.fields}

        {/* Step Navigation */}
        <div className="flex justify-between pt-4">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={isFirstStep || isLoading}
            className={cn(
              'px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md',
              'hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2',
              'disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed'
            )}
          >
            Previous
          </button>

          {!isLastStep && (
            <button
              type="button"
              onClick={handleNext}
              disabled={isLoading}
              className={cn(
                'px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md',
                'hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                'disabled:bg-gray-300 disabled:cursor-not-allowed'
              )}
            >
              Next
            </button>
          )}
        </div>
      </FormWrapper>
    </div>
  );
};
