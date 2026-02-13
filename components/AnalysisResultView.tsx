import React, { useEffect, useState } from 'react';
import { HomeworkAnalysisResult } from '../types';
import { AlertCircle, Lightbulb, MessageCircle, Wrench, XCircle } from 'lucide-react';

interface AnalysisResultViewProps {
  result: HomeworkAnalysisResult;
  imageFile: File | null;
}

const AnalysisResultView: React.FC<AnalysisResultViewProps> = ({ result, imageFile }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setImageUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [imageFile]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* 0. Visual Correction Overlay */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center gap-3">
          <div className="bg-red-100 p-2 rounded-lg">
            <XCircle className="w-5 h-5 text-red-600" />
          </div>
          <h2 className="text-lg font-semibold text-slate-800">视觉批改</h2>
        </div>
        
        <div className="p-4 bg-slate-100 flex justify-center">
          <div className="relative inline-block max-w-full shadow-lg rounded-lg overflow-hidden">
            {imageUrl && (
              <img 
                src={imageUrl} 
                alt="作业分析图" 
                className="max-h-[600px] w-auto block"
              />
            )}
            
            {/* Render Red Circles */}
            {result.incorrectProblems?.map((problem, idx) => {
              const [ymin, xmin, ymax, xmax] = problem.box_2d;
              // Convert 0-1000 scale to percentages
              const top = (ymin / 10) + '%';
              const left = (xmin / 10) + '%';
              const height = ((ymax - ymin) / 10) + '%';
              const width = ((xmax - xmin) / 10) + '%';

              return (
                <div
                  key={idx}
                  className="absolute border-4 border-red-500/80 rounded-[50%] shadow-[0_0_10px_rgba(239,68,68,0.5)] z-10"
                  style={{ top, left, width, height }}
                  title={problem.reason}
                >
                  <div className="absolute -top-3 -right-3 bg-red-600 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full shadow-sm">
                    {idx + 1}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="px-6 py-3 bg-white border-t border-slate-100 text-sm text-slate-500 flex justify-between items-center">
          <span>发现 {result.incorrectProblems?.length || 0} 处错误</span>
          <span className="text-xs text-slate-400">悬停圆圈查看详情</span>
        </div>
      </section>

      {/* 1. Diagnostic Report */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-rose-50 border-b border-rose-100 px-6 py-4 flex items-center gap-3">
          <div className="bg-rose-100 p-2 rounded-lg">
            <AlertCircle className="w-5 h-5 text-rose-600" />
          </div>
          <h2 className="text-lg font-semibold text-slate-800">诊断报告</h2>
        </div>
        <div className="p-6">
          <div className="mb-4">
            <h3 className="text-sm uppercase tracking-wider text-slate-500 font-bold mb-2">核心痛点</h3>
            <p className="text-slate-800 text-lg leading-relaxed font-medium">
              {result.diagnosis.corePainPoint}
            </p>
          </div>
          <div>
            <h3 className="text-sm uppercase tracking-wider text-slate-500 font-bold mb-2">错误模式</h3>
            <div className="flex flex-wrap gap-2">
              {result.diagnosis.errorPatterns.map((pattern, idx) => (
                <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-rose-50 text-rose-700 border border-rose-100">
                  {pattern}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Deep Analysis */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-indigo-50 border-b border-indigo-100 px-6 py-4 flex items-center gap-3">
          <div className="bg-indigo-100 p-2 rounded-lg">
            <Lightbulb className="w-5 h-5 text-indigo-600" />
          </div>
          <h2 className="text-lg font-semibold text-slate-800">深度错误分析</h2>
        </div>
        <div className="p-6 grid gap-6 md:grid-cols-2">
          <div className="col-span-full">
            <h3 className="text-sm font-bold text-slate-500 mb-1">题目背景</h3>
            <p className="text-slate-700">{result.deepAnalysis.problemDescription}</p>
          </div>
          
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <h3 className="text-sm font-bold text-slate-500 mb-2 flex items-center">
              <span className="w-2 h-2 rounded-full bg-red-400 mr-2"></span>
              学生思路（推测）
            </h3>
            <p className="text-slate-700 italic">"{result.deepAnalysis.studentLogic}"</p>
          </div>

          <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
             <h3 className="text-sm font-bold text-emerald-700 mb-2 flex items-center">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
              正确逻辑
            </h3>
            <p className="text-emerald-900">{result.deepAnalysis.correctionLogic}</p>
          </div>
        </div>
      </section>

      {/* 3. Action Plan */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-brand-50 border-b border-brand-100 px-6 py-4 flex items-center gap-3">
          <div className="bg-brand-100 p-2 rounded-lg">
            <Wrench className="w-5 h-5 text-brand-600" />
          </div>
          <h2 className="text-lg font-semibold text-slate-800">教学行动计划</h2>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <MessageCircle className="w-5 h-5 text-brand-500" />
              <h3 className="font-bold text-slate-800">建议话术</h3>
            </div>
            <div className="bg-slate-50 p-5 rounded-tr-2xl rounded-bl-2xl rounded-br-2xl border border-slate-200 text-slate-700 leading-relaxed relative">
              <span className="absolute -left-2 -top-2 text-4xl text-slate-200 font-serif">"</span>
              {result.actionPlan.teachingScript}
              <span className="absolute -right-2 -bottom-4 text-4xl text-slate-200 font-serif">"</span>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5">
             <div className="flex items-center gap-2 mb-2">
              <Wrench className="w-4 h-4 text-slate-400" />
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide">推荐教具</h3>
            </div>
            <p className="text-slate-800">{result.actionPlan.recommendedTools}</p>
          </div>
        </div>
      </section>

    </div>
  );
};

export default AnalysisResultView;