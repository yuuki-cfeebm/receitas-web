import { useCallback, useEffect, useRef, useState } from "react";

const suportado = typeof window !== "undefined" && "speechSynthesis" in window;

function escolherVoz(): SpeechSynthesisVoice | undefined {
  const vozes = window.speechSynthesis.getVoices();
  return vozes.find((v) => v.lang === "pt-BR") ?? vozes.find((v) => v.lang.toLowerCase().startsWith("pt"));
}

/** Leitura em voz alta (Web Speech API, pt-BR). */
export function useSpeech() {
  const [falando, setFalando] = useState(false);
  const vozRef = useRef<SpeechSynthesisVoice | undefined>(undefined);

  useEffect(() => {
    if (!suportado) return;
    const carregar = () => (vozRef.current = escolherVoz());
    carregar();
    window.speechSynthesis.addEventListener("voiceschanged", carregar);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", carregar);
      window.speechSynthesis.cancel();
    };
  }, []);

  const parar = useCallback(() => {
    if (!suportado) return;
    window.speechSynthesis.cancel();
    setFalando(false);
  }, []);

  const falar = useCallback((texto: string) => {
    if (!suportado || !texto.trim()) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = "pt-BR";
    u.rate = 0.95;
    if (vozRef.current) u.voice = vozRef.current;
    u.onstart = () => setFalando(true);
    u.onend = () => setFalando(false);
    u.onerror = () => setFalando(false);
    window.speechSynthesis.speak(u);
  }, []);

  return { suportado, falando, falar, parar };
}
