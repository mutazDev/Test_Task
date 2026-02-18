interface BulkActionsBarProps {
  selectedCount: number;
  onEnable: () => void;
  onDisable: () => void;
  onClear: () => void;
  loading?: boolean;
}

export default function BulkActionsBar({
  selectedCount,
  onEnable,
  onDisable,
  onClear,
  loading = false,
}: BulkActionsBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-white border border-gray-200 shadow-xl rounded-xl px-5 py-3 flex items-center gap-4">
      <span className="text-sm font-medium text-gray-700">
        {selectedCount} selected
      </span>
      <button
        onClick={onEnable}
        disabled={loading}
        className="px-4 py-1.5 text-sm font-medium bg-green-600 hover:bg-green-700 text-white rounded-lg transition disabled:opacity-50"
      >
        Enable
      </button>
      <button
        onClick={onDisable}
        disabled={loading}
        className="px-4 py-1.5 text-sm font-medium bg-red-600 hover:bg-red-700 text-white rounded-lg transition disabled:opacity-50"
      >
        Disable
      </button>
      <button
        onClick={onClear}
        className="px-4 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition"
      >
        Clear
      </button>
    </div>
  );
}
