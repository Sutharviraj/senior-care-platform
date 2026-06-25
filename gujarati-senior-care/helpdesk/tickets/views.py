from rest_framework import viewsets, status, filters
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from django.db.models import Count, Q
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from .models import TicketCategory, Ticket, TicketComment, TicketAttachment
from .serializers import (
    TicketCategorySerializer,
    TicketListSerializer,
    TicketDetailSerializer,
    TicketCreateSerializer,
    TicketStatusUpdateSerializer,
    TicketCommentSerializer,
    TicketCommentCreateSerializer,
    TicketAttachmentSerializer,
)


class TicketCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TicketCategory.objects.filter(is_active=True)
    serializer_class = TicketCategorySerializer


class TicketViewSet(viewsets.ModelViewSet):
    queryset = Ticket.objects.all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["status", "priority", "category"]
    search_fields = ["ticket_id", "resident_name", "subject", "description"]
    ordering_fields = ["created_at", "updated_at", "priority"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action == "list":
            return TicketListSerializer
        if self.action == "create":
            return TicketCreateSerializer
        if self.action in ("partial_update", "update"):
            return TicketStatusUpdateSerializer
        return TicketDetailSerializer

    def perform_update(self, serializer):
        if "status" in serializer.validated_data:
            if serializer.validated_data["status"] in ("resolved", "closed"):
                serializer.save(resolved_at=timezone.now())
            else:
                serializer.save()
        else:
            serializer.save()


class TicketCommentViewSet(viewsets.ModelViewSet):
    queryset = TicketComment.objects.all()
    serializer_class = TicketCommentSerializer
    filterset_fields = ["ticket"]

    def get_serializer_class(self):
        if self.action == "create":
            return TicketCommentCreateSerializer
        return TicketCommentSerializer


@api_view(["GET"])
def helpdesk_dashboard(request):
    total = Ticket.objects.count()
    open_count = Ticket.objects.filter(status="open").count()
    in_progress = Ticket.objects.filter(status="in_progress").count()
    resolved = Ticket.objects.filter(status="resolved").count()
    closed = Ticket.objects.filter(status="closed").count()
    urgent = Ticket.objects.filter(priority="urgent").exclude(status__in=["closed", "resolved"]).count()

    by_category = (
        TicketCategory.objects.filter(is_active=True)
        .annotate(
            total_tickets=Count("tickets"),
            open_tickets=Count("tickets", filter=Q(tickets__status="open")),
        )
        .values("id", "name_gujarati", "name_english", "icon", "total_tickets", "open_tickets")
    )

    recent = Ticket.objects.order_by("-created_at")[:5]
    recent_data = TicketListSerializer(recent, many=True).data

    return Response({
        "total": total,
        "open": open_count,
        "in_progress": in_progress,
        "resolved": resolved,
        "closed": closed,
        "urgent": urgent,
        "by_category": list(by_category),
        "recent_tickets": recent_data,
    })
