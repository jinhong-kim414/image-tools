import { useState, useRef, useCallback } from 'preact/hooks';
import type { JSX } from 'preact';
import FileDropzone from './shared/FileDropzone';
import ImagePreview from './shared/ImagePreview';
import { cropImage } from '../../lib/image/crop';
import { generateFilename, downloadBlob } from '../../lib/download/index';
import { formatFileSize } from '../../lib/validation/file';
import type { CropArea } from '../../lib/image/types';

type State =
  | { status: 'idle' }
  | { status: 'fileSelected'; file: File; previewUrl: string; naturalWidth: number; naturalHeight: number }
  | { status: 'processing' }
  | { status: 'complete'; file: File; blob: Blob; resultUrl: string; filename: string }
  | { status: 'error'; message: string };

export default function ImageCropper(): JSX.Element {
  const [state, setState] = useState<State>({ status: 'idle' });
  const [cropX, setCropX] = useState('0');
  const [cropY, setCropY] = useState('0');
  const [cropW, setCropW] = useState('');
  const [cropH, setCropH] = useState('');
  const previewUrlRef = useRef<string | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  const revokeAll = useCallback(() => {
    if (previewUrlRef.current) { URL.revokeObjectURL(previewUrlRef.current); previewUrlRef.current = null; }
    if (resultUrlRef.current) { URL.revokeObjectURL(resultUrlRef.current); resultUrlRef.current = null; }
  }, []);

  const handleFile = useCallback((file: File) => {
    revokeAll();
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      previewUrlRef.current = url;
      setCropX('0');
      setCropY('0');
      setCropW(String(img.naturalWidth));
      setCropH(String(img.naturalHeight));
      setState({ status: 'fileSelected', file, previewUrl: url, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight });
    };
    img.src = url;
  }, [revokeAll]);

  const handleReset = useCallback(() => {
    revokeAll();
    setState({ status: 'idle' });
  }, [revokeAll]);

  const handleCrop = useCallback(async () => {
    if (state.status !== 'fileSelected') return;
    const { file } = state;

    const area: CropArea = {
      x: parseInt(cropX, 10) || 0,
      y: parseInt(cropY, 10) || 0,
      width: parseInt(cropW, 10) || state.naturalWidth,
      height: parseInt(cropH, 10) || state.naturalHeight,
    };

    setState({ status: 'processing' });
    try {
      const result = await cropImage(file, area);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
      const url = URL.createObjectURL(result.blob);
      resultUrlRef.current = url;
      const filename = generateFilename(file.name, result.mimeType, '_cropped');
      setState({ status: 'complete', file, blob: result.blob, resultUrl: url, filename });
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : '자르기 중 오류가 발생했습니다.' });
    }
  }, [state, cropX, cropY, cropW, cropH]);

  const handleDownload = useCallback(() => {
    if (state.status !== 'complete') return;
    downloadBlob(state.blob, state.filename);
  }, [state]);

  return (
    <div class="tool-wrapper">
      {state.status === 'idle' && (
        <div class="tool-box">
          <FileDropzone onFile={handleFile} />
        </div>
      )}

      {state.status === 'fileSelected' && (
        <div class="tool-box">
          <div class="file-info" style="margin-bottom:var(--spacing-md)">
            <span class="file-info__name">{state.file.name}</span>
            <span class="file-info__size">{state.naturalWidth}×{state.naturalHeight}px · {formatFileSize(state.file.size)}</span>
            <button class="file-info__btn" onClick={handleReset} type="button" aria-label="파일 제거">✕</button>
          </div>

          <img src={state.previewUrl} alt="미리보기" style="max-width:100%;max-height:300px;object-fit:contain;border-radius:var(--radius-md);border:1px solid var(--color-border);margin-bottom:var(--spacing-md)" />

          <div class="options-panel">
            <p style="font-size:0.85rem;color:var(--color-text-muted);margin-bottom:var(--spacing-sm)">잘라낼 영역을 픽셀 좌표로 입력하세요.</p>
            <div class="options-row">
              {[{ id: 'cx', label: 'X (시작)', val: cropX, set: setCropX }, { id: 'cy', label: 'Y (시작)', val: cropY, set: setCropY }, { id: 'cw', label: '너비 (px)', val: cropW, set: setCropW }, { id: 'ch', label: '높이 (px)', val: cropH, set: setCropH }].map(({ id, label, val, set }) => (
                <div key={id} class="form-group">
                  <label for={id}>{label}</label>
                  <input id={id} type="number" min={0} max={10000} value={val} onInput={(e) => set((e.target as HTMLInputElement).value)} />
                </div>
              ))}
            </div>
          </div>

          <div class="action-row" style="margin-top:var(--spacing-md)">
            <button class="btn btn-primary btn-lg" onClick={handleCrop} type="button">자르기</button>
            <button class="btn btn-secondary" onClick={handleReset} type="button">취소</button>
          </div>
        </div>
      )}

      {state.status === 'processing' && (
        <div class="tool-box">
          <div class="processing-overlay">
            <div class="spinner" role="status" aria-label="처리 중"></div>
            <p>이미지를 자르는 중입니다...</p>
          </div>
        </div>
      )}

      {state.status === 'complete' && (
        <div class="tool-box">
          <ImagePreview originalFile={state.file} resultBlob={state.blob} resultUrl={state.resultUrl} resultFilename={state.filename} onReset={handleReset} onDownload={handleDownload} />
        </div>
      )}

      {state.status === 'error' && (
        <div class="tool-box">
          <div class="alert alert-error" role="alert"><span>⚠</span><span>{state.message}</span></div>
          <button class="btn btn-secondary" onClick={handleReset} type="button" style="margin-top:var(--spacing-md)">다시 시도</button>
        </div>
      )}
    </div>
  );
}
