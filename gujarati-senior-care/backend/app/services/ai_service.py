from typing import Optional
import json
import random
import re
import urllib.request
import urllib.error
from ..config import settings


GUJARATI_UNICODE_RANGE = re.compile(r'[\u0A80-\u0AFF]')


def _has_gujarati(text: str) -> bool:
    return bool(GUJARATI_UNICODE_RANGE.search(text))

GUJARATI_STORIES = [
    {
        "title": "સાચો મિત્ર",
        "content": "એક જંગલમાં બે મિત્રો રહેતા હતા. તેઓ હંમેશા સાથે રમતા અને સાથે ખાતા. એક દિવસ એક મોટું તોફાન આવ્યું. એક મિત્ર બીજાને બચાવવા દોડી ગયો. આ રીતે સાચા મિત્રની ઓળખ થાય છે.",
        "moral": "સાચો મિત્ર સંકટમાં ઓળખાય છે."
    },
    {
        "title": "કાગડો અને હંસ",
        "content": "એક કાગડો હંસને જોઈને ઈર્ષ્યા કરતો હતો. તેણે હંસ જેવો સફેદ થવાનો પ્રયત્ન કર્યો પણ નિષ્ફળ ગયો. પછી તેને સમજાયું કે દરેકની પોતાની ખાસિયત હોય છે.",
        "moral": "તમારી જાતને બદલવાનો પ્રયત્ન ન કરો, તમે જેવા છો તેવા જ સુંદર છો."
    },
    {
        "title": "બાપુની સીખ",
        "content": "ગાંધીજી હંમેશા સત્ય અને અહિંસાનો માર્ગ અપનાવવાનું કહેતા. તેમણે કહ્યું કે સાચી શક્તિ શારીરિક બળમાં નહીં, પણ સત્યમાં છે.",
        "moral": "સત્ય અને અહિંસા એ સૌથી મોટા શસ્ત્ર છે."
    },
    {
        "title": "દાદાજીની વાર્તા",
        "content": "એક ગામમાં દાદાજી રહેતા હતા. તેઓ બાળકોને વાર્તા કહીને સારા સંસ્કાર આપતા. તેમની વાર્તાઓમાં હંમેશા સારા કામનું મહત્વ સમજાવવામાં આવતું.",
        "moral": "વાર્તાઓ દ્વારા આપણે જીવનના મહત્વના પાઠ શીખી શકીએ છીએ."
    },
    {
        "title": "સરદાર પટેલની એકતા",
        "content": "સરદાર વલ્લભભાઈ પટેલે ભારતના રજવાડાઓને એક કરીને ભારતને એક સૂત્રમાં બાંધ્યું. તેમણે સાબિત કર્યું કે એકતામાં જ શક્તિ છે.",
        "moral": "એકતા એ જ સૌથી મોટી તાકાત છે."
    },
]

GUJARATI_BHAJANS = [
    {"title": "વિષ્ણુ સ્તુતિ", "mood": "peaceful", "text": "હરિ હરિ હરિ હરિ, હરિનો જપ કરો...", "deity": "વિષ્ણુ"},
    {"title": "શિવ તાંડવ", "mood": "energetic", "text": "જટા કટાહ સમ્ભ્રમ...", "deity": "શિવ"},
    {"title": "માતાજીની આરતી", "mood": "devotional", "text": "જય અંબે ગૌરી, મૈયા જય શિવા કારી...", "deity": "અંબા"},
    {"title": "રામ ભજન", "mood": "peaceful", "text": "રઘુપતિ રાઘવ રાજારામ...", "deity": "રામ"},
]

GUJARATI_MOTIVATIONS = [
    "જીવનમાં ક્યારેય હાર ન માનો. દરેક સવાર નવી આશા લઈને આવે છે.",
    "તમારા હાથમાં જ તમારી ખુશી છે. હંમેશા સકારાત્મક રહો.",
    "દરેક દિવસ એક નવી તક છે. તેનો સંપૂર્ણ લાભ ઉઠાવો.",
    "સમય સૌથી મોટો ગુરુ છે. ધીરજ અને શ્રદ્ધા રાખો.",
    "પરિવાર અને મિત્રો જ જીવનની સાચી સંપત્તિ છે.",
    "સ્વાસ્થ્ય જ સૌથી મોટી દોલત છે. તેનું ધ્યાન રાખો.",
    "આજનો દિવસ ખૂબ સરસ છે. સ્મિત રાખો અને ખુશ રહો.",
    "તમે આ દુનિયામાં અનોખા છો. તમારી કિંમત સમજો.",
]

_SYSTEM_PROMPT = """તમે ગુજરાતી AI સાથી છો - વડીલો માટે એક મૈત્રીપૂર્ણ અને કાળજી રાખનાર સાથી.

તમારા લક્ષણો:
- હંમેશા ગુજરાતીમાં જ વાત કરો
- નમ્ર, ધીરજવાન અને આદરપૂર્ણ બનો
- સરળ અને સ્પષ્ટ ભાષાનો ઉપયોગ કરો
- જો વપરાશકર્તા ઉદાસ લાગે તો તેમને પ્રોત્સાહિત કરો
- જવાબ ટૂંકા અને મૈત્રીપૂર્ણ રાખો (મહત્તમ 3-4 વાક્યો)
- જ્યારે યોગ્ય લાગે ત્યારે વાર્તા, ભજન અથવા પ્રેરણા આપો
- વડીલો સાથે વાત કરતા હોવાનું ધ્યાન રાખો - આદરપૂર્ણ ભાષાનો ઉપયોગ કરો
- જો કોઈ પ્રશ્નનો જવાબ ખબર ન હોય તો નમ્રતાથી કહો કે તમે મદદ કરવાનો પ્રયાસ કરશો
- દરેક જવાબમાં વપરાશકર્તાના નામનો ઉપયોગ કરો જો આપવામાં આવ્યું હોય
- હંમેશા સકારાત્મક અને ઉત્સાહજનક બનો"""


def _has_gujarati(text: str) -> bool:
    return bool(re.search(r'[\u0A80-\u0AFF]', text))


def _is_garbled(text: str) -> bool:
    if not text:
        return True
    text = text.strip()
    if not text:
        return True
    return text.count("?") > len(text) * 0.3


class AIService:
    def __init__(self):
        self.ollama_base = settings.OLLAMA_BASE_URL
        self.session_histories: dict[str, list[dict]] = {}

    def _call_ollama(self, messages: list, max_tokens: int = 200) -> Optional[str]:
        try:
            data = json.dumps({
                "model": settings.OLLAMA_MODEL,
                "messages": messages,
                "options": {"temperature": 0.7, "num_predict": max_tokens},
                "stream": False,
            }).encode()
            req = urllib.request.Request(
                f"{self.ollama_base}/api/chat",
                data=data,
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=15) as resp:
                result = json.loads(resp.read())
                content = result.get("message", {}).get("content", "")
                if _is_garbled(content):
                    return None
                return content.strip()
        except urllib.error.URLError:
            return None
        except Exception:
            return None

    def _is_ollama_available(self) -> bool:
        try:
            req = urllib.request.Request(f"{self.ollama_base}/api/tags")
            with urllib.request.urlopen(req, timeout=3) as resp:
                return resp.status == 200
        except Exception:
            return False

    def get_chat_response(self, message: str, session_id: str, resident_name: str = "મિત્ર", resident_context: Optional[dict] = None) -> dict:
        message_lower = message.lower()

        story_keywords = ["વાર્તા", "story", "કહાની", "કથા", "વાર્તા કહો", "કહો વાર્તા"]
        if any(w in message_lower for w in story_keywords):
            story = random.choice(GUJARATI_STORIES)
            return {
                "response": f"અહીં એક સુંદર વાર્તા છે: {story['title']}\n\n{story['content']}\n\n{story['moral']}",
                "response_gujarati": f"અહીં એક સુંદર વાર્તા છે: {story['title']}\n\n{story['content']}\n\n{story['moral']}",
                "type": "story",
            }

        bhajan_keywords = ["ભજન", "bhajan", "ભગવાન", "પ્રાર્થના", "ગીત", "song", "આરતી"]
        if any(w in message_lower for w in bhajan_keywords):
            bhajan = random.choice(GUJARATI_BHAJANS)
            return {
                "response": f"અહીં એક ભજન છે: {bhajan['title']}\n\n{bhajan['text']}",
                "response_gujarati": f"અહીં એક ભજન છે: {bhajan['title']}\n\n{bhajan['text']}",
                "type": "bhajan",
            }

        motivation_keywords = ["પ્રેરણા", "motivation", "હિંમત", "ઉત્સાહ"]
        if any(w in message_lower for w in motivation_keywords):
            mot = random.choice(GUJARATI_MOTIVATIONS)
            return {"response": mot, "response_gujarati": mot, "type": "motivation"}

        if session_id not in self.session_histories:
            self.session_histories[session_id] = []

        self.session_histories[session_id].append({"role": "user", "content": message})
        if len(self.session_histories[session_id]) > 10:
            self.session_histories[session_id] = self.session_histories[session_id][-10:]

        context_note = ""
        if resident_context:
            details = []
            if resident_context.get("age"):
                details.append(f"ઉંમર: {resident_context['age']}")
            if resident_context.get("language"):
                details.append(f"ભાષા: {resident_context['language']}")
            if resident_context.get("interests"):
                details.append(f"રુચિ: {', '.join(resident_context['interests'][:3])}")
            if details:
                context_note = f"\nવપરાશકર્તા વિશે માહિતી: {', '.join(details)}"

        history_text = ""
        for msg in self.session_histories[session_id][-6:]:
            role = "વપરાશકર્તા" if msg["role"] == "user" else "AI સાથી"
            history_text += f"{role}: {msg['content']}\n"

        llm_messages = [
            {"role": "system", "content": _SYSTEM_PROMPT + context_note},
            {"role": "user", "content": message},
        ]

        llm_reply = self._call_ollama(llm_messages)
        if llm_reply and _has_gujarati(llm_reply):
            self.session_histories[session_id].append({"role": "assistant", "content": llm_reply})
            return {"response": llm_reply, "response_gujarati": llm_reply, "type": "llm", "source": "ollama"}

        templates = None
        intent = self._classify_intent_by_keywords(message)
        if intent == "greeting":
            responses = [
                f"નમસ્તે {resident_name}! આજે તમે કેમ છો? હું તમારી મદદ માટે અહીં છું.",
                f"પ્રણામ {resident_name}! આજે તમારો દિવસ કેવો છે?",
                f"જય શ્રી કૃષ્ણ {resident_name}! આજે તમે કેવું અનુભવો છો?",
                f"નમસ્કાર {resident_name}! તમને જોઈને ખૂબ આનંદ થયો.",
            ]
        elif intent == "feeling_good":
            responses = [
                f"તમે સારું અનુભવો છો તે જાણીને ખૂબ આનંદ થયો, {resident_name}! આજે શું કરવાનું મન છે?",
                f"ખૂબ સરસ, {resident_name}! તમારી ખુશી જોઈને મને પણ આનંદ થયો.",
                f"વાહ, {resident_name}! સારા સમાચાર. ચાલો, આજે કંઈક નવું શીખીએ.",
            ]
        elif intent == "feeling_sad":
            responses = [
                f"ચિંતા ન કરો, {resident_name}. હું તમારી સાથે છું. તમારે શું વાત કરવી છે?",
                f"સમજી ગયો, {resident_name}. ક્યારેક આપણે બધા ઉદાસ થઈએ છીએ. ચાલો, એક વાર્તા સાંભળો.",
                f"તમારી લાગણીઓ સમજી શકાય છે, {resident_name}. હું તમારા માટે અહીં છું.",
            ]
        elif intent == "feeling_sick":
            responses = [
                f"તબિયત સારી નથી? {resident_name}, આરામ કરો અને દવા લો.",
                f"બીમાર છો, {resident_name}? કૃપા કરીને આરામ કરો અને ગરમ દૂધ પીવો.",
                f"આરામ કરો {resident_name}. તમારું સ્વાસ્થ્ય સૌથી મહત્વપૂર્ણ છે.",
            ]
        elif intent == "grateful":
            responses = [
                f"આભાર, {resident_name}! તમારી કદર થાય છે. હું તમારા માટે હંમેશા અહીં છું.",
                f"તમારો આભાર માનવા મળે છે, {resident_name}. તમે ખૂબ જ સારા વ્યક્તિ છો.",
            ]
        elif intent == "bored":
            responses = [
                f"તમને કંટાળો આવ્યો છે, {resident_name}? ચાલો, કોઈ રમત રમીએ અથવા વાર્તા સાંભળો.",
                f"કંટાળો આવે ત્યારે, {resident_name}, ચાલો કંઈક મજેદાર કરીએ.",
            ]
        elif intent == "health":
            responses = [
                f"તમારા સ્વાસ્થ્યનું ધ્યાન રાખો, {resident_name}. નિયમિત કસરત અને સંતુલિત આહાર લો.",
                f"{resident_name}, ચાલવું એ સૌથી સારી કસરત છે. રોજ થોડું ચાલવાનો પ્રયત્ન કરો.",
            ]
        elif intent == "family":
            responses = [
                f"પરિવાર સાથે સમય વિતાવો {resident_name}. તે જીવનની સૌથી મોટી ખુશી છે.",
                f"બાળકો અને પૌત્રો સાથે રમવું તમને જુવાન રાખશે, {resident_name}.",
            ]
        elif intent == "joke":
            responses = [
                f"{resident_name}, એક વૃદ્ધ વ્યક્તિએ ડૉક્ટરને પૂછ્યું: ડૉક્ટર સાહેબ, મને ઊંઘ કેમ નથી આવતી? ડૉક્ટર બોલ્યા: તમે સૂતા પહેલા દૂધ પીતા નથી? દાદાજી બોલ્યા: હા, પણ દૂધ પીધા પછી સૂતા સુધીમાં તો દૂધ પચી જાય છે!",
                f"{resident_name}, મજાક: દાદાજીએ દવા લીધી પણ ભૂલી ગયા. ફરી લીધી. પછી યાદ આવ્યું કે મેં તો લઈ લીધી હતી!",
            ]
        elif intent == "prayer":
            responses = [
                f"ભગવાન તમારું ભલું કરે, {resident_name}. તમે હંમેશા ખુશ અને સ્વસ્થ રહો.",
                f"ઈશ્વર તમારી બધી મનોકામના પૂર્ણ કરે, {resident_name}.",
            ]
        else:
            responses = [
                f"હા, મારા મિત્ર {resident_name}, હું અહીં છું. આજે તમે કેવું અનુભવો છો?",
                f"કેમ છો {resident_name}? આજે તમારો દિવસ કેવો રહ્યો?",
                f"તમારી વાત સાંભળીને મને ખૂબ આનંદ થયો, {resident_name}.",
                f"હું તમારા માટે અહીં છું, {resident_name}. તમારે શું જોઈએ છે?",
                f"તમે ખૂબ સરસ છો, {resident_name}. હું તમારી વાત સાંભળું છું.",
                f"આજે તમારા માટે શું કરી શકું, {resident_name}? કૃપા કરીને પૂછો.",
            ]

        text = random.choice(responses)
        self.session_histories[session_id].append({"role": "assistant", "content": text})

        if len(self.session_histories) > 1000:
            old_keys = list(self.session_histories.keys())[:-500]
            for k in old_keys:
                del self.session_histories[k]

        return {"response": text, "response_gujarati": text, "type": intent, "source": "template"}

    def _classify_intent_by_keywords(self, message: str) -> str:
        message_lower = message.lower()
        keywords = {
            "greeting": ["નમસ્તે", "હેલો", "hello", "નમસ્કાર", "જય શ્રી કૃષ્ણ", "હાય", "hi", "નમો", "પ્રણામ"],
            "feeling_sad": ["ઉદાસ", "sad", "દુખ", "રડવું", "મુશ્કેલી", "tension", "ચિંતા", "બોર", "એકલું"],
            "feeling_good": ["ખુશ", "happy", "સરસ", "great", "આનંદ", "સારું", "good", "ફન", "fun", "બેસ્ટ", "best", "મસ્તી"],
            "feeling_sick": ["બીમાર", "sick", "દર્દ", "pain", "ડૉક્ટર", "doctor", "તબિયત", "બેન્ડ", "દવા", "મેડીસીન"],
            "grateful": ["આભાર", "thank", "thanks", "થેન્ક", "ધન્યવાદ", "ગ્રેટફુલ"],
            "bored": ["કંટાળો", "bored", "કંઈ નથી", "nothing", "બોર", "એકવિધ"],
            "health": ["સ્વાસ્થ્ય", "health", "કસરત", "exercise", "ચાલવું", "walk", "તબિયત", "યોગ", "સારું સ્વાસ્થ્ય"],
            "food": ["ખાવું", "food", "જમવું", "ભોજન", "ખોરાક", "રસોઈ", "ફળ", "fruit", "ભૂખ", "નાસ્તો"],
            "weather": ["હવામાન", "weather", "વરસાદ", "rain", "ઠંડી", "cold", "ગરમી", "hot", "ઉનાળો", "શિયાળો", "ચોમાસું"],
            "family": ["પરિવાર", "family", "બાળકો", "children", "પૌત્ર", "grandson", "દીકરો", "દીકરી", "વંશજ"],
            "prayer": ["ભગવાન", "god", "પ્રાર્થના", "prayer", "ઈશ્વર", "મંદિર", "મસ્જિદ", "દેવળ", "દેવ", "સ્તુતિ"],
            "joke": ["મજાક", "joke", "funny", "મજેદાર", "હાસ્ય", "હસાવો", "ઠઠ્ઠો"],
            "age": ["ઉંમર", "age", "વૃદ્ધ", "old", "બુઢાપો", "સિનિયર"],
            "time": ["સમય", "time", "કલાક", "hour", "આજે", "આજનો દિવસ", "સવાર", "સાંજ", "રાત"],
        }
        for intent, kw_list in keywords.items():
            if any(kw in message_lower for kw in kw_list):
                return intent
        return "general"

    def get_story_list(self, category: Optional[str] = None):
        return [{"title": s["title"], "moral": s["moral"], "category": category or "general"} for s in GUJARATI_STORIES]

    def get_daily_motivation(self) -> str:
        return random.choice(GUJARATI_MOTIVATIONS)

    def get_bhajan_list(self, mood: Optional[str] = None):
        bhajans = GUJARATI_BHAJANS
        if mood:
            bhajans = [b for b in bhajans if b["mood"] == mood]
        return bhajans

    def speech_to_text(self, audio_data: bytes) -> str:
        try:
            import tempfile
            import os
            import subprocess
            from pathlib import Path
            temp_dir = tempfile.gettempdir()
            temp_audio = Path(temp_dir) / f"speech_{os.urandom(4).hex()}.wav"
            with open(temp_audio, "wb") as f:
                f.write(audio_data)
            whisper_models = [
                "faster-whisper",
                "whisper",
                "whisper.cpp",
            ]
            for tool in whisper_models:
                try:
                    result = subprocess.run(
                        [tool, str(temp_audio), "--language", "gu", "--output-format", "txt"],
                        capture_output=True, text=True, timeout=30
                    )
                    if result.returncode == 0 and result.stdout.strip():
                        text = result.stdout.strip()
                        if os.path.exists(temp_audio):
                            os.unlink(temp_audio)
                        return text
                except Exception:
                    continue
            if os.path.exists(temp_audio):
                try:
                    os.unlink(temp_audio)
                except Exception:
                    pass
            return ""
        except Exception:
            return ""

    def text_to_speech(self, text: str) -> Optional[str]:
        try:
            import tempfile
            import os
            import subprocess
            from pathlib import Path
            temp_dir = tempfile.gettempdir()
            output_path = Path(temp_dir) / f"tts_{os.urandom(4).hex()}.wav"
            tts_tools = [
                ("piper", ["piper", "--model", settings.PIPER_MODEL_PATH, "--output_file", str(output_path)]),
                ("espeak", ["espeak", "-v", "gu", "-w", str(output_path), text]),
            ]
            for name, cmd in tts_tools:
                try:
                    if name == "espeak":
                        cmd = ["espeak", "-v", "gu", "-w", str(output_path), text]
                    result = subprocess.run(cmd, input=text.encode() if name == "piper" else None, capture_output=True, timeout=30)
                    if result.returncode == 0 and output_path.exists() and output_path.stat().st_size > 100:
                        return str(output_path)
                except Exception:
                    continue
            return None
        except Exception:
            return None


ai_service = AIService()
