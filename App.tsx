import React, { useState } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import AnalysisResultView from './components/AnalysisResultView';
import { AppState, HomeworkAnalysisResult, AnalysisError } from './types';
import { analyzeHomeworkImage } from './services/geminiService';
import { Sparkles, Loader2, AlertTriangle } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<HomeworkAnalysisResult | null>(null);
  const [error, setError] = useState<AnalysisError | null>(null);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setAppState(AppState.IDLE);
    setError(null);
    setAnalysisResult(null);
  };

  const handleClear = () => {
    setSelectedFile(null);
    setAppState(AppState.IDLE);
    setAnalysisResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setAppState(AppState.ANALYZING);
    setError(null);

    try {
      const result = await analyzeHomeworkImage(selectedFile);
      setAnalysisResult(result);
      setAppState(AppState.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setError({ message: err.message || "分析过程中发生了未知错误，请重试。" });
      setAppState(AppState.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Header />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Intro Section */}
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-slate-900">
            学生作业 <span className="text-brand-600">AI 诊断系统</span>
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto">
            上传批改过的作业照片。AI 将像资深教师一样识别错误模式，分析逻辑，并提供教学话术。
          </p>
        </div>

        {/* Upload Section */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <ImageUploader 
            onFileSelect={handleFileSelect} 
            selectedFile={selectedFile} 
            onClear={handleClear}
            disabled={appState === AppState.ANALYZING}
          />

          {/* Action Button */}
          {selectedFile && appState !== AppState.SUCCESS && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={handleAnalyze}
                disabled={appState === AppState.ANALYZING}
                className={`
                  relative flex items-center justify-center space-x-2 px-8 py-4 rounded-xl text-lg font-bold shadow-lg transition-all transform hover:-translate-y-0.5
                  ${appState === AppState.ANALYZING 
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none' 
                    : 'bg-brand-600 text-white hover:bg-brand-700 hover:shadow-brand-200/50 shadow-brand-200'}
                `}
              >
                {appState === AppState.ANALYZING ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>分析中...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>开始深度分析</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Error State */}
        {appState === AppState.ERROR && error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-red-800">分析失败</h3>
              <p className="text-sm text-red-600 mt-1">{error.message}</p>
              <p className="text-xs text-red-500 mt-2">请检查网络连接、API Key 配置或尝试更清晰的图片。</p>
            </div>
          </div>
        )}

        {/* Result Section */}
        {appState === AppState.SUCCESS && analysisResult && (
          <AnalysisResultView result={analysisResult} imageFile={selectedFile} />
        )}
      </main>
    </div>
  );
};

export default App;