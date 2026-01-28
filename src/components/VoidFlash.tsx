interface VoidFlashProps {
  active: boolean;
}

export function VoidFlash({ active }: VoidFlashProps) {
  if (!active) return null;

  return (
    <div className="fixed inset-0 z-50 void-flash pointer-events-none" />
  );
}
