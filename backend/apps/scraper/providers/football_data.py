from typing import Optional
from django.conf import settings
from .base import SportsProvider


class FootballDataProvider(SportsProvider):
    def __init__(self):
        self.api_key = getattr(settings, 'FOOTBALL_DATA_KEY', '')
        self.base_url = 'https://api.football-data.org/v4'

    def fetch_leagues(self, country: Optional[str] = None) -> list[dict]:
        return self._get('/competitions', {'areas': country} if country else {})

    def fetch_matches(self, league_id: str, season: str) -> list[dict]:
        result = self._get(f'/competitions/{league_id}/matches', {'season': season})
        return result

    def fetch_match_detail(self, match_id: str) -> dict:
        return self._get(f'/matches/{match_id}', {})

    def _get(self, endpoint: str, params: dict) -> list[dict]:
        import requests
        response = requests.get(
            f'{self.base_url}{endpoint}',
            headers={'X-Auth-Token': self.api_key},
            params=params,
            timeout=30,
        )
        response.raise_for_status()
        data = response.json()
        if 'matches' in data:
            return data['matches']
        if 'competitions' in data:
            return data['competitions']
        return [data]
