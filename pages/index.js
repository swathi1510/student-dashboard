// pages/index.js
import { useEffect, useState } from "react";
import Head from "next/head";
import { Bar, Scatter, Radar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  Tooltip,
  Legend
);

export default function Home() {
  const [students, setStudents] = useState([]);
  const [featureImportances, setFeatureImportances] = useState({});
  const [clusterProfiles, setClusterProfiles] = useState({});
  const [features, setFeatures] = useState([]);
  const [sortKey, setSortKey] = useState("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [filters, setFilters] = useState({ search: "", cluster: "All" });
  const [prediction, setPrediction] = useState({
    comprehension: 50,
    attention: 50,
    focus: 50,
    retention: 50,
    engagement_time: 50,
  });
  const [predictedScore, setPredictedScore] = useState(0);

  useEffect(() => {
    async function fetchData() {
      const studentsRes = await fetch("/public_data/students.json");
      setStudents(await studentsRes.json());

      const fiRes = await fetch("/public_data/feature_importances.json");
      setFeatureImportances(await fiRes.json());

      const cpRes = await fetch("/public_data/cluster_profiles.json");
      setClusterProfiles(await cpRes.json());

      setFeatures(["comprehension", "attention", "focus", "retention", "engagement_time"]);
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (Object.keys(featureImportances).length === 0) return;
    // Simple linear prediction using feature importances as weights
    const score = features.reduce(
      (sum, f) => sum + (featureImportances[f] || 0.2) * prediction[f],
      0
    );
    setPredictedScore(score.toFixed(2));
  }, [prediction, featureImportances]);

  if (!students.length) return <p style={{ textAlign: "center" }}>Loading...</p>;

  const avgScore = (students.reduce((sum, s) => sum + s.assessment_score, 0) / students.length).toFixed(2);

  // Filter and sort students
  let filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(filters.search.toLowerCase()) &&
      (filters.cluster === "All" || s.cluster === parseInt(filters.cluster))
  );
  filteredStudents.sort((a, b) =>
    sortAsc ? (a[sortKey] > b[sortKey] ? 1 : -1) : a[sortKey] > b[sortKey] ? -1 : 1
  );

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <Head>
        <title>Student Performance Dashboard</title>
      </Head>

      <h1 style={{ textAlign: "center", color: "#2c3e50" }}>Student Performance Dashboard</h1>

      {/* Overview Stats */}
      <div style={{ display: "flex", justifyContent: "space-around", flexWrap: "wrap", gap: "10px", margin: "20px 0" }}>
        <div style={{ background: "#f1f1f1", padding: "10px 20px", borderRadius: "8px" }}>
          <strong>Total Students:</strong> {students.length}
        </div>
        <div style={{ background: "#f1f1f1", padding: "10px 20px", borderRadius: "8px" }}>
          <strong>Average Score:</strong> {avgScore}
        </div>
        <div style={{ background: "#f1f1f1", padding: "10px 20px", borderRadius: "8px" }}>
          <strong>Top Predictor:</strong> {Object.keys(featureImportances)[0]}
        </div>
      </div>

      {/* Bar Chart */}
      <h2>Average Skill Levels</h2>
      <div style={{ maxWidth: "90%", margin: "auto" }}>
        <Bar
          data={{
            labels: features,
            datasets: [
              {
                label: "Average Score",
                data: features.map((f) => students.reduce((sum, s) => sum + s[f], 0) / students.length),
                backgroundColor: "#36A2EB",
              },
            ],
          }}
          options={{ responsive: true, plugins: { legend: { position: "top" } } }}
        />
      </div>

      {/* Scatter Plot */}
      <h2>Attention vs Assessment Score by Cluster</h2>
      <div style={{ maxWidth: "90%", margin: "auto" }}>
        <Scatter
          data={{
            datasets: Object.keys(clusterProfiles).map((cl, i) => ({
              label: `Cluster ${cl}`,
              data: students
                .filter((s) => s.cluster === parseInt(cl))
                .map((s) => ({ x: s.attention, y: s.assessment_score })),
              backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0"][i % 4],
            })),
          }}
          options={{
            responsive: true,
            plugins: { legend: { position: "top" } },
            scales: {
              x: { title: { display: true, text: "Attention" } },
              y: { title: { display: true, text: "Assessment Score" } },
            },
          }}
        />
      </div>

      {/* Radar Charts */}
      <h2>Cluster Radar Profiles</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        {Object.keys(clusterProfiles).map((cl) => {
          const clusterData = clusterProfiles[cl];
          return (
            <div key={cl} style={{ width: "300px" }}>
              <h4 style={{ textAlign: "center" }}>Cluster {cl}</h4>
              <Radar
                data={{
                  labels: features,
                  datasets: [
                    {
                      label: `Cluster ${cl}`,
                      data: features.map((f) => clusterData[f]),
                      backgroundColor: "rgba(54, 162, 235, 0.2)",
                      borderColor: "rgba(54, 162, 235, 1)",
                      borderWidth: 1,
                    },
                  ],
                }}
              />
            </div>
          );
        })}
      </div>

      {/* ML Prediction Panel */}
      <h2>Predict Assessment Score</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        {features.map((f) => (
          <div key={f}>
            <label>{f.charAt(0).toUpperCase() + f.slice(1)}: {prediction[f]}</label>
            <input
              type="range"
              min="0"
              max="100"
              value={prediction[f]}
              onChange={(e) => setPrediction({ ...prediction, [f]: parseInt(e.target.value) })}
            />
          </div>
        ))}
      </div>
      <p><strong>Predicted Assessment Score:</strong> {predictedScore}</p>

      {/* Student Table */}
      <h2>Student Table</h2>
      <div style={{ marginBottom: "10px" }}>
        <input
          type="text"
          placeholder="Search by name..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          style={{ padding: "5px", width: "200px", marginRight: "10px" }}
        />
        <select
          value={filters.cluster}
          onChange={(e) => setFilters({ ...filters, cluster: e.target.value })}
          style={{ padding: "5px" }}
        >
          <option value="All">All Clusters</option>
          {Object.keys(clusterProfiles).map((cl) => (
            <option key={cl} value={cl}>
              Cluster {cl}
            </option>
          ))}
        </select>
      </div>
      <div style={{ maxHeight: "300px", overflowY: "scroll", border: "1px solid #ddd" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ background: "#f1f1f1", position: "sticky", top: 0 }}>
            <tr>
              {["ID", "Name", "Class", ...features, "Score", "Cluster"].map((col) => (
                <th
                  key={col}
                  style={{ padding: "8px", cursor: "pointer" }}
                  onClick={() => {
                    const key = col.toLowerCase().replace(" ", "_");
                    setSortKey(key);
                    setSortAsc(sortKey === key ? !sortAsc : true);
                  }}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((s) => (
              <tr key={s.student_id} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={{ padding: "5px" }}>{s.student_id}</td>
                <td style={{ padding: "5px" }}>{s.name}</td>
                <td style={{ padding: "5px" }}>{s.class}</td>
                {features.map((f) => (
                  <td key={f} style={{ padding: "5px" }}>{s[f]}</td>
                ))}
                <td style={{ padding: "5px" }}>{s.assessment_score}</td>
                <td style={{ padding: "5px" }}>{s.cluster}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Insights */}
      <h2>Insights</h2>
      <ul>
        {Object.keys(clusterProfiles).map((cl) => (
          <li key={cl}>
            Cluster {cl}: Top skill -{" "}
            {Object.keys(clusterProfiles[cl]).reduce((a, b) =>
              clusterProfiles[cl][a] > clusterProfiles[cl][b] ? a : b
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
