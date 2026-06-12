import { useState, useRef, useCallback } from 'preact/hooks';
import type { JSX } from 'preact';
import FileDropzone from './shared/FileDropzone';
import ImagePreview from './shared/ImagePreview';
import { convertImage } from '../../lib/image/convert';
import { generateFilename, downloadBlob } from '../../lib/download/index';
import { formatFileSize } from '../../lib/validation/file';
import type { SupportedMimeType } from '../../lib/image/types';

const FORMATS: { mime: SupportedMimeType; label: string }[] = [
  { mime: 'image/jpeg', label: 'JPG' },
  { mime: 'image/png', label: 'PNG' },
  { mime: 'image/webp', label: 'WebP' },
];

type State =
  | { status: 'idle' }
  | { status: 'fileSelected'; file: File }
  | { status: 'processing' }
  | { status: 'complete'; file: File; blob: Blob; resultUrl: string; filename: string }
  | { status: 'error'; message: string };

export default function ImageConverter(): JSX.Element {
  const [state, setState] = useState<State>({ status: 'idle' });
  const [targetFormat, setTargetFormat] = useState<SupportedMimeType>('image/webp');
  const [quality, setQuality] = useState(90);
  const resultUrlRef = useRef<string | null>(null);

  const revokeResultUrl = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
  }, []);

  const handleFile = useCallback((file: File) => {
    revokeResultUrl();
    setState({ status: 'fileSelected', file });
    const currentMime = file.type as SupportedMimeType;
    const other = FORMATS.find((f) => f.mime !== currentMime);
    if (other) setTargetFormat(other.mime);
  }, [revokeResultUrl]);

  const handleReset = useCallback(() => {
    revokeResultUrl();
    setState({ status: 'idle' });
  }, [revokeResultUrl]);

  const handleConvert = useCallback(async () => {
    if (state.status !== 'fileSelected') return;
    const { file } = state;

    setState({ status: 'processing' });
    try {
      const result = await convertImage(file, targetFormat, quality / 100);
      revokeResultUrl();
      const url = URL.createObjectURL(result.blob);
      resultUrlRef.current = url;
      const filename = generateFilename(file.name, result.mimeType);
      setState({ status: 'complete', file, blob: result.blob, resultUrl: url, filename });
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : '변환 중 오류가 발생했습니다.' });
    }
  }, [state, targetFormat, quality, revokeResultUrl]);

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
            <span class="file-info__size">{formatFileSize(state.file.size)}</span>
            <button class="file-info__btn" onClick={handleReset} type="button" aria-label="파일 제거">✕</button>
          </div>

          <div class="options-panel">
            <div class="form-group">
              <label>변환할 형식</label>
              <div class="format-tabs" role="radiogroup" aria-label="출력 형식 선택">
                {FORMATS.map((f) => (
                  <button
                    key={f.mime}
                    class={`format-tab${targetFormat === f.mime ? ' format-tab--active' : ''}`}
                    onClick={() => setTargetFormat(f.mime)}
                    type="button"
                    role="radio"
                    aria-checked={targetFormat === f.mime}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {targetFormat !== 'image/png' && (
              <div class="form-group">
                <label for="quality-conv">화질</label>
                <div class="slider-wrapper">
                  <input
                    id="quality-conv"
                    type="range"
                    min={1}
                    max={100}
                    value={quality}
                    onInput={(e) => setQuality(Number((e.target as HTMLInputElement).value))}
                  />
                  <span class="slider-value">{quality}%</span>
                </div>
              </div>
            )}
          </div>

          <div class="action-row" style="margin-top:var(--spacing-md)">
            <button class="btn btn-primary btn-lg" onClick={handleConvert} type="button">
              변환하기
            </button>
            <button class="btn btn-secondary" onClick={handleReset} type="button">취소</button>
          </div>
        </div>
      )}

      {state.status === 'processing' && (
        <div class="tool-box">
          <div class="processing-overlay">
            <div class="spinner" role="status" aria-label="처리 중"></div>
            <p>이미지 형식을 변환하는 중입니다...</p>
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
