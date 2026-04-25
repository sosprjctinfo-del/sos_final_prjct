import { useState } from "react";
import { Phone, Save, Check } from "lucide-react";

interface ContactConfigProps {
  contact: string;
  onSave: (contact: string) => void;
}

const ContactConfig = ({ contact, onSave }: ContactConfigProps) => {
  const [value, setValue] = useState(contact);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave(value);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emergency/10 text-emergency">
          <Phone className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Emergency Contact
          </p>
          <p className="text-xs text-muted-foreground">
            Receives the SOS alert and automatic call
          </p>
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <div className="relative flex-1">
          <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="tel"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="+1 (555) 000-0000"
            className="h-11 w-full rounded-xl border border-input bg-secondary pl-11 pr-4 text-sm font-mono tabular-nums text-foreground outline-none ring-ring transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <button
          onClick={handleSave}
          className={`flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all ${
            saved
              ? "bg-primary text-primary-foreground shadow-[var(--shadow-glow)]"
              : "bg-secondary text-foreground hover:bg-primary hover:text-primary-foreground hover:shadow-[var(--shadow-glow)]"
          }`}
        >
          {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          {saved ? "Saved" : "Save"}
        </button>
      </div>
    </div>
  );
};

export default ContactConfig;
