from django.urls import path
from . import views

urlpatterns = [
    path('teams/<uuid:team_id>/form/', views.TeamFormView.as_view(), name='team-form'),
    path('teams/<uuid:team_id>/averages/', views.TeamAveragesView.as_view(), name='team-averages'),
    path('matches/<uuid:match_id>/probabilities/', views.MatchProbabilitiesView.as_view(), name='match-probabilities'),
    path('h2h/stats/', views.H2HStatsView.as_view(), name='h2h-stats'),
    path('compare/', views.CompareTeamsView.as_view(), name='compare-teams'),
]
