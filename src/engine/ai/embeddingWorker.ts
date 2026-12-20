import { env, pipeline, type FeatureExtractionPipeline } from '@huggingface/transformers';
import { calibrateSemanticScore, cosineSimilarity } from '../matching/matchJob';

const MODEL_ID = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';

// Garantiza caché persistente en el navegador y evita intentar leer rutas locales inexistentes
env.allowLocalModels = false;
env.useBrowserCache = true;

interface WorkerRequest {
  type: 'compare';
  cvText: string;
  jobText: string;
}

type WorkerProgressMessage =
  | { type: 'progress'; status: string; progress: number; file?: string }
  | { type: 'ready'; model: string }
  | { type: 'result'; model: string; rawCosine: number; semanticScore: number }
  | { type: 'error'; message: string };

let extractorPromise: Promise<FeatureExtractionPipeline> | null = null;

function getExtractor(): Promise<FeatureExtractionPipeline> {
  if (!extractorPromise) {
    extractorPromise = pipeline('feature-extraction', MODEL_ID, {
      dtype: 'q8',
      progress_callback: (info) => {
        if (!info || typeof info !== 'object') return;
        const status = 'status' in info && typeof info.status === 'string' ? info.status : 'loading';
        const progress =
          'progress' in info && typeof info.progress === 'number'
            ? Math.round(info.progress)
            : 0;
        const file = 'file' in info && typeof info.file === 'string' ? info.file : undefined;
        const payload: WorkerProgressMessage = { type: 'progress', status, progress, file };
        self.postMessage(payload);
      },
    }) as Promise<FeatureExtractionPipeline>;
  }
  return extractorPromise;
}

/**
 * Recorta textos muy extensos manteniendo inicio y cuerpo principal para embeddings rápidos.
 */
function prepareTextSlice(text: string, maxChars = 4000): string {
  const compact = text.replace(/\s+/g, ' ').trim();
  return compact.length <= maxChars ? compact : compact.slice(0, maxChars);
}

self.addEventListener('message', async (event: MessageEvent<WorkerRequest>) => {
  if (!event.data || event.data.type !== 'compare') return;

  try {
    const extractor = await getExtractor();
    const readyPayload: WorkerProgressMessage = { type: 'ready', model: MODEL_ID };
    self.postMessage(readyPayload);

    const cvSlice = prepareTextSlice(event.data.cvText);
    const jobSlice = prepareTextSlice(event.data.jobText);

    const cvTensor = await extractor(cvSlice, { pooling: 'mean', normalize: true });
    const jobTensor = await extractor(jobSlice, { pooling: 'mean', normalize: true });

    const cvVector = Array.from(cvTensor.data as Float32Array);
    const jobVector = Array.from(jobTensor.data as Float32Array);

    const rawCosine = cosineSimilarity(cvVector, jobVector);
    const semanticScore = calibrateSemanticScore(rawCosine);

    const resultPayload: WorkerProgressMessage = {
      type: 'result',
      model: MODEL_ID,
      rawCosine,
      semanticScore,
    };
    self.postMessage(resultPayload);
  } catch {
    extractorPromise = null;
    const errorPayload: WorkerProgressMessage = {
      type: 'error',
      message:
        'No se pudo ejecutar el modelo de embeddings en local. Comprueba tu conexión para la primera descarga o usa el matching ESCO instantáneo.',
    };
    self.postMessage(errorPayload);
  }
});
