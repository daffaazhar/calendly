import axios from "axios";

const API_URL = "http://localhost:3000/api/booking";

async function runRaceTest() {
  const payload = {
    organizerSlug: "daffa-azhar",
    startTime: "2025-11-28T02:00:00.000Z",
    endTime: "2025-11-28T02:30:00.000Z",
    name: "Load Test User",
    email: "load@test.com",
  };

  const CONCURRENCY = 20;

  const promises = Array.from({ length: CONCURRENCY }).map((_, i) =>
    axios
      .post(API_URL, payload)
      .then((res) => ({
        ok: true,
        status: res.status,
        data: res.data,
        index: i,
      }))
      .catch((err) => ({
        ok: false,
        status: err.response?.status,
        data: err.response?.data,
        index: i,
      }))
  );

  const results = await Promise.all(promises);

  const success = results.filter((r) => r.ok);
  const failures = results.filter((r) => !r.ok);

  console.log("Total:", results.length);
  console.log("Success:", success.length);
  console.log("Failures:", failures.length);
  console.log(
    "Failure statuses:",
    failures.map((f) => f.status)
  );

  console.log(
    "Success responses indices:",
    success.map((s) => s.index)
  );
  console.log(
    "Failure responses indices:",
    failures.map((f) => f.index)
  );
}

runRaceTest().catch(console.error);
