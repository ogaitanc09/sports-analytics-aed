from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from .services import AnalyticsService
from .serializers import H2HQuerySerializer, CompareQuerySerializer


class TeamFormView(APIView):
    def get(self, request, team_id):
        limit = int(request.query_params.get('limit', 10))
        form = AnalyticsService.get_team_form(team_id, limit)
        return Response({'team_id': team_id, 'form': form})


class TeamAveragesView(APIView):
    def get(self, request, team_id):
        limit = int(request.query_params.get('limit', 20))
        averages = AnalyticsService.get_team_averages(team_id, limit)
        return Response({'team_id': team_id, **averages})


class MatchProbabilitiesView(APIView):
    def get(self, request, match_id):
        probs = AnalyticsService.get_match_probabilities(match_id)
        return Response(probs)


class H2HStatsView(APIView):
    def get(self, request):
        serializer = H2HQuerySerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)
        stats = AnalyticsService.get_h2h_stats(
            str(serializer.validated_data['team_a']),
            str(serializer.validated_data['team_b']),
        )
        return Response(stats)


class CompareTeamsView(APIView):
    def get(self, request):
        serializer = CompareQuerySerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)
        result = AnalyticsService.compare_teams(
            [str(t) for t in serializer.validated_data['teams']]
        )
        return Response({'comparison': result})
