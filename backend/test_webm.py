import librosa
try:
    y, sr = librosa.load("test.wav", sr=16000)
    print("librosa is working")
except Exception as e:
    print(e)
