import type { JSX } from 'preact';
import { downloadBlob } from '../../../lib/download/index';
import { formatFileSize } from '../../../lib/validation/file';

interface Props {
  blob: Blob;
  filename: string;
  label?: string;
}

export default function DownloadButton({ blob, filename, label }: Props): JSX.Element {
  const handleDownload = () => downloadBlob(blob, filename);

  return (
    <button class="btn btn-primary" onClick={handleDownload} type="button">
      ⬇ {label ?? `다운로드 (${formatFileSize(blob.size)})`}
    </button>
  );
}
