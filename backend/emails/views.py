from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Q
from django.utils import timezone
from .models import Email, EmailRecipient, Attachment
from .serializers import (
    EmailListSerializer, EmailDetailSerializer, 
    EmailCreateSerializer, EmailRecipientSerializer,
    AttachmentSerializer
)


class EmailListCreateView(generics.ListCreateAPIView):
    permission_classes = (IsAuthenticated,)
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return EmailCreateSerializer
        return EmailListSerializer
    
    def get_queryset(self):
        user = self.request.user
        mailbox = self.request.query_params.get('mailbox', 'inbox')
        
        if mailbox == 'inbox':
            return Email.objects.filter(
                recipients__user=user,
                recipients__is_deleted=False,
                recipients__is_archived=False,
                is_draft=False
            ).distinct()
        elif mailbox == 'sent':
            return Email.objects.filter(sender=user, is_draft=False)
        elif mailbox == 'drafts':
            return Email.objects.filter(sender=user, is_draft=True)
        elif mailbox == 'starred':
            return Email.objects.filter(
                recipients__user=user,
                recipients__is_starred=True,
                recipients__is_deleted=False
            ).distinct()
        elif mailbox == 'archived':
            return Email.objects.filter(
                recipients__user=user,
                recipients__is_archived=True,
                recipients__is_deleted=False
            ).distinct()
        elif mailbox == 'trash':
            return Email.objects.filter(
                recipients__user=user,
                recipients__is_deleted=True
            ).distinct()
        
        return Email.objects.none()
    
    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)


class EmailDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = (IsAuthenticated,)
    serializer_class = EmailDetailSerializer
    
    def get_queryset(self):
        user = self.request.user
        return Email.objects.filter(
            Q(sender=user) | Q(recipients__user=user)
        ).distinct()
    
    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        
        # Mark as read if user is a recipient
        recipient = EmailRecipient.objects.filter(
            email=instance,
            user=request.user,
            is_read=False
        ).first()
        
        if recipient:
            recipient.is_read = True
            recipient.read_at = timezone.now()
            recipient.save()
        
        serializer = self.get_serializer(instance)
        return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def toggle_star(request, pk):
    try:
        email = Email.objects.get(pk=pk)
        recipient = EmailRecipient.objects.get(email=email, user=request.user)
        recipient.is_starred = not recipient.is_starred
        recipient.save()
        return Response({'is_starred': recipient.is_starred})
    except (Email.DoesNotExist, EmailRecipient.DoesNotExist):
        return Response({'error': 'Email not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def toggle_archive(request, pk):
    try:
        email = Email.objects.get(pk=pk)
        recipient = EmailRecipient.objects.get(email=email, user=request.user)
        recipient.is_archived = not recipient.is_archived
        recipient.save()
        return Response({'is_archived': recipient.is_archived})
    except (Email.DoesNotExist, EmailRecipient.DoesNotExist):
        return Response({'error': 'Email not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def move_to_trash(request, pk):
    try:
        email = Email.objects.get(pk=pk)
        recipient = EmailRecipient.objects.get(email=email, user=request.user)
        recipient.is_deleted = True
        recipient.save()
        return Response({'message': 'Email moved to trash'})
    except (Email.DoesNotExist, EmailRecipient.DoesNotExist):
        return Response({'error': 'Email not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def restore_from_trash(request, pk):
    try:
        email = Email.objects.get(pk=pk)
        recipient = EmailRecipient.objects.get(email=email, user=request.user)
        recipient.is_deleted = False
        recipient.save()
        return Response({'message': 'Email restored'})
    except (Email.DoesNotExist, EmailRecipient.DoesNotExist):
        return Response({'error': 'Email not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def permanent_delete(request, pk):
    try:
        email = Email.objects.get(pk=pk)
        recipient = EmailRecipient.objects.get(email=email, user=request.user, is_deleted=True)
        recipient.delete()
        
        # If no more recipients, delete the email
        if not email.recipients.exists():
            email.delete()
        
        return Response({'message': 'Email permanently deleted'})
    except (Email.DoesNotExist, EmailRecipient.DoesNotExist):
        return Response({'error': 'Email not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def unread_count(request):
    count = EmailRecipient.objects.filter(
        user=request.user,
        is_read=False,
        is_deleted=False
    ).count()
    return Response({'unread_count': count})
