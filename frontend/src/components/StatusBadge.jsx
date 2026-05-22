export function StatusBadge({ status }) {
  const cls = `badge badge-${status.replace(/\s+/g, '-')}`;
  return <span className={cls}>{status}</span>;
}
