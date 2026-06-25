from app.database import init_db
from app.auth import hash_password
from app.database import SessionLocal
from app.models.user import User
from app.models.organization import Organization
from app.models.resident import Resident, MedicalCondition, Allergy
from app.models.activity import Activity
from app.models.game import CognitiveQuiz, QuizQuestion, MemoryGame
from app.models.ai_conversation import AIStory, Bhajan, DailyMotivation
from app.models.donation import Donor, Donation
from app.models.volunteer import Volunteer
from datetime import date, timedelta
import random


def seed_database():
    init_db()
    db = SessionLocal()

    if db.query(Organization).count() > 0:
        print("Database already seeded. Skipping...")
        db.close()
        return

    org = Organization(
        name="શ્રી સેવા સદન વૃદ્ધાશ્રમ",
        type="old_age_home",
        address="અંબાવાડી, અમદાવાદ",
        city="અમદાવાદ",
        state="Gujarat",
        phone="+91-79-26420000",
        email="info@sevasadan.org",
        capacity=100,
    )
    db.add(org)
    db.flush()

    admin = User(
        email="admin@seniorcare.com",
        password_hash=hash_password("admin123"),
        full_name="સિસ્ટમ એડમિન",
        role="system_admin",
        organization_id=1,
    )
    db.add(admin)

    staff = User(
        email="staff@seniorcare.com",
        password_hash=hash_password("staff123"),
        full_name="અનીતા બેન",
        role="medical_staff",
        organization_id=1,
    )
    db.add(staff)

    resident_user = User(
        email="resident@seniorcare.com",
        password_hash=hash_password("res123"),
        full_name="રમેશભાઈ પટેલ",
        role="resident",
        organization_id=1,
        resident_pin="1234",
    )
    db.add(resident_user)

    first_names = ["રમેશ", "દશરથ", "જયંતી", "હંસા", "કાંતિ", "લલિતા", "પ્રફુલ્લા", "ઉષા", "મનહર", "ઇન્દિરા"]
    last_names = ["પટેલ", "શાહ", "દેસાઈ", "મહેતા", "ત્રિવેદી", "જોષી", "પંડ્યા", "વ્યાસ"]

    residents = []
    for i in range(15):
        res = Resident(
            unique_id=f"SEN-{2024}{i+1:04d}",
            first_name=random.choice(first_names),
            last_name=random.choice(last_names),
            date_of_birth=date(1940 + random.randint(0, 30), random.randint(1, 12), random.randint(1, 28)),
            gender=random.choice(["male", "female"]),
            blood_group=random.choice(["A+", "B+", "O+", "AB+", "A-", "B-"]),
            primary_language="gujarati",
            admission_date=date.today() - timedelta(days=random.randint(30, 1500)),
            admission_type=random.choice(["paid", "subsidized", "free"]),
            status="active",
            organization_id=1,
        )
        db.add(res)
        residents.append(res)

    # activities
    activity_data = [
        ("Walking", "ચાલવું", "walking"),
        ("Yoga", "યોગા", "yoga"),
        ("Prayer", "પ્રાર્થના", "prayer"),
        ("Music", "સંગીત", "music"),
        ("Art", "કલા", "art"),
        ("Games", "રમતો", "recreational"),
    ]
    for name, guj, cat in activity_data:
        db.add(Activity(name=name, name_gujarati=guj, category=cat, organization_id=1))

    quizzes_data = [
        ("Gujarat History", "gujarati_culture", 2),
        ("Gujarati Language", "language", 3),
        ("Mathematics Basic", "mathematics", 1),
        ("Indian Culture", "general_knowledge", 2),
    ]
    for title, cat, diff in quizzes_data:
        db.add(CognitiveQuiz(title=title, category=cat, difficulty=diff))

    memory_games_data = [
        ("Gujarati Folk Art Match", "card_match", "folk_art", 2, "4x4"),
        ("Indian Monuments Memory", "card_match", "monuments", 3, "4x4"),
        ("Gujarati Leaders Match", "card_match", "leaders", 2, "4x4"),
    ]
    for name, gtype, theme, diff, grid in memory_games_data:
        db.add(MemoryGame(name=name, game_type=gtype, theme=theme, difficulty=diff, grid_size=grid))

    bhajan_data = [
        ("હરિ હરિ હરિ હરિ", "Vishnu Bhajan", "peaceful", "વિષ્ણુ"),
        ("જય અંબે ગૌરી", "Jai Ambe Gauri", "devotional", "અંબા"),
        ("રઘુપતિ રાઘવ", "Raghupati Raghav", "peaceful", "રામ"),
        ("શિવ શિવ શિવ", "Shiv Bhajan", "energetic", "શિવ"),
        ("મારા મનને શાંતિ મળે", "Peace Bhajan", "soothing", "શાંતિ"),
    ]
    for title, eng, mood, deity in bhajan_data:
        db.add(Bhajan(title_gujarati=title, title_english=eng, mood=mood, deity_theme=deity))

    motivations = [
        "જીવન સુંદર છે, દરેક દિવસનો આનંદ માણો.",
        "તમારા સ્મિતથી આખો દિવસ પ્રકાશિત થાય છે.",
        "સ્વાસ્થ્ય જ સૌથી મોટી દોલત છે. તેનું ધ્યાન રાખો.",
        "પરિવાર અને મિત્રો જ જીવનની સાચી સંપત્તિ છે.",
        "દરેક સવાર નવી આશા અને નવી તક લઈને આવે છે.",
    ]
    for mot in motivations:
        db.add(DailyMotivation(content_gujarati=mot, content_english="Daily motivation for seniors", category="motivational"))

    # Link demo resident user to first resident
    resident_user.resident_id = residents[0].id if residents else None
    db.commit()
    db.close()
    print("Database seeded successfully!")
    print("---")
    print("Admin login: admin@seniorcare.com / admin123")
    print("Staff login: staff@seniorcare.com / staff123")
    print("Resident login: resident@seniorcare.com / res123 (PIN: 1234)")


if __name__ == "__main__":
    seed_database()
