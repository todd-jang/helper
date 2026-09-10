'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, ImagePlus, Loader2, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

type Keypoint = { x: number; y: number; score: number };
type PoseResult = {
  label: string;
  feedback: string;
  detail: string;
  weights?: string;
  keypoints?: Record<string, Keypoint>;
};

const BONE_GROUPS = [
  ['R_SHOULDER', 'R_ELBOW', 'R_WRIST'],
  ['L_SHOULDER', 'L_ELBOW', 'L_WRIST'],
  ['R_SHOULDER', 'L_SHOULDER'],
  ['PELVIS', 'THORAX', 'UPPER_NECK', 'HEAD_TOP'],
  ['R_HIP', 'R_KNEE', 'R_ANKLE'],
  ['L_HIP', 'L_KNEE', 'L_ANKLE'],
];

export default function YogaPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [camOn, setCamOn] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<PoseResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, []);

  const startCamera = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCamOn(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Camera unavailable');
    }
  }, []);

  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    setPreview(canvas.toDataURL('image/jpeg', 0.9));
    (video.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop());
    setCamOn(false);
  }, []);

  const onFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result));
    reader.readAsDataURL(file);
  }, []);

  const analyze = useCallback(async () => {
    if (!preview || analyzing) return;
    setAnalyzing(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/yoga', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: preview }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setResult(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  }, [preview, analyzing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !result?.keypoints) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const kp = result.keypoints as Record<string, Keypoint>;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#4f46e5';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const chain of BONE_GROUPS) {
      ctx.beginPath();
      let started = false;
      for (const name of chain) {
        const p = kp[name];
        if (!p) continue;
        const x = p.x * canvas.width;
        const y = p.y * canvas.height;
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#dc2626';
    for (const p of Object.values(kp)) {
      ctx.beginPath();
      ctx.arc(p.x * canvas.width, p.y * canvas.height, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [result]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-4 py-3 border-b border-gray-100 flex items-center gap-3">
        <button onClick={() => router.back()} className="text-gray-500" aria-label="뒤로가기">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-semibold text-lg">요가 자세 코치</h1>
      </div>

      <div className="p-4 space-y-4">
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 text-indigo-700 text-xs leading-relaxed">
          사진을 찍거나 업로드하면 자세를 인식하고 영어 피드백을 드려요. 카메라를 잘 보이게, 전신이
          프레임에 들어오도록 해주세요.
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-100 space-y-3">
          <div className="flex gap-2">
            <button
              onClick={startCamera}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border ${
                camOn ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-gray-50 text-gray-700 border-gray-200'
              }`}
            >
              <Camera size={18} />
              카메라 촬영
            </button>
            <label
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border bg-gray-50 text-gray-700 border-gray-200 cursor-pointer"
            >
              <ImagePlus size={18} />
              이미지 업로드
              <input type="file" accept="image/*" className="hidden" onChange={onFile} data-testid="image-input" />
            </label>
          </div>

          {camOn && (
            <div>
              <video ref={videoRef} className="w-full rounded-lg bg-black" playsInline muted />
              <button
                onClick={captureFrame}
                className="mt-2 w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium"
              >
                촬영하기
              </button>
            </div>
          )}

          {preview && (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="분석할 자세" className="w-full rounded-lg" />
              {result?.keypoints && (
                <canvas
                  ref={canvasRef}
                  width={640}
                  height={640}
                  className="absolute inset-0 w-full h-full pointer-events-none"
                />
              )}
            </div>
          )}

          <button
            onClick={analyze}
            disabled={!preview || analyzing}
            className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
            data-testid="analyze-btn"
          >
            {analyzing ? (
              <>
                <Loader2 size={18} className="animate-spin" /> 자세 분석 중...
              </>
            ) : (
              <>
                <Sparkles size={18} /> 자세 분석하기
              </>
            )}
          </button>
        </div>

        {error && <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-red-600 text-xs">{error}</div>}

        {result && (
          <div className="bg-white rounded-xl p-4 border border-indigo-100">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">인식된 자세</span>
            </div>
            <p className="text-lg font-bold text-indigo-700 mt-1" data-testid="pose-label">
              {result.label}
            </p>
            <p className="text-sm text-gray-700 mt-2 leading-relaxed" data-testid="pose-feedback">
              {result.feedback}
            </p>
            {result.weights && (
              <p className="text-[10px] text-gray-400 mt-3">model: {result.weights} · detail: {result.detail}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}