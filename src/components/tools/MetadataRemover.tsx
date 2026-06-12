import { useState, useRef, useCallback } from 'preact/hooks';
import type { JSX } from 'preact';
import FileDropzone from './shared/FileDropzone';
import ImagePreview from './shared/ImagePreview';
import { removeMetadata } from '../../lib/image/metadata';
import { generateFilename, downloadBlob } from '../../lib/download/index';
import { formatFileSize } from '../../lib/validation/file';

type State =
  | { status: 'idle' }
  | { status: 'fileSelected'; file: File }
  | { status: 'processing' }
  | { status: 'complete'; file: File; blob: Blob; resultUrl: string; filename: string }
  | { status: 'error'; message: string };

export default function MetadataRemover(): JSX.Element {
  const [state, setState] = useState<State>({ status: 'idle' });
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

  const handleRemove = useCallback(async () => {
    if (state.status !== 'fileSelected') return;
    const { file } = state;

    setState({ status: 'processing' });
    try {
      const result = await removeMetadata(file);
      revokeResultUrl();
      const url = URL.createObjectURL(result.blob);
      resultUrlRef.current = url;
      const filename = generateFilename(file.name, result.mimeType, '_clean');
      setState({ status: 'complete', file, blob: result.blob, resultUrl: url, filename });
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : '메타데이터 제거 중 오류가 발생했습니다.' });
    }
  }, [state, revokeResultUrl]);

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

          <div class="alert alert-warning" style="margin-bottom:var(--spacing-md)" role="note">
            <span>ℹ</span>
            <span>GPS 위치, 촬영 날짜, 카메라 정보 등 모든 EXIF 메타데이터가 제거됩니다. 이미지 화질은 유지됩니다.</span>
          </div>

          <div class="action-row">
            <button class="btn btn-primary btn-lg" onClick={handleRemove} type="button">메타데이터 제거</button>
            <button class="btn btn-secondary" onClick={handleReset} type="button">취소</button>
          </div>
        </div>
      )}

      {state.status === 'processing' && (
        <div class="tool-box">
          <div class="processing-overlay">
            <div class="spinner" role="status" aria-label="처리 중"></div>
            <p>메타데이터를 제거하는 중입니다...</p>
          </div>
        </div>
      )}

      {state.status === 'complete' && (
        <div class="tool-box">
          <ImagePreview originalFile={state.file} resultBlob={state.blob} resultUrl={state.resultUrl} resultFilename={state.filename} onReset={handleReset} onDownload={handleDownload} />
          <div class="alert alert-success" style="margin-top:var(--spacing-md)" role="status">
            <span>✓</span>
            <span>메타데이터가 성공적으로 제거되었습니다.</span>
          </div>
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
