import type {
  ModelProgressPayload,
  SemanticAnalysisResult,
  WorkerRequest,
  WorkerResponse,
} from './types';

export interface SemanticRunOptions {
  text: string;
  fileName: string | null;
  maxClauses?: number;
  onProgress?: (progress: ModelProgressPayload) => void;
}

export class SemanticAnalysisError extends Error {
  stage: 'model-load' | 'inference';
  constructor(message: string, stage: 'model-load' | 'inference') {
    super(message);
    this.name = 'SemanticAnalysisError';
    this.stage = stage;
  }
}

export class SemanticCancelledError extends Error {
  constructor() {
    super('Analysis cancelled.');
    this.name = 'SemanticCancelledError';
  }
}

let workerInstance: Worker | null = null;
let requestCounter = 0;

function nextRequestId(): string {
  requestCounter += 1;
  return `req-${Date.now()}-${requestCounter}`;
}

function getWorker(): Worker {
  if (!workerInstance) {
    workerInstance = new Worker(
      new URL('../../workers/semanticWorker.ts', import.meta.url),
      { type: 'module' }
    );
  }
  return workerInstance;
}

export function checkSemanticModelCache(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return Promise.resolve(false);
  }
  return new Promise((resolve) => {
    const worker = getWorker();
    const timer = window.setTimeout(() => {
      worker.removeEventListener('message', onMsg);
      resolve(false);
    }, 3000);

    const onMsg = (event: MessageEvent<WorkerResponse>) => {
      if (event.data?.type === 'cache-status') {
        window.clearTimeout(timer);
        worker.removeEventListener('message', onMsg);
        resolve(event.data.cached);
      }
    };

    worker.addEventListener('message', onMsg);
    const req: WorkerRequest = { type: 'check-cache' };
    worker.postMessage(req);
  });
}

export function preloadSemanticModel(): Promise<'webgpu' | 'wasm' | null> {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return Promise.resolve(null);
  }
  const worker = getWorker();
  const requestId = nextRequestId();
  return new Promise((resolve) => {
    const onMessage = (event: MessageEvent<WorkerResponse>) => {
      const msg = event.data;
      if (!msg || !('requestId' in msg) || msg.requestId !== requestId) return;
      if (msg.type === 'preload-complete') {
        worker.removeEventListener('message', onMessage);
        resolve(msg.backend);
      } else if (msg.type === 'error') {
        worker.removeEventListener('message', onMessage);
        resolve(null);
      }
    };
    worker.addEventListener('message', onMessage);
    const req: WorkerRequest = { type: 'preload', requestId };
    worker.postMessage(req);
  });
}

export interface RunningSemanticTask {
  requestId: string;
  promise: Promise<SemanticAnalysisResult>;
  cancel: () => void;
}

export function startSemanticAnalysis(options: SemanticRunOptions): RunningSemanticTask {
  const worker = getWorker();
  const requestId = nextRequestId();

  const cancel = () => {
    const req: WorkerRequest = { type: 'cancel', requestId };
    worker.postMessage(req);
  };

  const promise = new Promise<SemanticAnalysisResult>((resolve, reject) => {
    const onMessage = (event: MessageEvent<WorkerResponse>) => {
      const msg = event.data;
      if (!msg || !('requestId' in msg) || msg.requestId !== requestId) return;

      if (msg.type === 'progress') {
        options.onProgress?.(msg.progress);
        return;
      }

      if (msg.type === 'analyze-complete') {
        cleanup();
        resolve(msg.result);
        return;
      }

      if (msg.type === 'cancelled') {
        cleanup();
        reject(new SemanticCancelledError());
        return;
      }

      if (msg.type === 'error') {
        cleanup();
        reject(new SemanticAnalysisError(msg.error, msg.stage));
      }
    };

    const onError = (err: ErrorEvent) => {
      cleanup();
      reject(
        new SemanticAnalysisError(
          err.message || 'Semantic Web Worker encountered a runtime error.',
          'inference'
        )
      );
    };

    const cleanup = () => {
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
    };

    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);

    const req: WorkerRequest = {
      type: 'analyze',
      requestId,
      text: options.text,
      fileName: options.fileName,
      maxClauses: options.maxClauses,
    };
    worker.postMessage(req);
  });

  return { requestId, promise, cancel };
}
