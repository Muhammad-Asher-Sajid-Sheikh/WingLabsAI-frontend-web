export const BADGE_THRESHOLDS = {
  streakOnARoll: 3,
  streakWeekWarrior: 7,
  pointsRisingStar: 50,
  pointsScholar: 200,
}

export function fallbackBadges(summary) {
  return [
    ['First steps', 'Read your first page', summary.pages_read >= 1, 'amber'],
    ['Course finisher', 'Complete a whole course', summary.courses.some((course) => course.is_completed), 'green'],
    ['On a roll', `${BADGE_THRESHOLDS.streakOnARoll}-day streak`, summary.longest_streak >= BADGE_THRESHOLDS.streakOnARoll, 'coral'],
    ['Week warrior', `${BADGE_THRESHOLDS.streakWeekWarrior}-day streak`, summary.longest_streak >= BADGE_THRESHOLDS.streakWeekWarrior, 'coral'],
    ['Rising star', `Earn ${BADGE_THRESHOLDS.pointsRisingStar} points`, summary.total_points >= BADGE_THRESHOLDS.pointsRisingStar, 'blue'],
    ['Scholar', `Earn ${BADGE_THRESHOLDS.pointsScholar} points`, summary.total_points >= BADGE_THRESHOLDS.pointsScholar, 'amber'],
  ].map(([title, text, got, tone]) => ({ title, text, got, tone }))
}

export function getProfileBadges(summary) {
  if (Array.isArray(summary?.badges)) {
    return summary.badges.map((badge, index) => {
      if (Array.isArray(badge)) {
        return {
          title: badge[0] || `Badge ${index + 1}`,
          text: badge[1] || '',
          got: Boolean(badge[2]),
          tone: badge[3] || 'amber',
        }
      }
      if (typeof badge === 'string') {
        return { title: badge, text: '', got: true, tone: 'amber' }
      }
      if (badge && typeof badge === 'object') {
        return {
          title: badge.title || badge.name || badge.label || `Badge ${index + 1}`,
          text: badge.description || badge.text || badge.requirement || '',
          got: Boolean(
            badge.got
            ?? badge.unlocked
            ?? badge.earned
            ?? badge.is_unlocked
            ?? badge.achieved
          ),
          tone: badge.tone || badge.theme || badge.color || 'amber',
        }
      }
      return { title: `Badge ${index + 1}`, text: '', got: false, tone: 'amber' }
    })
  }
  return fallbackBadges(summary)
}
