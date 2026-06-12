import { useState, useCallback } from 'preact/hooks';
import type { JSX } from 'preact';
import { validateFiles, formatFileSize } from '../../lib/validation/file';
import { resizeImage } from '../../lib/image/resize';
import { generateFilename, downloadBlob } from '../../lib/download/index';
import { CONFIG } from '../../config';

interface FileResult {
  file: File;
  status: 'pending' | 'done' | 'error';
  blob?: Blob;
  filename?: string;
  error?: string;
}

type State = 'idle' | 'selected' | 'processing' | 'complete' | 'error';

export default function BatchResizer(): JSX.Element {
  const [files, setFiles] = useState<FileResult[]>([]);
  const [uiState, setUiState] = useState<State>('idle');
  const [widthInput, setWidthInput] = useState('1280');
  const [heightInput, setHeightInput] = useState('');
  const [lockRatio, setLockRatio] = useState(true);
  const [globalError, setGlobalError] = useState('');

  const handleFiles = useCallback((incoming: FileList | null) => {
    if (!incoming) return;
    const arr = Array.from(incoming);
    const { valid, errors } = validateFiles(arr);
    if (!valid) { setGlobalError(errors.join('\n')); return; }
    setGlobalError('');
    setFiles(arr.map((f) => ({ file: f, status: 'pending' })));
    setUiState('selected');
  }, []);

  const handleReset = useCallback(() => {
    setFiles([]);
    setUiState('idle');
    setGlobalError('');
  }, []);

  const handleProcess = useCallback(async () => {
    if (uiState !== 'selected') return;
    setUiState('processing');

    const updated = [...files];
    for (let i = 0; i < updated.length; i++) {
      const item = updated[i];
      if (!item) continue;
      try {
        const result = await resizeImage(item.file, {
          width: parseInt(widthInput, 10) || undefined,
          height: parseInt(heightInput, 10) || undefined,
          maintainAspectRatio: lockRatio,
        });
        const filename = generateFilename(item.file.name, result.mimeType, '_resized');
        updated[i] = { ...item, status: 'done', blob: result.blob, filename };
      } catch (err) {
        updated[i] = { ...item, status: 'error', error: err instanceof Error ? err.message : '오류' };
      }
      setFiles([...updated]);
    }
    setUiState('complete');
  }, [uiState, files, widthInput, heightInput, lockRatio]);

  const handleDownloadAll = useCallback(() => {
    files.forEach((item) => {
      if (item.status === 'done' && item.blob && item.filename) {
        downloadBlob(item.blob, item.filename);
      }
    });
  }, [files]);

  const doneCount = files.filter((f) => f.status === 'done').length;

  return (
    <div class="tool-wrapper">
      {uiState === 'idle' && (
        <div class="tool-box">
          <div
            class="dropzone"
            role="button"
            tabIndex={0}
            aria-label="여러 이미지 파일을 선택하세요"
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') (e.currentTarget.querySelector('input') as HTMLInputElement)?.click(); }}
          >
            <input
              type="file"
              class="dropzone__input"
              accept={CONFIG.supportedMimeTypes.join(',')}
              multiple
              onChange={(e) => handleFiles((e.target as HTMLInputElement).files)}
              tabIndex={-1}
              aria-hidden="true"
            />
            <span class="dropzone__icon">📁</span>
            <span class="dropzone__label">여러 파일을 끌어다 놓거나 클릭하여 선택</span>
            <span class="dropzone__hint">최대 {CONFIG.maxFileCount}개 · 각 {formatFileSize(CONFIG.maxFileSize)}</span>
          </div>
          {globalError && <div class="alert alert-error" style="margin-top:var(--spacing-md)" role="alert"><span>⚠</span><span style="white-space:pre-line">{globalError}</span></div>}
        </div>
      )}

      {(uiState === 'selected' || uiState === 'processing' || uiState === 'complete') && (
        <div class="tool-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--spacing-md)">
            <p style="font-weight:600">{files.length}개 파일 선택됨</p>
            {uiState === 'selected' && <button class="btn btn-secondary" onClick={handleReset} type="button" style="padding:6px 12px;font-size:0.85rem">초기화</button>}
          </div>

          {uiState === 'selected' && (
            <div class="options-panel" style="margin-bottom:var(--spacing-md)">
              <div class="options-row">
                <div class="form-group">
                  <label for="bw">너비 (px)</label>
                  <input id="bw" type="number" min={1} max={10000} value={widthInput} onInput={(e) => setWidthInput((e.target as HTMLInputElement).value)} />
                </div>
                <div class="form-group">
                  <label for="bh">높이 (px, 선택)</label>
                  <input id="bh" type="number" min={1} max={10000} value={heightInput} placeholder="비워두면 자동" onInput={(e) => setHeightInput((e.target as HTMLInputElement).value)} />
                </div>
              </div>
              <label style="display:flex;align-items:center;gap:8px;font-size:0.9rem;cursor:pointer">
                <input type="checkbox" checked={lockRatio} onChange={(e) => setLockRatio((e.target as HTMLInputElement).checked)} />
                비율 유지
              </label>
            </div>
          )}

          <div class="file-list">
            {files.map((item, i) => (
              <div key={i} class={`file-list-item${item.status === 'done' ? ' file-list-item--done' : item.status === 'error' ? ' file-list-item--error' : ''}`}>
                <span class={`status-badge status-badge--${item.status === 'pending' ? 'pending' : item.status === 'done' ? 'done' : 'error'}`}>
                  {item.status === 'done' ? '✓' : item.status === 'error' ? '✕' : '·'}
                </span>
                <span class="file-list-item__name">{item.file.name}</span>
                <span class="file-list-item__size">{formatFileSize(item.file.size)}</span>
                {item.status === 'done' && item.blob && item.filename && (
                  <button class="btn btn-secondary" style="padding:4px 10px;font-size:0.8rem" onClick={() => downloadBlob(item.blob!, item.filename!)} type="button">⬇</button>
                )}
              </div>
            ))}
          </div>

          {uiState === 'processing' && (
            <div class="processing-overlay" style="padding:var(--spacing-lg)">
              <div class="spinner" role="status" aria-label="처리 중"></div>
              <p>처리 중... ({doneCount}/{files.length})</p>
            </div>
          )}

          <div class="action-row" style="margin-top:var(--spacing-md)">
            {uiState === 'selected' && (
              <button class="btn btn-primary btn-lg" onClick={handleProcess} type="button">일괄 크기 변경</button>
            )}
            {uiState === 'complete' && doneCount > 0 && (
              <button class="btn btn-primary btn-lg" onClick={handleDownloadAll} type="button">⬇ 전체 다운로드 ({doneCount}개)</button>
            )}
            {uiState === 'complete' && (
              <button class="btn btn-secondary" onClick={handleReset} type="button">새 작업</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
