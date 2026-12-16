/** Shown when the settings PUT answers 503 storage_not_set_up (migration 0017 not applied). */
export function StorageBanner({ show, message }: { show: boolean; message: string }) {
  if (!show) return null;
  return (
    <p className="onb-problems" role="alert">
      {message}
    </p>
  );
}
