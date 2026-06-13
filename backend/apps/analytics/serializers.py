from rest_framework import serializers
from apps.sports.serializers import TeamSerializer


class H2HQuerySerializer(serializers.Serializer):
    team_a = serializers.UUIDField()
    team_b = serializers.UUIDField()


class CompareQuerySerializer(serializers.Serializer):
    teams = serializers.ListField(child=serializers.UUIDField(), min_length=2, max_length=5)
