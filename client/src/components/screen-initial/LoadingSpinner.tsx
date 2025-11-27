export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="h-16 w-16 animate-spin rounded-full border-4 border-gray-700 border-t-blue-400" />
      <p className="text-gray-400 text-sm">시스템을 부팅하고 있습니다...</p>
    </div>
  );
}
