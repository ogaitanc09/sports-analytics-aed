from django.contrib import admin
from .models import H2HRecord


@admin.register(H2HRecord)
class H2HRecordAdmin(admin.ModelAdmin):
    list_display = ['team_a', 'team_b', 'home_score', 'away_score', 'date']
    list_filter = ['date']
