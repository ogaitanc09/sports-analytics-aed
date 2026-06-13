from abc import ABC, abstractmethod
from typing import Optional


class SportsProvider(ABC):
    @abstractmethod
    def fetch_leagues(self, country: Optional[str] = None) -> list[dict]:
        pass

    @abstractmethod
    def fetch_matches(self, league_id: str, season: str) -> list[dict]:
        pass

    @abstractmethod
    def fetch_match_detail(self, match_id: str) -> dict:
        pass
