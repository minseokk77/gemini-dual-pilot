import React, { useState, useEffect } from 'react';
import { Rocket, Shield, Users, Activity, MessageSquare, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const App = () => {
  const [agents, setAgents] = useState([
    { id: 'antigravity', name: 'Antigravity (Master)', status: 'Online', type: 'Primary' },
    { id: 'guest', name: 'Gemini CLI (Guest)', status: 'Checking...', type: 'Secondary' }
  ]);
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    // Initial auth check
    // @ts-ignore
    const vscode = acquireVsCodeApi();
    vscode.postMessage({ type: 'checkAuth' });

    const handleMessage = (event: MessageEvent) => {
        const message = event.data;
        switch (message.type) {
            case 'authStatus':
                setAgents(prev => prev.map(a => 
                    a.id === 'guest' ? { ...a, status: message.value ? 'Online' : 'Not Logged In' } : a
                ));
                break;
            case 'promptResult':
                setLogs(prev => [...prev, `[GUEST]: ${message.value.content || message.value.error}`]);
                break;
        }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleDelegate = () => {
    // @ts-ignore
    const vscode = acquireVsCodeApi();
    vscode.postMessage({ type: 'delegatePrompt', value: 'Verify the current project structure' });
    setLogs(prev => [...prev, '[MASTER]: Requesting project verification from Guest...']);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-200 p-6 font-sans">
      {/* Header */}
      <header className="flex items-center justify-between mb-8 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-500/20">
            <Rocket size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">Gemini Dual-Pilot</h1>
            <p className="text-xs text-slate-500 font-medium">Multi-Agent Orchestration System</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={handleDelegate}
            className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-1.5 px-4 rounded-full transition-all shadow-lg shadow-indigo-600/20"
          >
            Run Delegation
          </button>
          <div className="flex items-center gap-2 bg-slate-900/50 px-3 py-1.5 rounded-full border border-slate-800">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-medium">System Active</span>
          </div>
        </div>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Agent Cards */}
        {agents.map((agent) => (
          <motion.div 
            key={agent.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 p-5 rounded-2xl hover:border-indigo-500/50 transition-colors"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 rounded-xl ${agent.id === 'antigravity' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-500/10 text-slate-400'}`}>
                {agent.id === 'antigravity' ? <Shield size={20} /> : <Users size={20} />}
              </div>
              <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded ${
                agent.id === 'antigravity' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-700/50 text-slate-400'
              }`}>
                {agent.type}
              </span>
            </div>
            <h3 className="font-semibold text-white mb-1">{agent.name}</h3>
            <p className={`text-xs ${agent.status.includes('Not') ? 'text-rose-400' : agent.status.includes('Checking') ? 'text-amber-400' : 'text-emerald-400'}`}>
                {agent.status}
            </p>
          </motion.div>
        ))}

        {/* Collaborative Logs */}
        <div className="md:col-span-3 bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-2xl overflow-hidden mt-2">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60 font-mono">
                <div className="flex items-center gap-2">
                    <Terminal size={16} className="text-indigo-400" />
                    <span className="text-sm font-semibold text-slate-300 italic">Collaborative Logs_</span>
                </div>
            </div>
            <div className="p-6 h-[400px] overflow-y-auto font-mono text-sm space-y-3">
                {logs.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center opacity-50">
                         <Activity className="mx-auto text-slate-800 mb-3 animate-spin-slow" size={48} />
                         <p className="text-slate-500 italic">[SYSTEM]: Awaiting multi-agent activity...</p>
                    </div>
                ) : (
                    logs.map((log, i) => (
                        <motion.div 
                            key={i} 
                            initial={{ opacity: 0, x: -10 }} 
                            animate={{ opacity: 1, x: 0 }}
                            className={`${i % 2 === 0 ? 'text-indigo-300' : 'text-slate-400'} border-l-2 border-slate-800 pl-3 py-1`}
                        >
                            {log}
                        </motion.div>
                    ))
                )}
            </div>
        </div>
      </main>

      <footer className="mt-8 text-center">
          <p className="text-[10px] text-slate-700 font-mono tracking-widest uppercase">Powered by Antigravity Engine v0.0.1</p>
      </footer>
    </div>
  );
};

export default App;
