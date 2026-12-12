import { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';

const WORKOUTS_PER_PAGE = 5;

function WorkoutHistory({
  refreshKey,
  exercises = [],
  onEdit,
  onDelete
}) {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [retryKey, setRetryKey] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedExercise, setSelectedExercise] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [filterError, setFilterError] = useState('');

  const [appliedFilters, setAppliedFilters] = useState({
    exerciseId: '',
    fromDate: '',
    toDate: ''
  });

  useEffect(() => {
    let active = true;

    async function loadWorkouts() {
      setLoading(true);
      setError('');

      try {
        const response = await apiRequest('/api/workouts');
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to load workouts');
        }

        const workoutDetails = await Promise.all(
          data.workouts.map(async workout => {
            const id = workout.workout_id;

            const [
              detailsResponse,
              volumeResponse,
              compareResponse,
              prsResponse
            ] = await Promise.all([
              apiRequest(`/api/workouts/${id}`),
              apiRequest(`/api/workouts/${id}/volume`),
              apiRequest(`/api/workouts/${id}/compare`),
              apiRequest(`/api/workouts/${id}/prs`)
            ]);

            const details = await detailsResponse.json();
            const volume = await volumeResponse.json();
            const comparison = await compareResponse.json();
            const prs = await prsResponse.json();

            if (
              !detailsResponse.ok ||
              !volumeResponse.ok ||
              !compareResponse.ok ||
              !prsResponse.ok
            ) {
              throw new Error('Failed to load workout details');
            }

            return {
              ...details.workout,
              volume,
              comparison: comparison.comparison,
              records: prs.records
            };
          })
        );

        if (active) {
          setWorkouts(workoutDetails);
        }
      } catch (error) {
        if (active) {
          setError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadWorkouts();

    return () => {
      active = false;
    };
  }, [refreshKey, retryKey]);

  function applyFilters(event) {
    event.preventDefault();
    setFilterError('');

    if (fromDate && toDate && fromDate > toDate) {
      setFilterError('From Date cannot be later than To Date.');
      return;
    }

    setAppliedFilters({
      exerciseId: selectedExercise,
      fromDate,
      toDate
    });

    setCurrentPage(1);
    setExpandedId(null);
  }

  function clearFilters() {
    setSelectedExercise('');
    setFromDate('');
    setToDate('');
    setFilterError('');
    setExpandedId(null);
    setCurrentPage(1);

    setAppliedFilters({
      exerciseId: '',
      fromDate: '',
      toDate: ''
    });
  }

  const filteredWorkouts = workouts
    .filter(workout => {
      const workoutDate = workout.workout_date.slice(0, 10);

      const matchesExercise =
        !appliedFilters.exerciseId ||
        workout.sets.some(set =>
          String(set.exercise_id) ===
          String(appliedFilters.exerciseId)
        );

      const matchesFromDate =
        !appliedFilters.fromDate ||
        workoutDate >= appliedFilters.fromDate;

      const matchesToDate =
        !appliedFilters.toDate ||
        workoutDate <= appliedFilters.toDate;

      return (
        matchesExercise &&
        matchesFromDate &&
        matchesToDate
      );
    })
    .sort((first, second) => {
      const dateComparison =
        second.workout_date.slice(0, 10).localeCompare(
          first.workout_date.slice(0, 10)
        );

      return dateComparison ||
        Number(second.workout_id) - Number(first.workout_id);
    });

  const totalResults = filteredWorkouts.length;

  const totalPages = Math.max(
    1,
    Math.ceil(totalResults / WORKOUTS_PER_PAGE)
  );

  const activePage = Math.min(currentPage, totalPages);

  const startIndex =
    (activePage - 1) * WORKOUTS_PER_PAGE;

  const endIndex = Math.min(
    startIndex + WORKOUTS_PER_PAGE,
    totalResults
  );

  const paginatedWorkouts = filteredWorkouts.slice(
    startIndex,
    endIndex
  );

  const firstPageButton = Math.max(
    1,
    Math.min(activePage - 2, totalPages - 4)
  );

  const lastPageButton = Math.min(
    totalPages,
    firstPageButton + 4
  );

  const pageNumbers = Array.from(
    { length: lastPageButton - firstPageButton + 1 },
    (_, index) => firstPageButton + index
  );

  useEffect(() => {
    setCurrentPage(previous =>
      Math.min(previous, totalPages)
    );
  }, [totalPages]);

  function changePage(page) {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);
    setExpandedId(null);

    document
      .getElementById('workout-history-results')
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
  }

  function toggleDetails(workoutId) {
    setExpandedId(previous =>
      previous === workoutId ? null : workoutId
    );
  }

  async function deleteWorkout(workoutId) {
    if (deletingId !== null) return;

    const confirmed = window.confirm(
      'Are you sure you want to delete this workout? This cannot be undone.'
    );

    if (!confirmed) return;

    setDeletingId(workoutId);
    setError('');

    try {
      const response = await apiRequest(
        `/api/workouts/${workoutId}`,
        { method: 'DELETE' }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete workout');
      }

      setWorkouts(previous =>
        previous.filter(
          workout => workout.workout_id !== workoutId
        )
      );

      setExpandedId(previous =>
        previous === workoutId ? null : previous
      );

      onDelete?.(workoutId);
    } catch (error) {
      setError(error.message);
    } finally {
      setDeletingId(null);
    }
  }

  function formatDate(date) {
    return new Date(`${date.slice(0, 10)}T00:00:00`)
      .toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
  }

  function formatWeight(weight) {
    return Number(weight).toLocaleString('en-US', {
      maximumFractionDigits: 2
    });
  }

  function formatChange(value) {
    const number = Number(value);

    return `${number > 0 ? '+' : ''}${formatWeight(number)}`;
  }

  function getChangeClass(value) {
    if (Number(value) > 0) return 'positive-change';
    if (Number(value) < 0) return 'negative-change';

    return 'neutral-change';
  }

  function renderComparison(comparison) {
    if (
      !comparison ||
      comparison.previous_volume_lb == null
    ) {
      return (
        <p className="neutral-change">
          No previous matching session available.
        </p>
      );
    }

    return (
      <div className="volume-comparison">
        <div className="comparison-row">
          <span>Current volume</span>

          <strong>
            {formatWeight(comparison.current_volume_lb)} lbs
          </strong>
        </div>

        <div className="comparison-row">
          <span>Previous volume</span>

          <strong>
            {formatWeight(comparison.previous_volume_lb)} lbs
          </strong>
        </div>

        <div className="comparison-row">
          <span>Volume change</span>

          <strong
            className={
              getChangeClass(comparison.volume_change_lb)
            }
          >
            {formatChange(comparison.volume_change_lb)} lbs

            {comparison.percentage_change != null &&
              ` (${formatChange(comparison.percentage_change)}%)`}
          </strong>
        </div>
      </div>
    );
  }

  function renderPersonalRecord(record) {
    if (!record) return null;

    const firstRecord = record.previous_record_lb == null;

    return (
      <div className="workout-record-summary">
        <div className="comparison-row">
          <span>Highest weight this session</span>

          <strong>
            {formatWeight(record.weight_lb)} lbs
          </strong>
        </div>

        {!firstRecord && (
          <div className="comparison-row">
            <span>Previous personal record</span>

            <strong>
              {formatWeight(record.previous_record_lb)} lbs
            </strong>
          </div>
        )}

        {firstRecord && (
          <div className="personal-record">
            <strong>
              First personal record:
              {' '}
              {formatWeight(record.weight_lb)} lbs
            </strong>
          </div>
        )}

        {!firstRecord && record.is_new_pr && (
          <div className="personal-record">
            <strong>
              🏆 New personal record:
              {' '}
              {formatWeight(record.weight_lb)} lbs
            </strong>
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="workout-history">
      <h2>Workout History</h2>

      <div className="workout-filter-card">
        <h3>Filter Workouts</h3>

        <form
          className="workout-filter-form"
          onSubmit={applyFilters}
        >
          <div className="workout-filter-field">
            <label htmlFor="history-exercise">
              Exercise
            </label>

            <select
              id="history-exercise"
              value={selectedExercise}
              onChange={event =>
                setSelectedExercise(event.target.value)
              }
            >
              <option value="">All Exercises</option>

              {exercises.map(exercise => (
                <option
                  key={exercise.exercise_id}
                  value={exercise.exercise_id}
                >
                  {exercise.name}
                </option>
              ))}
            </select>
          </div>

          <div className="workout-filter-dates">
            <div className="workout-filter-field">
              <label htmlFor="history-from-date">
                From Date
              </label>

              <input
                id="history-from-date"
                type="date"
                value={fromDate}
                aria-invalid={Boolean(filterError)}
                aria-describedby={
                  filterError ? 'history-filter-error' : undefined
                }
                onChange={event => {
                  setFromDate(event.target.value);
                  setFilterError('');
                }}
              />
            </div>

            <div className="workout-filter-field">
              <label htmlFor="history-to-date">
                To Date
              </label>

              <input
                id="history-to-date"
                type="date"
                value={toDate}
                aria-invalid={Boolean(filterError)}
                aria-describedby={
                  filterError ? 'history-filter-error' : undefined
                }
                onChange={event => {
                  setToDate(event.target.value);
                  setFilterError('');
                }}
              />
            </div>
          </div>

          {filterError && (
            <p
              id="history-filter-error"
              className="workout-filter-error"
              role="alert"
            >
              {filterError}
            </p>
          )}

          <div className="workout-filter-actions">
            <button
              type="submit"
              disabled={loading || deletingId !== null}
            >
              Search
            </button>

            <button
              type="button"
              className="clear-filters-button"
              disabled={loading || deletingId !== null}
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>
        </form>
      </div>

      {loading && (
        <p role="status">Loading workouts...</p>
      )}

      {error && (
        <div className="workout-history-error">
          <p className="error" role="alert">
            {error}
          </p>

          <button
            type="button"
            onClick={() =>
              setRetryKey(previous => previous + 1)
            }
            disabled={loading || deletingId !== null}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <p
          id="workout-history-results"
          className="workout-results-count"
          role="status"
        >
          {totalResults === 0
            ? 'Showing 0 of 0 workouts'
            : totalResults === 1
              ? 'Showing 1 of 1 workout'
              : `Showing ${startIndex + 1}–${endIndex} of ${totalResults} workouts`}
        </p>
      )}

      {!loading && !error && workouts.length === 0 && (
        <div className="workout-card">
          <p>No workouts logged yet.</p>
          <p>Your completed workouts will appear here.</p>
        </div>
      )}

      {!loading &&
        !error &&
        workouts.length > 0 &&
        totalResults === 0 && (
          <div className="workout-card">
            <h3>No matching workouts</h3>

            <p>
              Try selecting another exercise or changing
              your date range.
            </p>

            <button
              type="button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>
        )}

      {!loading && paginatedWorkouts.map(workout => {
        const isExpanded =
          expandedId === workout.workout_id;

        const exerciseNames = workout.volume.exercises
          .map(exercise => exercise.exercise_name)
          .join(' · ');

        return (
          <article
            className="workout-card workout-summary-card"
            key={workout.workout_id}
          >
            <div className="workout-summary-heading">
              <h3>{formatDate(workout.workout_date)}</h3>

              <p className="workout-summary-exercises">
                {exerciseNames}
              </p>
            </div>

            <div className="workout-summary-stats">
              <div className="workout-summary-stat">
                <span>Exercises</span>

                <strong>
                  {workout.volume.exercises.length}
                </strong>
              </div>

              <div className="workout-summary-stat">
                <span>Sets</span>

                <strong>
                  {workout.sets.length}
                </strong>
              </div>

              <div className="workout-summary-stat">
                <span>Total Volume</span>

                <strong>
                  {formatWeight(workout.volume.total_volume_lb)}
                  {' '}lbs
                </strong>
              </div>
            </div>

            <div className="workout-actions">
              <button
                type="button"
                disabled={!onEdit || deletingId !== null}
                onClick={() => onEdit(workout)}
              >
                Edit Workout
              </button>

              <button
                type="button"
                className="delete-button"
                disabled={deletingId !== null}
                onClick={() =>
                  deleteWorkout(workout.workout_id)
                }
              >
                {deletingId === workout.workout_id
                  ? 'Deleting...'
                  : 'Delete Workout'}
              </button>
            </div>

            <button
              type="button"
              className="workout-details-button"
              aria-expanded={isExpanded}
              aria-controls={`workout-details-${workout.workout_id}`}
              disabled={deletingId !== null}
              onClick={() =>
                toggleDetails(workout.workout_id)
              }
            >
              <span>
                {isExpanded ? 'Hide Details' : 'View Details'}
              </span>

              <span aria-hidden="true">
                {isExpanded ? '▴' : '▾'}
              </span>
            </button>

            <div
              id={`workout-details-${workout.workout_id}`}
              className="workout-expanded-details"
              hidden={!isExpanded}
            >
              {isExpanded && (
                <>
                  {workout.notes && (
                    <div className="workout-detail-notes">
                      <h4>Workout Notes</h4>

                      <p className="workout-notes">
                        {workout.notes}
                      </p>
                    </div>
                  )}

                  {workout.volume.exercises.map(exercise => {
                    const comparison =
                      workout.comparison?.exercise_comparisons?.find(
                        item =>
                          String(item.exercise_id) ===
                          String(exercise.exercise_id)
                      );

                    const record = workout.records?.find(
                      item =>
                        String(item.exercise_id) ===
                        String(exercise.exercise_id)
                    );

                    return (
                      <div
                        className="workout-exercise"
                        key={exercise.exercise_id}
                      >
                        <div className="exercise-heading">
                          <h4>{exercise.exercise_name}</h4>

                          <span className="exercise-volume">
                            {formatWeight(exercise.volume_lb)}
                            {' '}lbs
                          </span>
                        </div>

                        <div className="workout-history-table-wrapper">
                          <table className="workout-table">
                            <thead>
                              <tr>
                                <th scope="col">Set</th>
                                <th scope="col">Weight (lbs)</th>
                                <th scope="col">Reps</th>
                              </tr>
                            </thead>

                            <tbody>
                              {workout.sets
                                .filter(set =>
                                  String(set.exercise_id) ===
                                  String(exercise.exercise_id)
                                )
                                .map(set => (
                                  <tr key={set.set_id}>
                                    <td>{set.set_number}</td>

                                    <td>
                                      {formatWeight(set.weight_lb)}
                                    </td>

                                    <td>{set.repetitions}</td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        </div>

                        <div className="exercise-performance">
                          <h4>Exercise Performance</h4>

                          {renderComparison(comparison)}

                          {renderPersonalRecord(record)}
                        </div>
                      </div>
                    );
                  })}

                  <div className="workout-total">
                    <p>Total Workout Volume</p>

                    <strong>
                      {formatWeight(workout.volume.total_volume_lb)}
                      {' '}lbs
                    </strong>
                  </div>

                  <div className="workout-comparison">
                    <h4>Previous Matching Workout Comparison</h4>

                    {renderComparison(workout.comparison)}
                  </div>
                </>
              )}
            </div>
          </article>
        );
      })}

      {!loading && !error && totalPages > 1 && (
        <nav
          className="workout-pagination"
          aria-label="Workout history pagination"
        >
          <p className="workout-page-indicator">
            Page {activePage} of {totalPages}
          </p>

          <div className="workout-pagination-buttons">
            <button
              type="button"
              disabled={
                activePage === 1 ||
                deletingId !== null
              }
              onClick={() => changePage(activePage - 1)}
            >
              Previous
            </button>

            {pageNumbers.map(page => (
              <button
                type="button"
                key={page}
                className={
                  page === activePage
                    ? 'pagination-number active'
                    : 'pagination-number'
                }
                aria-label={`Page ${page}`}
                aria-current={
                  page === activePage ? 'page' : undefined
                }
                disabled={deletingId !== null}
                onClick={() => changePage(page)}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={
                activePage === totalPages ||
                deletingId !== null
              }
              onClick={() => changePage(activePage + 1)}
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </section>
  );
}

export default WorkoutHistory;