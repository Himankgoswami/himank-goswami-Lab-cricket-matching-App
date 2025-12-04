
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import viratImg from './assets/images/virat.jpg';
import hardikImg from './assets/images/hardik.jpg';
import jadejaImg from './assets/images/jadeja.jpg';

const API = 'http://localhost:5000';

function Login({ onLogin }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post(`${API}/api/login`, { username, password });
      onLogin(res.data);
    } catch (err) {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="card">
      <h2>Admin / User Login</h2>
      <form onSubmit={handleSubmit} className="form">
        <label>Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} />
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <div className="error">{error}</div>}
        <button type="submit" className="btn primary">
          Login
        </button>
      </form>
      <p className="hint">
        Try <b>admin / admin123</b> (Admin) or <b>user / user123</b> (User)
      </p>
    </div>
  );
}

function TeamManagement() {
  const [teams, setTeams] = useState([]);
  const [name, setName] = useState('');
  const [coach, setCoach] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [playerRole, setPlayerRole] = useState('Batsman');

  const loadTeams = async () => {
    const res = await axios.get(`${API}/api/teams`);
    setTeams(res.data);
  };

  useEffect(() => {
    loadTeams();
  }, []);

  const addTeam = async () => {
    if (!name.trim()) return;
    await axios.post(`${API}/api/teams`, { name, coach });
    setName('');
    setCoach('');
    loadTeams();
  };

  const deleteTeam = async (id) => {
    await axios.delete(`${API}/api/teams/${id}`);
    loadTeams();
  };

  const addPlayer = async () => {
    if (!selectedTeamId || !playerName.trim()) return;
    await axios.post(`${API}/api/teams/${selectedTeamId}/players`, {
      name: playerName,
      role: playerRole
    });
    setPlayerName('');
    loadTeams();
  };

  return (
    <div className="card">
      <h2>Team & Player Management</h2>
      <div className="form-row">
        <input
          placeholder="Team name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          placeholder="Coach"
          value={coach}
          onChange={(e) => setCoach(e.target.value)}
        />
        <button className="btn primary" onClick={addTeam}>
          Add Team
        </button>
      </div>
      <h3>Teams</h3>
      <div className="list">
        {teams.map((t) => (
          <div key={t.id} className="list-item">
            <div>
              <b>{t.name}</b> {t.coach && <span>(Coach: {t.coach})</span>}
              <div className="small">
                Players: {t.players ? t.players.length : 0}
              </div>
            </div>
            <button className="btn danger" onClick={() => deleteTeam(t.id)}>
              Delete
            </button>
          </div>
        ))}
      </div>

      <h3>Add Player to Team</h3>
      <div className="form-row">
        <select
          value={selectedTeamId}
          onChange={(e) => setSelectedTeamId(e.target.value)}
        >
          <option value="">Select Team</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <input
          placeholder="Player name"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
        />
        <select
          value={playerRole}
          onChange={(e) => setPlayerRole(e.target.value)}
        >
          <option>Batsman</option>
          <option>Bowler</option>
          <option>All-Rounder</option>
          <option>Wicket-Keeper</option>
        </select>
        <button className="btn" onClick={addPlayer}>
          Add Player
        </button>
      </div>
    </div>
  );
}

function UmpireVenueManagement() {
  const [umpires, setUmpires] = useState([]);
  const [venues, setVenues] = useState([]);
  const [umpireName, setUmpireName] = useState('');
  const [venueName, setVenueName] = useState('');
  const [city, setCity] = useState('');

  const loadAll = async () => {
    const [u, v] = await Promise.all([
      axios.get(`${API}/api/umpires`),
      axios.get(`${API}/api/venues`)
    ]);
    setUmpires(u.data);
    setVenues(v.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addUmpire = async () => {
    if (!umpireName.trim()) return;
    await axios.post(`${API}/api/umpires`, { name: umpireName });
    setUmpireName('');
    loadAll();
  };

  const addVenue = async () => {
    if (!venueName.trim()) return;
    await axios.post(`${API}/api/venues`, { name: venueName, city });
    setVenueName('');
    setCity('');
    loadAll();
  };

  return (
    <div className="card">
      <h2>Umpires & Venues</h2>
      <div className="form-row">
        <input
          placeholder="Umpire name"
          value={umpireName}
          onChange={(e) => setUmpireName(e.target.value)}
        />
        <button className="btn" onClick={addUmpire}>
          Add Umpire
        </button>
      </div>
      <div className="list small-list">
        {umpires.map((u) => (
          <div key={u.id} className="list-item">
            {u.name}
          </div>
        ))}
      </div>
      <div className="form-row">
        <input
          placeholder="Venue name"
          value={venueName}
          onChange={(e) => setVenueName(e.target.value)}
        />
        <input
          placeholder="City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button className="btn" onClick={addVenue}>
          Add Venue
        </button>
      </div>
      <div className="list small-list">
        {venues.map((v) => (
          <div key={v.id} className="list-item">
            {v.name} {v.city && <span>({v.city})</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function TournamentManagement() {
  const [teams, setTeams] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [name, setName] = useState('');
  const [format, setFormat] = useState('league');
  const [selectedTeamIds, setSelectedTeamIds] = useState([]);
  const [selectedTournamentId, setSelectedTournamentId] = useState('');
  const [points, setPoints] = useState([]);

  const loadData = async () => {
    const [tRes, tmRes] = await Promise.all([
      axios.get(`${API}/api/teams`),
      axios.get(`${API}/api/tournaments`)
    ]);
    setTeams(tRes.data);
    setTournaments(tmRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleTeamSelection = (id) => {
    setSelectedTeamIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const createTournament = async () => {
    if (!name.trim() || selectedTeamIds.length < 2) return;
    await axios.post(`${API}/api/tournaments`, {
      name,
      format,
      teamIds: selectedTeamIds
    });
    setName('');
    setSelectedTeamIds([]);
    loadData();
  };

  const generateFixtures = async (id) => {
    await axios.post(`${API}/api/tournaments/${id}/generate-fixtures`);
    alert('Fixtures generated for tournament');
  };

  const loadPoints = async () => {
    if (!selectedTournamentId) return;
    const res = await axios.get(
      `${API}/api/tournaments/${selectedTournamentId}/points-table`
    );
    setPoints(res.data);
  };

  return (
    <div className="card">
      <h2>Tournament Setup & Points Table</h2>
      <div className="form-column">
        <input
          placeholder="Tournament name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <select
          value={format}
          onChange={(e) => setFormat(e.target.value)}
        >
          <option value="league">League</option>
          <option value="knockout">Knockout</option>
        </select>
        <div className="multi-select">
          {teams.map((t) => (
            <label key={t.id}>
              <input
                type="checkbox"
                checked={selectedTeamIds.includes(t.id)}
                onChange={() => toggleTeamSelection(t.id)}
              />
              {t.name}
            </label>
          ))}
        </div>
        <button className="btn primary" onClick={createTournament}>
          Create Tournament
        </button>
      </div>

      <h3>Existing Tournaments</h3>
      <div className="list">
        {tournaments.map((t) => (
          <div key={t.id} className="list-item">
            <div>
              <b>{t.name}</b> ({t.format}) – Teams: {t.teamIds.length}
            </div>
            <button
              className="btn"
              onClick={() => generateFixtures(t.id)}
            >
              Auto-generate Fixtures
            </button>
          </div>
        ))}
      </div>

      <h3>Points Table</h3>
      <div className="form-row">
        <select
          value={selectedTournamentId}
          onChange={(e) => setSelectedTournamentId(e.target.value)}
        >
          <option value="">Select Tournament</option>
          {tournaments.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <button className="btn" onClick={loadPoints}>
          Load Points
        </button>
      </div>
      {points.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Team</th>
              <th>P</th>
              <th>W</th>
              <th>L</th>
              <th>T</th>
              <th>Pts</th>
              <th>NRR</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.teamId}>
                <td>{p.teamName}</td>
                <td>{p.played}</td>
                <td>{p.wins}</td>
                <td>{p.losses}</td>
                <td>{p.ties}</td>
                <td>{p.points}</td>
                <td>{p.nrr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function MatchManagement() {
  const [teams, setTeams] = useState([]);
  const [umpires, setUmpires] = useState([]);
  const [venues, setVenues] = useState([]);
  const [matches, setMatches] = useState([]);
  const [teamAId, setTeamAId] = useState('');
  const [teamBId, setTeamBId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [venueId, setVenueId] = useState('');
  const [umpireId, setUmpireId] = useState('');
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [innings, setInnings] = useState('teamA');
  const [runs, setRuns] = useState('');
  const [wickets, setWickets] = useState('');
  const [overs, setOvers] = useState('');
  const [ballEvent, setBallEvent] = useState({
    over: '',
    ball: '',
    batsman: '',
    bowler: '',
    runs: '',
    wicket: ''
  });
  const [status, setStatus] = useState('live');
  const [winnerTeamId, setWinnerTeamId] = useState('');

  const loadData = async () => {
    const [tRes, uRes, vRes, mRes] = await Promise.all([
      axios.get(`${API}/api/teams`),
      axios.get(`${API}/api/umpires`),
      axios.get(`${API}/api/venues`),
      axios.get(`${API}/api/matches`)
    ]);
    setTeams(tRes.data);
    setUmpires(uRes.data);
    setVenues(vRes.data);
    setMatches(mRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const scheduleMatch = async () => {
    if (!teamAId || !teamBId) return;
    await axios.post(`${API}/api/matches`, {
      teamAId,
      teamBId,
      date,
      time,
      venueId,
      umpireId
    });
    setTeamAId('');
    setTeamBId('');
    setDate('');
    setTime('');
    setVenueId('');
    setUmpireId('');
    loadData();
  };

  const updateScore = async () => {
    if (!selectedMatch) return;
    await axios.put(`${API}/api/matches/${selectedMatch.id}/score`, {
      innings,
      runs: runs ? Number(runs) : undefined,
      wickets: wickets ? Number(wickets) : undefined,
      overs: overs ? Number(overs) : undefined,
      ballEvent: {
        over: ballEvent.over ? Number(ballEvent.over) : undefined,
        ball: ballEvent.ball ? Number(ballEvent.ball) : undefined,
        batsman: ballEvent.batsman,
        bowler: ballEvent.bowler,
        runs: ballEvent.runs ? Number(ballEvent.runs) : undefined,
        wicket: ballEvent.wicket
      },
      status,
      winnerTeamId: status === 'completed' ? winnerTeamId : undefined
    });
    setRuns('');
    setWickets('');
    setOvers('');
    setBallEvent({
      over: '',
      ball: '',
      batsman: '',
      bowler: '',
      runs: '',
      wicket: ''
    });
    loadData();
  };

  return (
    <div className="card">
      <h2>Match & Live Score Management</h2>
      <h3>Schedule Match</h3>
      <div className="form-row">
        <select value={teamAId} onChange={(e) => setTeamAId(e.target.value)}>
          <option value="">Team A</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <select value={teamBId} onChange={(e) => setTeamBId(e.target.value)}>
          <option value="">Team B</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
      </div>
      <div className="form-row">
        <select value={venueId} onChange={(e) => setVenueId(e.target.value)}>
          <option value="">Venue</option>
          {venues.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
        <select value={umpireId} onChange={(e) => setUmpireId(e.target.value)}>
          <option value="">Umpire</option>
          {umpires.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
        <button className="btn primary" onClick={scheduleMatch}>
          Schedule
        </button>
      </div>

      <h3>Matches</h3>
      <div className="list">
        {matches.map((m) => {
          const teamA = teams.find((t) => t.id === m.teamAId);
          const teamB = teams.find((t) => t.id === m.teamBId);
          return (
            <div
              key={m.id}
              className={
                'list-item clickable ' +
                (selectedMatch && selectedMatch.id === m.id ? 'selected' : '')
              }
              onClick={() => setSelectedMatch(m)}
            >
              <div>
                <b>
                  {teamA ? teamA.name : 'Team A'} vs{' '}
                  {teamB ? teamB.name : 'Team B'}
                </b>{' '}
                <span className="tag">{m.status}</span>
                <div className="small">
                  {m.date || 'TBA'} {m.time || ''}
                </div>
                <div className="small">
                  Score A: {m.score.teamA.runs}/{m.score.teamA.wickets} in{' '}
                  {m.score.teamA.overs} overs | Score B: {m.score.teamB.runs}/
                  {m.score.teamB.wickets} in {m.score.teamB.overs} overs
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedMatch && (
        <>
          <h3>Update Live Score (Match #{selectedMatch.id})</h3>
          <div className="form-row">
            <select
              value={innings}
              onChange={(e) => setInnings(e.target.value)}
            >
              <option value="teamA">Team A</option>
              <option value="teamB">Team B</option>
            </select>
            <input
              placeholder="Runs"
              value={runs}
              onChange={(e) => setRuns(e.target.value)}
            />
            <input
              placeholder="Wickets"
              value={wickets}
              onChange={(e) => setWickets(e.target.value)}
            />
            <input
              placeholder="Overs"
              value={overs}
              onChange={(e) => setOvers(e.target.value)}
            />
          </div>
          <h4>Ball-by-ball Event</h4>
          <div className="form-row">
            <input
              placeholder="Over"
              value={ballEvent.over}
              onChange={(e) =>
                setBallEvent({ ...ballEvent, over: e.target.value })
              }
            />
            <input
              placeholder="Ball"
              value={ballEvent.ball}
              onChange={(e) =>
                setBallEvent({ ...ballEvent, ball: e.target.value })
              }
            />
            <input
              placeholder="Batsman"
              value={ballEvent.batsman}
              onChange={(e) =>
                setBallEvent({ ...ballEvent, batsman: e.target.value })
              }
            />
            <input
              placeholder="Bowler"
              value={ballEvent.bowler}
              onChange={(e) =>
                setBallEvent({ ...ballEvent, bowler: e.target.value })
              }
            />
            <input
              placeholder="Runs"
              value={ballEvent.runs}
              onChange={(e) =>
                setBallEvent({ ...ballEvent, runs: e.target.value })
              }
            />
            <input
              placeholder="Wicket desc"
              value={ballEvent.wicket}
              onChange={(e) =>
                setBallEvent({ ...ballEvent, wicket: e.target.value })
              }
            />
          </div>
          <div className="form-row">
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="live">Live</option>
              <option value="upcoming">Upcoming</option>
              <option value="completed">Completed</option>
            </select>
            <select
              value={winnerTeamId}
              onChange={(e) => setWinnerTeamId(e.target.value)}
            >
              <option value="">Winner</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <button className="btn primary" onClick={updateScore}>
              Update Score
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function PlayerStats() {
  const [stats, setStats] = useState(null);

  const loadStats = async () => {
    const res = await axios.get(`${API}/api/player-stats`);
    setStats(res.data);
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (!stats) return null;

  return (
    <div className="card">
      <h2>Player Statistics</h2>
      <h3>Best Batters</h3>
      <table className="table small">
        <thead>
          <tr>
            <th>Name</th>
            <th>Runs</th>
            <th>Balls</th>
            <th>SR</th>
          </tr>
        </thead>
        <tbody>
          {stats.bestBatters.map((p) => (
            <tr key={p.name}>
              <td>{p.name}</td>
              <td>{p.runs}</td>
              <td>{p.ballsFaced}</td>
              <td>{p.strikeRate}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Best Bowlers</h3>
      <table className="table small">
        <thead>
          <tr>
            <th>Name</th>
            <th>Wkts</th>
            <th>Overs</th>
            <th>Econ</th>
          </tr>
        </thead>
        <tbody>
          {stats.bestBowlers.map((p) => (
            <tr key={p.name}>
              <td>{p.name}</td>
              <td>{p.wickets}</td>
              <td>{p.oversBowled}</td>
              <td>{p.economy}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function NotificationsPanel() {
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = async () => {
    const res = await axios.get(`${API}/api/notifications`);
    setNotifications(res.data);
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  return (
    <div className="card">
      <h2>Notifications</h2>
      <div className="list small-list">
        {notifications.map((n, idx) => (
          <div key={idx} className="list-item">
            <span className={'tag ' + n.type}>{n.type}</span> {n.message}
          </div>
        ))}
      </div>
    </div>
  );
}

function Gallery() {
  return (
    <div className="card">
      <h2>Star Players Gallery</h2>
      <div className="gallery">
        <div className="gallery-item">
          <img src={viratImg} alt="Virat Kohli" />
          <div>Virat Kohli</div>
        </div>
        <div className="gallery-item">
          <img src={hardikImg} alt="Hardik Pandya" />
          <div>Hardik Pandya</div>
        </div>
        <div className="gallery-item">
          <img src={jadejaImg} alt="Ravindra Jadeja" />
          <div>Ravindra Jadeja</div>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard({ onLogout }) {
  const [tab, setTab] = useState('teams');

  return (
    <div>
      <header className="topbar">
        <h1>Cricket Tournament Admin Panel</h1>
        <button className="btn danger" onClick={onLogout}>
          Logout
        </button>
      </header>
      <nav className="tabs">
        <button
          className={tab === 'teams' ? 'tab active' : 'tab'}
          onClick={() => setTab('teams')}
        >
          Teams
        </button>
        <button
          className={tab === 'matches' ? 'tab active' : 'tab'}
          onClick={() => setTab('matches')}
        >
          Matches & Score
        </button>
        <button
          className={tab === 'tournaments' ? 'tab active' : 'tab'}
          onClick={() => setTab('tournaments')}
        >
          Tournaments
        </button>
        <button
          className={tab === 'umpires' ? 'tab active' : 'tab'}
          onClick={() => setTab('umpires')}
        >
          Umpires & Venues
        </button>
        <button
          className={tab === 'stats' ? 'tab active' : 'tab'}
          onClick={() => setTab('stats')}
        >
          Player Stats
        </button>
        <button
          className={tab === 'notifications' ? 'tab active' : 'tab'}
          onClick={() => setTab('notifications')}
        >
          Notifications
        </button>
        <button
          className={tab === 'gallery' ? 'tab active' : 'tab'}
          onClick={() => setTab('gallery')}
        >
          Gallery
        </button>
      </nav>
      <main className="main">
        {tab === 'teams' && <TeamManagement />}
        {tab === 'matches' && <MatchManagement />}
        {tab === 'tournaments' && <TournamentManagement />}
        {tab === 'umpires' && <UmpireVenueManagement />}
        {tab === 'stats' && <PlayerStats />}
        {tab === 'notifications' && <NotificationsPanel />}
        {tab === 'gallery' && <Gallery />}
      </main>
      <footer className="footer">
        Developed by <b>Himank</b> | Theme: <span className="red">Red</span> &{' '}
        <span className="blue">Blue</span>
      </footer>
    </div>
  );
}

function UserPanel({ onLogout }) {
  const [tab, setTab] = useState('matches');
  const [matches, setMatches] = useState([]);
  const [points, setPoints] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [tournamentId, setTournamentId] = useState('');

  const loadMatches = async () => {
    const res = await axios.get(`${API}/api/matches`);
    setMatches(res.data);
  };

  const loadTournaments = async () => {
    const res = await axios.get(`${API}/api/tournaments`);
    setTournaments(res.data);
  };

  const loadPoints = async () => {
    if (!tournamentId) return;
    const res = await axios.get(
      `${API}/api/tournaments/${tournamentId}/points-table`
    );
    setPoints(res.data);
  };

  useEffect(() => {
    loadMatches();
    loadTournaments();
  }, []);

  return (
    <div>
      <header className="topbar user">
        <h1>Cricket Tournament – User Panel</h1>
        <button className="btn danger" onClick={onLogout}>
          Logout
        </button>
      </header>
      <nav className="tabs">
        <button
          className={tab === 'matches' ? 'tab active' : 'tab'}
          onClick={() => setTab('matches')}
        >
          Matches
        </button>
        <button
          className={tab === 'points' ? 'tab active' : 'tab'}
          onClick={() => setTab('points')}
        >
          Points Table
        </button>
        <button
          className={tab === 'gallery' ? 'tab active' : 'tab'}
          onClick={() => setTab('gallery')}
        >
          Gallery
        </button>
      </nav>
      <main className="main">
        {tab === 'matches' && (
          <div className="card">
            <h2>All Matches</h2>
            <div className="list">
              {matches.map((m) => (
                <div key={m.id} className="list-item">
                  <div>
                    <b>
                      {m.teamAId} vs {m.teamBId}
                    </b>{' '}
                    <span className="tag">{m.status}</span>
                    <div className="small">
                      {m.date || 'TBA'} {m.time || ''}
                    </div>
                    <div className="small">
                      A: {m.score.teamA.runs}/{m.score.teamA.wickets} in{' '}
                      {m.score.teamA.overs} overs | B: {m.score.teamB.runs}/
                      {m.score.teamB.wickets} in {m.score.teamB.overs} overs
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === 'points' && (
          <div className="card">
            <h2>Points Table</h2>
            <div className="form-row">
              <select
                value={tournamentId}
                onChange={(e) => setTournamentId(e.target.value)}
              >
                <option value="">Select Tournament</option>
                {tournaments.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <button className="btn" onClick={loadPoints}>
                Load
              </button>
            </div>
            {points.length > 0 && (
              <table className="table">
                <thead>
                  <tr>
                    <th>Team</th>
                    <th>P</th>
                    <th>W</th>
                    <th>L</th>
                    <th>T</th>
                    <th>Pts</th>
                    <th>NRR</th>
                  </tr>
                </thead>
                <tbody>
                  {points.map((p) => (
                    <tr key={p.teamId}>
                      <td>{p.teamName}</td>
                      <td>{p.played}</td>
                      <td>{p.wins}</td>
                      <td>{p.losses}</td>
                      <td>{p.ties}</td>
                      <td>{p.points}</td>
                      <td>{p.nrr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
        {tab === 'gallery' && <Gallery />}
      </main>
      <footer className="footer">
        Developed by <b>Himank</b>
      </footer>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);

  if (!user) {
    return (
      <div className="app">
        <Login onLogin={setUser} />
      </div>
    );
  }

  if (user.role === 'admin') {
    return (
      <div className="app">
        <AdminDashboard onLogout={() => setUser(null)} />
      </div>
    );
  }

  return (
    <div className="app">
      <UserPanel onLogout={() => setUser(null)} />
    </div>
  );
}

export default App;
