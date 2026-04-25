import { useState } from "react";
import { motion } from "framer-motion";
import { Shield, Radio } from "lucide-react";
import StatusCard from "@/components/StatusCard";
import ContactConfig from "@/components/ContactConfig";
import SOSSimulator from "@/components/SOSSimulator";
import ArchitectureOverview from "@/components/ArchitectureOverview";
import PermissionsList from "@/components/PermissionsList";

const Index = () => {
  const [contact, setContact] = useState("+1 (555) 911-0000");
  const [isArmed, setIsArmed] = useState(true);
  const [pressCount, setPressCount] = useState(0);

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-80 w-[600px] -translate-x-1/2 rounded-full bg-primary/[0.06] blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-border/50 bg-card/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-5 sm:px-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[var(--shadow-glow)]"
          >
            <Shield className="h-5 w-5" />
          </motion.div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-foreground">
              Emergency Alert System
            </h1>
            <p className="text-xs text-muted-foreground">
              Mobile Based Emergency Alert System
            </p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1.5">
              <div className="relative">
                <div className={`h-2 w-2 rounded-full ${isArmed ? "bg-primary" : "bg-muted-foreground"}`} />
                {isArmed && (
                  <div className="absolute inset-0 h-2 w-2 rounded-full bg-primary animate-pulse-ring" />
                )}
              </div>
              <span className="text-xs font-medium text-foreground">
                {isArmed ? "Protected" : "Standby"}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        {/* Hero SOS section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <SOSSimulator
            onPressCountChange={setPressCount}
            onTriggered={() => {}}
            contact={contact}
          />
        </motion.div>

        {/* Status + Contact row */}
        <div className="grid gap-6 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1"
          >
            <StatusCard
              isArmed={isArmed}
              pressCount={pressCount}
              lastSync={new Date().toLocaleTimeString("en-US", { hour12: false })}
              latitude="40.7128"
              longitude="74.0060"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6 lg:col-span-2"
          >
            <ContactConfig contact={contact} onSave={setContact} />
            <PermissionsList />
          </motion.div>
        </div>

        {/* Architecture */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <ArchitectureOverview />
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/50 bg-card/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <p className="text-xs text-muted-foreground">
            Mobile Based Emergency Alert System
          </p>
          <p className="text-xs text-muted-foreground">
            Android 8–14
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
