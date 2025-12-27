from django.db import models
from django.conf import settings


class Email(models.Model):
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_emails')
    subject = models.CharField(max_length=500)
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    is_draft = models.BooleanField(default=False)
    
    def __str__(self):
        return f"{self.subject} - from {self.sender.email}"
    
    class Meta:
        ordering = ['-created_at']


class EmailRecipient(models.Model):
    RECIPIENT_TYPE_CHOICES = [
        ('to', 'To'),
        ('cc', 'CC'),
        ('bcc', 'BCC'),
    ]
    
    email = models.ForeignKey(Email, on_delete=models.CASCADE, related_name='recipients')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='received_emails')
    recipient_type = models.CharField(max_length=3, choices=RECIPIENT_TYPE_CHOICES, default='to')
    is_read = models.BooleanField(default=False)
    is_starred = models.BooleanField(default=False)
    is_archived = models.BooleanField(default=False)
    is_deleted = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    
    def __str__(self):
        return f"{self.email.subject} - to {self.user.email}"
    
    class Meta:
        ordering = ['-email__created_at']
        unique_together = ['email', 'user', 'recipient_type']


class Attachment(models.Model):
    email = models.ForeignKey(Email, on_delete=models.CASCADE, related_name='attachments')
    file = models.FileField(upload_to='attachments/')
    filename = models.CharField(max_length=255)
    file_size = models.IntegerField()
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.filename
    
    class Meta:
        ordering = ['uploaded_at']
