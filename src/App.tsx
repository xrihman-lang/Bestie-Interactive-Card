import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

const steps = [
  {
    emoji: "❤️",
    question: "Kya tum meri life ki sabse best part ho?",
    subtext: "Sacchai batana, jhoot bolne par ice cream nahi milegi! 🍦",
    showNo: true,
  },
  {
    emoji: "🥺",
    question: "Agar main kabhi raat ko 3 baje call karun, toh gaali dogi ya sunogi?",
    subtext: "Emotional moment hai, soch samajh ke jawab dena.",
    showNo: true,
  },
  {
    emoji: "👑",
    question: "Kya tum hamesha meri bestie banke rahogi? No matter what?",
    subtext: "Kyuki tumhare bina meri life bore ho jayegi.",
    showNo: true,
  },
  {
    emoji: "💖",
    question: "So... Will you be my Best Friend Forever? 🥺👉👈",
    subtext: "Officially locking this friendship!",
    showNo: false,
  },
  {
    emoji: "📸🎉",
    question: "Yayyyy! I Love You Bestie! ❤️",
    subtext: "Chalo ab is khushi me ek pyaari si selfie khicho aur mujhe bhejo! 🥰",
    isCamera: true,
  },
];

export default function App() {
  const [currentStep, setCurrentStep] = useState(0);
  const [noPos, setNoPos] = useState<{ x: number; y: number } | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stepData = steps[currentStep];

  // Initialize Camera when reaching the final step
  useEffect(() => {
    if (stepData?.isCamera && !isCompleted) {
      startCamera();
    }
  }, [stepData, isCompleted]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert("Camera open karne ke liye browser mein permission allow kijiye!");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
    }
  };

  const nextQuestion = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
      setNoPos(null); // Reset "No" button position on next question
    }
  };

  const handleNoHover = () => {
    // Generate random constraints within window
    const btnWidth = 100;
    const btnHeight = 50;
    const padding = 20;
    
    // Fallback dimension protection
    const maxX = (typeof window !== "undefined" ? window.innerWidth : 800) - btnWidth - padding;
    const maxY = (typeof window !== "undefined" ? window.innerHeight : 600) - btnHeight - padding;

    const x = Math.max(padding, Math.random() * maxX);
    const y = Math.max(padding, Math.random() * maxY);

    setNoPos({ x, y });
  };

  const takeSnapshot = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsSending(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Mirror flip logic for photo to match the video display
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Get Base64 image
    const base64Image = canvas.toDataURL("image/png");

    try {
      const response = await fetch("/api/telegram/photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64Image }),
      });

      if (!response.ok) {
        throw new Error("Failed to send");
      }

      setIsCompleted(true);
      stopCamera();
    } catch (error) {
      console.error(error);
      alert("Oops! Failed to send the photo. Please try again! ❌");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#ffe5ec] to-[#ffc2d1] px-4 font-sans overflow-hidden">
      <motion.div
        layout
        className="bg-white rounded-[20px] p-8 shadow-[0_10px_30px_rgba(0,0,0,0.1)] text-center max-w-[400px] w-full z-10 relative"
      >
        <AnimatePresence mode="wait">
          {!isCompleted ? (
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
                className="text-[50px] text-[#ff477e] select-none"
              >
                {stepData.emoji}
              </motion.div>
              
              <h1 className="text-[#ff477e] text-2xl font-bold mt-4 mb-3">
                {stepData.question}
              </h1>
              
              <p className="text-[#6c757d] text-base leading-relaxed mb-6">
                {stepData.subtext}
              </p>

              {stepData.isCamera && (
                <div className="w-full mt-2 mb-6">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full rounded-xl transform -scale-x-100 bg-gray-100 min-h-[250px]"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                </div>
              )}

              <div className="flex justify-center gap-4 w-full relative h-[50px]">
                {stepData.isCamera ? (
                  <button
                    onClick={takeSnapshot}
                    disabled={isSending}
                    className="bg-[#ff477e] hover:scale-105 active:scale-95 disabled:hover:scale-100 disabled:opacity-70 text-white px-6 py-3 rounded-full font-bold transition-transform w-[240px]"
                  >
                    {isSending ? "Sending... ⏳" : "Click & Send Photo! 📸"}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={nextQuestion}
                      className="bg-[#ff477e] hover:scale-105 active:scale-95 text-white px-6 py-3 rounded-full font-bold transition-transform whitespace-nowrap z-20"
                    >
                      Haan bilkul! 🥰
                    </button>
                    {stepData.showNo && (
                      <button
                        onMouseEnter={handleNoHover}
                        onClick={handleNoHover}
                        style={
                          noPos
                            ? {
                                position: "fixed",
                                left: noPos.x,
                                top: noPos.y,
                                zIndex: 50,
                              }
                            : { position: "relative" }
                        }
                        className="bg-[#6c757d] text-white px-6 py-3 rounded-full font-bold transition-colors whitespace-nowrap"
                      >
                        Nahi 😜
                      </button>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="completed"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center"
            >
              <div className="text-[50px] select-none mb-4">💝✨</div>
              <h1 className="text-[#ff477e] text-2xl font-bold mb-3">
                Perfect Snapshot! 😍
              </h1>
              <p className="text-[#6c757d] text-base leading-relaxed mb-6">
                Tumhari photo mere paas safe pahonch gayi hai. Thank you for being the best! ❤️
              </p>
              <div className="bg-gray-100 text-gray-800 font-medium py-3 px-6 rounded-full inline-block">
                🏆 Friendship Locked Forever!
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
