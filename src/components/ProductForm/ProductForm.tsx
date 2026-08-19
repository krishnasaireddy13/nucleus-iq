import React from 'react';
import { MultiTabForm, createBlankPayload } from '../Audit/MultiTabForm';
import { FSSAILabelAuditPayload } from '../../types/fssaiAudit';

interface ProductFormWrapperProps {
  payload?: FSSAILabelAuditPayload;
  onChange?: (updated: FSSAILabelAuditPayload) => void;
  onRunAudit?: (payload: FSSAILabelAuditPayload) => void;
}

export const ProductForm: React.FC<ProductFormWrapperProps> = ({
  payload,
  onChange,
  onRunAudit,
}) => {
  const [internalPayload, setInternalPayload] = React.useState<FSSAILabelAuditPayload>(
    payload || createBlankPayload()
  );

  const handleChange = (updated: FSSAILabelAuditPayload) => {
    setInternalPayload(updated);
    if (onChange) onChange(updated);
  };

  const handleRunAudit = (p: FSSAILabelAuditPayload) => {
    if (onRunAudit) {
      onRunAudit(p);
    } else {
      window.location.hash = '#/dashboard';
    }
  };

  return (
    <MultiTabForm
      payload={payload || internalPayload}
      onChange={handleChange}
      onRunAudit={handleRunAudit}
    />
  );
};
