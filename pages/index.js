import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function Home() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetch("/students.json")
      .then((res) => res.json())
      .then((data) => setStudents(data));
  }, []);

  return (
    <div style={{ padding: "2rem" }}>
      <h1>📊 Student Performance Dashboard</h1>
      <BarChart width={600} height={300} data={students}>
        <CartesianGrid stroke="#ccc" />
        <XAxis dataKey="id" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="assessment_score" fill="#8884d8" />
      </BarChart>
    </div>
  );
}
