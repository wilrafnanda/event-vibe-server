async function searchEvents({ search, category, page = 1, limit = 20 }) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search?.trim()) params.set("search", search.trim());
  if (category?.trim()) params.set("category", category.trim());

  const response = await fetch(
    `http://localhost:5000/api/events/public?${params}`,
    { method: "QUERY" }
  );

  if (!response.ok) {
    throw new Error(`Event search failed (${response.status})`);
  }

  return response.json(); // Includes data and pagination
}

// Example: search by name or category
const result = await searchEvents({ search: "music" });
console.log(result.data);