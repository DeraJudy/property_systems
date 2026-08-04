"use client";

import { useEffect, useRef, useState } from "react";

import { Camera, Check, RotateCcw, Trash2, X, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ReceiptScanner({ open, onDone, onCancel }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [photos, setPhotos] = useState([]);
  const [startingCamera, setStartingCamera] = useState(false);
  const [cameraError, setCameraError] = useState("");

  useEffect(() => {
    if (!open) return;

    startCamera();

    return () => {
      stopCamera();
    };
  }, [open]);

  const startCamera = async () => {
    setStartingCamera(true);
    setCameraError("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: {
            ideal: "environment",
          },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;

        await videoRef.current.play();
      }
    } catch (err) {
      console.error(err);

      setCameraError(err.message || "Unable to access your camera.");
    } finally {
      setStartingCamera(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());

      streamRef.current = null;
    }
  };

  const captureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");

    ctx.drawImage(video, 0, 0);

    const image = canvas.toDataURL("image/jpeg", 0.92);

    setPhotos((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type: "camera",
        preview: image,
        file: image,
      },
    ]);
  };

  const removePhoto = (id) => {
    setPhotos((prev) => prev.filter((photo) => photo.id !== id));
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-sm">
      <div className="flex h-full flex-col">
        {/* Header */}

        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-white">Scan Receipts</h2>

            <p className="text-sm text-zinc-400">
              Capture as many receipts as you need.
            </p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="text-white hover:bg-zinc-800"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Camera */}

        <div className="flex-1 overflow-auto p-6">
          <div className="mx-auto max-w-4xl">
            <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-black">
              {startingCamera && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-black">
                  <Loader2 className="h-10 w-10 animate-spin text-white" />

                  <p className="text-white">Starting camera...</p>
                </div>
              )}

              {cameraError && (
                <div className="flex h-[500px] items-center justify-center p-10 text-center">
                  <div>
                    <p className="text-lg font-semibold text-red-400">
                      Unable to access camera
                    </p>

                    <p className="mt-2 text-zinc-400">{cameraError}</p>

                    <Button className="mt-6" onClick={startCamera}>
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Retry
                    </Button>
                  </div>
                </div>
              )}

              {!cameraError && (
                <video
                  ref={videoRef}
                  playsInline
                  autoPlay
                  muted
                  className="aspect-video w-full bg-black object-cover"
                />
              )}

              <canvas ref={canvasRef} className="hidden" />
            </div>

            {/* Capture */}

            {!cameraError && (
              <div className="mt-6 flex justify-center">
                <Button
                  size="lg"
                  onClick={captureSnapshot}
                  className="rounded-full px-10"
                >
                  <Camera className="mr-2 h-5 w-5" />
                  Capture Receipt
                </Button>
              </div>
            )}

            {/* Gallery */}

            {photos.length > 0 && (
              <div className="mt-10">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">
                    Captured Receipts ({photos.length})
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="relative overflow-hidden rounded-xl border border-zinc-800"
                    >
                      <img
                        src={photo.preview}
                        alt=""
                        className="h-40 w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removePhoto(photo.id)}
                        className="absolute right-2 top-2 rounded-full bg-red-600 p-2 text-white hover:bg-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}

        <div className="border-t border-zinc-800 bg-zinc-950 px-6 py-4">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <div className="text-sm text-zinc-400">
              {photos.length === 0
                ? "No receipts captured yet."
                : `${photos.length} receipt${photos.length > 1 ? "s" : ""} ready.`}
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  stopCamera();
                  onCancel();
                }}
              >
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>

              <Button
                type="button"
                disabled={photos.length === 0}
                onClick={() => {
                  stopCamera();

                  onDone(photos);

                  setPhotos([]);
                }}
              >
                <Check className="mr-2 h-4 w-4" />
                Done ({photos.length})
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
