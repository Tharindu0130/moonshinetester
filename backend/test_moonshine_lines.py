import librosa
from moonshine_voice import Transcriber, get_model_for_language
model_path, model_arch = get_model_for_language("en")
transcriber = Transcriber(model_path=model_path, model_arch=model_arch)
audio_data, sample_rate = librosa.load("../test.wav", sr=16000)
result = transcriber.transcribe_without_streaming(audio_data, sample_rate)
print(type(result.lines))
if result.lines:
    print(type(result.lines[0]))
    print(dir(result.lines[0]))
    print("first line text:", result.lines[0].text)
