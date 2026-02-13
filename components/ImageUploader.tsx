import React, { useCallback, useState } from 'react';
import { UploadCloud, X, FileImage, Camera } from 'lucide-react';

interface ImageUploaderProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onClear: () => void;
  disabled: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onFileSelect, selectedFile, onClear, disabled }) => {
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  React.useEffect(() => {
    if (selectedFile) {
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [selectedFile]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, [disabled]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        onFileSelect(file);
      }
    }
  }, [onFileSelect, disabled]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  if (selectedFile && previewUrl) {
    return (
      <div className="w-full relative rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm group">
        <img 
          src={previewUrl} 
          alt="作业预览" 
          className="w-full h-64 md:h-96 object-contain bg-slate-100" 
        />
        <div className="absolute top-2 right-2">
           <button 
            onClick={onClear}
            disabled={disabled}
            className="p-2 bg-white/90 text-slate-600 rounded-full hover:bg-red-50 hover:text-red-600 transition-colors shadow-sm backdrop-blur-sm"
            title="移除图片"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-4">
          <p className="text-white text-sm font-medium truncate flex items-center">
            <FileImage className="w-4 h-4 mr-2" />
            {selectedFile.name}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`relative w-full border-2 border-dashed rounded-2xl transition-all duration-200 ease-in-out
        ${dragActive ? 'border-brand-500 bg-brand-50' : 'border-slate-300 bg-slate-50'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-brand-400 hover:bg-slate-100 cursor-pointer'}
      `}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input 
        type="file" 
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed" 
        onChange={handleChange}
        accept="image/*"
        disabled={disabled}
      />
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className={`p-4 rounded-full mb-4 ${dragActive ? 'bg-brand-100' : 'bg-slate-200'}`}>
          <Camera className={`w-8 h-8 ${dragActive ? 'text-brand-600' : 'text-slate-500'}`} />
        </div>
        <h3 className="text-lg font-semibold text-slate-700 mb-1">
          上传作业照片
        </h3>
        <p className="text-slate-500 text-sm max-w-xs mx-auto mb-4">
          拖放图片到这里，或点击浏览文件 (JPG, PNG)。
        </p>
        <button className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 shadow-sm pointer-events-none">
          选择图片
        </button>
      </div>
    </div>
  );
};

export default ImageUploader;