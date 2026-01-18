from django.contrib import admin
from .models import WorkSession

@admin.register(WorkSession)
class WorkSessionAdmin(admin.ModelAdmin):
    list_display = ('activity_type', 'user', 'start_time', 'duration', 'is_active')