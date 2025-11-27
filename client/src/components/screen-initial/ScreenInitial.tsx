import BootButton from './BootButton';
import LoadingSpinner from './LoadingSpinner';

interface ScreenInitialProps {
  isBooting: boolean;
  error?: string | null;
  onClickBootButton: () => void;
}

export default function ScreenInitial({ isBooting, error, onClickBootButton }: ScreenInitialProps) {
  const content = isBooting ? (
    <LoadingSpinner />
  ) : (
    <div className="flex flex-col items-center gap-4">
      <BootButton onClick={onClickBootButton} disabled={isBooting} />
      {error ? (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 via-zinc-900 to-black">
      {content}
    </div>
  );
}
