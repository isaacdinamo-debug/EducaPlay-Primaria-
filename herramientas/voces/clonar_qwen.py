"""Clona una voz del juego 1G-M01 con Qwen3-TTS local (Pinokio) y dice una frase nueva.
Uso (con el python del entorno de Qwen3-TTS):
  ~/pinokio/api/Qwen3-TTS-Pinokio.git/app/venv/bin/python herramientas/voces/clonar_qwen.py \
      REFERENCIA.wav "texto de la referencia" "frase nueva" SALIDA.wav
No usa red ni credenciales: el modelo Qwen/Qwen3-TTS-12Hz-1.7B-Base queda en la caché local.
"""
import sys, json
import soundfile as sf, torch
from huggingface_hub import snapshot_download
from qwen_tts import Qwen3TTSModel

def main():
    pares=json.load(open(sys.argv[1])) if sys.argv[1].endswith('.json') else [sys.argv[1:5]]
    tts=Qwen3TTSModel.from_pretrained(snapshot_download('Qwen/Qwen3-TTS-12Hz-1.7B-Base'),device_map='cpu',dtype=torch.float32)
    print('idiomas:',getattr(tts.model,'get_supported_languages',lambda:None)())
    for ref,ref_texto,texto,salida in pares:
        torch.manual_seed(7)
        data,sr=sf.read(ref,dtype='float32')
        wavs,sr2=tts.generate_voice_clone(text=texto,language='Spanish',ref_audio=(data,sr),ref_text=ref_texto,x_vector_only_mode=False,max_new_tokens=2048)
        sf.write(salida,wavs[0],sr2); print('listo',salida,len(wavs[0])/sr2)

if __name__=='__main__': main()
