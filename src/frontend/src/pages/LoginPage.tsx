import { Button } from "@/components/ui/button";
import { BookMarked, Download, Library, Loader2, ScanLine } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-dvh flex flex-col bg-background">
      {/* Hero section */}
      <div className="relative flex-1 overflow-hidden">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('/assets/generated/library-hero.dim_800x600.jpg')",
          }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/60 via-foreground/30 to-background" />

        {/* Hero content */}
        <div className="relative z-10 flex flex-col justify-end h-full px-6 pb-8 pt-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
                <BookMarked className="w-6 h-6 text-primary-foreground" />
              </div>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight mb-3">
              My Library
            </h1>
            <p className="text-lg text-white/80 font-sans max-w-sm leading-relaxed">
              Your personal book collection, beautifully organized.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Bottom panel */}
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="shrink-0 bg-card px-6 pt-8 pb-10 rounded-t-3xl -mt-6 relative z-10 shadow-[0_-8px_32px_rgba(0,0,0,0.08)]"
      >
        {/* Feature highlights */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { icon: ScanLine, label: "Scan ISBN", desc: "Instant lookup" },
            { icon: Library, label: "Organize", desc: "Your collection" },
            { icon: Download, label: "Export", desc: "CSV download" },
          ].map(({ icon: Icon, label, desc }) => (
            <div
              key={label}
              className="flex flex-col items-center text-center gap-1.5"
            >
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <p className="text-xs font-sans font-semibold text-foreground">
                {label}
              </p>
              <p className="text-xs font-sans text-muted-foreground leading-tight">
                {desc}
              </p>
            </div>
          ))}
        </div>

        <Button
          data-ocid="login.primary_button"
          className="w-full h-13 text-base font-sans font-semibold gap-2 rounded-xl"
          onClick={login}
          disabled={isLoggingIn}
          size="lg"
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              <BookMarked className="w-5 h-5" />
              Sign In to Continue
            </>
          )}
        </Button>

        <p className="text-xs text-center text-muted-foreground font-sans mt-4">
          Powered by Internet Identity — secure, passwordless login.
        </p>
      </motion.div>
    </div>
  );
}
