import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, RotateCcw, Download, Save } from "lucide-react";

export default function App() {
  const [players, setPlayers] = useState([]);
  const [topics, setTopics] = useState([
    { name: "Passe Certo", type: "positive" },
    { name: "Passe Errado", type: "negative" },
  ]);
  const [history, setHistory] = useState([]);
  const [matchName, setMatchName] = useState("Partida Atual");
  const [newPlayer, setNewPlayer] = useState("");
  const [newPosition, setNewPosition] = useState("Meia");
  const [newTopic, setNewTopic] = useState("");
  const [newTopicType, setNewTopicType] = useState("positive");
  const [compareA, setCompareA] = useState("");
  const [compareB, setCompareB] = useState("");
  const [positionFilter, setPositionFilter] = useState("Todas");

  useEffect(() => {
    const saved = localStorage.getItem("eliteStatsAppV2");
    if (saved) {
      const parsed = JSON.parse(saved);
      setPlayers(parsed.players || []);
      setTopics(parsed.topics || []);
      setHistory(parsed.history || []);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "eliteStatsAppV2",
      JSON.stringify({ players, topics, history })
    );
  }, [players, topics, history]);

  const initializeStats = () => {
    const stats = {};
    topics.forEach((t) => (stats[t.name] = 0));
    return stats;
  };

  const addPlayer = () => {
    if (!newPlayer.trim()) return;
    setPlayers([
      ...players,
      { name: newPlayer, position: newPosition, stats: initializeStats() },
    ]);
    setNewPlayer("");
  };

  const addTopic = () => {
    if (!newTopic.trim()) return;
    const updatedTopics = [...topics, { name: newTopic, type: newTopicType }];
    const updatedPlayers = players.map((p) => ({
      ...p,
      stats: { ...p.stats, [newTopic]: 0 },
    }));
    setTopics(updatedTopics);
    setPlayers(updatedPlayers);
    setNewTopic("");
  };

  const changeStat = (pIndex, topicName, amount) => {
    setPlayers((prev) => {
      const updated = [...prev];
      const current = updated[pIndex].stats[topicName] || 0;
      updated[pIndex].stats[topicName] = Math.max(0, current + amount);
      return updated;
    });
  };

  const calculateScore = (player) => {
    let score = 0;
    topics.forEach((t) => {
      const value = player.stats[t.name] || 0;
      score += t.type === "positive" ? value : -value;
    });
    return score;
  };

  const filteredPlayers =
    positionFilter === "Todas"
      ? players
      : players.filter((p) => p.position === positionFilter);

  const playerA = players.find((p) => p.name === compareA);
  const playerB = players.find((p) => p.name === compareB);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">Elite Match Analyzer Pro</h1>

      <div className="flex gap-3 flex-wrap">
        <Input value={matchName} onChange={(e) => setMatchName(e.target.value)} />
        <select
          value={positionFilter}
          onChange={(e) => setPositionFilter(e.target.value)}
          className="border rounded px-2"
        >
          <option>Todas</option>
          {[...new Set(players.map((p) => p.position))].map((pos, i) => (
            <option key={i}>{pos}</option>
          ))}
        </select>
      </div>

      <Card className="p-4 rounded-2xl shadow">
        <CardContent className="flex gap-2">
          <Input
            placeholder="Novo jogador"
            value={newPlayer}
            onChange={(e) => setNewPlayer(e.target.value)}
          />
          <Input
            placeholder="Posição"
            value={newPosition}
            onChange={(e) => setNewPosition(e.target.value)}
          />
          <Button onClick={addPlayer}><Plus /></Button>
        </CardContent>
      </Card>

      <Card className="p-4 rounded-2xl shadow">
        <CardContent className="flex gap-2">
          <Input
            placeholder="Novo tópico"
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
          />
          <select
            value={newTopicType}
            onChange={(e) => setNewTopicType(e.target.value)}
            className="border rounded px-2"
          >
            <option value="positive">Positivo</option>
            <option value="negative">Negativo</option>
          </select>
          <Button onClick={addTopic}><Plus /></Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {filteredPlayers.map((player, pIndex) => (
          <Card key={pIndex} className="p-4 rounded-2xl shadow">
            <CardContent className="space-y-4">
              <div className="font-semibold text-lg">
                {player.name} ({player.position})
              </div>
              {topics.map((t, i) => (
                <div key={i} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                  <span>{t.name}</span>
                  <div className="flex items-center gap-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => changeStat(players.indexOf(player), t.name, -1)}
                    >-</Button>
                    <button
                      onClick={() => changeStat(players.indexOf(player), t.name, 1)}
                      className="text-xl font-bold w-12 text-center"
                    >
                      {player.stats[t.name] || 0}
                    </button>
                  </div>
                </div>
              ))}
              <div className="text-sm text-gray-600">
                Score Inteligente: {calculateScore(player)}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="p-4 rounded-2xl shadow">
        <CardContent className="space-y-4">
          <h2 className="font-bold">Comparação de Jogadores</h2>
          <div className="flex gap-2">
            <select
              value={compareA}
              onChange={(e) => setCompareA(e.target.value)}
              className="border rounded px-2"
            >
              <option value="">Jogador A</option>
              {players.map((p, i) => (
                <option key={i}>{p.name}</option>
              ))}
            </select>
            <select
              value={compareB}
              onChange={(e) => setCompareB(e.target.value)}
              className="border rounded px-2"
            >
              <option value="">Jogador B</option>
              {players.map((p, i) => (
                <option key={i}>{p.name}</option>
              ))}
            </select>
          </div>

          {playerA && playerB && (
            <div className="bg-gray-50 p-4 rounded-xl space-y-2 text-sm">
              <div className="font-semibold">
                {playerA.name} ({playerA.position}) vs {playerB.name} ({playerB.position})
              </div>
              {topics.map((t, i) => {
                const diff =
                  (playerA.stats[t.name] || 0) -
                  (playerB.stats[t.name] || 0);
                return (
                  <div key={i} className="flex justify-between">
                    <span>{t.name}</span>
                    <span>{diff > 0 ? `+${diff}` : diff}</span>
                  </div>
                );
              })}
              <div className="flex justify-between font-semibold">
                <span>Score Final</span>
                <span>
                  {calculateScore(playerA) - calculateScore(playerB)}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
