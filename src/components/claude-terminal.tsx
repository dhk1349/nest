"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { X, Minus, Maximize2, Bot } from "lucide-react";

type TerminalStatus = "idle" | "connecting" | "running" | "done" | "error";

interface ClaudeTerminalProps {
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}

export function ClaudeTerminal({ open, onClose, onDone }: ClaudeTerminalProps) {
  const termRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<any>(null);
  const fitAddonRef = useRef<any>(null);
  const [xtermReady, setXtermReady] = useState(false);
  const [status, setStatus] = useState<TerminalStatus>("idle");
  const [minimized, setMinimized] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const hasStarted = useRef(false);

  // Abort streaming connection on unmount (e.g. page navigation)
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Initialize xterm when opened
  useEffect(() => {
    if (!open || !termRef.current) return;

    let terminal: any;
    let disposed = false;

    (async () => {
      const { Terminal } = await import("@xterm/xterm");
      const { FitAddon } = await import("@xterm/addon-fit");

      if (disposed) return;

      terminal = new Terminal({
        cursorBlink: false,
        disableStdin: true,
        fontSize: 13,
        lineHeight: 1.4,
        fontFamily: "'Geist Mono', 'Cascadia Code', 'Fira Code', monospace",
        theme: {
          background: "#0a0a0a",
          foreground: "#d4d4d4",
          cursor: "#d4d4d4",
          selectionBackground: "#264f78",
          black: "#0a0a0a",
          red: "#f87171",
          green: "#4ade80",
          yellow: "#facc15",
          blue: "#60a5fa",
          magenta: "#c084fc",
          cyan: "#22d3ee",
          white: "#d4d4d4",
          brightBlack: "#737373",
          brightRed: "#fca5a5",
          brightGreen: "#86efac",
          brightYellow: "#fde68a",
          brightBlue: "#93c5fd",
          brightMagenta: "#d8b4fe",
          brightCyan: "#67e8f9",
          brightWhite: "#f5f5f5",
        },
        scrollback: 10000,
        convertEol: true,
      });

      const fitAddon = new FitAddon();
      terminal.loadAddon(fitAddon);
      terminal.open(termRef.current!);

      // Small delay for DOM to settle before fitting
      requestAnimationFrame(() => {
        if (!disposed) {
          fitAddon.fit();
        }
      });

      xtermRef.current = terminal;
      fitAddonRef.current = fitAddon;

      terminal.writeln("\x1b[38;5;141m  Claude Terminal\x1b[0m");
      terminal.writeln(
        "\x1b[38;5;240m  ─────────────────────────────────────\x1b[0m"
      );
      terminal.writeln("");

      setXtermReady(true);
    })();

    return () => {
      disposed = true;
      terminal?.dispose();
      xtermRef.current = null;
      fitAddonRef.current = null;
      setXtermReady(false);
      hasStarted.current = false;
    };
  }, [open]);

  // Handle resize
  useEffect(() => {
    if (!open || minimized) return;

    const handleResize = () => {
      fitAddonRef.current?.fit();
    };

    window.addEventListener("resize", handleResize);
    const timer = setTimeout(handleResize, 150);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timer);
    };
  }, [open, minimized]);

  // Refit when un-minimized
  useEffect(() => {
    if (!minimized && open && fitAddonRef.current) {
      setTimeout(() => fitAddonRef.current?.fit(), 50);
    }
  }, [minimized, open]);

  const startProcess = useCallback(async () => {
    const terminal = xtermRef.current;
    if (!terminal) return;

    setStatus("connecting");
    terminal.writeln("\x1b[33m  ▶ Connecting to Claude...\x1b[0m");
    terminal.writeln("");

    const abort = new AbortController();
    abortRef.current = abort;

    try {
      const response = await fetch("/api/queue/process-cli", {
        method: "POST",
        signal: abort.signal,
      });

      if (!response.ok) {
        const data = await response.json();
        terminal.writeln(
          `\x1b[31m  ✗ ${data.error || "Request failed"}\x1b[0m`
        );
        setStatus("error");
        return;
      }

      setStatus("running");
      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const event = JSON.parse(line);
            switch (event.type) {
              case "status":
                terminal.writeln(`\x1b[36m  ● ${event.text}\x1b[0m`);
                terminal.writeln("");
                break;
              case "output":
                terminal.write(event.text);
                break;
              case "done":
                terminal.writeln("");
                terminal.writeln(
                  "\x1b[38;5;240m  ─────────────────────────────────────\x1b[0m"
                );
                if (event.code === 0) {
                  terminal.writeln(
                    `\x1b[32m  ✓ ${event.text}\x1b[0m`
                  );
                  setStatus("done");
                } else {
                  terminal.writeln(
                    `\x1b[31m  ✗ ${event.text}\x1b[0m`
                  );
                  setStatus("error");
                }
                onDone();
                break;
              case "error":
                terminal.writeln("");
                terminal.writeln(
                  `\x1b[31m  ✗ Error: ${event.text}\x1b[0m`
                );
                setStatus("error");
                onDone();
                break;
            }
          } catch {
            // Not JSON, write raw
            terminal.write(line);
          }
        }
      }

      // Handle remaining buffer
      if (buffer.trim()) {
        try {
          const event = JSON.parse(buffer);
          if (event.type === "done") {
            terminal.writeln("");
            terminal.writeln(
              "\x1b[38;5;240m  ─────────────────────────────────────\x1b[0m"
            );
            if (event.code === 0) {
              terminal.writeln(`\x1b[32m  ✓ ${event.text}\x1b[0m`);
              setStatus("done");
            } else {
              terminal.writeln(`\x1b[31m  ✗ ${event.text}\x1b[0m`);
              setStatus("error");
            }
            onDone();
          }
        } catch {
          terminal.write(buffer);
        }
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        terminal.writeln("");
        terminal.writeln("\x1b[33m  ⚠ Process cancelled\x1b[0m");
        setStatus("idle");
      } else {
        terminal.writeln("");
        terminal.writeln(
          `\x1b[31m  ✗ Connection error: ${err.message}\x1b[0m`
        );
        setStatus("error");
      }
    }
  }, [onDone]);

  // Auto-start when xterm is ready
  useEffect(() => {
    if (xtermReady && status === "idle" && !hasStarted.current) {
      hasStarted.current = true;
      startProcess();
    }
  }, [xtermReady, status, startProcess]);

  const handleClose = () => {
    abortRef.current?.abort();
    setStatus("idle");
    onClose();
  };

  if (!open) return null;

  const statusConfig: Record<
    TerminalStatus,
    { color: string; label: string }
  > = {
    idle: { color: "bg-neutral-500", label: "Idle" },
    connecting: { color: "bg-yellow-500 animate-pulse", label: "Connecting" },
    running: { color: "bg-blue-500 animate-pulse", label: "Running" },
    done: { color: "bg-green-500", label: "Complete" },
    error: { color: "bg-red-500", label: "Error" },
  };

  const { color, label } = statusConfig[status];

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 bg-[#0a0a0a] border border-neutral-800 rounded-lg shadow-2xl overflow-hidden transition-all duration-200 ease-in-out ${
        minimized ? "w-80 h-10" : "w-[600px] h-[380px]"
      }`}
      style={{
        boxShadow:
          "0 0 0 1px rgba(255,255,255,0.05), 0 20px 60px rgba(0,0,0,0.5)",
      }}
    >
      {/* Title bar */}
      <div
        className="flex items-center justify-between px-3 h-10 bg-neutral-900/80 backdrop-blur border-b border-neutral-800 cursor-default select-none"
        onDoubleClick={() => setMinimized(!minimized)}
      >
        <div className="flex items-center gap-2.5">
          <Bot className="h-4 w-4 text-neutral-400" />
          <span className="text-[13px] font-medium text-neutral-300">
            Claude Terminal
          </span>
          <div className="flex items-center gap-1.5 ml-1">
            <div className={`h-2 w-2 rounded-full ${color}`} />
            <span className="text-[11px] text-neutral-500">{label}</span>
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          <button
            onClick={() => setMinimized(!minimized)}
            className="p-1.5 rounded hover:bg-neutral-700/50 text-neutral-500 hover:text-neutral-300 transition-colors"
            title={minimized ? "Expand" : "Minimize"}
          >
            {minimized ? (
              <Maximize2 className="h-3 w-3" />
            ) : (
              <Minus className="h-3 w-3" />
            )}
          </button>
          <button
            onClick={handleClose}
            className="p-1.5 rounded hover:bg-red-500/20 text-neutral-500 hover:text-red-400 transition-colors"
            title="Close"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Terminal content */}
      {!minimized && (
        <div
          ref={termRef}
          className="w-full"
          style={{ height: "calc(100% - 40px)" }}
        />
      )}
    </div>
  );
}
