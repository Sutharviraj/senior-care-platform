from django.contrib import admin
from .models import TicketCategory, Ticket, TicketComment, TicketAttachment


@admin.register(TicketCategory)
class TicketCategoryAdmin(admin.ModelAdmin):
    list_display = ["name_gujarati", "name_english", "icon", "sort_order", "is_active"]
    list_editable = ["sort_order", "is_active"]
    search_fields = ["name_gujarati", "name_english"]


class TicketCommentInline(admin.TabularInline):
    model = TicketComment
    extra = 0
    readonly_fields = ["created_at"]


class TicketAttachmentInline(admin.TabularInline):
    model = TicketAttachment
    extra = 0


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ["ticket_id", "resident_name", "category", "subject_short", "priority", "status", "assigned_to", "created_at"]
    list_filter = ["status", "priority", "category", "created_at"]
    search_fields = ["ticket_id", "resident_name", "subject", "description"]
    list_editable = ["status", "assigned_to", "priority"]
    inlines = [TicketCommentInline, TicketAttachmentInline]
    readonly_fields = ["ticket_id", "created_at", "updated_at", "resolved_at"]
    date_hierarchy = "created_at"

    def subject_short(self, obj):
        return obj.subject[:60]


@admin.register(TicketComment)
class TicketCommentAdmin(admin.ModelAdmin):
    list_display = ["ticket", "author_name", "comment_short", "is_staff", "created_at"]
    list_filter = ["is_staff", "created_at"]
    search_fields = ["author_name", "comment"]

    def comment_short(self, obj):
        return obj.comment[:80]
