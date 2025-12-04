
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// In-memory data stores (for demo / college project)
let nextId = 1;
const genId = () => (nextId++).toString();

let teams = [];
let matches = [];
let tournaments = [];
let umpires = [];
let venues = [];

// Hardcoded users (simple admin/user login)
const users = [
  { id: '1', username: 'admin', password: 'admin123', role: 'admin' },
  { id: '2', username: 'user', password: 'user123', role: 'user' }
];

// ---------- AUTH ----------
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(
    (u) => u.username === username && u.password === password
  );
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  // No JWT to keep simple – just return user info
  res.json({ id: user.id, username: user.username, role: user.role });
});

// ---------- TEAM & PLAYER MANAGEMENT ----------
// Team: { id, name, coach, players: [ { id, name, role, runs, wickets, balls, overs } ] }

app.get('/api/teams', (req, res) => {
  res.json(teams);
});

app.post('/api/teams', (req, res) => {
  const { name, coach } = req.body;
  if (!name) return res.status(400).json({ message: 'Name is required' });
  const team = { id: genId(), name, coach: coach || '', players: [] };
  teams.push(team);
  res.status(201).json(team);
});

app.put('/api/teams/:id', (req, res) => {
  const team = teams.find((t) => t.id === req.params.id);
  if (!team) return res.status(404).json({ message: 'Team not found' });
  const { name, coach } = req.body;
  if (name) team.name = name;
  if (coach !== undefined) team.coach = coach;
  res.json(team);
});

app.delete('/api/teams/:id', (req, res) => {
  const before = teams.length;
  teams = teams.filter((t) => t.id !== req.params.id);
  if (teams.length === before)
    return res.status(404).json({ message: 'Team not found' });
  res.json({ message: 'Team deleted' });
});

// Add player under a team
app.post('/api/teams/:id/players', (req, res) => {
  const team = teams.find((t) => t.id === req.params.id);
  if (!team) return res.status(404).json({ message: 'Team not found' });

  const { name, role } = req.body;
  if (!name) return res.status(400).json({ message: 'Player name required' });

  const player = {
    id: genId(),
    name,
    role: role || 'Batsman',
    runs: 0,
    balls: 0,
    wickets: 0,
    overs: 0
  };
  team.players.push(player);
  res.status(201).json(player);
});

// ---------- UMPIRE / VENUE MANAGEMENT ----------
app.get('/api/umpires', (req, res) => res.json(umpires));

app.post('/api/umpires', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: 'Name required' });
  const umpire = { id: genId(), name };
  umpires.push(umpire);
  res.status(201).json(umpire);
});

app.get('/api/venues', (req, res) => res.json(venues));

app.post('/api/venues', (req, res) => {
  const { name, city } = req.body;
  if (!name) return res.status(400).json({ message: 'Venue name required' });
  const venue = { id: genId(), name, city: city || '' };
  venues.push(venue);
  res.status(201).json(venue);
});

// ---------- MATCH MANAGEMENT & SCORE ----------
/*
Match: {
  id, tournamentId, teamAId, teamBId,
  date, time, venueId, umpireId,
  status: 'upcoming' | 'live' | 'completed',
  result: { winnerTeamId, manOfTheMatchPlayerId },
  score: {
    teamA: { runs, wickets, overs },
    teamB: { runs, wickets, overs }
  },
  balls: [ { over, ball, batsman, bowler, runs, wicket } ]
}
*/

app.get('/api/matches', (req, res) => {
  const { status } = req.query;
  let filtered = matches;
  if (status) {
    filtered = matches.filter((m) => m.status === status);
  }
  res.json(filtered);
});

app.post('/api/matches', (req, res) => {
  const {
    tournamentId,
    teamAId,
    teamBId,
    date,
    time,
    venueId,
    umpireId
  } = req.body;

  if (!teamAId || !teamBId) {
    return res.status(400).json({ message: 'Both teams are required' });
  }

  const match = {
    id: genId(),
    tournamentId: tournamentId || null,
    teamAId,
    teamBId,
    date: date || null,
    time: time || null,
    venueId: venueId || null,
    umpireId: umpireId || null,
    status: 'upcoming',
    result: null,
    score: {
      teamA: { runs: 0, wickets: 0, overs: 0 },
      teamB: { runs: 0, wickets: 0, overs: 0 }
    },
    balls: []
  };

  matches.push(match);
  res.status(201).json(match);
});

// Update live score / ball-by-ball / final result
app.put('/api/matches/:id/score', (req, res) => {
  const match = matches.find((m) => m.id === req.params.id);
  if (!match) return res.status(404).json({ message: 'Match not found' });

  const { innings, runs, wickets, overs, ballEvent, status, winnerTeamId, manOfTheMatchPlayerId } = req.body;

  if (innings === 'teamA' || innings === 'teamB') {
    if (runs !== undefined) match.score[innings].runs = runs;
    if (wickets !== undefined) match.score[innings].wickets = wickets;
    if (overs !== undefined) match.score[innings].overs = overs;
  }

  if (ballEvent) {
    match.balls.push({
      over: ballEvent.over || 0,
      ball: ballEvent.ball || 0,
      batsman: ballEvent.batsman || '',
      bowler: ballEvent.bowler || '',
      runs: ballEvent.runs || 0,
      wicket: ballEvent.wicket || ''
    });
  }

  if (status) {
    match.status = status;
  }

  if (status === 'completed') {
    match.result = {
      winnerTeamId: winnerTeamId || null,
      manOfTheMatchPlayerId: manOfTheMatchPlayerId || null
    };
  }

  res.json(match);
});

// ---------- TOURNAMENT & FIXTURES ----------
/*
Tournament: {
  id, name, format: 'league' | 'knockout',
  teamIds: [],
  matchIds: []
}
*/

app.get('/api/tournaments', (req, res) => {
  res.json(tournaments);
});

app.post('/api/tournaments', (req, res) => {
  const { name, format, teamIds } = req.body;
  if (!name) return res.status(400).json({ message: 'Name is required' });
  const tournament = {
    id: genId(),
    name,
    format: format || 'league',
    teamIds: teamIds || [],
    matchIds: []
  };
  tournaments.push(tournament);
  res.status(201).json(tournament);
});

// Auto-generate fixtures (round-robin league)
app.post('/api/tournaments/:id/generate-fixtures', (req, res) => {
  const tournament = tournaments.find((t) => t.id === req.params.id);
  if (!tournament) return res.status(404).json({ message: 'Tournament not found' });

  const tid = tournament.id;
  const tIds = tournament.teamIds;
  if (!tIds || tIds.length < 2) {
    return res.status(400).json({ message: 'At least 2 teams required' });
  }

  // Simple round-robin: each pair once
  for (let i = 0; i < tIds.length; i++) {
    for (let j = i + 1; j < tIds.length; j++) {
      const match = {
        id: genId(),
        tournamentId: tid,
        teamAId: tIds[i],
        teamBId: tIds[j],
        date: null,
        time: null,
        venueId: null,
        umpireId: null,
        status: 'upcoming',
        result: null,
        score: {
          teamA: { runs: 0, wickets: 0, overs: 0 },
          teamB: { runs: 0, wickets: 0, overs: 0 }
        },
        balls: []
      };
      matches.push(match);
      tournament.matchIds.push(match.id);
    }
  }

  res.json({ message: 'Fixtures generated', matches: tournament.matchIds });
});

// ---------- POINTS TABLE ----------
/*
Points Table per tournament:
- 2 points for win, 1 for tie/no result
- NRR = (runsFor/oversFaced) - (runsAgainst/oversBowled)
*/

app.get('/api/tournaments/:id/points-table', (req, res) => {
  const tournament = tournaments.find((t) => t.id === req.params.id);
  if (!tournament) return res.status(404).json({ message: 'Tournament not found' });

  const table = {};
  tournament.teamIds.forEach((tid) => {
    const team = teams.find((t) => t.id === tid);
    table[tid] = {
      teamId: tid,
      teamName: team ? team.name : 'Unknown',
      played: 0,
      wins: 0,
      losses: 0,
      ties: 0,
      points: 0,
      runsFor: 0,
      oversFaced: 0,
      runsAgainst: 0,
      oversBowled: 0,
      nrr: 0
    };
  });

  const tMatches = matches.filter(
    (m) => m.tournamentId === tournament.id && m.status === 'completed'
  );

  tMatches.forEach((m) => {
    const tA = table[m.teamAId];
    const tB = table[m.teamBId];
    if (!tA || !tB) return;

    tA.played += 1;
    tB.played += 1;

    const aRuns = m.score.teamA.runs;
    const bRuns = m.score.teamB.runs;
    const aOvers = m.score.teamA.overs || 0.1;
    const bOvers = m.score.teamB.overs || 0.1;

    tA.runsFor += aRuns;
    tA.oversFaced += aOvers;
    tA.runsAgainst += bRuns;
    tA.oversBowled += bOvers;

    tB.runsFor += bRuns;
    tB.oversFaced += bOvers;
    tB.runsAgainst += aRuns;
    tB.oversBowled += aOvers;

    if (m.result && m.result.winnerTeamId) {
      if (m.result.winnerTeamId === m.teamAId) {
        tA.wins += 1;
        tB.losses += 1;
        tA.points += 2;
      } else if (m.result.winnerTeamId === m.teamBId) {
        tB.wins += 1;
        tA.losses += 1;
        tB.points += 2;
      }
    } else {
      tA.ties += 1;
      tB.ties += 1;
      tA.points += 1;
      tB.points += 1;
    }
  });

  Object.values(table).forEach((row) => {
    const forRate = row.oversFaced ? row.runsFor / row.oversFaced : 0;
    const againstRate = row.oversBowled ? row.runsAgainst / row.oversBowled : 0;
    row.nrr = Number((forRate - againstRate).toFixed(3));
  });

  const sorted = Object.values(table).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    return b.nrr - a.nrr;
  });

  res.json(sorted);
});

// ---------- PLAYER STATISTICS ----------
/*
We compute basic stats from matches.balls for each player:
- runs scored, balls faced, strike rate
- wickets, balls bowled, economy
*/
app.get('/api/player-stats', (req, res) => {
  const stats = {};

  matches.forEach((m) => {
    m.balls.forEach((ball) => {
      // Batsman
      if (ball.batsman) {
        if (!stats[ball.batsman]) {
          stats[ball.batsman] = {
            name: ball.batsman,
            runs: 0,
            ballsFaced: 0,
            wickets: 0,
            ballsBowled: 0
          };
        }
        stats[ball.batsman].runs += ball.runs || 0;
        stats[ball.batsman].ballsFaced += 1;
      }
      // Bowler
      if (ball.bowler) {
        if (!stats[ball.bowler]) {
          stats[ball.bowler] = {
            name: ball.bowler,
            runs: 0,
            ballsFaced: 0,
            wickets: 0,
            ballsBowled: 0
          };
        }
        stats[ball.bowler].ballsBowled += 1;
        if (ball.wicket) {
          stats[ball.bowler].wickets += 1;
        }
      }
    });
  });

  const result = Object.values(stats).map((s) => {
    const strikeRate =
      s.ballsFaced > 0 ? Number(((s.runs / s.ballsFaced) * 100).toFixed(2)) : 0;
    const oversBowled = s.ballsBowled / 6.0;
    const economy =
      oversBowled > 0 ? Number((s.runs / oversBowled).toFixed(2)) : 0;
    return {
      name: s.name,
      runs: s.runs,
      ballsFaced: s.ballsFaced,
      strikeRate,
      wickets: s.wickets,
      oversBowled: Number(oversBowled.toFixed(1)),
      economy
    };
  });

  // Best performers: sort by runs and wickets
  const bestBatters = [...result].sort((a, b) => b.runs - a.runs).slice(0, 5);
  const bestBowlers = [...result].sort((a, b) => b.wickets - a.wickets).slice(0, 5);

  res.json({ all: result, bestBatters, bestBowlers });
});

// ---------- NOTIFICATIONS (simple) ----------
app.get('/api/notifications', (req, res) => {
  const upcoming = matches.filter((m) => m.status === 'upcoming').slice(0, 5);
  const completed = matches.filter((m) => m.status === 'completed').slice(-5);

  const notifications = [];

  upcoming.forEach((m) => {
    const teamA = teams.find((t) => t.id === m.teamAId);
    const teamB = teams.find((t) => t.id === m.teamBId);
    notifications.push({
      type: 'reminder',
      message: `Upcoming match: ${teamA ? teamA.name : 'Team A'} vs ${
        teamB ? teamB.name : 'Team B'
      } on ${m.date || 'TBA'} at ${m.time || 'TBA'}`
    });
  });

  completed.forEach((m) => {
    if (m.result && m.result.winnerTeamId) {
      const winner = teams.find((t) => t.id === m.result.winnerTeamId);
      notifications.push({
        type: 'result',
        message: `Result: ${
          winner ? winner.name : 'Unknown team'
        } won the match (ID ${m.id})`
      });
    }
  });

  res.json(notifications);
});

// Root
app.get('/', (req, res) => {
  res.send('Cricket Tournament Management API is running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('API running on port ' + PORT);
});
