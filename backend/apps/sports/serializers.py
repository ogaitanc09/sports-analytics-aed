from rest_framework import serializers
from .models import League, Team, Match, MatchStatistic


class LeagueSerializer(serializers.ModelSerializer):
    class Meta:
        model = League
        fields = ['id', 'external_id', 'name', 'country', 'logo_url', 'season']


class TeamSerializer(serializers.ModelSerializer):
    class Meta:
        model = Team
        fields = ['id', 'external_id', 'name', 'short_name', 'logo_url', 'country']


class MatchStatisticSerializer(serializers.ModelSerializer):
    class Meta:
        model = MatchStatistic
        fields = ['category', 'home_value', 'away_value', 'period']


class MatchListSerializer(serializers.ModelSerializer):
    home_team = TeamSerializer(read_only=True)
    away_team = TeamSerializer(read_only=True)
    league = LeagueSerializer(read_only=True)

    class Meta:
        model = Match
        fields = [
            'id', 'external_id', 'league', 'home_team', 'away_team',
            'stage', 'status', 'date', 'home_score', 'away_score',
            'home_penalty', 'away_penalty',
        ]


class MatchDetailSerializer(serializers.ModelSerializer):
    home_team = TeamSerializer(read_only=True)
    away_team = TeamSerializer(read_only=True)
    league = LeagueSerializer(read_only=True)
    statistics = MatchStatisticSerializer(many=True, read_only=True)

    class Meta:
        model = Match
        fields = [
            'id', 'external_id', 'league', 'home_team', 'away_team',
            'stage', 'status', 'date', 'home_score', 'away_score',
            'home_penalty', 'away_penalty', 'venue', 'referee',
            'statistics',
        ]
