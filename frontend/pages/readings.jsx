import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { coverage } from "../../shared/reading";
import { api } from "../api";

export default function Readings() {
    const [readings, setReadings] = useState(null);
    const [known, setKnown] = useState(new Set());
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState("newest");
    const [error, setError] = useState("");
    const [deleting, setDeleting] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        async function load() {
            try {
                const results = await api("/readings", { signal });
                const words = await api("/vocabulary", { signal });
                setKnown(
                    new Set(
                        words
                            .filter((word) => word.known)
                            .map((word) => word.id),
                    ),
                );
                setReadings(results);
            } catch (problem) {
                if (!signal.aborted) setError(problem.message);
            }
        }
        load();
        return () => controller.abort();
    }, []);

    async function remove(reading) {
        if (!window.confirm(`Delete “${reading.title}” from My Readings?`))
            return;
        setDeleting(reading._id);
        setError("");
        try {
            await api("/readings/" + reading._id, { method: "DELETE" });
            setReadings((current) =>
                current.filter((item) => item._id !== reading._id),
            );
        } catch (problem) {
            setError(problem.message);
        } finally {
            setDeleting("");
        }
    }

    async function update(reading, changes) {
        setDeleting(reading._id);
        setError("");
        try {
            await api("/readings/" + reading._id, {
                method: "PATCH",
                body: changes,
            });
            setReadings((current) =>
                current.map((item) =>
                    item._id === reading._id ? { ...item, ...changes } : item,
                ),
            );
        } catch (problem) {
            setError(problem.message);
        } finally {
            setDeleting("");
        }
    }

    const visible = (readings ?? []).filter(({ title }) =>
        title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
    );
    if (sort === "title")
        visible.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "oldest") visible.reverse();
    if (sort === "favorites")
        visible.sort(
            (a, b) => Number(Boolean(b.favorite)) - Number(Boolean(a.favorite)),
        );

    return (
        <main className="container page-main stack readings-page">
            <header className="page-heading">
                <h1>My Readings</h1>
                <p>Find and organize your readings.</p>
            </header>
            <section className="card library-panel prototype-table">
                {error && (
                    <p className="notice" role="alert">
                        {error}
                    </p>
                )}
                {!readings && !error && <p role="status">Loading readings…</p>}
                {readings?.length > 0 && (
                    <div className="toolbar">
                        <input
                            type="search"
                            aria-label="Search readings by title"
                            placeholder="Search readings"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                        />
                        <select
                            aria-label="Sort readings"
                            value={sort}
                            onChange={(event) => setSort(event.target.value)}
                        >
                            <option value="newest">Newest first</option>
                            <option value="favorites">Favorites first</option>
                            <option value="oldest">Oldest first</option>
                            <option value="title">Title</option>
                        </select>
                        <Link className="button primary" to="/analyze">
                            + Add
                        </Link>
                    </div>
                )}
                {readings?.length === 0 && (
                    <div className="empty">
                        <p>No saved readings yet.</p>
                        <Link className="button primary" to="/analyze">
                            Analyze a reading
                        </Link>
                    </div>
                )}
                {readings?.length > 0 && !visible.length && (
                    <p>No titles match your search.</p>
                )}
                {visible.length > 0 && (
                    <div className="table-scroll">
                        <table>
                            <thead>
                                <tr>
                                    {[
                                        "Reading",
                                        "Date Added",
                                        "Status",
                                        "Favorite",
                                        "Actions",
                                    ].map((heading) => (
                                        <th key={heading} scope="col">
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {visible.map((reading) => {
                                    const { percent, total } = coverage(
                                        reading.vocabulary,
                                        known,
                                    );
                                    return (
                                        <tr key={reading._id}>
                                            <th scope="row">
                                                <Link
                                                    to={
                                                        "/readings/" +
                                                        reading._id
                                                    }
                                                >
                                                    {reading.title}
                                                </Link>
                                                {total > 0 && (
                                                    <small className="reading-coverage">
                                                        {percent}% coverage
                                                    </small>
                                                )}
                                            </th>
                                            <td>
                                                <time
                                                    dateTime={reading.createdAt}
                                                >
                                                    {new Date(
                                                        reading.createdAt,
                                                    ).toLocaleDateString()}
                                                </time>
                                            </td>
                                            <td>
                                                <select
                                                    aria-label={`Status for ${reading.title}`}
                                                    value={
                                                        reading.status ??
                                                        "unread"
                                                    }
                                                    disabled={Boolean(deleting)}
                                                    onChange={(event) =>
                                                        update(reading, {
                                                            status: event.target
                                                                .value,
                                                        })
                                                    }
                                                >
                                                    <option value="unread">
                                                        Unread
                                                    </option>
                                                    <option value="reading">
                                                        In Progress
                                                    </option>
                                                    <option value="finished">
                                                        Complete
                                                    </option>
                                                </select>
                                            </td>
                                            <td className="favorite-cell">
                                                <button
                                                    type="button"
                                                    className="text-action favorite-button"
                                                    aria-label={`${reading.favorite ? "Unfavorite" : "Favorite"} ${reading.title}`}
                                                    aria-pressed={Boolean(
                                                        reading.favorite,
                                                    )}
                                                    disabled={Boolean(deleting)}
                                                    onClick={() =>
                                                        update(reading, {
                                                            favorite:
                                                                !reading.favorite,
                                                        })
                                                    }
                                                >
                                                    {reading.favorite
                                                        ? "★"
                                                        : "☆"}
                                                </button>
                                            </td>
                                            <td>
                                                <div className="actions">
                                                    <Link
                                                        className="text-action"
                                                        to={
                                                            "/readings/" +
                                                            reading._id
                                                        }
                                                    >
                                                        Open
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        className="text-action"
                                                        disabled={Boolean(
                                                            deleting,
                                                        )}
                                                        aria-label={`Delete ${reading.title}`}
                                                        onClick={() =>
                                                            remove(reading)
                                                        }
                                                    >
                                                        {deleting ===
                                                        reading._id
                                                            ? "Deleting…"
                                                            : "Delete"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}
