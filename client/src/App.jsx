import React, { useEffect, useState } from 'react';
import {
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Save,
  Trash2,
  Sparkles,
  Layers,
  Terminal,
  GitBranch
} from 'lucide-react';
import Navbar from './components/Navbar';
import ParseTreeSVG from './components/ParseTreeSVG';
import {
  getHealth,
  getPresets,
  analyzeSyntax,
  getHistory,
  clearAllHistory,
  getSavedGrammars,
  saveGrammar
} from './lib/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('analyzer');
  const [dbStatus, setDbStatus] = useState('in-memory');
  const [presets, setPresets] = useState([]);
  const [selectedPresetId, setSelectedPresetId] = useState('');
  const [grammarName, setGrammarName] = useState('Arithmetic Expressions (LL(1))');
  const [startSymbol, setStartSymbol] = useState('E');
  const [rulesText, setRulesText] = useState(`E  -> T E'
E' -> + T E' | ε
T  -> F T'
T' -> * F T' | ε
F  -> ( E ) | id`);
  const [inputCode, setInputCode] = useState('id + id * ( id + id )');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [savedGrammars, setSavedGrammars] = useState([]);
  const [saveMsg, setSaveMsg] = useState('');

  useEffect(() => {
    getHealth()
      .then((d) => setDbStatus(d.database))
      .catch(() => setDbStatus('browser'));

    getPresets()
      .then((list) => {
        setPresets(list);
        if (list.length > 0) {
          setSelectedPresetId(list[0].id);
        }
      })
      .catch(() => {});

    loadHistory();
    loadSavedGrammars();
  }, []);

  const loadHistory = () => {
    getHistory()
      .then(setHistory)
      .catch(() => {});
  };

  const loadSavedGrammars = () => {
    getSavedGrammars()
      .then(setSavedGrammars)
      .catch(() => {});
  };

  const handleSelectPreset = (id) => {
    const p = presets.find((item) => item.id === id);
    if (!p) return;
    setSelectedPresetId(id);
    setGrammarName(p.name);
    setStartSymbol(p.startSymbol);
    setRulesText(p.rulesText);
    setInputCode(p.sampleInput);
    runAnalysis(p.rulesText, p.startSymbol, p.sampleInput, p.name);
  };

  const runAnalysis = async (
    customRules = rulesText,
    customStart = startSymbol,
    customInput = inputCode,
    customName = grammarName
  ) => {
    setLoading(true);
    try {
      const data = await analyzeSyntax({
        rulesText: customRules,
        startSymbol: customStart,
        input: customInput,
        grammarName: customName
      });
      setAnalysis(data);
      loadHistory();
    } catch (err) {
      setAnalysis({ accepted: false, message: 'Failed to analyze syntax.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveGrammar = async () => {
    try {
      await saveGrammar({
        name: grammarName || 'Custom Grammar',
        startSymbol,
        rulesText,
        sampleInput: inputCode
      });
      setSaveMsg('Saved!');
      loadSavedGrammars();
      setTimeout(() => setSaveMsg(''), 2000);
    } catch (e) {}
  };

  const clearHistory = async () => {
    await clearAllHistory();
    setHistory([]);
  };

  const activePreset = presets.find((p) => p.id === selectedPresetId);

  return (
    <div className="min-h-screen pb-16">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} dbStatus={dbStatus} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Preset Selector Bar */}
        <section className="flex flex-wrap items-center gap-2">
          <span className="mr-1 flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            Presets:
          </span>
          {presets.map((p) => (
            <button
              key={p.id}
              onClick={() => handleSelectPreset(p.id)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                selectedPresetId === p.id
                  ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-200'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {p.name}
            </button>
          ))}
        </section>

        {/* TAB 1: SYNTAX STUDIO */}
        {activeTab === 'analyzer' && (
          <div className="space-y-6">
            {/* Input Card */}
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5 shadow-xl backdrop-blur-md">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Terminal className="h-3.5 w-3.5 text-cyan-400" />
                  Input Token Stream / Expression
                </label>
                <span className="text-xs text-slate-500">
                  Active Grammar: <span className="text-slate-300">{grammarName}</span>
                </span>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && runAnalysis()}
                  placeholder="e.g. id + id * ( id + id )"
                  className="flex-1 rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 font-mono text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  onClick={() => runAnalysis()}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-60"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {loading ? 'Parsing...' : 'Analyze Syntax'}
                </button>
              </div>

              {/* Status Banner */}
              {analysis && (
                <div
                  className={`mt-4 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
                    analysis.accepted
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                      : analysis.ll1 && !analysis.ll1.isLL1
                      ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {analysis.accepted ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                  ) : analysis.ll1 && !analysis.ll1.isLL1 ? (
                    <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400" />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                  )}
                  <span className="font-medium">{analysis.message}</span>
                </div>
              )}

              {/* Lexical Tokens */}
              {analysis?.tokens?.length > 0 && (
                <div className="mt-4">
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Lexical Analysis Tokens ({analysis.tokens.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {analysis.tokens.map((tok, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-950/70 px-2.5 py-1 font-mono text-xs"
                      >
                        <span className="text-slate-400">{tok.type}</span>
                        <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-indigo-200">
                          {tok.lexeme}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Parse Tree Visualizer */}
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5 shadow-xl">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <GitBranch className="h-4 w-4 text-indigo-400" />
                  Concrete Parse Tree (CST)
                </h2>
                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm border border-indigo-400 bg-indigo-500/30" />
                    Non-Terminal
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm border border-emerald-400 bg-emerald-500/25" />
                    Terminal
                  </span>
                </div>
              </div>
              <ParseTreeSVG tree={analysis?.parseTree} />
            </div>

            {/* Stack Trace & Leftmost Derivation Grid */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5 lg:col-span-2">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                  <Layers className="h-4 w-4 text-cyan-400" />
                  LL(1) Parsing Stack Trace
                </h2>
                {analysis?.steps?.length > 0 ? (
                  <div className="max-h-80 overflow-auto rounded-xl border border-slate-800">
                    <table className="w-full text-left font-mono text-xs">
                      <thead className="sticky top-0 bg-slate-950 text-slate-400">
                        <tr>
                          <th className="px-3 py-2">#</th>
                          <th className="px-3 py-2">Stack</th>
                          <th className="px-3 py-2">Remaining Input</th>
                          <th className="px-3 py-2">Action / Production</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {analysis.steps.map((s) => (
                          <tr key={s.step} className="hover:bg-slate-800/40">
                            <td className="px-3 py-2 text-slate-500">{s.step}</td>
                            <td className="px-3 py-2 text-indigo-300">{s.stack}</td>
                            <td className="px-3 py-2 text-emerald-300">{s.input}</td>
                            <td
                              className={`px-3 py-2 ${
                                s.action === 'Accept'
                                  ? 'font-semibold text-emerald-400'
                                  : s.action.startsWith('Syntax Error')
                                  ? 'font-semibold text-rose-400'
                                  : 'text-slate-200'
                              }`}
                            >
                              {s.action}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Click "Analyze Syntax" to view stack transitions.</p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5">
                <h2 className="mb-3 text-sm font-semibold text-white">Leftmost Derivation (LMD)</h2>
                {analysis?.derivation?.length > 0 ? (
                  <div className="max-h-80 space-y-2 overflow-auto pr-1 font-mono text-xs">
                    {analysis.derivation.map((step, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-slate-200"
                      >
                        <span className="mr-2 text-slate-500">{i === 0 ? 'S:' : '⇒'}</span>
                        {step}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Derivation steps will appear here after parsing.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CFG EDITOR & LL(1) TABLE */}
        {activeTab === 'grammar' && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">Context-Free Grammar Editor</h2>
                  <button
                    onClick={handleSaveGrammar}
                    className="flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-200 hover:bg-indigo-500/25"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saveMsg || 'Save to DB'}
                  </button>
                </div>

                <div className="mb-3 grid gap-3 sm:grid-cols-3">
                  <input
                    value={grammarName}
                    onChange={(e) => setGrammarName(e.target.value)}
                    placeholder="Grammar Name"
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 sm:col-span-2"
                  />
                  <input
                    value={startSymbol}
                    onChange={(e) => setStartSymbol(e.target.value)}
                    placeholder="Start (e.g. E)"
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <textarea
                  rows={7}
                  value={rulesText}
                  onChange={(e) => setRulesText(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-sm leading-relaxed text-indigo-200 outline-none focus:border-indigo-500"
                />

                <button
                  onClick={() => runAnalysis()}
                  className="mt-3 w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Recompute FIRST, FOLLOW & LL(1) Table
                </button>
              </div>

              <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5">
                <h2 className="mb-3 text-sm font-semibold text-white">FIRST & FOLLOW Sets</h2>
                {analysis?.first ? (
                  <div className="overflow-auto rounded-xl border border-slate-800">
                    <table className="w-full text-left font-mono text-xs">
                      <thead className="bg-slate-950 text-slate-400">
                        <tr>
                          <th className="px-3 py-2">Non-Terminal</th>
                          <th className="px-3 py-2">FIRST(X)</th>
                          <th className="px-3 py-2">FOLLOW(X)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {Object.keys(analysis.first).map((nt) => (
                          <tr key={nt}>
                            <td className="px-3 py-2 font-semibold text-indigo-300">{nt}</td>
                            <td className="px-3 py-2 text-cyan-300">
                              {'{ '}
                              {analysis.first[nt].join(', ')}
                              {' }'}
                            </td>
                            <td className="px-3 py-2 text-emerald-300">
                              {'{ '}
                              {(analysis.follow[nt] || []).join(', ')}
                              {' }'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Click Recompute to inspect FIRST & FOLLOW sets.</p>
                )}
              </div>
            </div>

            {/* LL(1) Parsing Table */}
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">LL(1) Predictive Parsing Table</h2>
                {analysis?.ll1 && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      analysis.ll1.isLL1
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {analysis.ll1.isLL1 ? 'LL(1) Valid' : 'Conflicts / Left Recursion Detected'}
                  </span>
                )}
              </div>

              {analysis?.ll1?.columns?.length > 0 ? (
                <div className="overflow-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="bg-slate-950 text-slate-400">
                      <tr>
                        <th className="border-r border-slate-800 px-3 py-2">NT \ T</th>
                        {analysis.ll1.columns.map((col) => (
                          <th key={col} className="px-3 py-2">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {Object.keys(analysis.ll1.table).map((nt) => (
                        <tr key={nt}>
                          <td className="border-r border-slate-800 bg-slate-950/60 px-3 py-2 font-semibold text-indigo-300">
                            {nt}
                          </td>
                          {analysis.ll1.columns.map((col) => {
                            const entries = analysis.ll1.table[nt][col] || [];
                            const conflict = entries.length > 1;
                            return (
                              <td
                                key={col}
                                className={`px-3 py-2 ${
                                  conflict ? 'bg-rose-500/15 text-rose-300' : 'text-slate-300'
                                }`}
                              >
                                {entries.length > 0
                                  ? entries.map((r) => `${nt} → ${r.join(' ')}`).join(' | ')
                                  : '—'}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-slate-500">No table generated yet.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: TEST CASES & HISTORY */}
        {activeTab === 'history' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5">
              <h2 className="mb-3 text-sm font-semibold text-white">
                BCS503 Test Cases — {activePreset?.name || 'Preset'}
              </h2>
              <div className="space-y-2">
                {(activePreset?.testCases || []).map((tc, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3"
                  >
                    <div>
                      <div className="font-mono text-xs text-white">{tc.input}</div>
                      <div className="text-[11px] text-slate-400">
                        Expected: <span className="text-indigo-300">{tc.expected}</span> · {tc.note}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setInputCode(tc.input);
                        setActiveTab('analyzer');
                        runAnalysis(rulesText, startSymbol, tc.input, grammarName);
                      }}
                      className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-indigo-300 hover:bg-indigo-600 hover:text-white"
                    >
                      Run Test
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Parse History Log</h2>
                {history.length > 0 && (
                  <button
                    onClick={clearHistory}
                    className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear
                  </button>
                )}
              </div>
              {history.length === 0 ? (
                <p className="text-xs text-slate-500">No parses recorded yet.</p>
              ) : (
                <div className="max-h-96 space-y-2 overflow-auto pr-1">
                  {history.map((item, i) => (
                    <div
                      key={item._id || i}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-xs"
                    >
                      <div>
                        <div className="font-mono text-slate-200">{item.input}</div>
                        <div className="text-[11px] text-slate-500">
                          {item.grammarName} · {item.stepsCount} steps
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          item.accepted
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {item.accepted ? 'ACCEPTED' : 'REJECTED'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
