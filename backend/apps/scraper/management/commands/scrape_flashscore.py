from django.core.management.base import BaseCommand, CommandError
from apps.scraper.providers.flashscore import FlashscoreProvider
from apps.sports.models import League, Team, Match, MatchStatistic


class Command(BaseCommand):
    help = 'Scrape matches from Flashscore and save to database'

    def add_arguments(self, parser):
        parser.add_argument('--country', required=True, help='Country slug (e.g., brazil)')
        parser.add_argument('--league', required=True, help='League slug (e.g., serie-a-2023)')
        parser.add_argument('--season', default='', help='Season label (e.g., 2023)')

    def handle(self, *args, **options):
        provider = FlashscoreProvider()
        country = options['country']
        league_slug = options['league']
        season = options['season'] or league_slug.split('-')[-1]

        self.stdout.write(f'Scraping {country}/{league_slug}...')

        try:
            data = provider.fetch_matches(league_slug, season)
        except Exception as e:
            raise CommandError(f'Error scraping: {e}')

        league, _ = League.objects.get_or_create(
            external_id=league_slug,
            defaults={'name': league_slug.replace('-', ' ').title(), 'country': country, 'season': season},
        )

        created_count = 0
        for match_data in data:
            match_id = match_data.get('id', '')
            home_name = match_data.get('home', {}).get('name', '')
            away_name = match_data.get('away', {}).get('name', '')

            home_team, _ = Team.objects.get_or_create(
                name=home_name,
                defaults={'external_id': home_name.lower().replace(' ', '-'), 'country': country},
            )
            away_team, _ = Team.objects.get_or_create(
                name=away_name,
                defaults={'external_id': away_name.lower().replace(' ', '-'), 'country': country},
            )

            import re
            from datetime import datetime
            date_str = match_data.get('date', '')
            match_date = None
            if date_str:
                try:
                    match_date = datetime.strptime(date_str, '%d.%m.%Y %H:%M')
                except ValueError:
                    try:
                        match_date = datetime.strptime(date_str.split(' ')[0], '%d.%m.%Y')
                    except ValueError:
                        match_date = None

            result = match_data.get('result', {})
            match, created = Match.objects.update_or_create(
                external_id=match_id,
                defaults={
                    'league': league,
                    'home_team': home_team,
                    'away_team': away_team,
                    'stage': match_data.get('stage', ''),
                    'status': match_data.get('status', ''),
                    'date': match_date or datetime.now(),
                    'home_score': int(result.get('home', 0)) if result and result.get('home') else None,
                    'away_score': int(result.get('away', 0)) if result and result.get('away') else None,
                },
            )

            if created:
                created_count += 1

            for info in match_data.get('information', []):
                category = info.get('category', '')
                value = info.get('value', '')
                if 'Venue' in category:
                    match.venue = value
                elif 'Referee' in category:
                    match.referee = value
            match.save(update_fields=['venue', 'referee'], update_created=False)

            for stat in match_data.get('statistics', []):
                MatchStatistic.objects.update_or_create(
                    match=match,
                    category=stat.get('category', ''),
                    defaults={
                        'home_value': stat.get('homeValue', ''),
                        'away_value': stat.get('awayValue', ''),
                    },
                )

        self.stdout.write(self.style.SUCCESS(
            f'Done. Created {created_count} new matches. Total: {Match.objects.filter(league=league).count()}'
        ))
