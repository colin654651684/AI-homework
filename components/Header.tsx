import React from 'react';
import { Brain } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-brand-500 p-2 rounded-lg shadow-sm">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">逻辑维度</h1>
            <p className="text-xs text-slate-500 font-medium">AI 作业分析师</p>
          </div>
        </div>
        <div className="hidden md:block">
          <span className="text-xs font-semibold bg-brand-50 text-brand-700 px-3 py-1 rounded-full border border-brand-100">
            教师版 v1.0
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;