
import React from 'react';
import { UseFormReturn } from "react-hook-form";
import { DealFormData, DealStageField, StatusField } from './FormFields';

interface DealStageStatusProps {
  form: UseFormReturn<DealFormData>;
}

const DealStageStatus: React.FC<DealStageStatusProps> = ({ form }) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      <DealStageField form={form} />
      <StatusField form={form} />
    </div>
  );
};

export default DealStageStatus;
