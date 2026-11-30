
import { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';

function WorkoutHistory({ refreshKey, onEdit, onDelete }) {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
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
          data.workouts.map(async (workout) => {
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

        setWorkouts(workoutDetails);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadWorkouts();
  }, [refreshKey]);

  async function deleteWorkout(workoutId) {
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
        previous.filter(workout => workout.workout_id !== workoutId)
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

          <strong className={
            getChangeClass(comparison.volume_change_lb)
          }>
            {formatChange(comparison.volume_change_lb)} lbs

            {comparison.percentage_change != null &&
              ` (${formatChange(comparison.percentage_change)}%)`}
          </strong>
        </div>
      </div>
    );
  }

  return (
    <section className="workout-history">
      <h2>Workout History</h2>

      {loading && <p>Loading workouts...</p>}

      {error && (
        <p className="error" role="alert">{error}</p>
      )}

      {!loading && !error && workouts.length === 0 && (
        <p>No workouts logged yet.</p>
      )}

      {!loading && workouts.map(workout => (
        <article
          className="workout-card"
          key={workout.workout_id}
        >
          <h3>{formatDate(workout.workout_date)}</h3>

          {workout.notes && (
            <p className="workout-notes">{workout.notes}</p>
          )}

          {workout.volume.exercises.map(exercise => {
            const comparison =
              workout.comparison?.exercise_comparisons?.find(
                item => item.exercise_id === exercise.exercise_id
              );

            const record = workout.records?.find(
              item => item.exercise_id === exercise.exercise_id
            );

            return (
              <div
                className="workout-exercise"
                key={exercise.exercise_id}
              >
                <div className="exercise-heading">
                  <h4>{exercise.exercise_name}</h4>

                  <span className="exercise-volume">
                    {formatWeight(exercise.volume_lb)} lbs
                  </span>
                </div>

                <table className="workout-table">
                  <thead>
                    <tr>
                      <th>Set</th>
                      <th>Reps</th>
                      <th>Weight</th>
                    </tr>
                  </thead>

                  <tbody>
                    {workout.sets
                      .filter(set =>
                        set.exercise_id === exercise.exercise_id
                      )
                      .map(set => (
                        <tr key={set.set_id}>
                          <td>{set.set_number}</td>
                          <td>{set.repetitions}</td>
                          <td>
                            {formatWeight(set.weight_lb)} lbs
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>

                <div className="exercise-performance">
                  {renderComparison(comparison)}

                  {record?.is_new_pr && (
                    <div className="personal-record">
                      <strong>
                        🏆 {record.previous_record_lb == null
                          ? 'First personal record'
                          : 'New personal record'}:
                        {' '}
                        {formatWeight(record.weight_lb)} lbs
                      </strong>

                      {record.previous_record_lb != null && (
                        <p>
                          Previous record:
                          {' '}
                          {formatWeight(record.previous_record_lb)}
                          {' '}lbs
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          <div className="workout-total">
            <p>Total Workout Volume</p>

            <strong>
              {formatWeight(workout.volume.total_volume_lb)} lbs
            </strong>
          </div>

          <div className="workout-comparison">
            <h4>Previous Matching Workout Comparison</h4>
            {renderComparison(workout.comparison)}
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
              onClick={() => deleteWorkout(workout.workout_id)}
            >
              {deletingId === workout.workout_id
                ? 'Deleting...'
                : 'Delete Workout'}
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}

export default WorkoutHistory;
