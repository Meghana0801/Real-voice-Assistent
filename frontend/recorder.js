class Recorder {
    constructor(stream) {
        this.context = new AudioContext();
        this.input = this.context.createMediaStreamSource(stream);
        this.processor = this.context.createScriptProcessor(4096, 1, 1);

        this.chunks = [];

        this.processor.onaudioprocess = e => {
            const data = e.inputBuffer.getChannelData(0);
            this.chunks.push(new Float32Array(data));
        };

        this.input.connect(this.processor);
        this.processor.connect(this.context.destination);
    }

    stop() {
        this.processor.disconnect();
        this.input.disconnect();

        let buffer = this.mergeBuffers(this.chunks);
        let wav = this.encodeWAV(buffer);

        return new Blob([wav], { type: "audio/wav" });
    }

    mergeBuffers(chunks) {
        let length = 0;
        chunks.forEach(c => length += c.length);

        let result = new Float32Array(length);
        let offset = 0;

        chunks.forEach(c => {
            result.set(c, offset);
            offset += c.length;
        });

        return result;
    }

    encodeWAV(samples) {
        let buffer = new ArrayBuffer(44 + samples.length * 2);
        let view = new DataView(buffer);

        const writeString = (view, offset, str) => {
            for (let i = 0; i < str.length; i++) {
                view.setUint8(offset + i, str.charCodeAt(i));
            }
        };

        writeString(view, 0, "RIFF");
        view.setUint32(4, 36 + samples.length * 2, true);
        writeString(view, 8, "WAVE");

        writeString(view, 12, "fmt ");
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, 44100, true);
        view.setUint32(28, 44100 * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);

        writeString(view, 36, "data");
        view.setUint32(40, samples.length * 2, true);

        let offset = 44;

        for (let i = 0; i < samples.length; i++, offset += 2) {
            let s = Math.max(-1, Math.min(1, samples[i]));
            view.setInt16(offset, s * 0x7fff, true);
        }

        return view;
    }
}