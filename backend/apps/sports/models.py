import uuid
from django.db import models


class League(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    external_id = models.CharField(max_length=100, db_index=True)
    name = models.CharField(max_length=255)
    country = models.CharField(max_length=100, blank=True)
    logo_url = models.URLField(blank=True)
    season = models.CharField(max_length=20, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Liga'
        verbose_name_plural = 'Ligas'
        unique_together = ['external_id', 'season']

    def __str__(self):
        return f'{self.name} ({self.season})'


class Team(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    external_id = models.CharField(max_length=100, db_index=True)
    name = models.CharField(max_length=255)
    short_name = models.CharField(max_length=50, blank=True)
    logo_url = models.URLField(blank=True)
    country = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Equipo'
        verbose_name_plural = 'Equipos'

    def __str__(self):
        return self.name


class Match(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    external_id = models.CharField(max_length=100, unique=True, db_index=True)
    league = models.ForeignKey(League, on_delete=models.CASCADE, related_name='matches')
    home_team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='home_matches')
    away_team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='away_matches')
    stage = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=50, blank=True)
    date = models.DateTimeField(db_index=True)
    home_score = models.IntegerField(null=True, blank=True)
    away_score = models.IntegerField(null=True, blank=True)
    home_penalty = models.IntegerField(null=True, blank=True)
    away_penalty = models.IntegerField(null=True, blank=True)
    venue = models.CharField(max_length=255, blank=True)
    referee = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Partido'
        verbose_name_plural = 'Partidos'
        ordering = ['-date']

    def total_goals(self):
        if self.home_score is not None and self.away_score is not None:
            return self.home_score + self.away_score
        return None

    def __str__(self):
        return f'{self.home_team} vs {self.away_team} - {self.date.strftime("%d/%m/%Y")}'


class MatchStatistic(models.Model):
    PERIOD_CHOICES = [
        ('FULL', 'Tiempo Completo'),
        ('FIRST_HALF', 'Primer Tiempo'),
        ('SECOND_HALF', 'Segundo Tiempo'),
    ]

    match = models.ForeignKey(Match, on_delete=models.CASCADE, related_name='statistics')
    category = models.CharField(max_length=100)
    home_value = models.CharField(max_length=50, blank=True)
    away_value = models.CharField(max_length=50, blank=True)
    period = models.CharField(max_length=20, choices=PERIOD_CHOICES, default='FULL')

    class Meta:
        verbose_name = 'Estadistica'
        verbose_name_plural = 'Estadisticas'

    def __str__(self):
        return f'{self.category}: {self.home_value} - {self.away_value}'
