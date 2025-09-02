import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  FormField,
  FormSelect,
  FormTextarea,
  FormWrapper,
  AutoSaveStatus,
  DraftIndicator,
} from '../../components/ui';
import { useAutoSave, useFormDraft, useFormSave } from '../../hooks';

// Example form schema using Zod
const memberSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  membershipType: z.enum(['regular', 'premium', 'lifetime']),
  notes: z.string().optional(),
  isActive: z.boolean().default(true),
});

type MemberFormData = z.infer<typeof memberSchema>;

const membershipOptions = [
  { value: 'regular', label: 'Regular Member' },
  { value: 'premium', label: 'Premium Member' },
  { value: 'lifetime', label: 'Lifetime Member' },
];

export const ExampleMemberForm: React.FC = () => {
  const form = useForm<MemberFormData>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      membershipType: 'regular' as const,
      notes: '',
      isActive: true,
    },
    mode: 'onChange',
  });

  // Mock save function
  const handleSave = async (data: MemberFormData) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Saving member data:', data);

    // Simulate potential error for demo
    if (Math.random() > 0.8) {
      throw new Error('Save failed');
    }
  };

  // Auto-save functionality
  const autoSaveState = useAutoSave(form, {
    onSave: handleSave,
    delay: 3000,
    enabled: true,
    saveOnValid: true,
    showToasts: true,
  });

  // Draft management
  const { hasDraft, loadDraft, clearDraft } = useFormDraft(
    'member-form',
    form,
    {
      autoDraft: true,
      draftDelay: 5000,
    }
  );

  // Manual save
  const { saveForm, isSaving } = useFormSave(handleSave, {
    showToasts: true,
    resetFormOnSave: false,
  });

  const handleSubmit = async (data: MemberFormData) => {
    const result = await saveForm(data, form);
    if (result.success) {
      clearDraft();
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Member Registration
        </h1>
        <p className="text-gray-600">
          Enhanced form with auto-save and validation
        </p>
      </div>

      {/* Draft indicator */}
      {hasDraft && (
        <DraftIndicator
          hasDraft={hasDraft}
          onLoadDraft={loadDraft}
          onClearDraft={clearDraft}
        />
      )}

      {/* Auto-save status */}
      <AutoSaveStatus
        autoSaveState={autoSaveState}
        showDetails
        className="text-center"
      />

      <FormWrapper
        onSubmit={handleSubmit}
        isLoading={isSaving}
        submitButtonText="Register Member"
        showResetButton
        resetButtonText="Clear Form"
        loadingText="Saving member..."
        validation="onChange"
        className="bg-white p-6 rounded-lg shadow-sm border"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* First Name */}
          <FormField
            name="firstName"
            control={form.control}
            label="First Name"
            required
          />

          {/* Last Name */}
          <FormField
            name="lastName"
            control={form.control}
            label="Last Name"
            required
          />
        </div>

        {/* Email */}
        <FormField
          name="email"
          control={form.control}
          label="Email Address"
          type="email"
          required
        />

        {/* Phone */}
        <FormField
          name="phone"
          control={form.control}
          label="Phone Number"
          type="tel"
          placeholder="(555) 123-4567"
        />

        {/* Membership Type */}
        <FormSelect
          name="membershipType"
          control={form.control}
          label="Membership Type"
          options={membershipOptions}
          required
        />

        {/* Notes */}
        <FormTextarea
          name="notes"
          control={form.control}
          label="Additional Notes"
          placeholder="Any additional information about the member..."
          rows={3}
        />

        {/* Active Status */}
        <Controller
          name="isActive"
          control={form.control}
          render={({ field }) => (
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={field.value}
                onChange={field.onChange}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">
                Active Member
              </span>
            </label>
          )}
        />
      </FormWrapper>

      {/* Form state debug info (development only) */}
      {import.meta.env?.DEV && (
        <div className="p-4 bg-gray-100 rounded-lg">
          <h3 className="font-semibold mb-2">Form State (Debug)</h3>
          <pre className="text-xs overflow-auto">
            {JSON.stringify(
              {
                values: form.watch(),
                errors: form.formState.errors,
                isDirty: form.formState.isDirty,
                isValid: form.formState.isValid,
                autoSave: {
                  isSaving: autoSaveState.isSaving,
                  lastSaved: autoSaveState.lastSaved,
                  hasUnsavedChanges: autoSaveState.hasUnsavedChanges,
                },
                draft: { hasDraft },
              },
              null,
              2
            )}
          </pre>
        </div>
      )}
    </div>
  );
};

export default ExampleMemberForm;
