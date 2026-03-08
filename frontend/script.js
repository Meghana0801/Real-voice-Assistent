let recorder;
let stream;

document.getElementById("record").onclick = async () => {

    stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    recorder = new Recorder(stream);

    setTimeout(async () => {

        const blob = recorder.stop();

        const formData = new FormData();
        formData.append("file", blob, "voice.wav");

        const res = await fetch("http://127.0.0.1:8000/voice", {
            method: "POST",
            body: formData
        });

        const data = await res.json();

        document.getElementById("question").innerText = "You: " + data.question;
        document.getElementById("answer").innerText = "Assistant: " + data.answer;

        document.getElementById("audioPlayer").src =
            "http://127.0.0.1:8000/" + data.audio;

    }, 4000);
};