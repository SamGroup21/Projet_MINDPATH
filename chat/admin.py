from django.contrib import admin
from .models import Project, Message

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'user', 'created_at')
    search_fields = ('name', 'user__username')
    list_filter = ('created_at',)


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'project', 'sender', 'created_at')
    search_fields = ('content', 'project__name', 'sender')
    list_filter = ('sender', 'created_at')
