import { useState, useCallback } from 'preact/hooks';
import type { JSX } from 'preact';
import { validateFiles, formatFileSize } from '../../lib/validation/file';
import { applyBatchRenamePattern, downloadBlob } from '../../lib/download/index';
import { CONFIG } from '../../config';

interface FileResult {
  original: File;
  newName: string;
}

type State = 'idle' | 'selected' | 'complete';

export default function BatchRenamer(): JSX.Element {
  const [files, setFiles] = useState<FileResult[]>([]);
  const [uiState, setUiState] = useState<State>('idle');
  const [pattern, setPattern] = useState('{name}_{n}');
  const [globalError, setGlobalError] = useState('');

  const applyPattern = useCallback((fileList: File[], pat: string): FileResult[] => {
    const now = new Date();
    return fileList.map((f, i) => ({
      original: f,
      newName: applyBatchRenamePattern(f.name, pat, i, now),
    }));
  }, []);

  const handleFiles = useCallback((incoming: FileList | null) => {
    if (!incoming) return;
    const arr = Array.from(incoming);
    const { valid, errors } = validateFiles(arr);
    if (!valid) { setGlobalError(errors.join('\n')); return; }
    setGlobalError('');
    setFiles(applyPattern(arr, pattern));
    setUiState('selected');
  }, [pattern, applyPattern]);

  const handlePatternChange = useCallback((pat: string) => {
    setPattern(pat);
    setFiles((prev) => applyPattern(prev.map((f) => f.original), pat));
  }, [applyPattern]);

  const handleReset = useCallback(() => {
    setFiles([]);
    setUiState('idle');
    setGlobalError('');
  }, []);

  const handleApply = useCallback(() => {
    files.forEach((item) => {
      const blob = new Blob([item.original], { type: item.original.type });
      downloadBlob(blob, item.newName);
    });
    setUiState('complete');
  }, [files]);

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
            <span class="dropzone__hint">최대 {CONFIG.maxFileCount}개</span>
          </div>
          {globalError && <div class="alert alert-error" style="margin-top:var(--spacing-md)" role="alert"><span>⚠</span><span style="white-space:pre-line">{globalError}</span></div>}
        </div>
      )}

      {uiState === 'selected' && (
        <div class="tool-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--spacing-md)">
            <p style="font-weight:600">{files.length}개 파일</p>
            <button class="btn btn-secondary" onClick={handleReset} type="button" style="padding:6px 12px;font-size:0.85rem">초기화</button>
          </div>

          <div class="options-panel" style="margin-bottom:var(--spacing-md)">
            <div class="form-group">
              <label for="pattern-input">파일명 패턴</label>
              <input
                id="pattern-input"
                type="text"
                value={pattern}
                onInput={(e) => handlePatternChange((e.target as HTMLInputElement).value)}
              />
              <small style="color:var(--color-text-muted);font-size:0.8rem">
                사용 가능 변수: <code style="font-family:var(--font-mono)">{'{name}'}</code> 원본명 · <code style="font-family:var(--font-mono)">{'{n}'}</code> 번호(001) · <code style="font-family:var(--font-mono)">{'{date}'}</code> 날짜 · <code style="font-family:var(--font-mono)">{'{index}'}</code> 숫자
              </small>
            </div>
            <div class="pattern-preview">미리보기: {files[0]?.newName ?? '—'}</div>
          </div>

          <div class="file-list">
            {files.map((item, i) => (
              <div key={i} class="file-list-item">
                <span class="file-list-item__name" title={item.original.name}>{item.original.name}</span>
                <span style="color:var(--color-text-muted);font-size:1rem;flex-shrink:0">→</span>
                <span class="file-list-item__name" style="color:var(--color-primary);font-weight:500" title={item.newName}>{item.newName}</span>
                <span class="file-list-item__size">{formatFileSize(item.original.size)}</span>
              </div>
            ))}
          </div>

          <div class="action-row" style="margin-top:var(--spacing-md)">
            <button class="btn btn-primary btn-lg" onClick={handleApply} type="button">파일명 변경 후 다운로드</button>
          </div>
        </div>
      )}

      {uiState === 'complete' && (
        <div class="tool-box">
          <div class="alert alert-success" role="status"><span>✓</span><span>{files.length}개 파일이 다운로드되었습니다.</span></div>
          <button class="btn btn-secondary" onClick={handleReset} type="button" style="margin-top:var(--spacing-md)">새 작업</button>
        </div>
      )}
    </div>
  );
}
