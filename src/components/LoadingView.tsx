import { QuoteDisplay } from './QuoteDisplay';

export function LoadingView() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="flex flex-col items-center gap-4">
        <div className="w-2 h-2 bg-bone rounded-full animate-pulse" />
        <QuoteDisplay />
      </div>
    </div>
  );
}
