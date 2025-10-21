import React, { useMemo, useState } from "react";
import { Sandpack } from "@codesandbox/sandpack-react";

export default function Editor({ files, activePath, onChange, projectId }) {
  const [copied, setCopied] = useState(false);

  // ✅ Copy Project ID Function
  const handleCopyId = async () => {
    try {
      if (!projectId) {
        alert("❌ No Project ID available to copy!");
        return;
      }

      // Write to clipboard (works on localhost or https)
      await navigator.clipboard.writeText(projectId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
      alert("❌ Could not copy Project ID. Try manually copying it.");
    }
  };

  // ✅ Prepare files for Sandpack
  const sandpackFiles = useMemo(() => {
    const obj = {};
    files.forEach((f) => {
      obj["/" + f.path] = f.content;
    });

    if (!obj["/public/index.html"]) {
      obj["/public/index.html"] = `<!doctype html><html><head><meta charset="utf-8" /></head><body><div id="root"></div></body></html>`;
    }
    return obj;
  }, [files]);

  const customSetup = {
    entry: "/src/index.jsx",
    dependencies: { react: "18.2.0", "react-dom": "18.2.0" },
  };

  return (
    <div style={{ position: "relative", backgroundColor: "#0d1117" }}>
      {/* ✅ Copy Project ID Button */}
      <div style={{ position: "absolute", top: "10px", right: "10px", zIndex: 10 }}>
        <button
          onClick={handleCopyId}
          style={{
            background: copied ? "#16a34a" : "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "6px",
            padding: "6px 10px",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: "500",
            transition: "all 0.3s ease",
          }}
        >
          {copied ? "✅ Copied!" : "📋 Copy Project ID"}
        </button>
      </div>

      {/* ✅ Sandpack Editor */}
      <Sandpack
        template="react"
        files={sandpackFiles}
        customSetup={customSetup}
        options={{
          showLineNumbers: true,
          showInlineErrors: true,
          showConsole: true,
          autorun: true,
        }}
        theme="dark"
        themeOptions={{ editor: { fontSize: 13 } }}
        onFileChange={(path, code) => {
          const p = path.replace(/^\//, "");
          onChange(p, code);
        }}
      />
    </div>
  );
}
