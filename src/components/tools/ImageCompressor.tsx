import { useState, useRef, useCallback } from 'preact/hooks';
import type { JSX } from 'preact';
import FileDropzone from './shared/FileDropzone';
import ImagePreview from './shared/ImagePreview';
import { compressImage } from '../../lib/image/compress';
import { generateFilename, downloadBlob } from '../../lib/download/index';
import { formatFileSize } from '../../lib/validation/file';

type State =
  | { status: 'idle' }
  | { status: 'fileSelected'; file: File }
  | { status: 'processing' }
  | { status: 'complete'; file: File; blob: Blob; resultUrl: string; filename: string }
  | { status: 'error'; message: string };

export default function ImageCompressor(): JSX.Element {
  const [state, setState] = useState<State>({ status: 'idle' });
  const [quality, setQuality] = useState(80);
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
  }, [revokeResultUrl]);

  const handleReset = useCallback(() => {
    revokeResultUrl();
    setState({ status: 'idle' });
  }, [revokeResultUrl]);

  const handleCompress = useCallback(async () => {
    if (state.status !== 'fileSelected') return;
    const { file } = state;

    setState({ status: 'processing' });
    try {
      const result = await compressImage(file, { quality: quality / 100 });
      revokeResultUrl();
      const url = URL.createObjectURL(result.blob);
      resultUrlRef.current = url;
      const filename = generateFilename(file.name, result.mimeType, '_compressed');
      setState({ status: 'complete', file, blob: result.blob, resultUrl: url, filename });
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : '압축 중 오류가 발생했습니다.' });
    }
  }, [state, quality, revokeResultUrl]);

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
              <label for="quality-slider">압축 품질</label>
              <div class="slider-wrapper">
                <input
                  id="quality-slider"
                  type="range"
                  min={1}
                  max={99}
                  value={quality}
                  onInput={(e) => setQuality(Number((e.target as HTMLInputElement).value))}
                />
                <span class="slider-value">{quality}%</span>
              </div>
              <small style="color:var(--color-text-muted);font-size:0.8rem">
                낮을수록 파일이 작아지지만 화질이 떨어집니다.
              </small>
            </div>
          </div>

          <div class="action-row" style="margin-top:var(--spacing-md)">
            <button class="btn btn-primary btn-lg" onClick={handleCompress} type="button">
              압축하기
            </button>
            <button class="btn btn-secondary" onClick={handleReset} type="button">
              취소
            </button>
          </div>
        </div>
      )}

      {state.status === 'processing' && (
        <div class="tool-box">
          <div class="processing-overlay">
            <div class="spinner" role="status" aria-label="처리 중"></div>
            <p>이미지를 압축하는 중입니다...</p>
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
