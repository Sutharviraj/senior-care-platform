from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r"categories", views.TicketCategoryViewSet, basename="category")
router.register(r"tickets", views.TicketViewSet, basename="ticket")
router.register(r"comments", views.TicketCommentViewSet, basename="comment")

urlpatterns = [
    path("", include(router.urls)),
    path("dashboard/", views.helpdesk_dashboard, name="helpdesk-dashboard"),
]
