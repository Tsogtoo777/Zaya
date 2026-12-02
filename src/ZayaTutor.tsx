import { FormEvent, useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, User, RotateCcw, Mic, Volume2, VolumeX, BookOpen, Target, CheckCircle2 } from "lucide-react";
import { zayaMascot } from "./zayaMascot";

type ChatMessage = { role: "user" | "assistant"; content: string };
const TUTOR_API = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const welcome: ChatMessage = {
  role: "assistant",
  content: "Сайн уу! Би Zaya, чиний англи хэлний хувийн багш. 💜\n\nӨнөөдөр хамтдаа бага багаар ахиц гаргая. Англиар ярьж, бичиж болно. Алдаа гаргавал би зөөлөн засаад монголоор тайлбарлана.\n\nЭхлээд өнөөдрийн зорилгоо сонгоорой!"
};
const starters = [
  "Надтай англиар мэндчилж ярилцаач.",
  "Present Simple дүрмийг жишээгээр тайлбарла.",
  "Өдөр тутмын хэрэглээний 5 үг заагаач.",
  "Миний англи өгүүлбэрийг засаарай."
];
const dailyTasks = [
  { title: "5 шинэ үг", detail: "Үгийн сангаа нэмэгдүүлэх", prompt: "Надад A1 түвшний өдөр тутмын 5 шинэ англи үг заагаад, монгол утга болон жишээ өгүүлбэр өг." },
  { title: "Ярианы дасгал", detail: "Богино харилцан яриа", prompt: "Надтай A1 түвшинд англиар богино харилцан яриа эхлүүл. Нэг удаад нэг асуулт асуугаарай." },
  { title: "Дүрмийн давтлага", detail: "Нэг дүрэм, 3 дасгал", prompt: "Надад A1 түвшний нэг чухал дүрмийг монголоор товч тайлбарлаад 3 дасгал өг. Нэг нэгээр нь асуугаарай." }
];

export default function ZayaTutor() {
  const [level, setLevel] = useState("A1");
  const [messages, setMessages] = useState<ChatMessage[]>([welcome]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retryAvailable, setRetryAvailable] = useState(false);
  const [apiStatus, setApiStatus] = useState("checking");
  const [apiProviders, setApiProviders] = useState<string[]>([]);
  const [listening, setListening] = useState(false);
  const [voiceLanguage, setVoiceLanguage] = useState("en-GB");
  const recognition = useRef<any>(null);
  const chatEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch(`${TUTOR_API}/api/tutor`)
      .then(response => response.ok ? response.json() : Promise.reject(new Error("status")))
      .then(data => {
        if (!active) return;
        setApiStatus(data.configured ? "ready" : "missing");
        setApiProviders(Array.isArray(data.providers) ? data.providers : []);
      })
      .catch(() => { if (active) setApiStatus("unknown"); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  useEffect(() => () => {
    try { recognition.current?.stop(); } catch {}
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  async function sendMessage(value?: string) {
    const content = (value ?? input).trim();
    if (!content || loading) return;
    const next: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setError("");
    setRetryAvailable(false);
    setLoading(true);
    try {
      const response = await fetch(`${TUTOR_API}/api/tutor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level, messages: next.slice(-12) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.answer !== "string") {
        throw new Error(data.error || `AI сервер хариу өгөхгүй байна (HTTP ${response.status}). API хаяг болон deployment-ийг шалгана уу.`);
      }
      setMessages(current => [...current, { role: "assistant", content: data.answer }]);
      setRetryAvailable(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Холболт амжилтгүй боллоо. Дахин оролдоно уу.");
      setRetryAvailable(true);
    } finally {
      setLoading(false);
    }
  }

  async function retryLastMessage() {
    if (loading || messages[messages.length - 1]?.role !== "user") return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${TUTOR_API}/api/tutor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level, messages: messages.slice(-12) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.answer !== "string") {
        throw new Error(data.error || "Zaya AI одоогоор хариу өгөх боломжгүй байна.");
      }
      setMessages(current => [...current, { role: "assistant", content: data.answer }]);
      setRetryAvailable(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Холболт амжилтгүй боллоо. Дахин оролдоно уу.");
      setRetryAvailable(true);
    } finally {
      setLoading(false);
    }
  }

  function startVoiceInput() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Таны браузер дуу таних боломжгүй байна. Chrome эсвэл Edge ашиглах, эсвэл текстээр бичнэ үү.");
      return;
    }
    if (listening) {
      recognition.current?.stop();
      setListening(false);
      return;
    }
    const instance = new SpeechRecognition();
    instance.lang = voiceLanguage;
    instance.interimResults = true;
    instance.continuous = false;
    instance.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) transcript += event.results[i][0].transcript;
      setInput(transcript);
    };
    instance.onerror = () => {
      setListening(false);
      setError("Дуу танихад алдаа гарлаа. Микрофоны зөвшөөрлөө шалгаад дахин оролдоно уу.");
    };
    instance.onend = () => setListening(false);
    recognition.current = instance;
    setError("");
    setListening(true);
    try { instance.start(); } catch { setListening(false); setError("Микрофоныг эхлүүлж чадсангүй."); }
  }

  function speak(text: string, language: string) {
    if (!("speechSynthesis" in window)) {
      setError("Таны төхөөрөмж дуугаар унших боломжгүй байна.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  return <section className="tutor-page">
    <div className="tutor-heading">
      <div className="tutor-portrait"><img src={zayaMascot} alt="Zaya AI багшийн дүр"/></div>
      <div><span className="eyebrow">YOUR PERSONAL ENGLISH TEACHER</span><h1>Zaya AI</h1><p>Чиний түвшинд тохирсон англи хэлний хувийн багш</p><span className={"tutor-online " + (apiStatus === "missing" || apiStatus === "unknown" ? "offline" : "")}><i/>{apiStatus === "checking" ? "AI тохиргоо шалгаж байна…" : apiStatus === "ready" ? "API тохиргоо бэлэн" + (apiProviders.length ? " · " + apiProviders.join(" + ") : "") : apiStatus === "missing" ? "AI API түлхүүр тохируулаагүй" : "AI серверийн төлөв тодорхойгүй"}</span></div>
    </div>
    <div className="tutor-plan">
      <div className="tutor-plan-title"><span><Target size={17}/> Өнөөдрийн 10 минут</span><small>Өдөр бүр бага багаар</small></div>
      <div className="tutor-task-grid">{dailyTasks.map(task => <button type="button" key={task.title} onClick={() => void sendMessage(task.prompt)} disabled={loading}><b>{task.title}</b><small>{task.detail}</small><span>Эхлэх <Sparkles size={13}/></span></button>)}</div>
    </div>
    <div className="tutor-level">
      <label htmlFor="tutor-level">Миний түвшин</label>
      <select id="tutor-level" value={level} onChange={e => setLevel(e.target.value)}>
        {["A0","A1","A2","B1","B2","C1"].map(item => <option key={item} value={item}>{item}</option>)}
      </select>
      <button type="button" className="tutor-reset" onClick={() => { try { recognition.current?.stop(); } catch {} setListening(false); if ("speechSynthesis" in window) window.speechSynthesis.cancel(); setMessages([welcome]); setError(""); setRetryAvailable(false); }} title="Яриаг шинээр эхлүүлэх"><RotateCcw size={16}/> Шинэ яриа</button>
    </div>
    <div className="tutor-chat" aria-live="polite">
      {messages.map((message, index) => <div className={"tutor-message " + message.role} key={index}>
        <span className="tutor-message-avatar">{message.role === "assistant" ? <img src={zayaMascot} alt="Zaya"/> : <User size={17}/>}</span>
        <div className="tutor-bubble"><small>{message.role === "assistant" ? "ZAYA · AI БАГШ" : "ЧИ"}</small><p>{message.content}</p>
          {message.role === "assistant" && index > 0 && <div className="tutor-speech-actions"><button type="button" onClick={() => speak(message.content, "mn-MN")}><Volume2 size={14}/> Монгол</button><button type="button" onClick={() => speak(message.content, "en-GB")}><Volume2 size={14}/> English</button></div>}
        </div>
      </div>)}
      {loading && <div className="tutor-message assistant"><span className="tutor-message-avatar"><img src={zayaMascot} alt="Zaya"/></span><div className="tutor-bubble"><small>ZAYA · AI БАГШ</small><p className="tutor-thinking">Бодож байна…</p></div></div>}
      <div ref={chatEnd}/>
      {error && <div className="tutor-error" role="alert"><span>{error}</span>{retryAvailable && <button type="button" onClick={() => void retryLastMessage()} disabled={loading}>Дахин оролдох</button>}</div>}
    </div>
    {messages.length === 1 && <div className="tutor-starters"><b>Эсвэл эндээс эхлээрэй</b>{starters.map(item => <button type="button" key={item} onClick={() => void sendMessage(item)} disabled={loading}>{item}</button>)}</div>}
    <div className="tutor-voice-settings"><span>Дуугаар бичих хэл</span><select value={voiceLanguage} onChange={e => setVoiceLanguage(e.target.value)}><option value="en-GB">English (UK)</option><option value="en-US">English (US)</option></select><small>Микрофоны дэмжлэг браузераас хамаарна.</small></div>
    <form className="tutor-compose" onSubmit={submit}>
      <button type="button" className={"tutor-mic " + (listening ? "listening" : "")} onClick={startVoiceInput} disabled={loading} aria-label="Дуугаар бичих" title="Дуугаар бичих">{listening ? <VolumeX size={18}/> : <Mic size={18}/>}</button>
      <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={listening ? "Сонсож байна… ярьж эхлээрэй" : "Zaya-д асуух зүйлээ бичээрэй…"} rows={2} maxLength={1600} disabled={loading} aria-label="Zaya AI-д бичих зурвас"/>
      <button className="purple-btn" type="submit" disabled={loading || !input.trim()} aria-label="Илгээх"><Send size={18}/></button>
    </form>
    <p className="tutor-disclaimer">AI багш заримдаа алдаа гаргаж болно. Нууц үг, банкны болон хувийн эмзэг мэдээлэл бүү илгээгээрэй. Дуу таних болон унших боломж төхөөрөмж, браузераас хамаарна.</p>
  </section>;
}
