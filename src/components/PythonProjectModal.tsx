import React, { useState } from 'react';
import { X, Download, Copy, Check, Terminal } from 'lucide-react';
import JSZip from 'jszip';
import { PYTHON_PROJECT_FILES, PythonFile } from '../pythonCodebase';
import { datasetToCSV } from '../ml/datasetGenerator';
import { DataSample } from '../ml/types';

interface PythonProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  dataset: DataSample[];
}

export const PythonProjectModal: React.FC<PythonProjectModalProps> = ({
  isOpen,
  onClose,
  dataset,
}) => {
  const [selectedFile, setSelectedFile] = useState<PythonFile>(
    PYTHON_PROJECT_FILES[6] // default to game.py
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();

      // Add data CSV
      const csv = datasetToCSV(dataset);
      zip.file('data/game_states.csv', csv);

      // Add all Python files
      PYTHON_PROJECT_FILES.forEach((f) => {
        zip.file(f.path, f.content);
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'MINDMAZE_Python_Project.zip');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Failed to generate zip:', err);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              Complete Python Desktop Project Source & Exporter
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Production-ready Pygame + scikit-learn + pandas + matplotlib implementation for Windows/macOS/Linux
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleDownloadZip}
              disabled={isZipping}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              {isZipping ? 'Generating ZIP...' : 'Download Project (.ZIP)'}
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick execution instructions bar */}
        <div className="px-6 py-2.5 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-slate-300">Run locally:</span>
            <code className="text-emerald-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              pip install -r requirements.txt &amp;&amp; python src/data_generation.py &amp;&amp; python src/train_cart.py &amp;&amp; python src/train_lda.py &amp;&amp; python src/game.py
            </code>
          </div>
        </div>

        {/* Body Layout: Sidebar file tree + Code viewer */}
        <div className="flex-1 flex overflow-hidden">
          {/* File Explorer Sidebar */}
          <div className="w-64 border-r border-slate-800 bg-slate-950/40 p-4 overflow-y-auto space-y-1 shrink-0">
            <div className="text-[11px] font-mono uppercase text-slate-500 tracking-wider mb-2">
              Project Structure
            </div>

            {PYTHON_PROJECT_FILES.map((file) => (
              <button
                key={file.path}
                onClick={() => setSelectedFile(file)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono transition-colors cursor-pointer flex flex-col ${
                  selectedFile.path === file.path
                    ? 'bg-slate-800 text-emerald-300 border border-slate-700 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <span>{file.filename}</span>
                <span className="text-[10px] text-slate-500 truncate mt-0.5">
                  {file.path}
                </span>
              </button>
            ))}

            <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-500">
              <span>+ data/game_states.csv</span>
              <br />
              <span>+ models/*.pkl (auto-saved)</span>
            </div>
          </div>

          {/* Code Viewer Panel */}
          <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
            {/* File info and Copy bar */}
            <div className="flex items-center justify-between px-6 py-2.5 border-b border-slate-800 bg-slate-900/40 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-mono text-emerald-400 font-semibold">
                  {selectedFile.path}
                </span>
                <span className="text-slate-500">&mdash;</span>
                <span className="text-slate-400 text-[11px]">
                  {selectedFile.description}
                </span>
              </div>
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy File</span>
                  </>
                )}
              </button>
            </div>

            {/* Code Content */}
            <div className="flex-1 p-6 overflow-auto">
              <pre className="font-mono text-xs text-slate-300 leading-relaxed whitespace-pre selection:bg-emerald-950 selection:text-emerald-200">
                {selectedFile.content}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
