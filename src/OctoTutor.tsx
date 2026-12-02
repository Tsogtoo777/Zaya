import { FormEvent, useState } from "react";
import { Bot, Send, Sparkles, User, RotateCcw } from "lucide-react";

type ChatMessage = { role: "user" | "assistant"; content: string };
const welcome: ChatMessage = {
  role: "assistant",
  content: "Сайн уу! Би Zaya, чиний англи хэлний AI багш. 😊\n\nНадтай англиар ярилцаж болно. Алдаа гаргавал монголоор тайлбарлаж, зөв хувилбарыг зааж өгнө.\n\nӨнөөдөр юу сурах вэ?"
};
const starters = [
  "Надтай англиар мэндчилж ярилцаач.",
  "Present Simple дүрмийг тайлбарла.",
  "Надад 5 шинэ үг заагаач.",
  "Миний англи өгүүлбэрийг засаарай."
];

export default function OctoTutor() {
  const [level, setLevel] = useState("A1");
  const [messages, setMessages] = useState<ChatMessage[]>([welcome]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(value?: string) {
    const content = (value ?? input).trim();
    if (!content || loading) return;
    const next: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level, messages: next.slice(-12) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.answer !== "string") {
        throw new Error(data.error || "AI багш одоогоор хариу өгөх боломжгүй байна.");
      }
      setMessages(current => [...current, { role: "assistant", content: data.answer }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Холболт амжилтгүй боллоо. Дахин оролдоно уу.");
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  return <section className="tutor-page">
    <div className="tutor-heading">
      <div className="tutor-avatar"><Sparkles size={25}/></div>
      <div><span className="eyebrow">YOUR PERSONAL ENGLISH TEACHER</span><h1>Zaya AI багш</h1><p>Англиар ярилц · Алдаагаа зас · Өдөр бүр ахиц гарга</p></div>
    </div>
    <div className="tutor-level">
      <label htmlFor="tutor-level">Миний түвшин</label>
      <select id="tutor-level" value={level} onChange={e => setLevel(e.target.value)}>
        {["A0","A1","A2","B1","B2","C1"].map(item => <option key={item} value={item}>{item}</option>)}
      </select>
      <button type="button" className="tutor-reset" onClick={() => { setMessages([welcome]); setError(""); }} title="Яриаг шинээр эхлүүлэх"><RotateCcw size={16}/> Шинэ яриа</button>
    </div>
    <div className="tutor-chat" aria-live="polite">
      {messages.map((message, index) => <div className={"tutor-message " + message.role} key={index}>
        <span className="tutor-message-avatar">{message.role === "assistant" ? <Bot size={17}/> : <User size={17}/>}</span>
        <div className="tutor-bubble"><small>{message.role === "assistant" ? "ZAYA · AI БАГШ" : "ЧИ"}</small><p>{message.content}</p></div>
      </div>)}
      {loading && <div className="tutor-message assistant"><span className="tutor-message-avatar"><Bot size={17}/></span><div className="tutor-bubble"><small>ZAYA · AI БАГШ</small><p className="tutor-thinking">Бодож байна…</p></div></div>}
      {error && <div className="tutor-error" role="alert">{error}</div>}
    </div>
    {messages.length === 1 && <div className="tutor-starters"><b>Эхлэх санаанууд</b>{starters.map(item => <button type="button" key={item} onClick={() => void sendMessage(item)} disabled={loading}>{item}</button>)}</div>}
    <form className="tutor-compose" onSubmit={submit}>
      <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Асуух зүйлээ энд бичээрэй…" rows={2} maxLength={1600} disabled={loading} aria-label="AI багшид бичих зурвас"/>
      <button className="purple-btn" type="submit" disabled={loading || !input.trim()} aria-label="Илгээх"><Send size={18}/></button>
    </form>
    <p className="tutor-disclaimer">AI багш заримдаа алдаа гаргаж болно. Нууц үг, банкны болон хувийн эмзэг мэдээлэл бүү илгээгээрэй. Үнэгүй API-ийн хэрэглээний хязгаар үйлчилнэ.</p>
  </section>;
}
