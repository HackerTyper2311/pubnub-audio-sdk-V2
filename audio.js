(async()=>{
'use strict';

const audioBuffer      = 500; // Milliseconds
const audioSwapDelay   = 100; // Milliseconds
const audioConstraints = { echoCancellation: true };
const audioCapture     = window.audioCapture = data => {
    navigator.mediaDevices
    .getUserMedia({audio: audioConstraints, video: false})
    .then(recording)
    .catch( e => {
        console.error(e);
        return;
        location.reload();
    });

    function recorder(stream) {
        return new MediaRecorder(stream, {});
    }

    function recording(stream) {
        const recorders = [recorder(stream), recorder(stream)];

        recorders.forEach(recorder => {
            recorder.addEventListener('dataavailable', e => {
                if (e.data.size <= 0) return;
                const reader = new FileReader();
                reader.onload = () => data(reader.result);
                reader.readAsDataURL(e.data);
            });

        });

        // Start Fisrt Recorder, then swap
        recorders[0].start();

        let r = true;
        setInterval( () => {
            console.log(`starting ${+r}`);
            recorders[+r].start();
            setTimeout( () => {
                r = !r;
                console.log(`stopping ${+r}`);
                recorders[+r].stop();
            }, audioSwapDelay );
        }, audioBuffer - audioSwapDelay );
    }
};

audioCapture.play = (audioData) => {
    const audio = new Audio(audioData);
    /*
    if (!(id in audioCapture.playback)) {
        const playback   = audioCapture.playback = {};
        //const context = playback.context = new AudioContext();
        //const source = playback.source  = context.createMediaElementSource(audio);
    }
    */
   //console.log({audio: audioData.slice(-100)});

    //audio.playbackRate = 0.9;
    const muteDelay = audioSwapDelay / 3;

    audio.autoplay = true;
    audio.volume = 0.0;
    audio.mute = true;

    // Start
    setTimeout(()  => {
        audio.volume = 1.0;
        audio.mute = false;
    }, muteDelay);

    // End
    0&&setTimeout(()  => {
        audio.volume = 0.0;
        audio.mute = true;
    }, audioBuffer - muteDelay);
};

})();
