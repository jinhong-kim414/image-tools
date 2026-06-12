import { useRef, useState, useCallback } from 'preact/hooks';
import type { JSX } from 'preact';
import { validateFile, formatFileSize } from '../../../lib/validation/file';

interface Props {
  onFile: (file: File) => void;
  accept?: string;
  disabled?: boolean;
}

export default function FileDropzone({
  onFile,
  accept = 'image/jpeg,image/png,image/webp',
  disabled = false,
}: Props): JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const file = files[0];
      if (!file) return;

      const result = validateFile(file);
      if (!result.valid) {
        alert(result.error);
        return;
      }
      onFile(file);
    },
    [onFile]
  );

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (!disabled) handleFiles(e.dataTransfer?.files ?? null);
    },
    [disabled, handleFiles]
  );

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleClick = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  const handleChange = (e: Event) => {
    handleFiles((e.target as HTMLInputElement).files);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div
      class={`dropzone${isDragging ? ' dropzone--active' : ''}${disabled ? ' dropzone--disabled' : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label="이미지 파일을 여기에 끌어다 놓거나 클릭하여 선택하세요"
      aria-disabled={disabled}
    >
      <input
        ref={inputRef}
        type="file"
        class="dropzone__input"
        accept={accept}
        onChange={handleChange}
        tabIndex={-1}
        aria-hidden="true"
      />
      <span class="dropzone__icon" aria-hidden="true">
        +
      </span>
      <span class="dropzone__label">파일을 끌어다 놓거나 클릭하여 선택</span>
      <span class="dropzone__hint">
        JPG, PNG, WebP · 최대 {formatFileSize(20 * 1024 * 1024)} · 브라우저에서만 처리
      </span>
    </div>
  );
}
