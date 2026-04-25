import { Shield, ShieldCheck, Activity, MapPin, Clock } from "lucide-react";

interface StatusCardProps {
  isArmed: boolean;
  pressCount: number;
  lastSync: string;
  latitude: string;
  longitude: string;
}

const StatusCard = ({ isArmed, pressCount, lastSync, latitude, longitude }: StatusCardProps) => {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-6 transition-all duration-500 ${
        isArmed
          ? "border-primary/30 bg-card shadow-[var(--shadow-status)]"
          : "border-border bg-card shadow-[var(--shadow-card)]"
      }`}
    >
      {/* Scan line effect */}
      {isArmed && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent animate-scan" />
        </div>
      )}

      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
            isArmed ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
          }`}
        >
          {isArmed ? <ShieldCheck className="h-5 w-5" /> : <Shield className="h-5 w-5" />}
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            System Status
          </p>
          <h2
            className={`text-lg font-bold tracking-tight ${
              isArmed ? "text-primary" : "text-muted-foreground"
            }`}
          >
            {isArmed ? "Armed & Active" : "Standby"}
          </h2>
        </div>
      </div>

      <div className="mt-6 space-y-1">
        {[
          { icon: Activity, label: "Press Count", value: `${pressCount} / 5`, highlight: pressCount > 0 },
          { icon: Clock, label: "Last Sync", value: lastSync },
          { icon: MapPin, label: "Latitude", value: `${latitude}° N` },
          { icon: MapPin, label: "Longitude", value: `${longitude}° W` },
        ].map(({ icon: Icon, label, value, highlight }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-secondary"
          >
            <Icon className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">{label}</span>
            <span
              className={`ml-auto font-mono text-xs font-semibold tabular-nums ${
                highlight ? "text-primary" : "text-foreground"
              }`}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatusCard;
