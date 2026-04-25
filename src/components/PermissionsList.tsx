import { Check, Lock } from "lucide-react";

const permissions = [
  { name: "SEND_SMS", purpose: "Send SOS text message" },
  { name: "CALL_PHONE", purpose: "Auto-dial emergency contact" },
  { name: "ACCESS_FINE_LOCATION", purpose: "GPS coordinates for SOS" },
  { name: "ACCESS_COARSE_LOCATION", purpose: "Fallback location" },
  { name: "FOREGROUND_SERVICE", purpose: "Keep service alive" },
  { name: "FOREGROUND_SERVICE_LOCATION", purpose: "Android 14+ requirement" },
];

const PermissionsList = () => {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/10 text-warning">
          <Lock className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Required Permissions
          </p>
          <p className="text-xs text-muted-foreground">
            Android manifest permissions for SOS
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-1.5 sm:grid-cols-2">
        {permissions.map(({ name, purpose }) => (
          <div
            key={name}
            className="flex items-center gap-3 rounded-xl bg-secondary/50 px-3.5 py-2.5 transition-colors hover:bg-secondary"
          >
            <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Check className="h-3 w-3" />
            </div>
            <div className="min-w-0">
              <code className="font-mono text-[10px] font-semibold text-foreground">{name}</code>
              <p className="text-[10px] text-muted-foreground truncate">{purpose}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PermissionsList;
