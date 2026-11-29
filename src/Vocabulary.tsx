import { useMemo, useState } from "react";
import { Bookmark, Search, Volume2 } from "lucide-react";

type Level = "A1" | "A2" | "B1" | "B2" | "C1";
type Entry = { en: string; mn: string; ipa: string; pos: string; example: string; translation: string; level: Level };

const words: Entry[] = [
{en:"hello",mn:"сайн уу",ipa:"/həˈləʊ/",pos:"interjection",example:"Hello, how are you?",translation:"Сайн уу, чи сайн уу?",level:"A1"},
{en:"goodbye",mn:"баяртай",ipa:"/ˌɡʊdˈbaɪ/",pos:"interjection",example:"Goodbye, see you tomorrow.",translation:"Баяртай, маргааш уулзъя.",level:"A1"},
{en:"please",mn:"гуйя",ipa:"/pliːz/",pos:"adverb",example:"Please open the door.",translation:"Хаалгаа нээгээрэй.",level:"A1"},
{en:"thank you",mn:"баярлалаа",ipa:"/ˈθæŋk juː/",pos:"phrase",example:"Thank you for your help.",translation:"Тусалсанд баярлалаа.",level:"A1"},
{en:"water",mn:"ус",ipa:"/ˈwɔːtə/",pos:"noun",example:"I drink water every day.",translation:"Би өдөр бүр ус уудаг.",level:"A1"},
{en:"food",mn:"хоол хүнс",ipa:"/fuːd/",pos:"noun",example:"The food is delicious.",translation:"Хоол амттай байна.",level:"A1"},
{en:"family",mn:"гэр бүл",ipa:"/ˈfæməli/",pos:"noun",example:"My family is small.",translation:"Манай гэр бүл жижиг.",level:"A1"},
{en:"friend",mn:"найз",ipa:"/frend/",pos:"noun",example:"She is my best friend.",translation:"Тэр миний хамгийн сайн найз.",level:"A1"},
{en:"work",mn:"ажил; ажиллах",ipa:"/wɜːk/",pos:"noun/verb",example:"I work in a hospital.",translation:"Би эмнэлэгт ажилладаг.",level:"A1"},
{en:"learn",mn:"сурах",ipa:"/lɜːn/",pos:"verb",example:"I learn English every day.",translation:"Би өдөр бүр англи хэл сурдаг.",level:"A1"},
{en:"always",mn:"үргэлж",ipa:"/ˈɔːlweɪz/",pos:"adverb",example:"He always arrives early.",translation:"Тэр үргэлж эрт ирдэг.",level:"A2"},
{en:"usually",mn:"ихэвчлэн",ipa:"/ˈjuːʒuəli/",pos:"adverb",example:"We usually eat at home.",translation:"Бид ихэвчлэн гэртээ хооллодог.",level:"A2"},
{en:"journey",mn:"аялал; зам",ipa:"/ˈdʒɜːni/",pos:"noun",example:"The journey took two hours.",translation:"Аялал хоёр цаг үргэлжилсэн.",level:"A2"},
{en:"ticket",mn:"тасалбар",ipa:"/ˈtɪkɪt/",pos:"noun",example:"I bought a bus ticket.",translation:"Би автобусны тасалбар авсан.",level:"A2"},
{en:"healthy",mn:"эрүүл",ipa:"/ˈhelθi/",pos:"adjective",example:"Walking is a healthy habit.",translation:"Алхах нь эрүүл дадал.",level:"A2"},
{en:"improve",mn:"сайжруулах",ipa:"/ɪmˈpruːv/",pos:"verb",example:"Practice will improve your English.",translation:"Дадлага англи хэлийг чинь сайжруулна.",level:"A2"},
{en:"careful",mn:"болгоомжтой",ipa:"/ˈkeəfəl/",pos:"adjective",example:"Be careful when you cross the road.",translation:"Зам гарахдаа болгоомжтой бай.",level:"A2"},
{en:"decide",mn:"шийдэх",ipa:"/dɪˈsaɪd/",pos:"verb",example:"We need to decide today.",translation:"Бид өнөөдөр шийдэх хэрэгтэй.",level:"A2"},
{en:"colleague",mn:"хамтран ажиллагч",ipa:"/ˈkɒliːɡ/",pos:"noun",example:"My colleague helped me.",translation:"Хамтран ажиллагч маань надад тусалсан.",level:"B1"},
{en:"deadline",mn:"эцсийн хугацаа",ipa:"/ˈdedlaɪn/",pos:"noun",example:"The deadline is Friday.",translation:"Эцсийн хугацаа Баасан гараг.",level:"B1"},
{en:"experience",mn:"туршлага",ipa:"/ɪkˈspɪəriəns/",pos:"noun",example:"She has five years of experience.",translation:"Тэр таван жилийн туршлагатай.",level:"B1"},
{en:"opportunity",mn:"боломж",ipa:"/ˌɒpəˈtjuːnəti/",pos:"noun",example:"This is a great opportunity.",translation:"Энэ бол гайхалтай боломж.",level:"B1"},
{en:"require",mn:"шаардах",ipa:"/rɪˈkwaɪə/",pos:"verb",example:"The job requires patience.",translation:"Энэ ажил тэвчээр шаарддаг.",level:"B1"},
{en:"solution",mn:"шийдэл",ipa:"/səˈluːʃn/",pos:"noun",example:"We found a simple solution.",translation:"Бид энгийн шийдэл олсон.",level:"B1"},
{en:"suggest",mn:"санал болгох",ipa:"/səˈdʒest/",pos:"verb",example:"I suggest taking a break.",translation:"Би завсарлага авахыг санал болгож байна.",level:"B1"},
{en:"although",mn:"хэдийгээр",ipa:"/ɔːlˈðəʊ/",pos:"conjunction",example:"Although it rained, we went out.",translation:"Бороо орсон хэдий ч бид гарсан.",level:"B1"},
{en:"confident",mn:"өөртөө итгэлтэй",ipa:"/ˈkɒnfɪdənt/",pos:"adjective",example:"She feels confident speaking English.",translation:"Тэр англиар ярихдаа өөртөө итгэлтэй байдаг.",level:"B1"},
{en:"efficient",mn:"үр ашигтай",ipa:"/ɪˈfɪʃnt/",pos:"adjective",example:"This is an efficient process.",translation:"Энэ бол үр ашигтай үйл явц.",level:"B2"},
{en:"innovation",mn:"инновац; шинэчлэл",ipa:"/ˌɪnəˈveɪʃn/",pos:"noun",example:"Innovation drives progress.",translation:"Инновац хөгжилд түлхэц өгдөг.",level:"B2"},
{en:"privacy",mn:"хувийн нууцлал",ipa:"/ˈprɪvəsi/",pos:"noun",example:"Online privacy is important.",translation:"Цахим орчны хувийн нууцлал чухал.",level:"B2"},
{en:"accurate",mn:"үнэн зөв",ipa:"/ˈækjərət/",pos:"adjective",example:"The report must be accurate.",translation:"Тайлан үнэн зөв байх ёстой.",level:"B2"},
{en:"approach",mn:"арга барил; хандах",ipa:"/əˈprəʊtʃ/",pos:"noun/verb",example:"We need a different approach.",translation:"Бидэнд өөр арга барил хэрэгтэй.",level:"B2"},
{en:"consequence",mn:"үр дагавар",ipa:"/ˈkɒnsɪkwəns/",pos:"noun",example:"Every choice has a consequence.",translation:"Сонголт бүр үр дагавартай.",level:"B2"},
{en:"establish",mn:"байгуулах; тогтоох",ipa:"/ɪˈstæblɪʃ/",pos:"verb",example:"They established a new company.",translation:"Тэд шинэ компани байгуулсан.",level:"B2"},
{en:"maintain",mn:"хадгалах; арчлах",ipa:"/meɪnˈteɪn/",pos:"verb",example:"It is important to maintain balance.",translation:"Тэнцвэрийг хадгалах нь чухал.",level:"B2"},
{en:"compelling",mn:"үнэмшил төрүүлэхүйц",ipa:"/kəmˈpelɪŋ/",pos:"adjective",example:"She made a compelling argument.",translation:"Тэр үнэмшилтэй үндэслэл гаргасан.",level:"C1"},
{en:"substantial",mn:"ихээхэн; үлэмж",ipa:"/səbˈstænʃl/",pos:"adjective",example:"There is substantial evidence.",translation:"Үлэмж хэмжээний нотолгоо байна.",level:"C1"},
{en:"ambiguous",mn:"хоёрдмол утгатай",ipa:"/æmˈbɪɡjuəs/",pos:"adjective",example:"The instruction was ambiguous.",translation:"Заавар хоёрдмол утгатай байсан.",level:"C1"},
{en:"perspective",mn:"үзэл бодол; өнцөг",ipa:"/pəˈspektɪv/",pos:"noun",example:"Try to see another perspective.",translation:"Өөр өнцгөөс харахыг хичээ.",level:"C1"},
{en:"consequently",mn:"үүний үр дүнд",ipa:"/ˈkɒnsɪkwəntli/",pos:"adverb",example:"Consequently, costs increased.",translation:"Үүний үр дүнд зардал өссөн.",level:"C1"},
{en:"plausible",mn:"үнэмшилтэй; боломжтой",ipa:"/ˈplɔːzəbl/",pos:"adjective",example:"That explanation sounds plausible.",translation:"Тэр тайлбар үнэмшилтэй сонсогдож байна.",level:"C1"},
{en:"underlying",mn:"суурь; далд орших",ipa:"/ˌʌndəˈlaɪɪŋ/",pos:"adjective",example:"We must address the underlying cause.",translation:"Бид суурь шалтгааныг шийдэх ёстой.",level:"C1"},
{en:"inevitable",mn:"зайлшгүй",ipa:"/ɪnˈevɪtəbl/",pos:"adjective",example:"Some changes are inevitable.",translation:"Зарим өөрчлөлт зайлшгүй.",level:"C1"},
{en:"meticulous",mn:"нямбай; маш нарийн",ipa:"/məˈtɪkjələs/",pos:"adjective",example:"She is meticulous about details.",translation:"Тэр нарийн зүйлд маш нямбай ханддаг.",level:"C1"}
];

export default function Vocabulary() {
 const [query,setQuery] = useState("");
 const [level,setLevel] = useState("ALL");
 const [saved,setSaved] = useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem("zaya-bookmarks")||"[]")}catch{return[]}});
 const [expanded,setExpanded] = useState("");
 const filtered = useMemo(()=>words.filter(w=>(level==="ALL"||w.level===level)&&[w.en,w.mn,w.pos].some(v=>v.toLowerCase().includes(query.toLowerCase()))),[level,query]);
 const toggle = (word:string)=>setSaved(old=>{const next=old.includes(word)?old.filter(x=>x!==word):[...old,word];localStorage.setItem("zaya-bookmarks",JSON.stringify(next));return next;});
 const speak = (word:string)=>{if("speechSynthesis" in window){speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(word);utterance.lang="en-US";speechSynthesis.speak(utterance);}};
 return <section>
  <div className="page-heading"><small>ҮГИЙН САН · {words.length} ҮГ</small><h1>Өдөр бүр шинэ үг</h1><p>Түвшнээр шүүж, хайж, дуртай үгээ хадгалаарай.</p></div>
  <div className="vocab-tools"><label className="vocab-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Англи эсвэл монгол үгээр хайх..."/></label>
   <div className="level-tabs">{["ALL","A1","A2","B1","B2","C1"].map(x=><button key={x} className={level===x?"selected":""} onClick={()=>setLevel(x)}>{x==="ALL"?"Бүгд":x}</button>)}</div>
  </div>
  <div className="vocab-summary"><span>Нийт {filtered.length} үг</span><span><Bookmark size={14}/> {saved.length} хадгалсан</span></div>
  <div className="vocab-list">{filtered.map(w=><article className="vocab-row vocab-entry" key={w.en}>
   <div className="vocab-main"><div className="vocab-title"><b>{w.en}</b><span className="vocab-level">{w.level}</span></div><small>{w.ipa} · {w.pos} · {w.mn}</small>
   {expanded===w.en&&<div className="vocab-example"><b>{w.example}</b><span>{w.translation}</span></div>}</div>
   <div className="vocab-actions"><button aria-label="Дуудлага сонсох" onClick={()=>speak(w.en)}><Volume2/></button><button aria-label="Хадгалах" className={saved.includes(w.en)?"bookmarked":""} onClick={()=>toggle(w.en)}><Bookmark/></button><button className="detail-button" onClick={()=>setExpanded(expanded===w.en?"":w.en)}>{expanded===w.en?"Хураах":"Жишээ"}</button></div>
  </article>)}</div>
  {filtered.length===0&&<p className="empty-vocab">Хайлтад тохирох үг олдсонгүй.</p>}
 </section>;
}
