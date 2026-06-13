import json
import subprocess
from typing import Optional
from django.conf import settings
from .base import SportsProvider


class FlashscoreProvider(SportsProvider):
    def __init__(self):
        self.scraper_path = getattr(settings, 'FLASHSCORE_SCRAPER_PATH', None)

    def fetch_leagues(self, country: Optional[str] = None) -> list[dict]:
        raise NotImplementedError('Flashscore scraper fetches by country/league directly')

    def fetch_matches(self, league_id: str, season: str) -> list[dict]:
        country = league_id.split('-')[0] if '-' in league_id else ''

        result = subprocess.run(
            [
                'npm', 'run', 'start',
                f'country={country}',
                f'league={league_id}',
                'fileType=json',
                'headless=true',
            ],
            cwd=self.scraper_path,
            capture_output=True,
            text=True,
            timeout=300,
        )

        if result.returncode != 0:
            raise RuntimeError(f'Flashscore scraper error: {result.stderr}')

        return list(json.loads(result.stdout).values())

    def fetch_match_detail(self, match_id: str) -> dict:
        raise NotImplementedError('Match detail not available via CLI scraper')
