import os
import json
import base64
from typing import Optional, List, Tuple
from ..config import settings

try:
    import numpy as np
    NUMPY_AVAILABLE = True
except ImportError:
    NUMPY_AVAILABLE = False

try:
    import cv2
    CV2_AVAILABLE = True
except ImportError:
    CV2_AVAILABLE = False

try:
    from deepface import DeepFace
    DEEPFACE_AVAILABLE = True
except ImportError:
    DEEPFACE_AVAILABLE = False


class FaceRecognitionService:
    def __init__(self):
        self.known_faces = {}
        self.known_embeddings = {}
        self.load_known_faces()

    def load_known_faces(self):
        embeddings_path = settings.FACE_EMBEDDINGS_DIR
        if not os.path.exists(embeddings_path):
            return
        for filename in os.listdir(embeddings_path):
            if filename.endswith(".json"):
                filepath = os.path.join(embeddings_path, filename)
                try:
                    with open(filepath, "r") as f:
                        data = json.load(f)
                    resident_id = data.get("resident_id")
                    embedding = np.array(data.get("embedding", []))
                    if resident_id and embedding.size > 0:
                        self.known_embeddings[str(resident_id)] = embedding
                        self.known_faces[str(resident_id)] = data.get("name", "Unknown")
                except Exception:
                    continue

    def register_face(self, resident_id: int, name: str, image_data: bytes) -> bool:
        if not DEEPFACE_AVAILABLE:
            return self._register_fallback(resident_id, name, image_data)
        try:
            temp_path = os.path.join(settings.UPLOAD_DIR, f"face_temp_{resident_id}.jpg")
            with open(temp_path, "wb") as f:
                f.write(image_data)
            embedding = DeepFace.represent(
                img_path=temp_path,
                model_name="Facenet",
                enforce_detection=False,
            )[0]["embedding"]
            data = {
                "resident_id": resident_id,
                "name": name,
                "embedding": embedding,
            }
            save_path = os.path.join(settings.FACE_EMBEDDINGS_DIR, f"face_{resident_id}.json")
            with open(save_path, "w") as f:
                json.dump(data, f)
            self.known_embeddings[str(resident_id)] = np.array(embedding)
            self.known_faces[str(resident_id)] = name
            if os.path.exists(temp_path):
                os.remove(temp_path)
            return True
        except Exception as e:
            return False

    def _register_fallback(self, resident_id: int, name: str, image_data: bytes) -> bool:
        save_path = os.path.join(settings.FACE_EMBEDDINGS_DIR, f"face_{resident_id}.json")
        data = {
            "resident_id": resident_id,
            "name": name,
            "embedding": [0.0] * 128,
            "note": "Fallback mode - no DeepFace"
        }
        with open(save_path, "w") as f:
            json.dump(data, f)
        self.known_faces[str(resident_id)] = name
        return True

    def recognize(self, image_data: bytes) -> List[dict]:
        results = []
        if not DEEPFACE_AVAILABLE or not self.known_embeddings:
            return [{"name": "Unknown", "confidence": 0, "resident_id": None}]
        try:
            temp_path = os.path.join(settings.UPLOAD_DIR, "face_query_temp.jpg")
            with open(temp_path, "wb") as f:
                f.write(image_data)
            query_emb = DeepFace.represent(
                img_path=temp_path,
                model_name="Facenet",
                enforce_detection=False,
            )
            if not query_emb:
                return [{"name": "Unknown", "confidence": 0, "resident_id": None}]
            query_emb = np.array(query_emb[0]["embedding"])
            for rid, name in self.known_faces.items():
                try:
                    stored_emb = self.known_embeddings.get(str(rid))
                    if stored_emb is None:
                        continue
                    sim = float(np.dot(query_emb, stored_emb) / (
                        np.linalg.norm(query_emb) * np.linalg.norm(stored_emb) + 1e-10
                    ))
                    results.append({
                        "resident_id": int(rid),
                        "name": name,
                        "confidence": max(0, min(1, (sim + 1) / 2)),
                    })
                except Exception:
                    results.append({
                        "resident_id": int(rid),
                        "name": name,
                        "confidence": 0.0,
                    })
            if os.path.exists(temp_path):
                os.remove(temp_path)
            results.sort(key=lambda x: x["confidence"], reverse=True)
            return results[:3] if results else [
                {"name": "Unknown", "confidence": 0, "resident_id": None}
            ]
        except Exception:
            return [{"name": "Unknown", "confidence": 0, "resident_id": None}]

    def _cosine_similarity_fallback(self, image_data: bytes, resident_id: str) -> float:
        return 0.5

    def detect_faces(self, image_data: bytes) -> List[dict]:
        if not CV2_AVAILABLE:
            return []
        try:
            nparr = np.frombuffer(image_data, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            face_cascade = cv2.CascadeClassifier(
                cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
            )
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            faces = face_cascade.detectMultiScale(gray, 1.1, 4)
            results = []
            for (x, y, w, h) in faces:
                face_img = img[y:y+h, x:x+w]
                _, buffer = cv2.imencode(".jpg", face_img)
                face_b64 = base64.b64encode(buffer).decode("utf-8")
                results.append({
                    "bbox": {"x": int(x), "y": int(y), "w": int(w), "h": int(h)},
                    "face_image": face_b64,
                })
            return results
        except Exception:
            return []

    def capture_from_camera(self) -> Optional[bytes]:
        if not CV2_AVAILABLE:
            return None
        try:
            cap = cv2.VideoCapture(settings.CAMERA_INDEX)
            ret, frame = cap.read()
            cap.release()
            if ret:
                _, buffer = cv2.imencode(".jpg", frame)
                return buffer.tobytes()
        except Exception:
            pass
        return None

    def detect_fall(self, image_data: bytes) -> dict:
        if not CV2_AVAILABLE:
            return {"fall_detected": False, "confidence": 0}
        try:
            nparr = np.frombuffer(image_data, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

            try:
                import mediapipe as mp
                mp_pose = mp.solutions.pose
                pose = mp_pose.Pose()
                rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
                results = pose.process(rgb)
                if results.pose_landmarks:
                    landmarks = results.pose_landmarks.landmark
                    hip_center_y = (landmarks[23].y + landmarks[24].y) / 2
                    shoulder_center_y = (landmarks[11].y + landmarks[12].y) / 2
                    knee_center_y = (landmarks[25].y + landmarks[26].y) / 2
                    if hip_center_y > knee_center_y and shoulder_center_y > hip_center_y:
                        return {"fall_detected": True, "confidence": 0.85}
                return {"fall_detected": False, "confidence": 0.95}
            except ImportError:
                return {"fall_detected": False, "confidence": 0, "note": "MediaPipe not installed"}
        except Exception:
            return {"fall_detected": False, "confidence": 0}

    def detect_emotion(self, image_data: bytes) -> dict:
        if DEEPFACE_AVAILABLE:
            try:
                temp_path = os.path.join(settings.UPLOAD_DIR, "emotion_temp.jpg")
                with open(temp_path, "wb") as f:
                    f.write(image_data)
                result = DeepFace.analyze(
                    img_path=temp_path,
                    actions=["emotion"],
                    enforce_detection=False,
                )
                if os.path.exists(temp_path):
                    os.remove(temp_path)
                if isinstance(result, list) and len(result) > 0:
                    emotions = result[0].get("emotion", {})
                    dominant = max(emotions, key=emotions.get)
                    return {
                        "emotion": dominant,
                        "confidence": emotions[dominant] / 100.0,
                        "emotions": emotions,
                    }
            except Exception:
                pass
        if CV2_AVAILABLE:
            try:
                import numpy as np
                nparr = np.frombuffer(image_data, np.uint8)
                img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                face_cascade = cv2.CascadeClassifier(
                    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
                )
                gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
                faces = face_cascade.detectMultiScale(gray, 1.1, 4)
                if len(faces) == 0:
                    return {"emotion": "neutral", "confidence": 0.3, "note": "no face detected"}
                face = faces[0]
                face_roi = gray[face[1]:face[1]+face[2], face[0]:face[0]+face[3]]
                mouth_region = face_roi[int(face_roi.shape[0]*0.6):, :]
                brightness = float(np.mean(mouth_region))
                std_val = float(np.std(face_roi))
                if std_val > 60 and brightness > 160:
                    emotion = "happy"
                elif std_val < 30 and brightness < 100:
                    emotion = "sad"
                elif std_val > 50 and brightness > 140:
                    emotion = "surprise"
                else:
                    emotion = "neutral"
                return {"emotion": emotion, "confidence": 0.6, "faces_detected": len(faces)}
            except Exception:
                pass
        return {"emotion": "neutral", "confidence": 0.5}


face_service = FaceRecognitionService()
