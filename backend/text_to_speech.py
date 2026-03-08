from gtts import gTTS

def generate_speech(text):

    file_path = "response.mp3"

    tts = gTTS(text)

    tts.save(file_path)

    return file_path