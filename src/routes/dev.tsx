import { useEffect, useState, useCallback } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dev")({
  component: DevPanel,
});

interface AgentLog {
  run_id: string;
  agent: string;
  timestamp: number;
  execution_time: number;
  error: string | null;
  input_preview: string;
  output_preview: string;
}

interface AgentStat {
  total_calls: number;
  avg_time: number;
  errors: number;
}

interface GraphStatus {
  status: string;
  orchestrator: string;
  uptime_seconds: number;
  total_agents: number;
  agent_stats: Record<string, AgentStat>;
}

function DevPanel() {
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [status, setStatus] = useState<GraphStatus | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:8000/graph/logs?limit=20");
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs ?? []);
      }
    } catch { /* backend may not be running */ }
  }, []);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:8000/graph/status");
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
      }
    } catch { /* backend may not be running */ }
  }, []);

  useEffect(() => {
    fetchLogs();
    fetchStatus();
  }, [fetchLogs, fetchStatus]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchLogs();
      fetchStatus();
    }, 3000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchLogs, fetchStatus]);

  const clearLogs = async () => {
    try {
      await fetch("http://localhost:8000/graph/logs/clear", { method: "POST" });
      setLogs([]);
    } catch { /* noop */ }
  };

  return (
    <div className="min-h-screen bg-black text-green-400 p-6 font-mono">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-green-300 tracking-wider">
            ⚡ Agentic Orchestration Panel
          </h1>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-green-700 text-green-400 hover:bg-green-950"
              onClick={() => setAutoRefresh(!autoRefresh)}
            >
              {autoRefresh ? "⏸ Pause" : "▶ Auto"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-green-700 text-green-400 hover:bg-green-950"
              onClick={clearLogs}
            >
              🗑 Clear
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-green-700 text-green-400 hover:bg-green-950"
              onClick={() => { fetchLogs(); fetchStatus(); }}
            >
              🔄 Refresh
            </Button>
          </div>
        </div>

        {/* Status Bar */}
        {status && (
          <Card className="bg-gray-950 border-green-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-green-300 text-sm">
                📊 Graph Status — Uptime: {Math.floor(status.uptime_seconds)}s
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 text-xs">
                <div className="flex items-center gap-1">
                  <span className="text-green-600">Status:</span>
                  <Badge variant="outline" className="border-green-600 text-green-400">
                    {status.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-green-600">Orchestrator:</span>
                  <span className="text-green-300">{status.orchestrator}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-green-600">Agents:</span>
                  <span className="text-green-300">{status.total_agents}</span>
                </div>
              </div>
              {status.agent_stats && Object.keys(status.agent_stats).length > 0 && (
                <div className="mt-3 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                  {Object.entries(status.agent_stats).map(([name, stat]) => (
                    <div key={name} className="border border-green-900 rounded p-2 text-xs">
                      <div className="text-green-400 font-semibold truncate">{name}</div>
                      <div className="text-green-600">Calls: {stat.total_calls}</div>
                      <div className="text-green-600">Avg: {stat.avg_time}s</div>
                      <div className={stat.errors > 0 ? "text-red-400" : "text-green-600"}>
                        Errors: {stat.errors}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Pipeline Visualization */}
        <Card className="bg-gray-950 border-green-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-green-300 text-sm">
              🔄 Execution Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-xs flex-wrap">
              <Badge className="bg-green-900 text-green-300 border-green-700">START</Badge>
              <span className="text-green-700">→</span>
              <Badge className="bg-gray-800 text-green-300 border-green-700">Intent Detection</Badge>
              <span className="text-green-700">→</span>
              <Badge className="bg-gray-800 text-green-300 border-green-700">Router</Badge>
              <span className="text-green-700">→</span>
              <Badge className="bg-gray-800 text-green-300 border-green-700">Invoke Agents</Badge>
              <span className="text-green-700">→</span>
              <Badge className="bg-gray-800 text-green-300 border-green-700">Aggregator</Badge>
              <span className="text-green-700">→</span>
              <Badge className="bg-gray-800 text-green-300 border-green-700">Format Response</Badge>
              <span className="text-green-700">→</span>
              <Badge className="bg-green-900 text-green-300 border-green-700">END</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Execution Logs */}
        <Card className="bg-gray-950 border-green-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-green-300 text-sm">
              📋 Agent Execution Logs ({logs.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {logs.length === 0 && (
              <div className="text-green-700 text-xs italic">
                No agent executions yet. Send a message to the AI Placement Mentor.
              </div>
            )}
            {logs.map((log, i) => (
              <div key={`${log.run_id}-${log.agent}-${i}`} className="border border-green-900 rounded p-3 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`border-green-600 text-green-400 ${
                        log.error ? "border-red-600 text-red-400" : ""
                      }`}
                    >
                      {log.agent}
                    </Badge>
                    <span className="text-green-600">#{log.run_id}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-green-600">{log.execution_time}s</span>
                    {log.error && (
                      <Badge variant="outline" className="border-red-600 text-red-400">
                        ERROR
                      </Badge>
                    )}
                  </div>
                </div>
                <details>
                  <summary className="text-green-500 cursor-pointer hover:text-green-300">
                    Input Preview
                  </summary>
                  <pre className="mt-1 text-green-700 bg-black p-1 rounded overflow-x-auto">
                    {log.input_preview}
                  </pre>
                </details>
                <details className="mt-1">
                  <summary className="text-green-500 cursor-pointer hover:text-green-300">
                    Output Preview
                  </summary>
                  <pre className="mt-1 text-green-700 bg-black p-1 rounded overflow-x-auto whitespace-pre-wrap">
                    {log.output_preview}
                  </pre>
                </details>
                {log.error && (
                  <div className="mt-1 text-red-500">Error: {log.error}</div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Architecture Overview */}
        <Card className="bg-gray-950 border-green-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-green-300 text-sm">
              🏗 Agent Architecture
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
              {[
                { name: "company_agent", desc: "Company Intelligence, FAQs, Culture" },
                { name: "resume_agent", desc: "Parsing, Scoring, Strengths, Weaknesses" },
                { name: "career_agent", desc: "Role Recommendations, Fit Analysis" },
                { name: "skill_agent", desc: "Gap Analysis, Learning Roadmap" },
                { name: "interview_agent", desc: "Difficulty, Probability, Prep, Resources" },
                { name: "comparator_agent", desc: "Multi-dimension Company Comparison" },
                { name: "mentor_agent", desc: "Master Orchestrator — Synthesizes Output" },
              ].map((a) => (
                <div key={a.name} className="border border-green-900 rounded p-2">
                  <div className="text-green-400 font-semibold">{a.name}</div>
                  <div className="text-green-600 mt-0.5">{a.desc}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
