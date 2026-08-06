export default function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b last:border-0">
      <div className="mt-1 text-muted-foreground">{icon}</div>

      <div className="flex-1">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {label}
        </p>

        <p className="mt-1 font-semibold">{value || "-"}</p>
      </div>
    </div>
  );
}
