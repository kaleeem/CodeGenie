import { Check, Loader2 } from "lucide-react";

interface LoadingStepProps {
  currentStep: number;
  step: number;
  label: string;
}

const LoadingStep: React.FC<LoadingStepProps> = ({
  currentStep,
  step,
  label,
}) => (
  <div className="flex items-center gap-3 py-2">
    <div
      className={`grid size-6 shrink-0 place-items-center rounded-full border ${
        currentStep === step
          ? "border-[var(--brand)] bg-[var(--brand)]/15 text-[var(--brand)]"
          : currentStep > step
          ? "border-[var(--status-ready)] bg-[var(--status-ready)]/15 text-[var(--status-ready)]"
          : "border-[var(--line)] bg-[var(--raised)] text-[var(--muted-ink)]"
      }`}
    >
      {currentStep > step ? (
        <Check className="h-3.5 w-3.5" />
      ) : currentStep === step ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <span className="size-1.5 rounded-full bg-current opacity-50" />
      )}
    </div>
    <span
      className={`text-sm ${
        currentStep === step
          ? "font-medium text-[var(--ink)]"
          : currentStep > step
          ? "text-[var(--status-ready)]"
          : "text-[var(--muted-ink)]"
      }`}
    >
      {label}
    </span>
  </div>
);

export default LoadingStep;
