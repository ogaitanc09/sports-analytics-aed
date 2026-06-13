from django.db import models
from apps.sports.models import Team, Match


class H2HRecord(models.Model):
    team_a = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='h2h_as_a')
    team_b = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='h2h_as_b')
    match = models.ForeignKey(Match, on_delete=models.CASCADE, related_name='h2h_records')
    home_team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='h2h_as_home')
    away_team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='h2h_as_away')
    home_score = models.IntegerField(null=True, blank=True)
    away_score = models.IntegerField(null=True, blank=True)
    date = models.DateTimeField()
    competition = models.CharField(max_length=255, blank=True)

    class Meta:
        verbose_name = 'Registro H2H'
        verbose_name_plural = 'Registros H2H'
        ordering = ['-date']

    def __str__(self):
        return f'{self.team_a} vs {self.team_b} - {self.home_score}:{self.away_score}'
