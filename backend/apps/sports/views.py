from rest_framework import viewsets, mixins, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import League, Team, Match
from .serializers import (
    LeagueSerializer, TeamSerializer,
    MatchListSerializer, MatchDetailSerializer,
)


class LeagueViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = League.objects.all().order_by('-season', 'name')
    serializer_class = LeagueSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['country', 'season']
    search_fields = ['name', 'country']

    @action(detail=True, methods=['get'])
    def matches(self, request, pk=None):
        league = self.get_object()
        matches = league.matches.select_related('home_team', 'away_team').all()
        page = self.paginate_queryset(matches)
        serializer = MatchListSerializer(page or matches, many=True)
        return self.get_paginated_response(serializer.data) if page else Response(serializer.data)


class TeamViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = Team.objects.all().order_by('name')
    serializer_class = TeamSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'short_name', 'country']

    @action(detail=True, methods=['get'])
    def matches(self, request, pk=None):
        team = self.get_object()
        matches = Match.objects.filter(
            home_team=team,
        ).select_related('home_team', 'away_team', 'league').all() | Match.objects.filter(
            away_team=team,
        ).select_related('home_team', 'away_team', 'league').all()
        matches = matches.order_by('-date')
        page = self.paginate_queryset(matches)
        serializer = MatchListSerializer(page or matches, many=True)
        return self.get_paginated_response(serializer.data) if page else Response(serializer.data)


class MatchViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = Match.objects.select_related(
        'home_team', 'away_team', 'league'
    ).prefetch_related('statistics').all()
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['league', 'home_team', 'away_team', 'status']
    ordering_fields = ['date']
    ordering = ['-date']

    def get_serializer_class(self):
        if self.action == 'list':
            return MatchListSerializer
        return MatchDetailSerializer
