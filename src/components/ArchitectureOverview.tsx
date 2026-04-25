import { Cpu, Radio, MapPin, MessageSquare, PhoneCall, Bell, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const steps = [
  {
    icon: Cpu,
    title: "Foreground Service",
    desc: "PowerButtonService runs persistently with a notification to avoid OS kill.",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Radio,
    title: "Broadcast Receiver",
    desc: "PowerButtonReceiver listens for SCREEN_ON / SCREEN_OFF intents.",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Bell,
    title: "5-Press Detection",
    desc: "Counts presses within a 3-second window. Resets on timeout.",
    color: "text-warning",
    bg: "bg-warning/10",
  },
  {
    icon: MapPin,
    title: "GPS Location",
    desc: "Fetches last known location via LocationManager GPS provider.",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: MessageSquare,
    title: "SMS Alert",
    desc: 'Sends "SOS! I need help" with a Google Maps link to the emergency contact.',
    color: "text-emergency",
    bg: "bg-emergency/10",
  },
  {
    icon: PhoneCall,
    title: "Auto Call",
    desc: "Initiates a direct phone call to the emergency contact number.",
    color: "text-emergency",
    bg: "bg-emergency/10",
  },
];

const ArchitectureOverview = () => {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        System Architecture
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        How the 5-press SOS trigger works on Android 8–14
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map(({ icon: Icon, title, desc, color, bg }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="group relative rounded-xl border border-border/50 bg-secondary/30 p-4 transition-all hover:border-primary/30 hover:bg-secondary/60"
          >
            <div className="flex items-center gap-3">
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${bg} ${color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <span className="font-mono text-[10px] font-semibold text-muted-foreground tabular-nums">
                STEP {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-3 text-sm font-bold text-foreground">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{desc}</p>
            {i < steps.length - 1 && (
              <ArrowRight className="absolute -right-2 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-border lg:block" />
            )}
          </motion.div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
          SOS Message Format
        </p>
        <code className="mt-2 block font-mono text-sm text-foreground">
          SOS! I need help. My location:{" "}
          <span className="text-primary">
            https://maps.google.com/?q=40.7128,74.0060
          </span>
        </code>
      </div>
    </div>
  );
};

export default ArchitectureOverview;
