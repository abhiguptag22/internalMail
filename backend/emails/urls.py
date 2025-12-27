from django.urls import path
from .views import (
    EmailListCreateView, EmailDetailView,
    toggle_star, toggle_archive, move_to_trash,
    restore_from_trash, permanent_delete, unread_count
)

urlpatterns = [
    path('', EmailListCreateView.as_view(), name='email_list_create'),
    path('<int:pk>/', EmailDetailView.as_view(), name='email_detail'),
    path('<int:pk>/star/', toggle_star, name='toggle_star'),
    path('<int:pk>/archive/', toggle_archive, name='toggle_archive'),
    path('<int:pk>/trash/', move_to_trash, name='move_to_trash'),
    path('<int:pk>/restore/', restore_from_trash, name='restore_from_trash'),
    path('<int:pk>/delete/', permanent_delete, name='permanent_delete'),
    path('unread-count/', unread_count, name='unread_count'),
]
