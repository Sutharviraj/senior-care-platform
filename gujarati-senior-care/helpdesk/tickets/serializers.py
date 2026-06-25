from rest_framework import serializers
from .models import TicketCategory, Ticket, TicketComment, TicketAttachment


class TicketCategorySerializer(serializers.ModelSerializer):
    ticket_count = serializers.SerializerMethodField()

    class Meta:
        model = TicketCategory
        fields = "__all__"

    def get_ticket_count(self, obj):
        return obj.tickets.count()


class TicketCommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = TicketComment
        fields = "__all__"
        read_only_fields = ["created_at"]


class TicketAttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = TicketAttachment
        fields = "__all__"
        read_only_fields = ["uploaded_at"]


class TicketListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name_gujarati", read_only=True)
    category_icon = serializers.CharField(source="category.icon", read_only=True)
    comment_count = serializers.SerializerMethodField()

    class Meta:
        model = Ticket
        fields = [
            "id", "ticket_id", "category", "category_name", "category_icon",
            "resident_name", "resident_phone", "resident_room",
            "subject", "description", "priority", "status",
            "assigned_to", "notes", "created_at", "updated_at",
            "resolved_at", "comment_count",
        ]
        read_only_fields = ["ticket_id", "created_at", "updated_at", "resolved_at"]

    def get_comment_count(self, obj):
        return obj.comments.count()


class TicketDetailSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name_gujarati", read_only=True)
    category_icon = serializers.CharField(source="category.icon", read_only=True)
    comments = TicketCommentSerializer(many=True, read_only=True)
    attachments = TicketAttachmentSerializer(many=True, read_only=True)

    class Meta:
        model = Ticket
        fields = "__all__"
        read_only_fields = ["ticket_id", "created_at", "updated_at", "resolved_at"]


class TicketCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = [
            "category", "resident_name", "resident_phone", "resident_room",
            "subject", "description", "priority",
        ]

    def create(self, validated_data):
        last = Ticket.objects.order_by("-id").first()
        next_id = (last.id + 1) if last else 1
        validated_data["ticket_id"] = f"TKT-{next_id:05d}"
        return super().create(validated_data)


class TicketStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ["status", "assigned_to", "notes"]


class TicketCommentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = TicketComment
        fields = ["ticket", "author_name", "author_role", "comment", "is_staff"]


class DashboardStatsSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    open = serializers.IntegerField()
    in_progress = serializers.IntegerField()
    resolved = serializers.IntegerField()
    closed = serializers.IntegerField()
    urgent = serializers.IntegerField()
    by_category = serializers.ListField()
