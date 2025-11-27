import { Power } from 'lucide-react';

interface BootButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export default function BootButton({ onClick, disabled = false }: BootButtonProps) {
  return (
    <button
      type="button"
      className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-500 transition-all hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
      onClick={onClick}
      disabled={disabled}
      aria-busy={disabled}
      aria-label="시스템 부팅"
      title="시스템 부팅"
    >
      <Power className="h-10 w-10 text-white" />
    </button>
  );
}
