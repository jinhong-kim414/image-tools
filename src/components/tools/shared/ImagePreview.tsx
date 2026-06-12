import type { JSX } from 'preact';
import { formatFileSize } from '../../../lib/validation/file';

interface Props {
  originalFile: File;
  resultBlob: Blob;
  resultUrl: string;
  resultFilename: string;
  onReset: () => void;
  onDownload: () => void;
}

export default function ImagePreview({
  originalFile,
  resultBlob,
  resultUrl,
  resultFilename,
  onReset,
  onDownload,
}: Props): JSX.Element {
  const originalUrl = URL.createObjectURL(originalFile);
  const saved = originalFile.size - resultBlob.size;
  const savedPercent = Math.round((saved / originalFile.size) * 100);
  const isBigger = saved < 0;

  return (
    <div class="result-panel">
      <div class="result-summary">
        <span class="result-summary__title">처리가 완료되었습니다</span>
        <div class="size-comparison" aria-live="polite">
          <span class="size-comparison__original">{formatFileSize(originalFile.size)}</span>
          <span class="size-comparison__arrow">→</span>
          <span class={`size-comparison__result${isBigger ? ' size-comparison__bigger' : ''}`}>
            {formatFileSize(resultBlob.size)}
          </span>
          {!isBigger && savedPercent > 0 && (
            <span class="size-comparison__percent">-{savedPercent}%</span>
          )}
          {isBigger && (
            <span class="size-comparison__percent" style="background:var(--color-warning-bg);color:var(--color-warning)">
              +{Math.abs(savedPercent)}%
            </span>
          )}
        </div>
      </div>

      <div class="preview-pair">
        <div class="preview-item">
          <span class="preview-item__label">원본</span>
          <img src={originalUrl} alt="원본 이미지 미리보기" loading="lazy" />
        </div>
        <div class="preview-item">
          <span class="preview-item__label">결과</span>
          <img src={resultUrl} alt="처리된 이미지 미리보기" loading="lazy" />
        </div>
      </div>

      <div class="action-row">
        <button class="btn btn-primary btn-lg" onClick={onDownload} type="button">
          ⬇ 다운로드 ({formatFileSize(resultBlob.size)})
        </button>
        <button class="btn btn-secondary" onClick={onReset} type="button">
          새 파일 처리
        </button>
      </div>

      <p style="font-size:0.8rem;color:var(--color-text-muted);overflow-wrap:anywhere">
        저장 파일명: <code style="font-family:var(--font-mono)">{resultFilename}</code>
      </p>
    </div>
  );
}
