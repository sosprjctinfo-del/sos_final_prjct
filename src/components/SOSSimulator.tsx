import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Power, AlertTriangle, MapPin, MessageSquare, PhoneCall } from "lucide-react";

interface SOSSimulatorProps {
  onPressCountChange: (count: number) => void;
  onTriggered: () => void;
  contact: string;
}

const SOSSimulator = ({ onPressCountChange, onTriggered, contact }: SOSSimulatorProps) => {
  const [pressCount, setPressCount] = useState(0);
  const [triggered, setTriggered] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const lastPressRef = useRef(0);
  const countRef = useRef(0);

  const addLog = useCallback((msg: string) => {
    const time = new Date().toLocaleTimeString("en-US", { hour12: false });
    setLog((prev) => [`[${time}] ${msg}`, ...prev].slice(0, 20));
  }, []);

  const handlePress = useCallback(() => {
    if (triggered) return;

    const now = Date.now();
    const delta = now - lastPressRef.current;

    if (delta < 3000) {
      countRef.current += 1;
    } else {
      countRef.current = 1;
    }
    lastPressRef.current = now;

    const count = countRef.current;
    setPressCount(count);
    onPressCountChange(count);
    addLog(`SCREEN_OFF detected — Press ${count}/5 (Δ ${delta < 10000 ? delta + "ms" : "reset"})`);

    if (count >= 5) {
      setTriggered(true);
      addLog("⚠ TRIGGER_SOS intent fired");
      addLog(`📍 Location: 40.7128° N, 74.0060° W`);
      addLog(`📨 SMS sent to ${contact || "(no contact)"}`);
      addLog(`📞 Calling ${contact || "(no contact)"}...`);
      onTriggered();

      setTimeout(() => {
        setTriggered(false);
        countRef.current = 0;
        setPressCount(0);
        onPressCountChange(0);
        addLog("System reset — monitoring resumed");
      }, 5000);
    }
  }, [triggered, onPressCountChange, onTriggered, addLog, contact]);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-8 transition-all duration-500 ${
        triggered
          ? "border-emergency/50 bg-card shadow-[var(--shadow-emergency)]"
          : "border-border bg-card shadow-[var(--shadow-card)]"
      }`}
    >
      {/* Emergency background pulse */}
      <AnimatePresence>
        {triggered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-emergency/10 to-transparent"
          />
        )}
      </AnimatePresence>

      <div className="relative flex flex-col items-center gap-8 sm:flex-row sm:gap-12">
        {/* Left: Button area */}
        <div className="flex flex-col items-center gap-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            SOS Trigger
          </p>

          {/* Power button */}
          <div className="relative">
            {/* Outer rings */}
            {triggered && (
              <>
                <div className="absolute inset-0 -m-4 rounded-full border border-emergency/20 animate-pulse-ring" />
                <div className="absolute inset-0 -m-8 rounded-full border border-emergency/10 animate-pulse-ring [animation-delay:0.5s]" />
              </>
            )}
            <button
              onClick={handlePress}
              disabled={triggered}
              className={`group relative flex h-24 w-24 items-center justify-center rounded-full transition-all duration-300 active:scale-90 ${
                triggered
                  ? "bg-emergency text-emergency-foreground shadow-[var(--shadow-emergency)]"
                  : "border-2 border-border bg-secondary text-muted-foreground hover:border-primary hover:text-primary hover:shadow-[var(--shadow-glow)]"
              }`}
            >
              <Power className="h-9 w-9" />
            </button>
          </div>

          {/* Progress dots */}
          <div className="flex gap-2.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  scale: i < pressCount ? 1.2 : 1,
                  backgroundColor:
                    i < pressCount
                      ? pressCount >= 5
                        ? "hsl(0 84% 50%)"
                        : "hsl(160 84% 39%)"
                      : "hsl(220 16% 16%)",
                }}
                className="h-3 w-3 rounded-full"
              />
            ))}
          </div>

          <p className="text-xs text-muted-foreground">
            Press <span className="font-semibold text-foreground">5 times</span> rapidly
          </p>
        </div>

        {/* Right: Status + Log */}
        <div className="flex-1 w-full">
          <AnimatePresence>
            {triggered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-6"
              >
                <div className="flex items-center gap-3 rounded-xl bg-emergency/10 border border-emergency/20 px-5 py-3">
                  <AlertTriangle className="h-5 w-5 text-emergency" />
                  <span className="text-sm font-bold text-emergency tracking-wide">
                    SOS TRIGGERED
                  </span>
                </div>
                <div className="mt-3 space-y-2">
                  {[
                    { icon: MapPin, label: "GPS location acquired" },
                    { icon: MessageSquare, label: "SMS sent with location link" },
                    { icon: PhoneCall, label: "Emergency call initiated" },
                  ].map(({ icon: Icon, label }, i) => (
                    <motion.div
                      key={label}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.15 }}
                      className="flex items-center gap-2.5 text-sm text-primary"
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Event log */}
          {log.length > 0 && (
            <div className="max-h-52 overflow-y-auto rounded-xl bg-secondary/50 border border-border p-4">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Event Log
              </p>
              {log.map((entry, i) => (
                <p
                  key={i}
                  className={`font-mono text-[11px] leading-relaxed ${
                    i === 0 ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {entry}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SOSSimulator;
