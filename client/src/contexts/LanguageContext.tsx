import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'ja' | 'en';

interface TranslationRecord {
  [key: string]: string;
}

interface Translations {
  ja: TranslationRecord;
  en: TranslationRecord;
}

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const translations: Translations = {
  ja: {
    // Dashboard
    'dashboard.title': 'ダッシュボード',
    'dashboard.teamName': '東京イーグルス少年野球チーム',
    'dashboard.nextGame': '次の試合',
    'dashboard.nextGameValue': 'vs 名古屋ドラゴンズ',
    'dashboard.nextGameSubtitle': '6月10日 14:00',
    'dashboard.seasonRecord': 'シーズン成績',
    'dashboard.recordValue': '{wins}勝 {losses}敗 {ties}分',
    'dashboard.noRecord': '0勝 0敗 0分',
    'dashboard.winRate': '勝率 {rate}',
    'dashboard.noWinRate': '勝率 .000',
    'dashboard.teamBatting': 'チーム打率',
    'dashboard.teamERA': 'チーム防御率',
    'dashboard.leagueRank': 'リーグ{rank}位',

    // Navigation
    'nav.dashboard': 'ダッシュボード',
    'nav.teams': 'チーム管理',
    'nav.players': '選手管理',
    'nav.schedule': 'スケジュール',
    'nav.scorekeeping': 'スコアキーピング',
    'nav.statistics': '統計',
    'nav.messages': 'メッセージ',
    'nav.settings': '設定',
    'nav.logout': 'ログアウト',

    // Common actions
    'actions.add': '追加',
    'actions.edit': '編集',
    'actions.delete': '削除',
    'actions.save': '保存',
    'actions.cancel': 'キャンセル',
    'actions.search': '検索',
    'actions.view': '表示',

    // Teams
    'teams.title': 'チーム管理',
    'teams.subtitle': 'チームの追加や管理を行います',
    'teams.addTeam': '新規チーム',
    'teams.teamName': 'チーム名',
    'teams.record': '成績',
    'teams.batting': 'チーム打率',
    'teams.era': '防御率',
    'teams.actions': 'アクション',
    'teams.noTeams': 'チームが登録されていません',

    // Players
    'players.title': '選手管理',
    'players.subtitle': '選手の追加や管理を行います',
    'players.addPlayer': '新規選手',
    'players.number': '背番号',
    'players.name': '名前',
    'players.position': 'ポジション',
    'players.battingAvg': '打率',
    'players.homeRuns': '本塁打',
    'players.rbi': '打点',
    'players.actions': 'アクション',
    'players.noPlayers': '選手が登録されていません',

    // Schedule
    'schedule.title': 'スケジュール',
    'schedule.subtitle': '試合の予定と結果',
    'schedule.addGame': '試合を追加',
    'schedule.opponent': '対戦相手',
    'schedule.date': '日付',
    'schedule.time': '時間',
    'schedule.location': '場所',
    'schedule.upcoming': '今後の試合',
    'schedule.recent': '最近の結果',
    'schedule.noUpcoming': '今後の試合はありません',
    'schedule.noRecent': '最近の試合結果はありません',
    'schedule.home': 'ホーム',
    'schedule.away': 'アウェイ',

    // Scorekeeping
    'scorekeeping.title': 'スコアキーピング',
    'scorekeeping.subtitle': '試合イベントを記録し、ライブスコアリングを管理',
    'scorekeeping.preGame': {
      title: '試合前セットアップ',
      setBattingOrder: '打順設定',
      assignPositions: 'ポジション割り当て',
      startingPitcher: '先発投手',
      gameSettings: '試合設定',
      startGame: '試合開始',
    },
    'scorekeeping.inGame': {
      atBat: '打席',
      pitching: '投球',
      pitchCount: '投球数',
      pitch: {
        ball: 'ボール',
        calledStrike: '見逃しストライク',
        swingingStrike: '空振りストライク',
        foulBall: 'ファウル',
        inPlay: 'インプレー',
      },
      outcome: {
        walk: '四球',
        strikeout: '三振',
        single: '単打',
        double: '二塁打',
        triple: '三塁打',
        homerun: '本塁打',
        groundOut: 'ゴロアウト',
        flyOut: 'フライアウト',
        sacrifice: '犠打',
        error: 'エラー',
      },
    },
    'scorekeeping.stats': {
      batting: '打撃成績',
      pitching: '投手成績',
      fielding: '守備成績',
      boxScore: 'ボックススコア',
    },

    // Statistics
    'statistics.title': '統計',
    'statistics.subtitle': 'チームと選手の成績',
    'statistics.charts': 'グラフ',
    'statistics.tables': '表',
    'statistics.export': 'エクスポート',
    'statistics.noData': 'データがありません',
    'statistics.battingTop': '打率トップ5',
    'statistics.hrRanking': '本塁打ランキング',
    'statistics.rbiRanking': '打点ランキング',
    'statistics.teamPerformance': 'チーム成績',

    // Messages
    'messages.title': 'メッセージ',
    'messages.subtitle': 'チームコミュニケーション',
    'messages.addMessage': '新規メッセージ',
    'messages.content': 'メッセージ内容',
    'messages.teamMessages': 'チームメッセージ',
    'messages.fanMessages': 'ファンメッセージ',
    'messages.noMessages': 'メッセージがありません',
    'messages.today': '今日',
    'messages.yesterday': '昨日',
    'messages.reply': '返信',
    'messages.likes': 'いいね',

    // Language
    'language.english': '英語',
    'language.japanese': '日本語',
    'language.select': '言語を選択',
  },
  en: {
    // Dashboard
    'dashboard.title': 'Dashboard',
    'dashboard.teamName': 'Tokyo Eagles Youth Baseball Team',
    'dashboard.nextGame': 'Next Game',
    'dashboard.nextGameValue': 'vs Nagoya Dragons',
    'dashboard.nextGameSubtitle': 'June 10, 2:00 PM',
    'dashboard.seasonRecord': 'Season Record',
    'dashboard.recordValue': '{wins}W {losses}L {ties}T',
    'dashboard.noRecord': '0W 0L 0T',
    'dashboard.winRate': 'Win Rate {rate}',
    'dashboard.noWinRate': 'Win Rate .000',
    'dashboard.teamBatting': 'Team Batting Avg',
    'dashboard.teamERA': 'Team ERA',
    'dashboard.leagueRank': 'League #{rank}',

    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.teams': 'Teams',
    'nav.players': 'Players',
    'nav.schedule': 'Schedule',
    'nav.scorekeeping': 'Scorekeeping',
    'nav.statistics': 'Statistics',
    'nav.messages': 'Messages',
    'nav.settings': 'Settings',
    'nav.logout': 'Logout',

    // Common actions
    'actions.add': 'Add',
    'actions.edit': 'Edit',
    'actions.delete': 'Delete',
    'actions.save': 'Save',
    'actions.cancel': 'Cancel',
    'actions.search': 'Search',
    'actions.view': 'View',

    // Teams
    'teams.title': 'Team Management',
    'teams.subtitle': 'Add and manage teams',
    'teams.addTeam': 'New Team',
    'teams.teamName': 'Team Name',
    'teams.record': 'Record',
    'teams.batting': 'Team Batting Avg',
    'teams.era': 'ERA',
    'teams.actions': 'Actions',
    'teams.noTeams': 'No teams registered',

    // Players
    'players.title': 'Player Management',
    'players.subtitle': 'Add and manage players',
    'players.addPlayer': 'New Player',
    'players.number': 'Number',
    'players.name': 'Name',
    'players.position': 'Position',
    'players.battingAvg': 'Batting Avg',
    'players.homeRuns': 'Home Runs',
    'players.rbi': 'RBI',
    'players.actions': 'Actions',
    'players.noPlayers': 'No players registered',

    // Schedule
    'schedule.title': 'Schedule',
    'schedule.subtitle': 'Game schedule and results',
    'schedule.addGame': 'Add Game',
    'schedule.opponent': 'Opponent',
    'schedule.date': 'Date',
    'schedule.time': 'Time',
    'schedule.location': 'Location',
    'schedule.upcoming': 'Upcoming Games',
    'schedule.recent': 'Recent Results',
    'schedule.noUpcoming': 'No upcoming games',
    'schedule.noRecent': 'No recent game results',
    'schedule.home': 'Home',
    'schedule.away': 'Away',

    // Scorekeeping
    'scorekeeping.title': 'Scorekeeping',
    'scorekeeping.subtitle': 'Record game events and manage live scoring',
    'scorekeeping.preGame': {
      title: 'Pre-Game Setup',
      setBattingOrder: 'Set Batting Order',
      assignPositions: 'Assign Positions',
      startingPitcher: 'Starting Pitcher',
      gameSettings: 'Game Settings',
      startGame: 'Start Game',
    },
    'scorekeeping.inGame': {
      atBat: 'At Bat',
      pitching: 'Pitching',
      pitchCount: 'Pitch Count',
      pitch: {
        ball: 'Ball',
        calledStrike: 'Called Strike',
        swingingStrike: 'Swing & Miss',
        foulBall: 'Foul Ball',
        inPlay: 'Ball in Play',
      },
      outcome: {
        walk: 'Walk',
        strikeout: 'Strikeout',
        single: 'Single',
        double: 'Double',
        triple: 'Triple',
        homerun: 'Home Run',
        groundOut: 'Ground Out',
        flyOut: 'Fly Out',
        sacrifice: 'Sacrifice',
        error: 'Error',
      },
    },
    'scorekeeping.stats': {
      batting: 'Batting Stats',
      pitching: 'Pitching Stats',
      fielding: 'Fielding Stats',
      boxScore: 'Box Score',
    },

    // Statistics
    'statistics.title': 'Statistics',
    'statistics.subtitle': 'Team and player statistics',
    'statistics.charts': 'Charts',
    'statistics.tables': 'Tables',
    'statistics.export': 'Export',
    'statistics.noData': 'No data available',
    'statistics.battingTop': 'Top 5 Batting Average',
    'statistics.hrRanking': 'Home Run Leaders',
    'statistics.rbiRanking': 'RBI Leaders',
    'statistics.teamPerformance': 'Team Performance',

    // Messages
    'messages.title': 'Messages',
    'messages.subtitle': 'Team communication',
    'messages.addMessage': 'New Message',
    'messages.content': 'Message Content',
    'messages.teamMessages': 'Team Messages',
    'messages.fanMessages': 'Fan Messages',
    'messages.noMessages': 'No messages available',
    'messages.today': 'Today',
    'messages.yesterday': 'Yesterday',
    'messages.reply': 'Reply',
    'messages.likes': 'Likes',

    // Language
    'language.english': 'English',
    'language.japanese': 'Japanese',
    'language.select': 'Select Language',
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    // Try to get stored language preference from localStorage
    const storedLanguage = localStorage.getItem('language');
    // Only use stored language if it's valid, otherwise default to English
    return (storedLanguage === 'ja' || storedLanguage === 'en') ? (storedLanguage as Language) : 'en';
  });

  useEffect(() => {
    // Store language preference in localStorage
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};