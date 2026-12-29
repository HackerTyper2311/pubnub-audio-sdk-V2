(async()=>{
'use strict';

// One MediaRecorder, one continuous stream. No swapping, no stop/start gaps.
const timeslice        = 100; // Milliseconds per chunk sent to PubNub
const audioConstraints = { echoCancellation: true };
const mimeType         = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
                       ? 'audio/webm;codecs=opus'
                       : 'audio/webm';

// ---------- Send ----------
const audioCapture = window.audioCapture = data => {
    navigator.mediaDevices
    .getUserMedia({ audio: audioConstraints, video: false })
    .then(stream => {
        const recorder = new MediaRecorder(stream, { mimeType });

        recorder.addEventListener('dataavailable', e => {
            if (e.data.size <= 0) return;
            const reader = new FileReader();
            reader.onload = () => data(reader.result); // data URL
            reader.readAsDataURL(e.data);
        });

        recorder.start(timeslice);
    })
    .catch(e => console.error(e));
};

// ---------- Receive ----------
// All chunks feed one MediaSource in order, so playback is continuous.
let mediaSource   = null;
let sourceBuffer  = null;
let audioElement  = null;
const queue       = [];

const isWebmHeader = buf => {
    const b = new Uint8Array(buf, 0, 4);
    return b[0] === 0x1A && b[1] === 0x45 && b[2] === 0xDF && b[3] === 0xA3;
};

const pump = () => {
    if (!sourceBuffer || sourceBuffer.updating || !queue.length) return;

    // Live edge: if we fall behind, jump forward instead of growing latency
    const ranges = sourceBuffer.buffered;
    if (ranges.length) {
        const end = ranges.end(ranges.length - 1);
        if (end - audioElement.currentTime > 1.0) audioElement.currentTime = end - 0.2;
    }

    sourceBuffer.appendBuffer(queue.shift());
};

const initPlayer = () => {
    mediaSource  = new MediaSource();
    audioElement = new Audio(URL.createObjectURL(mediaSource));
    audioElement.autoplay = true;

    mediaSource.addEventListener('sourceopen', () => {
        sourceBuffer = mediaSource.addSourceBuffer(mimeType);
        sourceBuffer.addEventListener('updateend', pump);
        audioElement.play().catch(() => {}); // Autoplay may need a user gesture
        pump();
    });
};

audioCapture.play = async (audioData) => {
    if (!mediaSource) initPlayer();

    const buffer = await (await fetch(audioData)).arrayBuffer();

    // Only start once a stream header arrives; later chunks alone can't be decoded
    if (!sourceBuffer && !isWebmHeader(buffer)) return;

    queue.push(buffer);
    pump();
};

})();
