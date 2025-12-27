from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Email, EmailRecipient, Attachment

User = get_user_model()


class AttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attachment
        fields = ('id', 'filename', 'file', 'file_size', 'uploaded_at')
        read_only_fields = ('id', 'file_size', 'uploaded_at')


class EmailRecipientSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source='user.email', read_only=True)
    user_name = serializers.SerializerMethodField()
    
    class Meta:
        model = EmailRecipient
        fields = ('id', 'user', 'user_email', 'user_name', 'recipient_type', 'is_read', 'is_starred', 'is_archived', 'is_deleted', 'read_at')
        read_only_fields = ('id', 'read_at')
    
    def get_user_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}".strip() or obj.user.username


class EmailListSerializer(serializers.ModelSerializer):
    sender_email = serializers.EmailField(source='sender.email', read_only=True)
    sender_name = serializers.SerializerMethodField()
    recipient_info = serializers.SerializerMethodField()
    has_attachments = serializers.SerializerMethodField()
    
    class Meta:
        model = Email
        fields = ('id', 'sender', 'sender_email', 'sender_name', 'subject', 'body', 'created_at', 'is_draft', 'recipient_info', 'has_attachments')
        read_only_fields = ('id', 'created_at')
    
    def get_sender_name(self, obj):
        return f"{obj.sender.first_name} {obj.sender.last_name}".strip() or obj.sender.username
    
    def get_recipient_info(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            recipient = obj.recipients.filter(user=request.user).first()
            if recipient:
                return {
                    'is_read': recipient.is_read,
                    'is_starred': recipient.is_starred,
                    'is_archived': recipient.is_archived,
                    'recipient_type': recipient.recipient_type,
                }
        return None
    
    def get_has_attachments(self, obj):
        return obj.attachments.exists()


class EmailDetailSerializer(serializers.ModelSerializer):
    sender_email = serializers.EmailField(source='sender.email', read_only=True)
    sender_name = serializers.SerializerMethodField()
    recipients = EmailRecipientSerializer(many=True, read_only=True)
    attachments = AttachmentSerializer(many=True, read_only=True)
    
    class Meta:
        model = Email
        fields = ('id', 'sender', 'sender_email', 'sender_name', 'subject', 'body', 'created_at', 'is_draft', 'recipients', 'attachments')
        read_only_fields = ('id', 'created_at')
    
    def get_sender_name(self, obj):
        return f"{obj.sender.first_name} {obj.sender.last_name}".strip() or obj.sender.username


class EmailCreateSerializer(serializers.ModelSerializer):
    to_users = serializers.ListField(child=serializers.IntegerField(), write_only=True, required=False)
    cc_users = serializers.ListField(child=serializers.IntegerField(), write_only=True, required=False)
    bcc_users = serializers.ListField(child=serializers.IntegerField(), write_only=True, required=False)
    attachments = serializers.ListField(
        child=serializers.FileField(),
        write_only=True,
        required=False
    )
    
    class Meta:
        model = Email
        fields = ('subject', 'body', 'to_users', 'cc_users', 'bcc_users', 'attachments', 'is_draft')
    
    def create(self, validated_data):
        to_users = validated_data.pop('to_users', [])
        cc_users = validated_data.pop('cc_users', [])
        bcc_users = validated_data.pop('bcc_users', [])
        attachment_files = validated_data.pop('attachments', [])
        
        email = Email.objects.create(**validated_data)
        
        # Create recipients
        for user_id in to_users:
            try:
                user = User.objects.get(id=user_id)
                EmailRecipient.objects.create(email=email, user=user, recipient_type='to')
            except User.DoesNotExist:
                pass
        
        for user_id in cc_users:
            try:
                user = User.objects.get(id=user_id)
                EmailRecipient.objects.create(email=email, user=user, recipient_type='cc')
            except User.DoesNotExist:
                pass
        
        for user_id in bcc_users:
            try:
                user = User.objects.get(id=user_id)
                EmailRecipient.objects.create(email=email, user=user, recipient_type='bcc')
            except User.DoesNotExist:
                pass
        
        # Create attachments
        for file in attachment_files:
            Attachment.objects.create(
                email=email,
                file=file,
                filename=file.name,
                file_size=file.size
            )
        
        return email
