from django.contrib import admin
from .models import Email, EmailRecipient, Attachment


class EmailRecipientInline(admin.TabularInline):
    model = EmailRecipient
    extra = 1


class AttachmentInline(admin.TabularInline):
    model = Attachment
    extra = 0


@admin.register(Email)
class EmailAdmin(admin.ModelAdmin):
    list_display = ('subject', 'sender', 'created_at', 'is_draft')
    list_filter = ('is_draft', 'created_at')
    search_fields = ('subject', 'body', 'sender__email')
    date_hierarchy = 'created_at'
    inlines = [EmailRecipientInline, AttachmentInline]


@admin.register(EmailRecipient)
class EmailRecipientAdmin(admin.ModelAdmin):
    list_display = ('email', 'user', 'recipient_type', 'is_read', 'is_starred', 'is_archived', 'is_deleted')
    list_filter = ('recipient_type', 'is_read', 'is_starred', 'is_archived', 'is_deleted')
    search_fields = ('email__subject', 'user__email')


@admin.register(Attachment)
class AttachmentAdmin(admin.ModelAdmin):
    list_display = ('filename', 'email', 'file_size', 'uploaded_at')
    search_fields = ('filename', 'email__subject')
