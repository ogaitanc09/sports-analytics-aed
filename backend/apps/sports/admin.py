from django.contrib import admin
from .models import League, Team, Match, MatchStatistic


@admin.register(League)
class LeagueAdmin(admin.ModelAdmin):
    list_display = ['name', 'country', 'season']
    search_fields = ['name', 'country']
    list_filter = ['country', 'season']


@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    list_display = ['name', 'short_name', 'country']
    search_fields = ['name', 'short_name']


@admin.register(Match)
class MatchAdmin(admin.ModelAdmin):
    list_display = ['home_team', 'away_team', 'home_score', 'away_score', 'date', 'league']
    list_filter = ['league', 'status', 'date']
    search_fields = ['home_team__name', 'away_team__name']


@admin.register(MatchStatistic)
class MatchStatisticAdmin(admin.ModelAdmin):
    list_display = ['match', 'category', 'home_value', 'away_value', 'period']
