import { useState, useRef, useCallback } from 'preact/hooks';
import type { JSX } from 'preact';
import FileDropzone from './shared/FileDropzone';
import ImagePreview from './shared/ImagePreview';
import { rotateImage } from '../../lib/image/rotate';
import { generateFilename, downloadBlob } from '../../lib/download/index';
import { formatFileSize } from '../../lib/validation/file';
import type { FlipDirection, RotationAngle } from '../../lib/image/types';

const ROTATIONS: { angle: RotationAngle; label: string; icon: string }[] = [
  { angle: 90, label: '90° 오른쪽', icon: '↻' },
  { angle: 270, label: '90° 왼쪽', icon: '↺' },
  { angle: 180, label: '180°', icon: '↕' },
];

const FLIPS: { dir: FlipDirection; label: string; icon: string }[] = [
  { dir: 'horizontal', label: '좌우 반전', icon: '↔' },
  { dir: 'vertical', label: '상하 반전', icon: '↕' },
];

type State =
  | { status: 'idle' }
  | { status: 'fileSelected'; file: File }
  | { status: 'processing' }
  | { status: 'complete'; file: File; blob: Blob; resultUrl: string; filename: string }
  | { status: 'error'; message: string };

export default function ImageRotator(): JSX.Element {
  const [state, setState] = useState<State>({ status: 'idle' });
  const [angle, setAngle] = useState<RotationAngle>(90);
  const [flip, setFlip] = useState<FlipDirection | undefined>(undefined);
  const resultUrlRef = useRef<string | null>(null);

  const revokeResultUrl = useCallback(() => {
    if (resultUrlRef.current) { URL.revokeObjectURL(resultUrlRef.current); resultUrlRef.current = null; }
  }, []);

  const handleFile = useCallback((file: File) => {
    revokeResultUrl();
    setState({ status: 'fileSelected', file });
  }, [revokeResultUrl]);

  const handleReset = useCallback(() => {
    revokeResultUrl();
    setState({ status: 'idle' });
  }, [revokeResultUrl]);

  const handleProcess = useCallback(async () => {
    if (state.status !== 'fileSelected') return;
    const { file } = state;

    setState({ status: 'processing' });
    try {
      const result = await rotateImage(file, flip ? 0 : angle, flip);
      revokeResultUrl();
      const url = URL.createObjectURL(result.blob);
      resultUrlRef.current = url;
      const suffix = flip ? `_flip_${flip}` : `_rotate${angle}`;
      const filename = generateFilename(file.name, result.mimeType, suffix);
      setState({ status: 'complete', file, blob: result.blob, resultUrl: url, filename });
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : '처리 중 오류가 발생했습니다.' });
    }
  }, [state, angle, flip, revokeResultUrl]);

  const handleDownload = useCallback(() => {
    if (state.status !== 'complete') return;
    downloadBlob(state.blob, state.filename);
  }, [state]);

  return (
    <div class="tool-wrapper">
      {state.status === 'idle' && (
        <div class="tool-box"><FileDropzone onFile={handleFile} /></div>
      )}

      {state.status === 'fileSelected' && (
        <div class="tool-box">
          <div class="file-info" style="margin-bottom:var(--spacing-md)">
            <span class="file-info__name">{state.file.name}</span>
            <span class="file-info__size">{formatFileSize(state.file.size)}</span>
            <button class="file-info__btn" onClick={handleReset} type="button" aria-label="파일 제거">✕</button>
          </div>

          <div class="options-panel">
            <p style="font-size:0.9rem;font-weight:500;margin-bottom:var(--spacing-sm)">회전</p>
            <div class="rotate-grid" style="margin-bottom:var(--spacing-md)">
              {ROTATIONS.map((r) => (
                <button
                  key={r.angle}
                  class="rotate-btn"
                  style={angle === r.angle && !flip ? 'border-color:var(--color-primary);color:var(--color-primary)' : ''}
                  onClick={() => { setAngle(r.angle); setFlip(undefined); }}
                  type="button"
                >
                  <span class="rotate-btn__icon">{r.icon}</span>
                  {r.label}
                </button>
              ))}
            </div>

            <p style="font-size:0.9rem;font-weight:500;margin-bottom:var(--spacing-sm)">반전</p>
            <div class="rotate-grid">
              {FLIPS.map((f) => (
                <button
                  key={f.dir}
                  class="rotate-btn"
                  style={flip === f.dir ? 'border-color:var(--color-primary);color:var(--color-primary)' : ''}
                  onClick={() => setFlip(flip === f.dir ? undefined : f.dir)}
                  type="button"
                >
                  <span class="rotate-btn__icon">{f.icon}</span>
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div class="action-row" style="margin-top:var(--spacing-md)">
            <button class="btn btn-primary btn-lg" onClick={handleProcess} type="button">적용하기</button>
            <button class="btn btn-secondary" onClick={handleReset} type="button">취소</button>
          </div>
        </div>
      )}

      {state.status === 'processing' && (
        <div class="tool-box">
          <div class="processing-overlay">
            <div class="spinner" role="status" aria-label="처리 중"></div>
            <p>이미지를 처리하는 중입니다...</p>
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
