// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Voice notes: MediaRecorder for the audio (fully local), plus a transcript. In a browser,
// Chrome's Web Speech API transcribes live. In the iPad app (no Web Speech), the recording is
// handed to Apple's speech recognizer when it stops (ios/App/App/Transcriber.swift). If
// transcription is missing, offline or fails, the recording is kept and the reader can type
// the gist instead.
import { useCallback, useEffect, useRef, useState } from 'react'
import { revokeLater } from '../../lib/media'

interface NativeTranscriber {
  postMessage: (message: { audio: string; type: string; language: string }) => Promise<unknown>
}

// Present only inside the iPad app, where Transcriber.swift registers it.
function nativeTranscriber(): NativeTranscriber | null {
  const w = window as unknown as {
    webkit?: { messageHandlers?: { transcriber?: NativeTranscriber } }
  }
  return w.webkit?.messageHandlers?.transcriber ?? null
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error ?? new Error('read failed'))
    reader.readAsDataURL(blob)
  })
}

const NATIVE_NOTES: Record<string, string> = {
  'not-allowed':
    'Transcription is turned off for The Casebook. To use it, allow Speech Recognition in the iPad’s Settings. Your recording is kept; type the gist below if you like.',
  unavailable:
    "Transcription isn't available right now (it may need an internet connection). Your recording is kept; type the gist below if you like.",
}

export type RecorderState =
  'idle' | 'requesting' | 'recording' | 'recorded' | 'denied' | 'unsupported' | 'error'

interface SpeechResult {
  isFinal: boolean
  0: { transcript: string }
}
interface SpeechEvent {
  resultIndex: number
  results: ArrayLike<SpeechResult>
}
interface SpeechRecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((e: SpeechEvent) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
type SpeechCtor = new () => SpeechRecognitionLike

function speechCtor(): SpeechCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor
    webkitSpeechRecognition?: SpeechCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

const SPEECH_NOTES: Record<string, string> = {
  network:
    "Transcription needs an internet connection, so this note wasn't transcribed. Your recording is kept; type the gist below if you like.",
  'not-allowed':
    "The iPad didn't allow live transcription. Your recording is kept; type the gist below if you like.",
  'service-not-allowed':
    "The iPad didn't allow live transcription. Your recording is kept; type the gist below if you like.",
  'no-speech': 'No speech was picked up for the transcript. Your recording is kept.',
  'audio-capture': "Transcription couldn't hear the microphone. Your recording is kept.",
  'language-not-supported': "Transcription doesn't support this language. Your recording is kept.",
}

export function useRecorder(onFinalText: (text: string) => void) {
  const [state, setState] = useState<RecorderState>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [levels, setLevels] = useState<number[]>([])
  const [blob, setBlob] = useState<Blob | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [interim, setInterim] = useState('')
  const [speechNote, setSpeechNote] = useState<string | null>(null)
  const [transcribing, setTranscribing] = useState(false)
  // Bumped by every start/reset so a late transcript from an older recording is ignored.
  const take = useRef(0)

  const recorder = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const ctx = useRef<AudioContext | null>(null)
  const timer = useRef<number | null>(null)
  const recognition = useRef<SpeechRecognitionLike | null>(null)
  const recording = useRef(false)
  const mounted = useRef(true)
  const onText = useRef(onFinalText)
  useEffect(() => {
    onText.current = onFinalText
  }, [onFinalText])

  const stopAll = useCallback(() => {
    recording.current = false
    if (timer.current !== null) window.clearInterval(timer.current)
    timer.current = null
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    void ctx.current?.close().catch(() => undefined)
    ctx.current = null
    try {
      recognition.current?.stop()
    } catch {
      // already stopped
    }
    recognition.current = null
    setInterim('')
  }, [])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      if (recorder.current && recorder.current.state !== 'inactive') recorder.current.stop()
      stopAll()
    }
  }, [stopAll])

  useEffect(() => {
    return () => {
      if (url) revokeLater(url)
    }
  }, [url])

  const transcribe = useCallback(async (audio: Blob, transcriber: NativeTranscriber) => {
    const mine = take.current
    const current = () => mine === take.current && mounted.current
    setTranscribing(true)
    try {
      const reply = (await transcriber.postMessage({
        audio: await toBase64(audio),
        type: audio.type,
        language: navigator.language || 'en-US',
      })) as { text?: string } | null
      if (!current()) return
      const text = reply?.text?.trim() ?? ''
      if (text) onText.current(text)
      else setSpeechNote(SPEECH_NOTES['no-speech'] ?? null)
    } catch (err) {
      if (!current()) return
      const detail = err instanceof Error ? err.message : String(err)
      // Shows up in Xcode's console ("⚡️ [warn]"), so a failure on a real iPad can be diagnosed.
      console.warn('Voice note transcription failed:', detail)
      setSpeechNote(
        NATIVE_NOTES[detail] ??
          "This note couldn't be transcribed. Your recording is kept; type the gist below if you like.",
      )
    } finally {
      if (current()) setTranscribing(false)
    }
  }, [])

  const startSpeech = useCallback(() => {
    // The iPad app transcribes after the recording stops (see mr.onstop).
    if (nativeTranscriber()) return
    const Ctor = speechCtor()
    if (!Ctor) {
      setSpeechNote(
        "Live transcription isn't available on this iPad. Your recording is kept; type the gist below if you like.",
      )
      return
    }
    try {
      const rec = new Ctor()
      rec.continuous = true
      rec.interimResults = true
      rec.lang = navigator.language || 'en-GB'
      rec.onresult = (e) => {
        let live = ''
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i]
          if (!r) continue
          const text = r[0].transcript
          if (r.isFinal) onText.current(text.trim())
          else live += text
        }
        setInterim(live)
      }
      rec.onerror = (e) => {
        if (e.error === 'aborted') return
        setSpeechNote(
          SPEECH_NOTES[e.error] ??
            'Transcription stopped working. Your recording is kept; type the gist below if you like.',
        )
      }
      rec.onend = () => {
        // Chrome ends recognition after a pause; keep listening while still recording.
        if (recording.current && recognition.current === rec) {
          try {
            rec.start()
          } catch {
            // give up quietly; audio is still recording
          }
        }
      }
      recognition.current = rec
      rec.start()
    } catch {
      setSpeechNote(
        "Transcription couldn't start. Your recording is kept; type the gist below if you like.",
      )
    }
  }, [])

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setState('unsupported')
      return
    }
    take.current++
    setTranscribing(false)
    setState('requesting')
    setSpeechNote(null)
    setBlob(null)
    setUrl(null)
    setLevels([])
    setElapsed(0)
    let s: MediaStream
    try {
      s = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch (err) {
      const name = err instanceof DOMException ? err.name : ''
      setState(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'error')
      return
    }
    // Closed while the permission prompt was up: release the mic instead of recording unseen.
    if (!mounted.current) {
      s.getTracks().forEach((t) => t.stop())
      return
    }
    stream.current = s
    const chunks: Blob[] = []
    // Apple's recognizer reads MP4 audio, and newer iPadOS can also record WebM, so ask for MP4.
    const mp4 = nativeTranscriber() && MediaRecorder.isTypeSupported('audio/mp4')
    const mr = new MediaRecorder(s, mp4 ? { mimeType: 'audio/mp4' } : undefined)
    recorder.current = mr
    mr.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data)
    }
    mr.onstop = () => {
      const b = new Blob(chunks, { type: mr.mimeType || 'audio/webm' })
      setBlob(b)
      setUrl(URL.createObjectURL(b))
      setState('recorded')
      const transcriber = nativeTranscriber()
      if (transcriber && b.size > 0 && mounted.current) void transcribe(b, transcriber)
    }
    try {
      const AC = window.AudioContext
      const ac = new AC()
      const analyser = ac.createAnalyser()
      analyser.fftSize = 512
      ac.createMediaStreamSource(s).connect(analyser)
      ctx.current = ac
      const data = new Uint8Array(analyser.fftSize)
      const t0 = Date.now()
      timer.current = window.setInterval(() => {
        analyser.getByteTimeDomainData(data)
        let sum = 0
        for (const v of data) sum += ((v - 128) / 128) ** 2
        const level = Math.min(1, Math.sqrt(sum / data.length) * 4)
        setLevels((l) => [...l.slice(-47), level])
        setElapsed(Math.floor((Date.now() - t0) / 1000))
      }, 100)
    } catch {
      const t0 = Date.now()
      timer.current = window.setInterval(
        () => setElapsed(Math.floor((Date.now() - t0) / 1000)),
        250,
      )
    }
    mr.start()
    recording.current = true
    setState('recording')
    startSpeech()
  }, [startSpeech, transcribe])

  const stop = useCallback(() => {
    if (recorder.current && recorder.current.state !== 'inactive') recorder.current.stop()
    stopAll()
  }, [stopAll])

  const reset = useCallback(() => {
    if (recorder.current && recorder.current.state !== 'inactive') {
      recorder.current.onstop = null
      recorder.current.stop()
    }
    stopAll()
    take.current++
    setTranscribing(false)
    setBlob(null)
    setUrl(null)
    setLevels([])
    setElapsed(0)
    setSpeechNote(null)
    setState('idle')
  }, [stopAll])

  return {
    state,
    elapsed,
    levels,
    blob,
    url,
    interim,
    speechNote,
    transcribing,
    start,
    stop,
    reset,
  }
}
