(async()=>{
'use strict';

const audioCapture = window.audioCapture = data => {
    const audioBuffer      = 400; // Milliseconds
    const audioConstraints = { echoCancellation: true };
    const audioState       = {};

    navigator.mediaDevices
    .getUserMedia({
        audio : audioConstraints,
        video : false })
    .then(recording)
    .catch( e => {
        console.error(e);
        return;
        location.reload();
    });

    function recording(stream) {
        const mediaRecorder = new MediaRecorder(stream, {});

        mediaRecorder.addEventListener('dataavailable', e => {
            if (e.data.size <= 0) return;
            const reader = new FileReader();
            reader.onload = () => {
                const buffer = reader.result;
                if (!('header' in audioState)) {
                    //const first = audioState.first = buffer.split(',');
                    //audioState.header =`${first[0]},${first[1].substr(0, 64)}`;
                    //data(buffer);
                }
                else {
                    //data(audioState.header + buffer.split(',')[1]);
                }
                    data(buffer);
                    //console.log({header:audioState.header,buffer:buffer,a2b:atob(buffer.split(',')[1])});
            };
            reader.readAsDataURL(e.data);
        });

        audioCapture.mediaRecorder = mediaRecorder;
        console.log('recording started');
        mediaRecorder.start(1400);
        0&& setInterval( () => {
            //console.log('stop start');
            console.log('requestData');
            //mediaRecorder.stop();
            //mediaRecorder.start();
            mediaRecorder.requestData();
        }, audioBuffer );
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
    audio.autoplay = true;
};

})();
