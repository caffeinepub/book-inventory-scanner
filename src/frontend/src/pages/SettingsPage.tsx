import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Principal } from "@icp-sdk/core/principal";
import {
  Check,
  ClipboardCopy,
  Link2,
  Link2Off,
  Loader2,
  Shield,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetSharedLibraryInfo,
  useLinkToLibrary,
  useRevokeSharedAccess,
  useShareLibraryWith,
  useUnlinkLibrary,
} from "../hooks/useQueries";

function parsePrincipal(text: string): Principal | null {
  try {
    return Principal.fromText(text.trim());
  } catch {
    return null;
  }
}

export default function SettingsPage() {
  const { identity } = useInternetIdentity();
  const myPrincipal = identity?.getPrincipal().toString() ?? "";
  const [copied, setCopied] = useState(false);

  const { data: sharingInfo, isLoading: sharingLoading } =
    useGetSharedLibraryInfo();
  const shareWith = useShareLibraryWith();
  const revoke = useRevokeSharedAccess();
  const link = useLinkToLibrary();
  const unlink = useUnlinkLibrary();

  const [guestInput, setGuestInput] = useState("");
  const [ownerInput, setOwnerInput] = useState("");

  const isLinked = !!sharingInfo?.linkedOwner;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(myPrincipal);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAuthorize = async () => {
    const principal = parsePrincipal(guestInput);
    if (!principal) {
      toast.error("Invalid Principal ID. Please check and try again.");
      return;
    }
    try {
      await shareWith.mutateAsync(principal);
      toast.success("Guest authorized successfully");
      setGuestInput("");
    } catch {
      toast.error("Failed to authorize guest. Please try again.");
    }
  };

  const handleRevoke = async (guest: Principal) => {
    try {
      await revoke.mutateAsync(guest);
      toast.success("Access revoked");
    } catch {
      toast.error("Failed to revoke access.");
    }
  };

  const handleJoin = async () => {
    const principal = parsePrincipal(ownerInput);
    if (!principal) {
      toast.error("Invalid Principal ID. Please check and try again.");
      return;
    }
    try {
      await link.mutateAsync(principal);
      toast.success("Joined shared library!");
      setOwnerInput("");
    } catch {
      toast.error(
        "Could not join. Make sure the owner has authorized you first.",
      );
    }
  };

  const handleUnlink = async () => {
    try {
      await unlink.mutateAsync();
      toast.success("Unlinked from shared library");
    } catch {
      toast.error("Failed to unlink.");
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-background">
      <div className="px-4 pt-5 pb-24 space-y-6 max-w-lg mx-auto w-full">
        {/* My Library ID */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="bg-card border border-border rounded-xl p-4 space-y-3"
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-primary" />
            </div>
            <h2 className="font-display text-base font-semibold text-foreground">
              My Library ID
            </h2>
          </div>
          <p className="text-xs text-muted-foreground font-sans leading-relaxed">
            Share this ID with someone to let them access your library.
          </p>
          <div className="flex gap-2">
            <div className="flex-1 bg-secondary rounded-lg px-3 py-2 font-mono text-xs text-foreground/70 break-all select-all">
              {myPrincipal || <Skeleton className="h-4 w-full" />}
            </div>
            <Button
              data-ocid="settings.copy_button"
              variant="outline"
              size="icon"
              className="shrink-0 h-9 w-9"
              onClick={handleCopy}
              title="Copy to clipboard"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-600" />
              ) : (
                <ClipboardCopy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </motion.section>

        {/* Share My Library (only when not linked as guest) */}
        {!isLinked && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.07 }}
            className="bg-card border border-border rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-3.5 h-3.5 text-primary" />
              </div>
              <h2 className="font-display text-base font-semibold text-foreground">
                Share My Library
              </h2>
            </div>
            <p className="text-xs text-muted-foreground font-sans">
              Enter a guest's Library ID to give them access to your books.
            </p>

            <div className="flex gap-2">
              <Input
                data-ocid="settings.guest_id.input"
                value={guestInput}
                onChange={(e) => setGuestInput(e.target.value)}
                placeholder="Guest's Library ID…"
                className="flex-1 font-mono text-xs h-9 bg-background"
                onKeyDown={(e) => e.key === "Enter" && handleAuthorize()}
                disabled={shareWith.isPending}
              />
              <Button
                data-ocid="settings.authorize.button"
                size="sm"
                className="shrink-0 gap-1.5 font-sans"
                onClick={handleAuthorize}
                disabled={!guestInput.trim() || shareWith.isPending}
              >
                {shareWith.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UserPlus className="w-3.5 h-3.5" />
                )}
                Authorize
              </Button>
            </div>

            {/* Authorized guests list */}
            {sharingLoading ? (
              <div
                data-ocid="settings.sharing.loading_state"
                className="space-y-2 pt-1"
              >
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-9 w-full rounded-lg" />
                ))}
              </div>
            ) : sharingInfo && sharingInfo.authorizedGuests.length > 0 ? (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-sans font-medium text-muted-foreground uppercase tracking-wide">
                  Authorized guests
                </p>
                {sharingInfo.authorizedGuests.map((guest, idx) => (
                  <div
                    key={guest.toString()}
                    data-ocid={`settings.guest.item.${idx + 1}`}
                    className="flex items-center gap-2 bg-secondary rounded-lg px-3 py-2"
                  >
                    <span className="flex-1 font-mono text-xs text-foreground/70 truncate">
                      {guest.toString()}
                    </span>
                    <Button
                      data-ocid={`settings.guest.delete_button.${idx + 1}`}
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive shrink-0"
                      onClick={() => handleRevoke(guest)}
                      disabled={revoke.isPending}
                      title="Revoke access"
                    >
                      {revoke.isPending ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <UserMinus className="w-3.5 h-3.5" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p
                data-ocid="settings.guests.empty_state"
                className="text-xs text-muted-foreground font-sans italic"
              >
                No guests authorized yet.
              </p>
            )}
          </motion.section>
        )}

        {/* Join a Shared Library */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.14 }}
          className="bg-card border border-border rounded-xl p-4 space-y-3"
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-lg bg-accent/20 flex items-center justify-center">
              <Link2 className="w-3.5 h-3.5 text-accent-foreground" />
            </div>
            <h2 className="font-display text-base font-semibold text-foreground">
              Join a Shared Library
            </h2>
          </div>

          {isLinked && sharingInfo?.linkedOwner ? (
            <div className="space-y-3">
              <div className="bg-accent/10 border border-accent/30 rounded-lg px-3 py-2.5 flex items-start gap-2">
                <Link2 className="w-4 h-4 text-accent-foreground mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs font-sans font-medium text-foreground">
                    Viewing shared library
                  </p>
                  <p className="text-xs font-mono text-muted-foreground break-all">
                    {sharingInfo.linkedOwner.toString()}
                  </p>
                </div>
              </div>
              <Button
                data-ocid="settings.unlink.button"
                variant="outline"
                size="sm"
                className="w-full gap-2 font-sans text-destructive border-destructive/30 hover:bg-destructive/5"
                onClick={handleUnlink}
                disabled={unlink.isPending}
              >
                {unlink.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Link2Off className="w-3.5 h-3.5" />
                )}
                Unlink from this library
              </Button>
            </div>
          ) : (
            <>
              <p className="text-xs text-muted-foreground font-sans">
                Enter the Library ID of the person whose library you want to
                access. They must authorize you first.
              </p>
              <div className="flex gap-2">
                <Input
                  data-ocid="settings.owner_id.input"
                  value={ownerInput}
                  onChange={(e) => setOwnerInput(e.target.value)}
                  placeholder="Owner's Library ID…"
                  className="flex-1 font-mono text-xs h-9 bg-background"
                  onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                  disabled={link.isPending}
                />
                <Button
                  data-ocid="settings.join.button"
                  size="sm"
                  variant="secondary"
                  className="shrink-0 gap-1.5 font-sans"
                  onClick={handleJoin}
                  disabled={!ownerInput.trim() || link.isPending}
                >
                  {link.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Link2 className="w-3.5 h-3.5" />
                  )}
                  Join
                </Button>
              </div>
            </>
          )}
        </motion.section>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground font-sans pt-2">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            Built with ♥ using caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
