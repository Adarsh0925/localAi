import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  FolderLock,
  X,
  CheckCircle2,
  Image as ImageIcon,
  FileText,
  FileSpreadsheet,
  FileType,
  RotateCcw,
  Plus,
  Search,
  Check,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { VaultFile } from '../data/syntheticDemoData';
import { defaultFileVault } from '../services/storage/fileVaultService';
import { extractTextFromUploadedFile } from '../services/storage/fileExtractor';

interface FileAttachModalProps {
  isOpen: boolean;
  onClose: () => void;
  attachedFiles: string[];
  onToggleAttachFile: (fileName: string) => void;
  onAttachMultipleFiles: (fileNames: string[]) => void;
}

export const FileAttachModal: React.FC<FileAttachModalProps> = ({
  isOpen,
  onClose,
  attachedFiles,
  onToggleAttachFile,
  onAttachMultipleFiles,
}) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'camera' | 'vault'>('browse');
  const [vaultFiles, setVaultFiles] = useState<VaultFile[]>(defaultFileVault.getFiles());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Camera State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);
  const [capturedPhotoName, setCapturedPhotoName] = useState<string>('');
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);

  // Sync vault files when opened
  useEffect(() => {
    if (isOpen) {
      setVaultFiles([...defaultFileVault.getFiles()]);
    }
  }, [isOpen]);

  // Start / Stop Camera lifecycle
  useEffect(() => {
    if (isOpen && activeTab === 'camera' && !capturedPhotoUrl) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab, capturedPhotoUrl]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Camera API is not supported in this environment. You can use the device camera file input below.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      setCameraStream(stream);
      setIsCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.warn('Camera access error:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access in your browser or use the file upload option.'
          : 'Unable to start live camera feed. You can still take a picture using the direct photo button.'
      );
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  const handleCapturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    const photoTimestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(11, 19);
    const defaultName = `Inspection_Capture_${photoTimestamp}.jpg`;

    setCapturedPhotoUrl(dataUrl);
    setCapturedPhotoName(defaultName);
    stopCamera();
  };

  const handleRetakePhoto = () => {
    setCapturedPhotoUrl(null);
    setCapturedPhotoName('');
    startCamera();
  };

  const handleConfirmCapturedPhoto = () => {
    if (!capturedPhotoUrl) return;

    const finalName = capturedPhotoName.trim() || `Inspection_Photo_${Date.now()}.jpg`;

    const added = defaultFileVault.addFile({
      name: finalName,
      category: 'Photo / Camera Capture',
      sizeBytes: Math.round(capturedPhotoUrl.length * 0.75),
      classification: 'CONFIDENTIAL',
      description: 'Captured high-resolution visual inspection snapshot.',
      sampleContent: `Visual Inspection Snapshot [Binary JPEG Data, Length: ${capturedPhotoUrl.length} chars]`,
      isSyntheticDemo: false,
      previewUrl: capturedPhotoUrl,
      dataUrl: capturedPhotoUrl,
    });

    setVaultFiles([...defaultFileVault.getFiles()]);
    if (!attachedFiles.includes(added.name)) {
      onToggleAttachFile(added.name);
    }

    setCapturedPhotoUrl(null);
    setCapturedPhotoName('');
    onClose();
  };

  // Handle Multi-File Input selection (as many files as user wants)
  const handleLocalFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newNames: string[] = [];

    const fileList: File[] = Array.from(files);
    for (const file of fileList) {
      try {
        const extracted = await extractTextFromUploadedFile(file);
        const added = defaultFileVault.addFile({
          name: file.name,
          category: extracted.category,
          sizeBytes: file.size || extracted.sizeBytes || 12000,
          classification: 'CONFIDENTIAL',
          description: `Imported file: ${file.name} (${Math.round(file.size / 1024)} KB)`,
          sampleContent: extracted.extractedText,
          isSyntheticDemo: false,
          previewUrl: extracted.previewUrl,
        });
        newNames.push(added.name);
      } catch (err) {
        console.error('File parsing error for', file.name, err);
        const added = defaultFileVault.addFile({
          name: file.name,
          category: 'Uploaded Document',
          sizeBytes: file.size || 12000,
          classification: 'CONFIDENTIAL',
          description: `Imported file: ${file.name}`,
          sampleContent: `[Attached file: ${file.name}]`,
          isSyntheticDemo: false,
        });
        newNames.push(added.name);
      }
    }

    setVaultFiles([...defaultFileVault.getFiles()]);
    onAttachMultipleFiles(newNames);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle Mobile/Direct Camera capture input
  const handleDirectCameraInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const previewUrl = URL.createObjectURL(file);
    const photoName = `Site_Photo_${new Date().toISOString().replace(/[:.]/g, '-').substring(11, 19)}.jpg`;

    const added = defaultFileVault.addFile({
      name: photoName,
      category: 'Photo / Camera Capture',
      sizeBytes: file.size || 45000,
      classification: 'CONFIDENTIAL',
      description: 'Captured on-site camera photograph.',
      sampleContent: `Visual inspection photo captured via camera.`,
      isSyntheticDemo: false,
      previewUrl,
    });

    setVaultFiles([...defaultFileVault.getFiles()]);
    if (!attachedFiles.includes(added.name)) {
      onToggleAttachFile(added.name);
    }
    if (cameraInputRef.current) {
      cameraInputRef.current.value = '';
    }
    onClose();
  };

  // Filtered vault files
  const filteredVaultFiles = vaultFiles.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'all' || f.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleSelectAllFiltered = () => {
    const namesToAdd = filteredVaultFiles
      .map((f) => f.name)
      .filter((name) => !attachedFiles.includes(name));
    if (namesToAdd.length > 0) {
      onAttachMultipleFiles(namesToAdd);
    }
  };

  const handleDeselectAll = () => {
    filteredVaultFiles.forEach((f) => {
      if (attachedFiles.includes(f.name)) {
        onToggleAttachFile(f.name);
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 md:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Top Header */}
        <div className="p-4 md:px-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight">Attach Files & Photos</h2>
              <p className="text-[11px] text-slate-400">
                Snap photos from your camera or browse unlimited documents on your device
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Main Action Mode Tabs */}
        <div className="grid grid-cols-3 p-2 bg-slate-950 border-b border-slate-800/80 gap-1 shrink-0 text-xs font-medium">
          <button
            onClick={() => setActiveTab('browse')}
            className={`py-2 px-3 rounded-xl flex items-center justify-center space-x-2 transition-all cursor-pointer ${
              activeTab === 'browse'
                ? 'bg-slate-800 text-white font-semibold shadow-sm border border-slate-700'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5 text-blue-400" />
            <span>Browse Device Files</span>
          </button>

          <button
            onClick={() => setActiveTab('camera')}
            className={`py-2 px-3 rounded-xl flex items-center justify-center space-x-2 transition-all cursor-pointer ${
              activeTab === 'camera'
                ? 'bg-slate-800 text-white font-semibold shadow-sm border border-slate-700'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Camera className="w-3.5 h-3.5 text-emerald-400" />
            <span>Take Photo / Camera</span>
          </button>

          <button
            onClick={() => setActiveTab('vault')}
            className={`py-2 px-3 rounded-xl flex items-center justify-center space-x-2 transition-all cursor-pointer ${
              activeTab === 'vault'
                ? 'bg-slate-800 text-white font-semibold shadow-sm border border-slate-700'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <FolderLock className="w-3.5 h-3.5 text-amber-400" />
            <span>Vault Library ({vaultFiles.length})</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 md:p-6 overflow-y-auto flex-1 space-y-4">
          {/* TAB 1: BROWSE LOCAL FILES (MULTI-SELECT) */}
          {activeTab === 'browse' && (
            <div className="space-y-4">
              {/* Drag and drop / File selector card */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-emerald-500/70 bg-slate-950/60 hover:bg-slate-950 rounded-2xl p-8 text-center space-y-3 cursor-pointer transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto group-hover:scale-105 transition-transform">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    Click to browse or drop as many files as you want
                  </p>
                  <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                    Supports multiple PDFs, Excel sheets (.xlsx), CSV data, Word docs (.docx), images (.jpg, .png), and code files
                  </p>
                </div>
                <div className="pt-2">
                  <span className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow transition-colors">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Choose Multiple Files</span>
                  </span>
                </div>
              </div>

              {/* Hidden multi-file input */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.tsv,.txt,.png,.jpg,.jpeg,.webp,.svg,.py,.json"
                onChange={handleLocalFilesSelected}
                className="hidden"
              />

              {/* Quick file format chips */}
              <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="font-medium text-slate-300">Accepted File Types:</span>
                <div className="flex flex-wrap gap-1.5 font-mono">
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-blue-300">PDF</span>
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-emerald-300">DOCX</span>
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-amber-300">XLSX / CSV</span>
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-purple-300">JPG / PNG</span>
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">PY / CODE</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LIVE CAMERA / PHOTO CAPTURE */}
          {activeTab === 'camera' && (
            <div className="space-y-4">
              {capturedPhotoUrl ? (
                /* Snapshot Preview & Confirmation */
                <div className="space-y-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-400 flex items-center space-x-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Photo Captured</span>
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">Ready to attach</span>
                  </div>

                  <div className="relative aspect-video max-h-72 bg-black rounded-xl overflow-hidden flex items-center justify-center border border-slate-800">
                    <img
                      src={capturedPhotoUrl}
                      alt="Captured preview"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-medium text-slate-300">Photo File Name:</label>
                    <input
                      type="text"
                      value={capturedPhotoName}
                      onChange={(e) => setCapturedPhotoName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleRetakePhoto}
                      className="px-4 py-2 rounded-xl bg-slate-850 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700 flex items-center space-x-1.5 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retake Photo</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleConfirmCapturedPhoto}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow transition-colors cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Attach Photo to Task</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Live Camera Feed or Direct Device Camera */
                <div className="space-y-4">
                  {cameraError ? (
                    <div className="bg-amber-950/50 border border-amber-800/80 rounded-2xl p-5 text-center space-y-3">
                      <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
                      <div>
                        <p className="text-xs font-semibold text-amber-200">{cameraError}</p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          You can click the button below to take a photo directly using your phone or webcam.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => cameraInputRef.current?.click()}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center space-x-2 shadow cursor-pointer"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Open Device Camera</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="relative aspect-video max-h-80 bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center">
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover"
                        />
                        {/* Shutter capture button overlay */}
                        <div className="absolute bottom-4 inset-x-0 flex justify-center">
                          <button
                            type="button"
                            onClick={handleCapturePhoto}
                            className="w-14 h-14 rounded-full bg-white/90 hover:bg-white text-slate-900 border-4 border-slate-900/60 flex items-center justify-center shadow-2xl transition-transform active:scale-95 cursor-pointer"
                            title="Capture Photo"
                          >
                            <div className="w-10 h-10 rounded-full border-2 border-slate-900 flex items-center justify-center">
                              <Camera className="w-5 h-5 text-slate-900" />
                            </div>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                        <span>Click the white shutter button to snap photo</span>
                        <button
                          type="button"
                          onClick={() => cameraInputRef.current?.click()}
                          className="text-emerald-400 hover:text-emerald-300 underline font-medium cursor-pointer"
                        >
                          Or use native device camera app
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Hidden Canvas for Frame Capture */}
                  <canvas ref={canvasRef} className="hidden" />

                  {/* Native Camera input fallback */}
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleDirectCameraInput}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          )}

          {/* TAB 3: VAULT LIBRARY (MULTI-SELECT CHECKBOXES) */}
          {activeTab === 'vault' && (
            <div className="space-y-3">
              {/* Filter and search controls */}
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <div className="relative flex-1 w-full">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search documents by name or content..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={handleSelectAllFiltered}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-850 text-slate-300 text-xs font-medium border border-slate-800 transition-colors cursor-pointer"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={handleDeselectAll}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-slate-200 text-xs font-medium border border-slate-800 transition-colors cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* Files Grid with Multi-select */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                {filteredVaultFiles.map((file) => {
                  const isSelected = attachedFiles.includes(file.name);
                  const isImage = file.category === 'Photo / Camera Capture' || file.name.match(/\.(png|jpg|jpeg|webp)$/i);

                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => onToggleAttachFile(file.name)}
                      className={`text-left p-3 rounded-xl border text-xs flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-950/70 border-emerald-600/80 text-emerald-200 shadow-sm'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-emerald-900/80 text-emerald-300' : 'bg-slate-900 text-slate-400'
                        }`}>
                          {isImage ? (
                            <ImageIcon className="w-4 h-4 text-purple-400" />
                          ) : file.name.endsWith('.xlsx') || file.name.endsWith('.csv') ? (
                            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                          ) : file.name.endsWith('.docx') ? (
                            <FileType className="w-4 h-4 text-blue-400" />
                          ) : (
                            <FileText className="w-4 h-4 text-blue-400" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="font-semibold truncate text-white text-xs">{file.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">
                            {file.category} • {Math.round(file.sizeBytes / 1024)} KB
                          </p>
                        </div>
                      </div>

                      <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ml-2 border ${
                        isSelected
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'border-slate-700 bg-slate-900'
                      }`}>
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Currently Attached Files List Preview (Always visible at bottom) */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">
                Currently Attached ({attachedFiles.length} file{attachedFiles.length === 1 ? '' : 's'}):
              </span>
              {attachedFiles.length > 0 && (
                <button
                  onClick={() => onAttachMultipleFiles([])}
                  className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                >
                  Remove All
                </button>
              )}
            </div>

            {attachedFiles.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-1">No files attached to current task yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto">
                {attachedFiles.map((file) => (
                  <span
                    key={file}
                    className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-950 text-slate-200 border border-slate-800 text-xs font-mono shadow-sm"
                  >
                    <FileText className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span className="truncate max-w-[200px]">{file}</span>
                    <button
                      type="button"
                      onClick={() => onToggleAttachFile(file)}
                      className="text-slate-400 hover:text-rose-400 ml-1 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Bottom Footer */}
        <div className="p-4 md:px-6 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-1.5 text-xs text-emerald-400 font-mono">
            <ShieldCheck className="w-4 h-4" />
            <span>Stored in air-gapped confidential vault</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
          >
            Done & Attach ({attachedFiles.length})
          </button>
        </div>
      </div>
    </div>
  );
};
