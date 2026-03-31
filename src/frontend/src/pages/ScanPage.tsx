import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CameraOff, Loader2, QrCode, ScanLine } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Book } from "../backend";
import { useCamera } from "../camera/useCamera";
import ScanResultSheet from "../components/ScanResultSheet";
import { useActor } from "../hooks/useActor";
import { useGetBooks } from "../hooks/useQueries";
import { useAddBook } from "../hooks/useQueries";
import { parseOpenLibraryResponse } from "../utils/openLibrary";

type ScanStatus = "idle" | "scanning" | "found" | "looking-up" | "error";

export default function ScanPage() {
  const {
    videoRef,
    canvasRef,
    isActive,
    isLoading,
    error,
    startCamera,
    stopCamera,
  } = useCamera({ facingMode: "environment" });
  const { actor } = useActor();
  const { data: books = [] } = useGetBooks();
  const addBook = useAddBook();

  const [scanStatus, setScanStatus] = useState<ScanStatus>("idle");
  const [scannedIsbn, setScannedIsbn] = useState("");
  const [scannedBook, setScannedBook] = useState<Book | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [showResultSheet, setShowResultSheet] = useState(false);
  const [manualIsbn, setManualIsbn] = useState("");
  const [isBarcodeSupported, setIsBarcodeSupported] = useState<boolean | null>(
    null,
  );
  const [isScanning, setIsScanning] = useState(false);

  const actorRef = useRef(actor);
  useEffect(() => {
    actorRef.current = actor;
  }, [actor]);

  // Check BarcodeDetector API support
  useEffect(() => {
    setIsBarcodeSupported("BarcodeDetector" in window);
  }, []);

  // Start camera when component mounts
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  // Auto-start scanning when camera is ready and BarcodeDetector is supported
  useEffect(() => {
    if (isActive && isBarcodeSupported) {
      setIsScanning(true);
      setScanStatus("scanning");
    }
  }, [isActive, isBarcodeSupported]);

  const doLookup = useCallback(async (isbn: string) => {
    const currentActor = actorRef.current;
    if (!currentActor) {
      setLookupError("Not connected. Please try again.");
      setScanStatus("error");
      return;
    }
    setScanStatus("looking-up");
    setLookupError(null);
    try {
      const rawJson = await currentActor.lookupBookByIsbn(isbn);
      const book = parseOpenLibraryResponse(rawJson, isbn);
      if (!book) {
        setLookupError("Book not found in Open Library. Try another ISBN.");
        setScanStatus("error");
      } else {
        setScannedBook(book);
        setScanStatus("found");
        setShowResultSheet(true);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to look up book";
      setLookupError(msg);
      setScanStatus("error");
    }
  }, []);

  // Barcode scan loop
  useEffect(() => {
    if (!isScanning || !isActive) return;

    let active = true;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const BarcodeDetectorClass = (window as any).BarcodeDetector;
    if (!BarcodeDetectorClass) return;

    const detector = new BarcodeDetectorClass({
      formats: ["ean_13", "ean_8", "code_128", "upc_a"],
    });

    const scan = async () => {
      // Wait a bit for camera to stabilize
      await new Promise((r) => setTimeout(r, 800));

      while (active) {
        if (videoRef.current && videoRef.current.readyState >= 2) {
          try {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes.length > 0 && active) {
              active = false;
              setIsScanning(false);
              const isbn = barcodes[0].rawValue.replace(/[^0-9X]/gi, "");
              setScannedIsbn(isbn);
              await doLookup(isbn);
              return;
            }
          } catch {
            // suppress per-frame errors, continue scanning
          }
        }
        await new Promise((r) => setTimeout(r, 300));
      }
    };

    scan();

    return () => {
      active = false;
    };
  }, [isScanning, isActive, videoRef, doLookup]);

  const handleManualLookup = async () => {
    const isbn = manualIsbn.trim().replace(/[-\s]/g, "");
    if (!isbn) return;
    setIsScanning(false);
    setScannedIsbn(isbn);
    await doLookup(isbn);
  };

  const handleScanAgain = () => {
    setShowResultSheet(false);
    setScannedBook(null);
    setScannedIsbn("");
    setLookupError(null);
    setScanStatus("idle");
    setManualIsbn("");
    if (isActive && isBarcodeSupported) {
      setIsScanning(true);
      setScanStatus("scanning");
    }
  };

  const handleAddToLibrary = async () => {
    if (!scannedBook) return;
    try {
      await addBook.mutateAsync(scannedBook);
      toast.success(`"${scannedBook.title}" added to your library`);
      setShowResultSheet(false);
      setScannedBook(null);
      setScanStatus("idle");
      if (isActive && isBarcodeSupported) {
        setIsScanning(true);
        setScanStatus("scanning");
      }
    } catch {
      toast.error("Failed to add book. Please try again.");
    }
  };

  const isBookInLibrary = scannedBook
    ? books.some((b) => b.isbn === scannedBook.isbn)
    : false;

  return (
    <div className="flex flex-col h-full bg-black">
      {/* Camera viewfinder */}
      <div className="relative flex-1 overflow-hidden">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          autoPlay
          playsInline
          muted
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* Scan overlay */}
        {isActive && !showResultSheet && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {/* Dim corners */}
            <div className="absolute inset-0 bg-black/40" />

            {/* Viewfinder box */}
            <div className="relative w-72 h-52 z-10">
              <div className="viewfinder-corner viewfinder-corner-tl" />
              <div className="viewfinder-corner viewfinder-corner-tr" />
              <div className="viewfinder-corner viewfinder-corner-bl" />
              <div className="viewfinder-corner viewfinder-corner-br" />
              {scanStatus === "scanning" && <div className="scan-line" />}
            </div>

            {/* Status label */}
            <div className="absolute bottom-24 left-0 right-0 flex justify-center z-10">
              <motion.div
                key={scanStatus}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-black/70 backdrop-blur-sm text-white rounded-full px-4 py-2 text-sm font-sans"
              >
                {scanStatus === "scanning" && "Point camera at ISBN barcode"}
                {scanStatus === "found" && `Found: ${scannedIsbn}`}
                {scanStatus === "looking-up" && (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Looking up book…
                  </span>
                )}
                {scanStatus === "error" && (
                  <span className="text-red-400">{lookupError}</span>
                )}
                {scanStatus === "idle" && "Initializing camera…"}
              </motion.div>
            </div>

            {/* BarcodeDetector not supported notice */}
            {isBarcodeSupported === false && (
              <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/60">
                <div className="bg-black/80 text-white rounded-2xl p-6 mx-8 text-center">
                  <QrCode className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                  <p className="text-sm font-medium mb-1 font-sans">
                    Auto-scan not available
                  </p>
                  <p className="text-xs text-white/60 font-sans">
                    Use Chrome on Android for automatic barcode detection, or
                    enter the ISBN manually below.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Camera loading */}
        {isLoading && !isActive && (
          <div className="absolute inset-0 bg-black/90 flex items-center justify-center">
            <div className="text-center text-white">
              <Loader2
                data-ocid="scan.loading_state"
                className="w-8 h-8 animate-spin mx-auto mb-3 text-white/60"
              />
              <p className="text-sm font-sans text-white/60">
                Starting camera…
              </p>
            </div>
          </div>
        )}

        {/* Camera error */}
        {error && (
          <div
            data-ocid="scan.error_state"
            className="absolute inset-0 bg-black/95 flex items-center justify-center"
          >
            <div className="text-center text-white px-8">
              <CameraOff className="w-12 h-12 text-red-400 mx-auto mb-4" />
              <p className="text-base font-medium font-sans mb-2">
                Camera Required
              </p>
              <p className="text-sm text-white/60 font-sans">{error.message}</p>
              <p className="text-xs text-white/40 font-sans mt-3">
                Use the manual entry below to look up books by ISBN.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Manual ISBN entry */}
      <div className="shrink-0 bg-card border-t border-border px-4 py-4">
        <p className="text-xs text-muted-foreground font-sans text-center mb-3">
          <ScanLine className="inline w-3.5 h-3.5 mr-1 align-middle" />
          Enter ISBN manually
        </p>
        <div className="flex gap-2">
          <Input
            data-ocid="scan.input"
            value={manualIsbn}
            onChange={(e) => setManualIsbn(e.target.value)}
            placeholder="e.g. 9780743273565"
            className="flex-1 font-sans font-mono bg-background"
            onKeyDown={(e) => e.key === "Enter" && handleManualLookup()}
            disabled={scanStatus === "looking-up"}
          />
          <Button
            data-ocid="scan.submit_button"
            onClick={handleManualLookup}
            disabled={!manualIsbn.trim() || scanStatus === "looking-up"}
            className="shrink-0 font-sans"
          >
            {scanStatus === "looking-up" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Look Up"
            )}
          </Button>
        </div>
      </div>

      <ScanResultSheet
        book={scannedBook}
        isbn={scannedIsbn}
        isOpen={showResultSheet}
        isInLibrary={isBookInLibrary}
        isAdding={addBook.isPending}
        onAddToLibrary={handleAddToLibrary}
        onScanAgain={handleScanAgain}
        onClose={() => setShowResultSheet(false)}
      />
    </div>
  );
}
