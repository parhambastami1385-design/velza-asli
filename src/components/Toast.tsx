import { useVelza } from '../context/VelzaContext';

export function Toast() {
  const { toast } = useVelza();
  if (!toast.visible) return null;

  return (
    <div
      role="status"
      className="fixed bottom-6 left-6 z-50 bg-surface-container-highest border border-primary text-on-surface px-gutter-lg py-3 rounded-lg flex items-center gap-gutter-sm shadow-xl max-w-[calc(100vw-3rem)]"
    >
      <span className="material-symbols-outlined text-primary text-title-md shrink-0" aria-hidden="true">
        check_circle
      </span>
      <span className="font-label text-label-lg">{toast.message}</span>
    </div>
  );
}
