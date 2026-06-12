import { useState, useRef, useCallback } from 'preact/hooks';
import type { JSX } from 'preact';
import FileDropzone from './shared/FileDropzone';
import ImagePreview from './shared/ImagePreview';
import { resizeImage, calculateDimensions } from '../../lib/image/resize';
import { generateFilename, downloadBlob } from '../../lib/download/index';
import { formatFileSize } from '../../lib/validation/file';
import type { ImageDimensions } from '../../lib/image/types';

type ResizeMode = 'pixels' | 'percent';

type State =
  | { status: 'idle' }
  | { status: 'fileSelected'; file: File; original: ImageDimensions }
  | { status: 'processing' }
  | { status: 'complete'; file: File; blob: Blob; resultUrl: string; filename: string }
  | { status: 'error'; message: string };

export default function ImageResizer(): JSX.Element {
  const [state, setState] = useState<State>({ status: 'idle' });
  const [mode, setMode] = useState<ResizeMode>('pixels');
  const [widthInput, setWidthInput] = useState('');
  const [heightInput, setHeightInput] = useState('');
  const [percent, setPercent] = useState(50);
  const [lockRatio, setLockRatio] = useState(true);
  const resultUrlRef = useRef<string | null>(null);
  const originalRef = useRef<ImageDimensions | null>(null);

  const revokeResultUrl = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
  }, []);

  const handleFile = useCallback((file: File) => {
    revokeResultUrl();
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      originalRef.current = dims;
      setWidthInput(String(dims.width));
      setHeightInput(String(dims.height));
      setState({ status: 'fileSelected', file, original: dims });
    };
    img.src = url;
  }, [revokeResultUrl]);

  const handleWidthChange = useCallback((val: string) => {
    setWidthInput(val);
    if (lockRatio && originalRef.current && val !== '') {
      const w = parseInt(val, 10);
      if (!isNaN(w) && w > 0) {
        const { width, height } = calculateDimensions(originalRef.current, {
          width: w,
          maintainAspectRatio: true,
        });
        setHeightInput(String(height));
        void width; // used indirectly
      }
    }
  }, [lockRatio]);

  const handleHeightChange = useCallback((val: string) => {
    setHeightInput(val);
    if (lockRatio && originalRef.current && val !== '') {
      const h = parseInt(val, 10);
      if (!isNaN(h) && h > 0) {
        const { width } = calculateDimensions(originalRef.current, {
          height: h,
          maintainAspectRatio: true,
        });
        setWidthInput(String(width));
      }
    }
  }, [lockRatio]);

  const handleReset = useCallback(() => {
    revokeResultUrl();
    setState({ status: 'idle' });
  }, [revokeResultUrl]);

  const handleResize = useCallback(async () => {
    if (state.status !== 'fileSelected') return;
    const { file } = state;

    setState({ status: 'processing' });
    try {
      const options =
        mode === 'percent'
          ? { maintainAspectRatio: true, percent }
          : {
              width: parseInt(widthInput, 10) || undefined,
              height: parseInt(heightInput, 10) || undefined,
              maintainAspectRatio: lockRatio,
            };

      const result = await resizeImage(file, options);
      revokeResultUrl();
      const url = URL.createObjectURL(result.blob);
      resultUrlRef.current = url;
      const filename = generateFilename(file.name, result.mimeType, '_resized');
      setState({ status: 'complete', file, blob: result.blob, resultUrl: url, filename });
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : '크기 변경 중 오류가 발생했습니다.' });
    }
  }, [state, mode, percent, widthInput, heightInput, lockRatio, revokeResultUrl]);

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
            <span class="file-info__size">
              {state.original.width}×{state.original.height}px · {formatFileSize(state.file.size)}
            </span>
            <button class="file-info__btn" onClick={handleReset} type="button" aria-label="파일 제거">✕</button>
          </div>

          <div class="options-panel">
            <div class="format-tabs" role="radiogroup" aria-label="크기 변경 방식">
              {(['pixels', 'percent'] as ResizeMode[]).map((m) => (
                <button
                  key={m}
                  class={`format-tab${mode === m ? ' format-tab--active' : ''}`}
                  onClick={() => setMode(m)}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                >
                  {m === 'pixels' ? '픽셀 입력' : '퍼센트'}
                </button>
              ))}
            </div>

            {mode === 'pixels' && (
              <>
                <div class="options-row">
                  <div class="form-group">
                    <label for="width-input">너비 (px)</label>
                    <input
                      id="width-input"
                      type="number"
                      min={1}
                      max={10000}
                      value={widthInput}
                      onInput={(e) => handleWidthChange((e.target as HTMLInputElement).value)}
                    />
                  </div>
                  <div class="form-group">
                    <label for="height-input">높이 (px)</label>
                    <input
                      id="height-input"
                      type="number"
                      min={1}
                      max={10000}
                      value={heightInput}
                      onInput={(e) => handleHeightChange((e.target as HTMLInputElement).value)}
                    />
                  </div>
                </div>
                <label style="display:flex;align-items:center;gap:8px;font-size:0.9rem;cursor:pointer">
                  <input type="checkbox" checked={lockRatio} onChange={(e) => setLockRatio((e.target as HTMLInputElement).checked)} />
                  비율 유지
                </label>
              </>
            )}

            {mode === 'percent' && (
              <div class="form-group">
                <label for="percent-slider">크기 비율</label>
                <div class="slider-wrapper">
                  <input
                    id="percent-slider"
                    type="range"
                    min={1}
                    max={200}
                    value={percent}
                    onInput={(e) => setPercent(Number((e.target as HTMLInputElement).value))}
                  />
                  <span class="slider-value">{percent}%</span>
                </div>
                {originalRef.current && (
                  <small style="color:var(--color-text-muted);font-size:0.8rem">
                    결과: {Math.round(originalRef.current.width * percent / 100)}×{Math.round(originalRef.current.height * percent / 100)}px
                  </small>
                )}
              </div>
            )}
          </div>

          <div class="action-row" style="margin-top:var(--spacing-md)">
            <button class="btn btn-primary btn-lg" onClick={handleResize} type="button">
              크기 변경
            </button>
            <button class="btn btn-secondary" onClick={handleReset} type="button">취소</button>
          </div>
        </div>
      )}

      {state.status === 'processing' && (
        <div class="tool-box">
          <div class="processing-overlay">
            <div class="spinner" role="status" aria-label="처리 중"></div>
            <p>이미지 크기를 변경하는 중입니다...</p>
          </div>
        </div>
      )}

      {state.status === 'complete' && (
        <div class="tool-box">
          <ImagePreview
            originalFile={state.file}
            resultBlob={state.blob}
            resultUrl={state.resultUrl}
            resultFilename={state.filename}
            onReset={handleReset}
            onDownload={handleDownload}
          />
        </div>
      )}

      {state.status === 'error' && (
        <div class="tool-box">
          <div class="alert alert-error" role="alert">
            <span>⚠</span>
            <span>{state.message}</span>
          </div>
          <button class="btn btn-secondary" onClick={handleReset} type="button" style="margin-top:var(--spacing-md)">
            다시 시도
          </button>
        </div>
      )}
    </div>
  );
}
