from typing import Optional
from django.conf import settings
from .base import SportsProvider


class ApiFootballProvider(SportsProvider):
    def __init__(self):
        self.api_key = getattr(settings, 'API_FOOTBALL_KEY', '')
        self.base_url = 'https://v3.football.api-sports.io'

    def fetch_leagues(self, country: Optional[str] = None) -> list[dict]:
        params = {}
        if country:
            params['country'] = country
        return self._get('/leagues', params)

    def fetch_matches(self, league_id: str, season: str) -> list[dict]:
        return self._get('/fixtures', {'league': league_id, 'season': season})

    def fetch_match_detail(self, match_id: str) -> dict:
        result = self._get('/fixtures', {'id': match_id})
        return result[0] if result else {}

    def _get(self, endpoint: str, params: dict) -> list[dict]:
        import requests
        response = requests.get(
            f'{self.base_url}{endpoint}',
            headers={'x-apisports-key': self.api_key},
            params=params,
            timeout=30,
        )
        response.raise_for_status()
        return response.json().get('response', [])
