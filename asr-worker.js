/* Reconnaissance du serbe sur l'appareil (Whisper, via transformers.js). Tourne à part pour ne pas figer l'écran. */
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.4.0/dist/transformers.min.js';
env.allowLocalModels = false;
let asr = null;
const load = () => asr || (asr = pipeline('automatic-speech-recognition', 'Sagicc/whisper-base-sr-onnx', {
  device: 'wasm',
  dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' },
  /* Moins de mémoire réservée : l'iPhone recharge la page s'il en manque. */
  session_options: { enableCpuMemArena: false, enableMemPattern: false },
  progress_callback: p => { if (p.status === 'progress') self.postMessage({ type: 'progress', file: p.file, loaded: p.loaded, total: p.total }); }
}).catch(e => { asr = null; throw e; }));
self.onmessage = async ({ data }) => {
  if (data.type === 'load'){
    try { await load(); self.postMessage({ type: 'ready' }); }
    catch (e) { self.postMessage({ type: 'loaderror', message: String(e && e.message || e) }); }
    return;
  }
  try {
    const out = await (await load())(data.audio, { language: 'sr', task: 'transcribe', max_new_tokens: 96 });
    self.postMessage({ type: 'text', text: out.text });
  } catch (e) { self.postMessage({ type: 'error', message: String(e && e.message || e) }); }
};
