/**
 * Web Worker for batch image processing.
 * Receives tasks and posts back results.
 * Currently handles resize tasks; other operations can be added.
 */

export type WorkerTask =
  | { type: 'resize'; id: string; data: ArrayBuffer; mimeType: string; width: number; height: number }
  | { type: 'ping' };

export type WorkerResult =
  | { type: 'done'; id: string; data: ArrayBuffer; mimeType: string }
  | { type: 'error'; id: string; message: string }
  | { type: 'pong' };

// Workers run in a separate global scope; Canvas is available via OffscreenCanvas
self.onmessage = async (event: MessageEvent<WorkerTask>) => {
  const task = event.data;

  if (task.type === 'ping') {
    self.postMessage({ type: 'pong' } satisfies WorkerResult);
    return;
  }

  if (task.type === 'resize') {
    try {
      const blob = new Blob([task.data], { type: task.mimeType });
      const bitmap = await createImageBitmap(blob);

      const canvas = new OffscreenCanvas(task.width, task.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('OffscreenCanvas context unavailable');

      ctx.drawImage(bitmap, 0, 0, task.width, task.height);
      bitmap.close();

      const resultBlob = await canvas.convertToBlob({ type: task.mimeType, quality: 0.9 });
      const buffer = await resultBlob.arrayBuffer();

      self.postMessage(
        { type: 'done', id: task.id, data: buffer, mimeType: task.mimeType } satisfies WorkerResult,
        { transfer: [buffer] }
      );
    } catch (err) {
      self.postMessage({
        type: 'error',
        id: task.id,
        message: err instanceof Error ? err.message : '처리 중 오류가 발생했습니다.',
      } satisfies WorkerResult);
    }
  }
};
