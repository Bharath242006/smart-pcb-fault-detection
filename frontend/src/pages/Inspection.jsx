import { useState } from 'react';
import { Download, Play, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import Dropzone from '../components/Dropzone';
import DefectList from '../components/DefectList';
import AgentTimeline from '../components/AgentTimeline';
import LoadingSpinner from '../components/LoadingSpinner';
import { inspectionAPI, staticUrl } from '../services/api';

export default function Inspection() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [pcbId, setPcbId] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [result, setResult] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [detecting, setDetecting] = useState(false);

  const canRunDetection = uploadSuccess && pcbId != null && uploadedImage != null;

  const handleFileSelect = (f) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setUploadedImage(null);
    setImageUrl(null);
    setUploadSuccess(false);
    setPcbId(null);
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) return toast.error('Select an image first');
    setUploading(true);
    setUploadSuccess(false);
    setPcbId(null);
    setImageUrl(null);
    try {
      const res = await inspectionAPI.upload(file);
      const id = res.data?.pcb_id ?? res.data?.pcbId;
      if (id == null) {
        throw new Error('Upload succeeded but no PCB ID was returned');
      }
      setPcbId(id);
      setImageUrl(res.data?.image_url ?? null);
      setUploadedImage(file);
      setUploadSuccess(true);
      toast.success('Image uploaded — ready for detection');
    } catch (err) {
      setUploadSuccess(false);
      setPcbId(null);
      toast.error(err.response?.data?.detail || err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDetect = async () => {
    if (!canRunDetection) return toast.error('Upload image first');
    setDetecting(true);
    try {
      const res = await inspectionAPI.detect(pcbId);
      setResult(res.data);
      toast.success(`Detected ${res.data.defect_count} defects`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Detection failed');
    } finally {
      setDetecting(false);
    }
  };

  const handleReport = async () => {
    if (!result?.inspection_id) return;
    try {
      const res = await inspectionAPI.generateReport(result.inspection_id);
      window.open(staticUrl(res.data.report_url), '_blank');
      toast.success('Report generated');
    } catch {
      toast.error('Report generation failed');
    }
  };

  const annotatedUrl = result?.annotated_image_url ? staticUrl(result.annotated_image_url) : preview;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">PCB Inspection</h1>
        <p className="text-slate-500">Upload PCB image and run multi-agent AI detection</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Dropzone onFileSelect={handleFileSelect} preview={preview} disabled={uploading || detecting} />
          <div className="flex flex-wrap gap-3">
            <button onClick={handleUpload} className="btn-secondary flex items-center gap-2" disabled={!file || uploading || detecting}>
              {uploading ? 'Uploading...' : 'Upload Image'}
            </button>
            <button
              onClick={handleDetect}
              className="btn-primary flex items-center gap-2"
              disabled={!canRunDetection || detecting || uploading}
            >
              <Play className="w-4 h-4" />
              {detecting ? 'Running AI...' : 'Run Detection'}
            </button>
          </div>
          {uploadSuccess && (
            <p className="text-sm text-emerald-400">
              Upload complete (PCB #{pcbId}) — you can run detection now.
            </p>
          )}
        </div>

        <div className="space-y-4">
          {detecting && <LoadingSpinner text="Multi-agent workflow in progress..." />}
          {result && (
            <>
              <div className="glass-card">
                {annotatedUrl && (
                  <img src={annotatedUrl} alt="Annotated PCB" className="w-full rounded-xl mb-4" />
                )}
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-sentinel-cyan">{result.defect_count}</p>
                    <p className="text-xs text-slate-500">Defects</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">{result.detection_time_ms?.toFixed(0)}ms</p>
                    <p className="text-xs text-slate-500">Detection Time</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-emerald-400">{result.accuracy_score}%</p>
                    <p className="text-xs text-slate-500">Accuracy</p>
                  </div>
                </div>
                <button onClick={handleReport} className="btn-primary w-full mt-4 flex items-center justify-center gap-2">
                  <FileText className="w-4 h-4" /> Generate PDF Report
                </button>
              </div>
              <div className="glass-card">
                <h3 className="font-semibold mb-3">Detected Defects</h3>
                <DefectList defects={result.defects} />
              </div>
            </>
          )}
        </div>
      </div>

      {result?.agent_logs && (
        <AgentTimeline logs={result.agent_logs} />
      )}
    </div>
  );
}
