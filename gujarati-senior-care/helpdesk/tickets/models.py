from django.db import models


class TicketCategory(models.Model):
    name_gujarati = models.CharField(max_length=100, verbose_name="નામ (ગુજરાતી)")
    name_english = models.CharField(max_length=100, verbose_name="Name (English)")
    icon = models.CharField(max_length=10, default="📋", verbose_name="આઇકન")
    description = models.TextField(blank=True, verbose_name="વર્ણન")
    is_active = models.BooleanField(default=True, verbose_name="સક્રિય")
    sort_order = models.IntegerField(default=0, verbose_name="ક્રમ")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "ટિકિટ કેટેગરી"
        verbose_name_plural = "ટિકિટ કેટેગરીઓ"
        ordering = ["sort_order"]

    def __str__(self):
        return self.name_gujarati


TICKET_PRIORITY = [
    ("low", "ઓછી"),
    ("medium", "મધ્યમ"),
    ("high", "ઉચ્ચ"),
    ("urgent", "તાત્કાલિક"),
]

TICKET_STATUS = [
    ("open", "ખુલ્લી"),
    ("in_progress", "પ્રગતિમાં"),
    ("resolved", "હલ થઈ"),
    ("closed", "બંધ"),
]


class Ticket(models.Model):
    ticket_id = models.CharField(max_length=20, unique=True, verbose_name="ટિકિટ ID")
    category = models.ForeignKey(
        TicketCategory, on_delete=models.PROTECT, related_name="tickets",
        verbose_name="કેટેગરી",
    )
    resident_name = models.CharField(max_length=200, verbose_name="રહીશનું નામ")
    resident_phone = models.CharField(max_length=20, blank=True, verbose_name="ફોન નંબર")
    resident_room = models.CharField(max_length=50, blank=True, verbose_name="રૂમ નંબર")
    subject = models.CharField(max_length=300, verbose_name="વિષય")
    description = models.TextField(verbose_name="વર્ણન")
    priority = models.CharField(max_length=10, choices=TICKET_PRIORITY, default="medium", verbose_name="પ્રાથમિકતા")
    status = models.CharField(max_length=15, choices=TICKET_STATUS, default="open", verbose_name="સ્થિતિ")
    assigned_to = models.CharField(max_length=200, blank=True, verbose_name="સોંપાયેલ")
    notes = models.TextField(blank=True, verbose_name="નોંધ")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="બનાવ્યું")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="અપડેટ")
    resolved_at = models.DateTimeField(null=True, blank=True, verbose_name="હલ થયું")

    class Meta:
        verbose_name = "ટિકિટ"
        verbose_name_plural = "ટિકિટો"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.ticket_id} - {self.subject[:50]}"


class TicketComment(models.Model):
    ticket = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name="comments", verbose_name="ટિકિટ")
    author_name = models.CharField(max_length=200, verbose_name="લેખક")
    author_role = models.CharField(max_length=50, blank=True, verbose_name="ભૂમિકા")
    comment = models.TextField(verbose_name="ટિપ્પણી")
    is_staff = models.BooleanField(default=False, verbose_name="સ્ટાફ")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="બનાવ્યું")

    class Meta:
        verbose_name = "ટિપ્પણી"
        verbose_name_plural = "ટિપ્પણીઓ"
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.author_name}: {self.comment[:50]}"


class TicketAttachment(models.Model):
    ticket = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name="attachments", verbose_name="ટિકિટ")
    file = models.FileField(upload_to="ticket_attachments/", verbose_name="ફાઇલ")
    file_name = models.CharField(max_length=300, blank=True, verbose_name="ફાઇલ નામ")
    uploaded_at = models.DateTimeField(auto_now_add=True, verbose_name="અપલોડ")

    class Meta:
        verbose_name = "એટેચમેન્ટ"
        verbose_name_plural = "એટેચમેન્ટ્સ"

    def __str__(self):
        return self.file_name or self.file.name
