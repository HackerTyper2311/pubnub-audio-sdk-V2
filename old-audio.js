(async()=>{
'use strict';

const audioBuffer      = 700; // Milliseconds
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
            }, audioBuffer / 2 );
        }, audioBuffer );
    }
};

audioCapture.play = (audioData) => {
    const audio = new Audio(audioData);
    const muteDelay = audioBuffer / 8;

    // Enable Echo Cancelling Start
    audio.volume = 0.0;
    audio.mute = true;

    // Play as soon as we get the data loaded
    audio.autoplay = true;

    // Start
    setTimeout(() => {
        audio.volume = 1.0;
        audio.mute = false;
    }, muteDelay);

    // End
    setTimeout(() => {
        audio.volume = 0.0;
        audio.mute = true;
    }, audioBuffer + muteDelay);
};

})();
