from django.core.management.base import BaseCommand
from tickets.models import TicketCategory


class Command(BaseCommand):
    help = "Seed default ticket categories"

    def handle(self, *args, **options):
        categories = [
            {
                "name_gujarati": "તબીબી મદદ",
                "name_english": "Medical Help",
                "icon": "🏥",
                "description": "ડૉક્ટરની જરૂરિયાત, દવા, હૉસ્પિટલમાં જવાની જરૂરિયાત વગેરે",
                "sort_order": 1,
            },
            {
                "name_gujarati": "ખોરાક સહાય",
                "name_english": "Food Assistance",
                "icon": "🍲",
                "description": "ભોજનની જરૂરિયાત, ખાસ આહાર, રસોઈમાં મદદ વગેરે",
                "sort_order": 2,
            },
            {
                "name_gujarati": "કાનૂની સહાય",
                "name_english": "Legal Support",
                "icon": "⚖️",
                "description": "કાનૂની સલાહ, દસ્તાવેજ, વીમા, પેન્શન વગેરે",
                "sort_order": 3,
            },
            {
                "name_gujarati": "ઘરની સંભાળ",
                "name_english": "Home Care",
                "icon": "🏠",
                "description": "ઘરની જાળવણી, સફાઈ, મરામત, વાહનવ્યવહાર વગેરે",
                "sort_order": 4,
            },
            {
                "name_gujarati": "માનસિક સહાય",
                "name_english": "Mental Support",
                "icon": "🧠",
                "description": "કાઉન્સેલિંગ, વાતચીત, માનસિક સ્વાસ્થ્ય માટેની સહાય",
                "sort_order": 5,
            },
            {
                "name_gujarati": "અન્ય",
                "name_english": "Other",
                "icon": "📋",
                "description": "અન્ય કોઈ પણ પ્રકારની મદદની જરૂરિયાત",
                "sort_order": 6,
            },
        ]

        for cat in categories:
            TicketCategory.objects.get_or_create(
                name_english=cat["name_english"],
                defaults=cat,
            )

        self.stdout.write(self.style.SUCCESS(f"✅ {len(categories)} ticket categories seeded"))
