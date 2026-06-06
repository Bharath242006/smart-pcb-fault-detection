import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, ImagePlus, Upload } from 'lucide-react';

export default function Dropzone({ onFileSelect, preview, disabled }) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);
  const videoRef = useRef(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const handleFile = useCallback(
    (file) => {
      if (file && file.type.startsWith('image/')) onFileSelect(file);
    },
    [onFileSelect]
  );

  const onDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const startCamera = async () => {
    setCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch {
      setCameraOpen(false);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) handleFile(new File([blob], 'capture.jpg', { type: 'image/jpeg' }));
      stopCamera();
    }, 'image/jpeg');
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    setCameraOpen(false);
  };

  if (cameraOpen) {
    return (
      <div className="glass-card text-center">
        <video ref={videoRef} autoPlay playsInline className="w-full max-h-64 rounded-xl mb-4" />
        <div className="flex gap-3 justify-center">
          <button type="button" onClick={capturePhoto} className="btn-primary">
            Capture
          </button>
          <button type="button" onClick={stopCamera} className="btn-secondary">
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
      onDragLeave={() => setDragActive(false)}
      onDrop={onDrop}
      className={`glass-card border-2 border-dashed transition-all cursor-pointer ${
        dragActive ? 'border-sentinel-cyan bg-sentinel-accent/5' : 'border-white/20'
      } ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
      onClick={() => !disabled && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
      />
      {preview ? (
        <img src={preview} alt="PCB preview" className="max-h-64 mx-auto rounded-xl object-contain" />
      ) : (
        <div className="py-12 text-center">
          <Upload className="w-12 h-12 mx-auto text-sentinel-cyan mb-4" />
          <p className="text-lg font-medium">Drag & drop PCB image</p>
          <p className="text-slate-500 text-sm mt-2">or click to browse (JPEG, PNG, WebP)</p>
        </div>
      )}
      <div className="flex gap-3 justify-center mt-4" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => inputRef.current?.click()} className="btn-secondary flex items-center gap-2" disabled={disabled}>
          <ImagePlus className="w-4 h-4" /> Browse
        </button>
        <button type="button" onClick={startCamera} className="btn-secondary flex items-center gap-2" disabled={disabled}>
          <Camera className="w-4 h-4" /> Camera
        </button>
      </div>
    </motion.div>
  );
}
