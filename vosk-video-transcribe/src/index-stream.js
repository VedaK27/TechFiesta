// src/index-stream.js
const { spawn } = require('child_process');
const vosk = require('vosk');
const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 16000;
const MODEL_PATH = process.env.MODEL_PATH || path.join(__dirname, '..', 'model');

async function transcribeStream(videoPath, outputPrefix = 'stream') {
  if (!fs.existsSync(MODEL_PATH)) throw new Error('Model path not found: ' + MODEL_PATH);
  vosk.setLogLevel(0);
  const model = new vosk.Model(MODEL_PATH);
  const rec = new vosk.Recognizer({ model: model, sampleRate: SAMPLE_RATE });

  // spawn ffmpeg to output raw PCM s16le to stdout
  const ffmpeg = spawn('ffmpeg', [
    '-i', videoPath,
    '-vn',
    '-ac', '1',
    '-ar', String(SAMPLE_RATE),
    '-f', 's16le',
    '-'
  ], { stdio: ['ignore', 'pipe', 'inherit'] });

  ffmpeg.stdout.on('data', chunk => {
    rec.acceptWaveform(chunk);
  });

  return new Promise((resolve, reject) => {
    ffmpeg.stdout.on('end', () => {
      const res = rec.finalResult();
      const resObj = (typeof res === 'string') ? JSON.parse(res) : res;
      // plain transcript
      let text = '';
      if (resObj.text) text = resObj.text;
      else if (Array.isArray(resObj.result)) text = resObj.result.map(w => w.word).join(' ');
      fs.writeFileSync(outputPrefix + '.txt', text, 'utf8');

      // make SRT if results exist
      if (Array.isArray(resObj.result)) {
        let srt = '', idx = 1;
        const words = resObj.result;
        for (let i = 0; i < words.length;) {
          const start = words[i].start;
          let j = i;
          const lineWords = [];
          while (j < words.length && lineWords.length < 6) {
            lineWords.push(words[j].word);
            j++;
          }
          const end = words[j-1].end;
          const fmt = t => {
            const h = Math.floor(t/3600);
            const m = Math.floor((t%3600)/60);
            const s = Math.floor(t%60);
            const ms = Math.floor((t - Math.floor(t)) * 1000);
            return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')},${String(ms).padStart(3,'0')}`;
          };
          srt += `${idx}\n${fmt(start)} --> ${fmt(end)}\n${lineWords.join(' ')}\n\n`;
          idx++;
          i = j;
        }
        fs.writeFileSync(outputPrefix + '.srt', srt, 'utf8');
      }

      rec.free();
      model.free();
      resolve(resObj);
    });

    ffmpeg.on('error', reject);
    ffmpeg.on('close', code => {
      if (code !== 0) {
        console.warn('ffmpeg exited with code', code);
      }
    });

    ffmpeg.stdout.on('error', reject);
  });
}

if (require.main === module) {
  const video = process.argv[2];
  if (!video) { console.error('Usage: node src/index-stream.js path/to/video.mp4'); process.exit(1); }
  transcribeStream(video, 'stream_output').then(() => {
    console.log('Done. stream_output.txt and stream_output.srt generated.');
  }).catch(e => console.error(e));
}
