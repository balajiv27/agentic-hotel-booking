export default function TypingIndicator({ toolName }: { toolName?: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm shrink-0">
        ✨
      </div>
      <div className="bg-white rounded-2xl rounded-tl-sm border border-gray-200 px-4 py-3">
        {toolName ? (
          <div className="flex items-center gap-2 text-sm text-blue-600">
            <span className="animate-spin text-base">⚙️</span>
            <span>Using <strong>{toolName.replace(/_/g, ' ')}</strong>…</span>
          </div>
        ) : (
          <div className="flex gap-1 items-center h-5">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>
    </div>
  );
}
