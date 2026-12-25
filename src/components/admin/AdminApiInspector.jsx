import React from 'react';

export default function AdminApiInspector({ logs }) {
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-marble text-3xl font-bold text-cobalt">Dev API Inspector</h1>
          <p className="text-sm text-slate-ink">
            Simulated REST calls showing masked Bearer auth, CSRF prefixes, and redacted passwords.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 border border-red-200 text-xs font-bold">
          Disable in Production
        </span>
      </div>

      <div className="space-y-2.5">
        {logs.map((log) => (
          <div
            key={log.id}
            className="bg-cobalt text-[#DDE6F1] rounded-xl p-4 font-mono text-xs space-y-2 border border-[#9B8663]/30"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-antique text-white font-bold text-[10px]">
                  {log.method}
                </span>
                <span className="text-white font-semibold">{log.endpoint}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#BAC8D9]">
                <span>Auth: {log.auth}</span>
                <span>CSRF: {log.csrf}</span>
                <span
                  className={
                    log.status >= 400 ? 'text-red-300 font-bold' : 'text-[#A8E0C1] font-bold'
                  }
                >
                  {log.status}
                </span>
                <span>{log.time}</span>
              </div>
            </div>
            <pre className="text-[11px] text-[#CBD8E8] overflow-x-auto bg-black/25 p-2.5 rounded-lg">
              {JSON.stringify(log.payload, null, 2)}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}