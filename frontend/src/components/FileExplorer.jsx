import React from 'react';

export default function FileExplorer({ files, activePath, onSelect, onDelete }){
  return (
    <div>
      <div className="small">Files</div>
      <div className="file-list">
        {files.map(f => (
          <div key={f.path} className={'file-item ' + (f.path === activePath ? 'active' : '')} onClick={()=>onSelect(f.path)}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
              <div>{f.path}</div>
              <div style={{display:'flex', gap:6}}>
                <button className="btn" onClick={(e)=>{ e.stopPropagation(); onDelete(f.path); }}>Del</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
