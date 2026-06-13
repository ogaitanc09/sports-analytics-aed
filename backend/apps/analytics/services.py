from django.db.models import Q, Count, Avg, Sum
from django.utils import timezone
from datetime import timedelta
from apps.sports.models import Match, Team


class AnalyticsService:

    @staticmethod
    def get_team_form(team_id: str, limit: int = 10):
        matches = Match.objects.filter(
            Q(home_team_id=team_id) | Q(away_team_id=team_id),
            home_score__isnull=False,
            away_score__isnull=False,
        ).select_related('home_team', 'away_team').order_by('-date')[:limit]

        form = []
        for m in reversed(matches):
            if m.home_team_id == team_id:
                if m.home_score > m.away_score:
                    result = 'W'
                elif m.home_score == m.away_score:
                    result = 'D'
                else:
                    result = 'L'
                gf, ga = m.home_score, m.away_score
            else:
                if m.away_score > m.home_score:
                    result = 'W'
                elif m.away_score == m.home_score:
                    result = 'D'
                else:
                    result = 'L'
                gf, ga = m.away_score, m.home_score

            form.append({
                'match_id': str(m.id),
                'opponent': str(m.away_team if m.home_team_id == team_id else m.home_team),
                'result': result,
                'gf': gf,
                'ga': ga,
                'date': m.date,
            })

        return form

    @staticmethod
    def get_team_averages(team_id: str, limit: int = 20):
        home_matches = Match.objects.filter(
            home_team_id=team_id,
            home_score__isnull=False,
            away_score__isnull=False,
        ).order_by('-date')[:limit]

        away_matches = Match.objects.filter(
            away_team_id=team_id,
            home_score__isnull=False,
            away_score__isnull=False,
        ).order_by('-date')[:limit]

        home_stats = home_matches.aggregate(
            avg_gf=Avg('home_score'), avg_ga=Avg('away_score')
        )
        away_stats = away_matches.aggregate(
            avg_gf=Avg('away_score'), avg_ga=Avg('home_score')
        )

        all_matches = Match.objects.filter(
            Q(home_team_id=team_id) | Q(away_team_id=team_id),
            home_score__isnull=False,
            away_score__isnull=False,
        ).order_by('-date')[:limit * 2]

        total_gf = 0
        total_ga = 0
        for m in all_matches:
            if m.home_team_id == team_id:
                total_gf += m.home_score
                total_ga += m.away_score
            else:
                total_gf += m.away_score
                total_ga += m.home_score

        total_count = len(all_matches) or 1

        return {
            'home': {
                'avg_goals_for': round(float(home_stats['avg_gf'] or 0), 2),
                'avg_goals_against': round(float(home_stats['avg_ga'] or 0), 2),
                'matches': len(home_matches),
            },
            'away': {
                'avg_goals_for': round(float(away_stats['avg_gf'] or 0), 2),
                'avg_goals_against': round(float(away_stats['avg_ga'] or 0), 2),
                'matches': len(away_matches),
            },
            'overall': {
                'avg_goals_for': round(total_gf / total_count, 2),
                'avg_goals_against': round(total_ga / total_count, 2),
                'matches': total_count,
            },
        }

    @staticmethod
    def get_match_probabilities(match_id: str):
        try:
            match = Match.objects.select_related('home_team', 'away_team').get(id=match_id)
        except Match.DoesNotExist:
            return {}

        team_home_id = match.home_team_id
        team_away_id = match.away_team_id

        recent_matches = Match.objects.filter(
            Q(home_team_id=team_home_id) | Q(away_team_id=team_home_id) |
            Q(home_team_id=team_away_id) | Q(away_team_id=team_away_id),
            home_score__isnull=False,
            away_score__isnull=False,
        ).order_by('-date')[:40]

        total = len(recent_matches)
        if total == 0:
            return {
                'error': 'No hay suficientes datos historicos',
                'over_1_5': 0, 'over_2_5': 0, 'over_3_5': 0,
                'btts_yes': 0, 'btts_no': 0,
                'home_win': 0, 'draw': 0, 'away_win': 0,
            }

        over_1_5 = sum(1 for m in recent_matches if (m.home_score + m.away_score) > 1)
        over_2_5 = sum(1 for m in recent_matches if (m.home_score + m.away_score) > 2)
        over_3_5 = sum(1 for m in recent_matches if (m.home_score + m.away_score) > 3)
        btts = sum(1 for m in recent_matches if m.home_score > 0 and m.away_score > 0)

        home_wins = sum(1 for m in recent_matches
                        if m.home_team_id == team_home_id and m.home_score > m.away_score)
        home_wins += sum(1 for m in recent_matches
                         if m.away_team_id == team_home_id and m.away_score > m.home_score)
        away_wins = sum(1 for m in recent_matches
                        if m.home_team_id == team_away_id and m.home_score > m.away_score)
        away_wins += sum(1 for m in recent_matches
                         if m.away_team_id == team_away_id and m.away_score > m.home_score)
        draws = total - (home_wins + away_wins)

        return {
            'over_1_5': round((over_1_5 / total) * 100, 1),
            'over_2_5': round((over_2_5 / total) * 100, 1),
            'over_3_5': round((over_3_5 / total) * 100, 1),
            'btts_yes': round((btts / total) * 100, 1),
            'btts_no': round(((total - btts) / total) * 100, 1),
            'home_win': round((home_wins / total) * 100, 1),
            'draw': round((draws / total) * 100, 1),
            'away_win': round((away_wins / total) * 100, 1),
            'sample_size': total,
        }

    @staticmethod
    def get_h2h_stats(team_a_id: str, team_b_id: str):
        matches = Match.objects.filter(
            Q(home_team_id=team_a_id, away_team_id=team_b_id) |
            Q(home_team_id=team_b_id, away_team_id=team_a_id),
            home_score__isnull=False,
            away_score__isnull=False,
        ).select_related('home_team', 'away_team').order_by('-date')

        total = len(matches)
        if total == 0:
            return {'error': 'No hay enfrentamientos previos', 'total': 0}

        team_a_wins = 0
        team_b_wins = 0
        draws = 0
        team_a_goals = 0
        team_b_goals = 0
        over_2_5 = 0
        btts = 0

        for m in matches:
            if m.home_team_id == team_a_id:
                a_goals, b_goals = m.home_score, m.away_score
            else:
                a_goals, b_goals = m.away_score, m.home_score

            team_a_goals += a_goals
            team_b_goals += b_goals

            if a_goals > b_goals:
                team_a_wins += 1
            elif b_goals > a_goals:
                team_b_wins += 1
            else:
                draws += 1

            if (a_goals + b_goals) > 2:
                over_2_5 += 1
            if a_goals > 0 and b_goals > 0:
                btts += 1

        return {
            'total': total,
            'team_a_wins': team_a_wins,
            'team_b_wins': team_b_wins,
            'draws': draws,
            'team_a_goals': team_a_goals,
            'team_b_goals': team_b_goals,
            'avg_goals': round((team_a_goals + team_b_goals) / total, 2),
            'over_2_5_pct': round((over_2_5 / total) * 100, 1),
            'btts_pct': round((btts / total) * 100, 1),
        }

    @staticmethod
    def compare_teams(team_ids: list[str]):
        results = []
        for tid in team_ids:
            try:
                team = Team.objects.get(id=tid)
                form = AnalyticsService.get_team_form(tid, limit=5)
                averages = AnalyticsService.get_team_averages(tid, limit=20)
                results.append({
                    'team': {'id': str(team.id), 'name': team.name, 'logo_url': team.logo_url},
                    'last_5_form': ''.join(f['result'] for f in form),
                    'averages': averages,
                })
            except Team.DoesNotExist:
                continue
        return results
