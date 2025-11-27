// src/index-file.js
const fs = require('fs');
const { exec } = require('child_process');
//const vosk = require('vosk');
const wav = require('wav');
const path = require('path');

const SAMPLE_RATE = 16000;
const MODEL_PATH = process.env.MODEL_PATH || path.join(__dirname, '..', 'model');

function extractAudio(inputVideo, outputWav) {
  const cmd = `ffmpeg -y -i "${inputVideo}" -ac 1 -ar ${SAMPLE_RATE} -sample_fmt s16 "${outputWav}"`;
  return new Promise((resolve, reject) => {
    exec(cmd, (err, stdout, stderr) => {
      if (err) return reject(new Error('ffmpeg failed: ' + err.message));
      resolve();
    });
  });
}

// async function transcribeWav(wavPath) {
//   vosk.setLogLevel(0);
//   if (!fs.existsSync(MODEL_PATH)) throw new Error('Model path not found: ' + MODEL_PATH);

//   const model = new vosk.Model(MODEL_PATH);
//   const rec = new vosk.Recognizer({ model: model, sampleRate: SAMPLE_RATE });

//   return new Promise((resolve, reject) => {
//     const reader = new wav.Reader();
//     const stream = fs.createReadStream(wavPath);
//     stream.pipe(reader);

//     reader.on('format', function (format) {
//       reader.on('data', (data) => {
//         rec.acceptWaveform(data);
//       });
//       reader.on('end', () => {
//         const res = rec.finalResult();
//         rec.free();
//         model.free();
//         resolve(typeof res === 'string' ? JSON.parse(res) : res);
//       });
//     });

//     reader.on('error', reject);
//     stream.on('error', reject);
//   });
// }

// function resultToText(resObj) {
//   if (!resObj) return '';
//   if (resObj.text) return resObj.text;
//   if (Array.isArray(resObj.result)) return resObj.result.map(w => w.word).join(' ');
//   return '';
// }

// function makeSrt(resObj, outPath) {
//   if (!resObj || !Array.isArray(resObj.result)) {
//     fs.writeFileSync(outPath, '');
//     return;
//   }
//   const words = resObj.result;
//   let srt = '', idx = 1;
//   for (let i = 0; i < words.length;) {
//     const start = words[i].start;
//     let j = i;
//     const lineWords = [];
//     while (j < words.length && lineWords.length < 6) {
//       lineWords.push(words[j].word);
//       j++;
//     }
//     const end = words[j-1].end;
//     const fmt = t => {
//       const h = Math.floor(t/3600);
//       const m = Math.floor((t%3600)/60);
//       const s = Math.floor(t%60);
//       const ms = Math.floor((t - Math.floor(t)) * 1000);
//       return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')},${String(ms).padStart(3,'0')}`;
//     };
//     srt += `${idx}\n${fmt(start)} --> ${fmt(end)}\n${lineWords.join(' ')}\n\n`;
//     idx++;
//     i = j;
//   }
//   fs.writeFileSync(outPath, srt, 'utf8');
// }

// async function run() {
//   const video = process.argv[2];
//   if (!video) {
//     console.error('Usage: node src/index-file.js path/to/video.mp4');
//     process.exit(1);
//   }
//   const wavOut = path.join(__dirname, '..', 'temp.wav');
//   console.log('Extracting audio...');
//   await extractAudio(video, wavOut);

//   console.log('Transcribing audio with Vosk...');
//   const res = await transcribeWav(wavOut);
//   const text = resultToText(res);
//   fs.writeFileSync('transcript.txt', text, 'utf8');
//   console.log('Transcript saved to transcript.txt');
//   makeSrt(res, 'out.srt');
//   console.log('SRT saved to out.srt');
// }
if (require.main === module) run().catch(e => console.error(e));
