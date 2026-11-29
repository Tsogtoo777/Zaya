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

{en:"book",mn:"ном",ipa:"/bʊk/",pos:"noun",example:"I read a book every night.",translation:"Би орой бүр ном уншдаг.",level:"A1"},
{en:"house",mn:"байшин; гэр",ipa:"/haʊs/",pos:"noun",example:"Their house is near the school.",translation:"Тэдний гэр сургуулийн ойролцоо байдаг.",level:"A1"},
{en:"morning",mn:"өглөө",ipa:"/ˈmɔːnɪŋ/",pos:"noun",example:"I drink tea in the morning.",translation:"Би өглөө цай уудаг.",level:"A1"},
{en:"happy",mn:"аз жаргалтай",ipa:"/ˈhæpi/",pos:"adjective",example:"The children look happy.",translation:"Хүүхдүүд аз жаргалтай харагдаж байна.",level:"A1"},
{en:"small",mn:"жижиг",ipa:"/smɔːl/",pos:"adjective",example:"We live in a small town.",translation:"Бид жижиг хотод амьдардаг.",level:"A1"},
{en:"eat",mn:"идэх",ipa:"/iːt/",pos:"verb",example:"They eat lunch at noon.",translation:"Тэд үдийн хоолоо өдөр иддэг.",level:"A1"},
{en:"sleep",mn:"унтах",ipa:"/sliːp/",pos:"verb",example:"I sleep for eight hours.",translation:"Би найман цаг унтдаг.",level:"A1"},
{en:"today",mn:"өнөөдөр",ipa:"/təˈdeɪ/",pos:"adverb",example:"I am busy today.",translation:"Би өнөөдөр завгүй байна.",level:"A1"},
{en:"beautiful",mn:"үзэсгэлэнтэй",ipa:"/ˈbjuːtɪfəl/",pos:"adjective",example:"It is a beautiful day.",translation:"Өнөөдөр сайхан өдөр байна.",level:"A1"},
{en:"question",mn:"асуулт",ipa:"/ˈkwestʃən/",pos:"noun",example:"Can I ask a question?",translation:"Би асуулт асууж болох уу?",level:"A1"},
{en:"borrow",mn:"зээлж авах",ipa:"/ˈbɒrəʊ/",pos:"verb",example:"Can I borrow your pen?",translation:"Би үзгийг чинь түр зээлж болох уу?",level:"A2"},
{en:"invite",mn:"урих",ipa:"/ɪnˈvaɪt/",pos:"verb",example:"I will invite my friends.",translation:"Би найзуудаа урина.",level:"A2"},
{en:"weather",mn:"цаг агаар",ipa:"/ˈweðə/",pos:"noun",example:"The weather is getting colder.",translation:"Цаг агаар хүйтэрч байна.",level:"A2"},
{en:"crowded",mn:"хүн ихтэй; хөл хөдөлгөөнтэй",ipa:"/ˈkraʊdɪd/",pos:"adjective",example:"The bus is very crowded.",translation:"Автобус маш их хүнтэй байна.",level:"A2"},
{en:"return",mn:"буцах; буцаах",ipa:"/rɪˈtɜːn/",pos:"verb",example:"We return home at six.",translation:"Бид зургаан цагт гэртээ буцдаг.",level:"A2"},
{en:"instead",mn:"оронд нь",ipa:"/ɪnˈsted/",pos:"adverb",example:"Let's walk instead of driving.",translation:"Машинаар явахын оронд алхъя.",level:"A2"},
{en:"prepare",mn:"бэлтгэх",ipa:"/prɪˈpeə/",pos:"verb",example:"I need to prepare for the test.",translation:"Би шалгалтад бэлдэх хэрэгтэй.",level:"A2"},
{en:"comfortable",mn:"тав тухтай",ipa:"/ˈkʌmftəbl/",pos:"adjective",example:"These shoes are comfortable.",translation:"Энэ гутал тав тухтай.",level:"A2"},
{en:"appointment",mn:"цаг товлолт; уулзалтын цаг",ipa:"/əˈpɔɪntmənt/",pos:"noun",example:"I have a doctor's appointment.",translation:"Би эмчид үзүүлэх цагтай.",level:"A2"},
{en:"neighbour",mn:"хөрш",ipa:"/ˈneɪbə/",pos:"noun",example:"Our neighbour is very friendly.",translation:"Манай хөрш их найрсаг.",level:"A2"},
{en:"achieve",mn:"хүрэх; биелүүлэх",ipa:"/əˈtʃiːv/",pos:"verb",example:"She worked hard to achieve her goal.",translation:"Тэр зорилгодоо хүрэхийн тулд шаргуу ажилласан.",level:"B1"},
{en:"behavior",mn:"зан төлөв; үйлдэл",ipa:"/bɪˈheɪvjə/",pos:"noun",example:"His behavior has changed.",translation:"Түүний зан төлөв өөрчлөгдсөн.",level:"B1"},
{en:"challenge",mn:"сорилт; бэрхшээл",ipa:"/ˈtʃælɪndʒ/",pos:"noun",example:"Learning a language is a challenge.",translation:"Хэл сурах нь сорилт юм.",level:"B1"},
{en:"communicate",mn:"харилцах; ойлголцох",ipa:"/kəˈmjuːnɪkeɪt/",pos:"verb",example:"We communicate by email.",translation:"Бид цахим шуудангаар харилцдаг.",level:"B1"},
{en:"environment",mn:"орчин; байгаль орчин",ipa:"/ɪnˈvaɪrənmənt/",pos:"noun",example:"We should protect the environment.",translation:"Бид байгаль орчноо хамгаалах хэрэгтэй.",level:"B1"},
{en:"familiar",mn:"танил; дасал болсон",ipa:"/fəˈmɪliə/",pos:"adjective",example:"This place looks familiar.",translation:"Энэ газар танил харагдаж байна.",level:"B1"},
{en:"independent",mn:"бие даасан",ipa:"/ˌɪndɪˈpendənt/",pos:"adjective",example:"She wants to be financially independent.",translation:"Тэр санхүүгийн хувьд бие даасан байхыг хүсдэг.",level:"B1"},
{en:"manage",mn:"удирдах; зохицуулах",ipa:"/ˈmænɪdʒ/",pos:"verb",example:"Can you manage the project?",translation:"Чи төслийг удирдаж чадах уу?",level:"B1"},
{en:"prevent",mn:"урьдчилан сэргийлэх",ipa:"/prɪˈvent/",pos:"verb",example:"Exercise can help prevent illness.",translation:"Дасгал хөдөлгөөн өвчнөөс сэргийлэхэд тусална.",level:"B1"},
{en:"recommend",mn:"зөвлөх; санал болгох",ipa:"/ˌrekəˈmend/",pos:"verb",example:"Can you recommend a good book?",translation:"Чи сайн ном санал болгож чадах уу?",level:"B1"},
{en:"assess",mn:"үнэлэх; дүгнэх",ipa:"/əˈses/",pos:"verb",example:"We need to assess the risks.",translation:"Бид эрсдэлийг үнэлэх хэрэгтэй.",level:"B2"},
{en:"capacity",mn:"багтаамж; чадавх",ipa:"/kəˈpæsəti/",pos:"noun",example:"The factory increased its capacity.",translation:"Үйлдвэр хүчин чадлаа нэмэгдүүлсэн.",level:"B2"},
{en:"complex",mn:"нарийн төвөгтэй",ipa:"/ˈkɒmpleks/",pos:"adjective",example:"This is a complex problem.",translation:"Энэ бол нарийн төвөгтэй асуудал.",level:"B2"},
{en:"controversial",mn:"маргаантай",ipa:"/ˌkɒntrəˈvɜːʃl/",pos:"adjective",example:"The decision was controversial.",translation:"Тэр шийдвэр маргаан дагуулсан.",level:"B2"},
{en:"demonstrate",mn:"харуулах; нотлон үзүүлэх",ipa:"/ˈdemənstreɪt/",pos:"verb",example:"The results demonstrate clear progress.",translation:"Үр дүн тодорхой ахицыг харуулж байна.",level:"B2"},
{en:"framework",mn:"бүтэц; хүрээ",ipa:"/ˈfreɪmwɜːk/",pos:"noun",example:"We need a clear framework.",translation:"Бидэнд тодорхой бүтэц хэрэгтэй.",level:"B2"},
{en:"implement",mn:"хэрэгжүүлэх",ipa:"/ˈɪmplɪment/",pos:"verb",example:"The team will implement the plan.",translation:"Баг төлөвлөгөөг хэрэгжүүлнэ.",level:"B2"},
{en:"reliable",mn:"найдвартай",ipa:"/rɪˈlaɪəbl/",pos:"adjective",example:"We need reliable information.",translation:"Бидэнд найдвартай мэдээлэл хэрэгтэй.",level:"B2"},
{en:"significant",mn:"чухал; мэдэгдэхүйц",ipa:"/sɪɡˈnɪfɪkənt/",pos:"adjective",example:"There has been significant progress.",translation:"Мэдэгдэхүйц ахиц гарсан.",level:"B2"},
{en:"trend",mn:"чиг хандлага",ipa:"/trend/",pos:"noun",example:"This trend is becoming popular.",translation:"Энэ чиг хандлага түгээмэл болж байна.",level:"B2"},
{en:"advocate",mn:"дэмжигч; өмгөөлөх",ipa:"/ˈædvəkeɪt/",pos:"noun/verb",example:"She is an advocate for equal access.",translation:"Тэр тэгш хүртээмжийг дэмжигч.",level:"C1"},
{en:"coherent",mn:"уялдаа холбоотой; логиктой",ipa:"/kəʊˈhɪərənt/",pos:"adjective",example:"Please present a coherent argument.",translation:"Уялдаа холбоотой үндэслэл танилцуулна уу.",level:"C1"},
{en:"contemplate",mn:"эргэцүүлэн бодох",ipa:"/ˈkɒntəmpleɪt/",pos:"verb",example:"He began to contemplate his future.",translation:"Тэр ирээдүйнхээ талаар эргэцүүлж эхэлсэн.",level:"C1"},
{en:"discrepancy",mn:"зөрүү; үл нийцэл",ipa:"/dɪˈskrepənsi/",pos:"noun",example:"We found a discrepancy in the figures.",translation:"Бид тоон мэдээлэлд зөрүү илрүүлсэн.",level:"C1"},
{en:"elaborate",mn:"дэлгэрэнгүй; нарийвчлан тайлбарлах",ipa:"/ɪˈlæbərət/",pos:"adjective/verb",example:"Could you elaborate on that point?",translation:"Тэр санаагаа дэлгэрүүлж тайлбарлаж болох уу?",level:"C1"},
{en:"feasible",mn:"хэрэгжих боломжтой",ipa:"/ˈfiːzəbl/",pos:"adjective",example:"The proposal is technically feasible.",translation:"Энэ санал техникийн хувьд хэрэгжих боломжтой.",level:"C1"},
{en:"inherent",mn:"төрөлх; салшгүй",ipa:"/ɪnˈhɪərənt/",pos:"adjective",example:"Every activity has inherent risks.",translation:"Үйл ажиллагаа бүрд салшгүй эрсдэл бий.",level:"C1"},
{en:"notwithstanding",mn:"үл харгалзан; хэдий ч",ipa:"/ˌnɒtwɪðˈstændɪŋ/",pos:"preposition",example:"Notwithstanding the delay, we finished on time.",translation:"Саатал гарсан хэдий ч бид хугацаандаа дуусгасан.",level:"C1"},
{en:"profound",mn:"гүн гүнзгий; үлэмж",ipa:"/prəˈfaʊnd/",pos:"adjective",example:"The experience had a profound impact.",translation:"Тэр туршлага гүн гүнзгий нөлөө үзүүлсэн.",level:"C1"},
{en:"scrutinize",mn:"нарийвчлан шалгах",ipa:"/ˈskruːtənaɪz/",pos:"verb",example:"Auditors scrutinize financial records.",translation:"Аудиторууд санхүүгийн бүртгэлийг нарийвчлан шалгадаг.",level:"C1"}
{en:"name",mn:"нэр",ipa:"/neɪm/",pos:"noun",example:"What is your name?",translation:"Чамайг хэн гэдэг вэ?",level:"A1"},
{en:"city",mn:"хот",ipa:"/ˈsɪti/",pos:"noun",example:"This city is very busy.",translation:"Энэ хот маш хөл хөдөлгөөнтэй.",level:"A1"},
{en:"school",mn:"сургууль",ipa:"/skuːl/",pos:"noun",example:"My school is near my home.",translation:"Миний сургууль гэрийн ойролцоо байдаг.",level:"A1"},
{en:"cold",mn:"хүйтэн",ipa:"/kəʊld/",pos:"adjective",example:"It is cold outside.",translation:"Гадаа хүйтэн байна.",level:"A1"},
{en:"hot",mn:"халуун",ipa:"/hɒt/",pos:"adjective",example:"The soup is too hot.",translation:"Шөл хэт халуун байна.",level:"A1"},
{en:"open",mn:"нээх; онгорхой",ipa:"/ˈəʊpən/",pos:"verb/adjective",example:"Please open the window.",translation:"Цонхоо нээнэ үү.",level:"A1"},
{en:"close",mn:"хаах",ipa:"/kləʊz/",pos:"verb",example:"Close the door, please.",translation:"Хаалгаа хаана уу.",level:"A1"},
{en:"early",mn:"эрт",ipa:"/ˈɜːli/",pos:"adverb/adjective",example:"I get up early on weekdays.",translation:"Би ажлын өдрүүдэд эрт босдог.",level:"A1"},
{en:"late",mn:"орой; хоцорсон",ipa:"/leɪt/",pos:"adjective/adverb",example:"The train is late.",translation:"Галт тэрэг хоцорч байна.",level:"A1"},
{en:"money",mn:"мөнгө",ipa:"/ˈmʌni/",pos:"noun",example:"I need some money for lunch.",translation:"Надад өдрийн хоолонд мөнгө хэрэгтэй.",level:"A1"},
{en:"choose",mn:"сонгох",ipa:"/tʃuːz/",pos:"verb",example:"You can choose any color.",translation:"Чи дурын өнгийг сонгож болно.",level:"A2"},
{en:"message",mn:"мессеж; зурвас",ipa:"/ˈmesɪdʒ/",pos:"noun",example:"I received your message.",translation:"Би чиний зурвасыг хүлээн авсан.",level:"A2"},
{en:"luggage",mn:"тээш; ачаа",ipa:"/ˈlʌɡɪdʒ/",pos:"noun",example:"Please keep your luggage with you.",translation:"Тээшээ өөртөө авч яваарай.",level:"A2"},
{en:"repair",mn:"засах; засвар",ipa:"/rɪˈpeə/",pos:"verb/noun",example:"They will repair the road.",translation:"Тэд замыг засна.",level:"A2"},
{en:"receipt",mn:"баримт",ipa:"/rɪˈsiːt/",pos:"noun",example:"Keep the receipt after payment.",translation:"Төлбөр хийсний дараа баримтаа хадгалаарай.",level:"A2"},
{en:"nearly",mn:"бараг; шахам",ipa:"/ˈnɪəli/",pos:"adverb",example:"The work is nearly finished.",translation:"Ажил бараг дууссан.",level:"A2"},
{en:"probably",mn:"магадгүй",ipa:"/ˈprɒbəbli/",pos:"adverb",example:"She will probably arrive soon.",translation:"Тэр удахгүй ирэх байх.",level:"A2"},
{en:"decoration",mn:"чимэглэл",ipa:"/ˌdekəˈreɪʃən/",pos:"noun",example:"The room has simple decorations.",translation:"Өрөө энгийн чимэглэлтэй.",level:"A2"},
{en:"advice",mn:"зөвлөгөө",ipa:"/ədˈvaɪs/",pos:"noun",example:"Thank you for your advice.",translation:"Зөвлөгөө өгсөнд баярлалаа.",level:"A2"},
{en:"available",mn:"боломжтой; бэлэн",ipa:"/əˈveɪləbl/",pos:"adjective",example:"Is this seat available?",translation:"Энэ суудал сул байна уу?",level:"A2"},
{en:"adapt",mn:"дасан зохицох; тохируулах",ipa:"/əˈdæpt/",pos:"verb",example:"New employees need time to adapt.",translation:"Шинэ ажилтнуудад дасан зохицоход хугацаа хэрэгтэй.",level:"B1"},
{en:"afford",mn:"төлж дийлэх",ipa:"/əˈfɔːd/",pos:"verb",example:"We cannot afford a new vehicle now.",translation:"Бид одоо шинэ машин авах санхүүгийн боломжгүй.",level:"B1"},
{en:"attend",mn:"оролцох; суух",ipa:"/əˈtend/",pos:"verb",example:"All staff must attend the meeting.",translation:"Бүх ажилтан хуралд оролцох ёстой.",level:"B1"},
{en:"benefit",mn:"үр ашиг; ашиг тус",ipa:"/ˈbenɪfɪt/",pos:"noun/verb",example:"Regular exercise has many benefits.",translation:"Тогтмол дасгал хөдөлгөөн олон ашиг тустай.",level:"B1"},
{en:"compare",mn:"харьцуулах",ipa:"/kəmˈpeə/",pos:"verb",example:"Compare the two reports carefully.",translation:"Хоёр тайланг анхааралтай харьцуул.",level:"B1"},
{en:"depend",mn:"хамаарах; найдах",ipa:"/dɪˈpend/",pos:"verb",example:"The result depends on the weather.",translation:"Үр дүн цаг агаараас хамаарна.",level:"B1"},
{en:"eventually",mn:"эцэст нь; яваандаа",ipa:"/ɪˈventʃuəli/",pos:"adverb",example:"They eventually reached an agreement.",translation:"Тэд эцэст нь тохиролцоонд хүрсэн.",level:"B1"},
{en:"handle",mn:"зохицуулах; бариул",ipa:"/ˈhændl/",pos:"verb/noun",example:"Can you handle this task?",translation:"Чи энэ даалгаврыг зохицуулж чадах уу?",level:"B1"},
{en:"increase",mn:"нэмэгдүүлэх; өсөх",ipa:"/ɪnˈkriːs/",pos:"verb/noun",example:"We need to increase production.",translation:"Бид үйлдвэрлэлээ нэмэгдүүлэх хэрэгтэй.",level:"B1"},
{en:"notice",mn:"анзаарах; мэдэгдэл",ipa:"/ˈnəʊtɪs/",pos:"verb/noun",example:"Did you notice the change?",translation:"Чи өөрчлөлтийг анзаарсан уу?",level:"B1"},
{en:"allocate",mn:"хуваарилах",ipa:"/ˈæləkeɪt/",pos:"verb",example:"The manager allocated tasks to the team.",translation:"Менежер багийнханд үүрэг даалгавар хуваарилсан.",level:"B2"},
{en:"constraint",mn:"хязгаарлалт; саад",ipa:"/kənˈstreɪnt/",pos:"noun",example:"Time is our main constraint.",translation:"Цаг хугацаа бол бидний гол хязгаарлалт.",level:"B2"},
{en:"derive",mn:"гарган авах; үүсэлтэй байх",ipa:"/dɪˈraɪv/",pos:"verb",example:"The word derives from Latin.",translation:"Энэ үг латин хэлнээс гаралтай.",level:"B2"},
{en:"diverse",mn:"олон янзын",ipa:"/daɪˈvɜːs/",pos:"adjective",example:"The team has diverse skills.",translation:"Баг олон төрлийн ур чадвартай.",level:"B2"},
{en:"emerge",mn:"бий болох; илрэх",ipa:"/ɪˈmɜːdʒ/",pos:"verb",example:"A new problem began to emerge.",translation:"Шинэ асуудал илэрч эхэлсэн.",level:"B2"},
{en:"enhance",mn:"сайжруулах; нэмэгдүүлэх",ipa:"/ɪnˈhɑːns/",pos:"verb",example:"The update will enhance performance.",translation:"Шинэчлэлт ажиллагааг сайжруулна.",level:"B2"},
{en:"evaluate",mn:"үнэлэх; дүгнэх",ipa:"/ɪˈvæljueɪt/",pos:"verb",example:"We evaluate results every month.",translation:"Бид сар бүр үр дүнг үнэлдэг.",level:"B2"},
{en:"fundamental",mn:"үндсэн; суурь",ipa:"/ˌfʌndəˈmentl/",pos:"adjective",example:"Trust is fundamental to teamwork.",translation:"Итгэлцэл нь багаар ажиллахын үндэс юм.",level:"B2"},
{en:"negotiate",mn:"хэлэлцээр хийх",ipa:"/nɪˈɡəʊʃieɪt/",pos:"verb",example:"They negotiated a better contract.",translation:"Тэд илүү сайн гэрээний нөхцөлөөр хэлэлцээр хийсэн.",level:"B2"},
{en:"priority",mn:"тэргүүлэх чиглэл",ipa:"/praɪˈɒrəti/",pos:"noun",example:"Safety is our top priority.",translation:"Аюулгүй байдал бол бидний нэн тэргүүний зорилт.",level:"B2"},
{en:"alleviate",mn:"хөнгөвчлөх; багасгах",ipa:"/əˈliːvieɪt/",pos:"verb",example:"The new policy may alleviate pressure on staff.",translation:"Шинэ бодлого ажилтнуудын ачааллыг хөнгөвчилж магадгүй.",level:"C1"},
{en:"comprehensive",mn:"цогц; иж бүрэн",ipa:"/ˌkɒmprɪˈhensɪv/",pos:"adjective",example:"The report provides a comprehensive overview.",translation:"Тайланд асуудлыг цогцоор нь тоймлон харуулсан.",level:"C1"},
{en:"disseminate",mn:"түгээн дэлгэрүүлэх",ipa:"/dɪˈsemɪneɪt/",pos:"verb",example:"The agency disseminates safety information.",translation:"Тус байгууллага аюулгүй ажиллагааны мэдээллийг түгээдэг.",level:"C1"},
{en:"empirical",mn:"туршилт, ажиглалтад тулгуурласан",ipa:"/ɪmˈpɪrɪkl/",pos:"adjective",example:"The claim is supported by empirical evidence.",translation:"Тэр мэдэгдэл туршилт, ажиглалтаар цуглуулсан нотолгоонд тулгуурладаг.",level:"C1"},
{en:"exacerbate",mn:"улам дордуулах; хүндрүүлэх",ipa:"/ɪɡˈzæsəbeɪt/",pos:"verb",example:"Delays could exacerbate the problem.",translation:"Саатал асуудлыг улам хүндрүүлж болзошгүй.",level:"C1"},
{en:"juxtapose",mn:"зэрэгцүүлэн тавих",ipa:"/ˌdʒʌkstəˈpəʊz/",pos:"verb",example:"The article juxtaposes two opposing views.",translation:"Нийтлэл эсрэг тэсрэг хоёр үзэл бодлыг зэрэгцүүлэн харуулдаг.",level:"C1"},
{en:"pervasive",mn:"өргөн тархсан",ipa:"/pəˈveɪsɪv/",pos:"adjective",example:"Digital technology has become pervasive.",translation:"Дижитал технологи өргөн дэлгэрсэн.",level:"C1"},
{en:"rigorous",mn:"нарийн чанд; хатуу",ipa:"/ˈrɪɡərəs/",pos:"adjective",example:"The study followed rigorous methods.",translation:"Судалгаа нарийн чанд аргачлал баримталсан.",level:"C1"},
{en:"tentative",mn:"урьдчилсан; эцэслээгүй",ipa:"/ˈtentətɪv/",pos:"adjective",example:"We have a tentative schedule for next week.",translation:"Ирэх долоо хоногийн урьдчилсан хуваарь гарсан.",level:"C1"},
{en:"vindicate",mn:"зөв болохыг нотлох; цагаатгах",ipa:"/ˈvɪndɪkeɪt/",pos:"verb",example:"The evidence may vindicate his decision.",translation:"Нотолгоо түүний шийдвэр зөв байсныг баталж магадгүй.",level:"C1"},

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
