import { useEffect, useState } from "react";
import { Routes, Route, useNavigate, useParams } from "react-router-dom";
import { searchUsers, getUserById } from "./backend/userSearch";
import type { User } from "./types/user";
import "./App.css";

// formats API property names for display 

function formatLabel(value: string): string {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (char) => char.toUpperCase());
}

// displays user information and nested objects
 
function UserData({ data }: { data: unknown }) {
  if (data === null || data === undefined || data === "") {
    return <span>—</span>;
  }

  if (Array.isArray(data)) {
    return (
      <div className="nested-data">
        {data.map((item, index) => (
          <UserData key={index} data={item} />
        ))}
      </div>
    );
  }

  if (typeof data === "object") {
    const entries = Object.entries(
      data as Record<string, unknown>
    );

    // Display latitude and longitude horizontally.
    if ("lat" in data && "lng" in data) {
      return (
        <div className="coordinates">
          {entries.map(([key, value]) => (
            <div className="coordinate-item" key={key}>
              <span className="data-key">
                {formatLabel(key)}
              </span>

              <span className="data-value">
                <UserData data={value} />
              </span>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="data-list">
        {entries.map(([key, value]) => (
          <div className="data-row" key={key}>
            <span className="data-key">
              {formatLabel(key)}
            </span>

            <div className="data-value">
              <UserData data={value} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return <>{String(data)}</>;
}

// makes API requests only after the user enters a query.
function SearchPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const query = search.trim();

    if (!query) return;

    const controller = new AbortController();

    // debounce API requests
    const timer = window.setTimeout(async () => {
      try {
        const queryParts = query.toLowerCase().split(/\s+/);

        // Search API using the first entered name.
        const response = await searchUsers(
          queryParts[0],
          controller.signal
        );

        if (controller.signal.aborted) return;

        // only see relevance result at search
        const matchingUsers = response.users.filter((user) => {
          const firstName = user.firstName.toLowerCase();
          const lastName = user.lastName.toLowerCase();

          if (queryParts.length > 1) {
            return (
              firstName.startsWith(queryParts[0]) &&
              lastName.startsWith(queryParts[1])
            );
          }

          return (
            firstName.startsWith(query) ||
            lastName.startsWith(query)
          );
        });

        setUsers(matchingUsers);
        setError("");
      } catch (err) {
        if (
          err instanceof Error &&
          err.name !== "AbortError" &&
          !controller.signal.aborted
        ) {
          setError(err.message);
          setUsers([]);
        }
      }
    }, 500);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setUsers([]);
    setError("");
  };

  const handleSelectUser = (id: number) => {
    navigate(`/users/${id}`);
  };

  return (
    <main className="container">
      {/* Search input */}
      <div className="search-box">
        <input
          type="search"
          value={search}
          onChange={(event) =>
            handleSearch(event.target.value)
          }
          placeholder="Search first name or last name..."
          aria-label="Search users"
        />

        {search && (
          <button
            type="button"
            onClick={() => handleSearch("")}
          >
            Clear
          </button>
        )}
      </div>

      {/* Search error */}
      {error && <p className="error">{error}</p>}

      {/* Matching users */}
      {users.length > 0 && (
        <ul className="user-list">
          {users.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                className="user-card"
                onClick={() => handleSelectUser(user.id)}
              >
                {user.firstName} {user.lastName}
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* No matching users */}
      {search.trim() &&
        users.length === 0 &&
        !error && (
          <p className="status">No matching users found.</p>
        )}
    </main>
  );
}

// user details page and reads the user ID from the browser URL

function UserDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // validate the URL parameter during rendering
  const isValidId =
    id !== undefined &&
    Number.isInteger(Number(id)) &&
    Number(id) > 0;

  useEffect(() => {
    // invalid IDs are handled during rendering
    if (!isValidId || !id) return;

    const controller = new AbortController();

    const fetchUser = async () => {
      try {
        const userData = await getUserById(
          Number(id),
          controller.signal
        );

        if (!controller.signal.aborted) {
          setUser(userData);
        }
      } catch (err) {
        if (
          err instanceof Error &&
          err.name !== "AbortError" &&
          !controller.signal.aborted
        ) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchUser();

    return () => controller.abort();
  }, [id, isValidId]);

  // handle invalid URL parameters without setting state
  if (!isValidId) {
    return (
      <main className="container">
        <p className="error">Invalid user ID</p>
        <button onClick={() => navigate("/")}>
          Back to search
        </button>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="container">
        Loading user details...
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="container">
        <p className="error">{error || "User not found"}</p>
        <button onClick={() => navigate("/")}>
          Back to search
        </button>
      </main>
    );
  }

  return (
    <main className="container">
      <section className="details-section">
        <div className="details-header">
          <div>
            <h2>
              {user.firstName} {user.lastName}
            </h2>
            <p>Complete user information</p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/")}
          >
            Close
          </button>
        </div>

        <div className="user-details">
          <UserData data={user} />
        </div>
      </section>
    </main>
  );
}


// routes
function App() {
  return (
    <Routes>
      <Route path="/" element={<SearchPage />} />
      <Route path="/users/:id" element={<UserDetailsPage />} />
      <Route path="*" element={<SearchPage />} />
    </Routes>
  );
}

export default App;
