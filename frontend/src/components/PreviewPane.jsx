import React from 'react';
import { SandpackProvider, SandpackPreview } from '@codesandbox/sandpack-react';

export default function PreviewPane({ files = [] }) {
  if (!files.length) 
    return <div style={{ padding: 20 }}>No files to preview</div>;

  // Convert your files array into Sandpack format
  const sandpackFiles = {};
  files.forEach(f => {
    sandpackFiles['/' + f.path] = f.content;
  });

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div className="small">Live Preview</div>
        <div className="small">Auto-run via Sandpack</div>
      </div>

      <div style={{ flex: 1, border: '1px solid #ccc' }}>
        <SandpackProvider
          template="react"
          files={sandpackFiles}
          options={{ autorun: true }}
        >
          <SandpackPreview style={{ height: '100%' }} />
        </SandpackProvider>
      </div>
    </div>
  );
}
