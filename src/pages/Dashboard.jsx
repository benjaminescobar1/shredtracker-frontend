import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api';
import WeightHistoryChart from '../components/WeightHistoryChart';
import ExerciseVolumeChart from '../components/ExerciseVolumeChart';

function Dashboard({ user }) {
  const [dashboard, setDashboard] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [selectedExercise, setSelectedExercise] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exerciseError, setExerciseError] = useState('');

  // Retrieve available exercises
  useEffect(() => {
    async function loadExercises() {
      try {
        const response = await apiRequest('/api/exercises');
        const data = await response.json();

        if (!response.ok) {
          throw new Error('Unable to load exercises');
        }

        setExercises(data);
      } catch (error) {
        setExerciseError(error.message);
      }
    }

    loadExercises();
  }, []);

  // Refresh dashboard when the selected exercise changes
  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');

      try {
        const response = await apiRequest(
          `/api/dashboard?exercise_id=${selectedExercise}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || 'Unable to load dashboard'
          );
        }

        if (active) {
          setDashboard(data.dashboard);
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

    loadDashboard();

    return () => {
      active = false;
    };
  }, [selectedExercise]);

  const formatNumber = (value) =>
    Number(value).toLocaleString(undefined, {
      maximumFractionDigits: 2
    });

  const formatChange = (value) =>
    `${value > 0 ? '+' : ''}${formatNumber(value)}`;

  const exercise = dashboard?.exercise_summary;
  const weight = dashboard?.weight_summary;
  const readings = dashboard?.weight_readings || [];
  const goal = dashboard?.goal_progress;

  // Determine whether overall or individual volume is selected
  const allExercises = selectedExercise === 0;

  const exerciseName = allExercises
    ? 'All Exercises'
    : exercises.find(
        (item) => item.exercise_id === selectedExercise
      )?.name || 'Selected Exercise';

  return (
    <div className="dashboard-page">
      <h1>Welcome back, {user?.username || user?.name || 'Athlete'}!</h1>
      <p>View your fitness progress and goals.</p>

      <div className="dashboard-actions">
        <Link to="/workouts" className="dashboard-link">
          Log Workout
        </Link>

        <Link to="/weight" className="dashboard-link">
          Log Weight
        </Link>
      </div>

      <div className="dashboard-exercise-selector">
        <label htmlFor="dashboard-exercise">
          Select Exercise
        </label>

        <select
          id="dashboard-exercise"
          value={selectedExercise}
          onChange={(event) =>
            setSelectedExercise(Number(event.target.value))
          }
        >
          <option value={0}>All Exercises</option>

          {exercises.map((item) => (
            <option
              key={item.exercise_id}
              value={item.exercise_id}
            >
              {item.name}
            </option>
          ))}
        </select>
      </div>

      {exerciseError && (
        <p className="dashboard-error">
          {exerciseError}. Individual exercise selection is unavailable.
        </p>
      )}

      {loading ? (
        <p>Loading dashboard...</p>
      ) : error ? (
        <div>
          <p className="dashboard-error">{error}</p>

          <button
            className="dashboard-link"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <div className="dashboard-summary-grid dashboard-three-columns">
            <section className="dashboard-card">
              <h2>
                {allExercises
                  ? 'Workout Volume'
                  : 'Exercise Volume'}
              </h2>

              <p>{exerciseName}</p>

              {exercise ? (
                <>
                  <div className="dashboard-value">
                    {formatNumber(exercise.current_volume_lb)} lbs
                  </div>

                  <p>
                    Latest session: {' '}
                    {exercise.workout_date.slice(0, 10)}
                  </p>

                  {exercise.previous_volume_lb !== null ? (
                    <>
                      <p>
                        Previous volume: {' '}
                        {formatNumber(exercise.previous_volume_lb)} lbs
                      </p>

                      <p className={
                        exercise.volume_change_lb > 0
                          ? 'dashboard-positive'
                          : exercise.volume_change_lb < 0
                            ? 'dashboard-negative'
                            : 'dashboard-neutral'
                      }>
                        {formatChange(exercise.volume_change_lb)} lbs

                        {exercise.percentage_change !== null && (
                          <> ({formatChange(exercise.percentage_change)}%)</>
                        )}
                      </p>
                    </>
                  ) : (
                    <p>No previous session to compare.</p>
                  )}
                </>
              ) : (
                <p>
                  {allExercises
                    ? 'No workouts recorded yet.'
                    : 'No workouts recorded for this exercise.'}
                </p>
              )}
            </section>

            <section className="dashboard-card">
              <h2>Highest Load</h2>
              <p>{exerciseName}</p>

              {exercise && exercise.highest_load_lb !== null ? (
                <>
                  <div className="dashboard-value">
                    {formatNumber(exercise.highest_load_lb)} lbs
                  </div>

                  {allExercises && (
                    <p>{exercise.highest_load_exercise}</p>
                  )}

                  <p>All-time personal record</p>
                </>
              ) : (
                <p>No personal record available.</p>
              )}
            </section>

            <section className="dashboard-card">
              <h2>
                {weight?.weight_lost_lb < 0
                  ? 'Weight Gained'
                  : 'Weight Lost'}
              </h2>

              {weight ? (
                <>
                  <div className="dashboard-value">
                    {formatNumber(
                      Math.abs(weight.weight_lost_lb)
                    )} lbs
                  </div>

                  <p className={
                    weight.weight_lost_lb > 0
                      ? 'dashboard-positive'
                      : weight.weight_lost_lb < 0
                        ? 'dashboard-negative'
                        : 'dashboard-neutral'
                  }>
                    {weight.weight_lost_lb > 0
                      ? 'Total weight lost'
                      : weight.weight_lost_lb < 0
                        ? 'Total weight gained'
                        : 'No weight change'}
                  </p>

                  <p>
                    Starting weight: {' '}
                    {formatNumber(weight.starting_weight_lb)} lbs
                  </p>

                  <p>
                    Current weight: {' '}
                    {formatNumber(weight.current_weight_lb)} lbs
                  </p>
                </>
              ) : (
                <p>No weight readings recorded.</p>
              )}
            </section>
          </div>

          <section className="dashboard-card">
            <h2>
              {allExercises
                ? 'Overall Workout Volume Trend'
                : 'Exercise Volume Trend'}
            </h2>

            <p>{exerciseName}</p>

            <ExerciseVolumeChart
              history={exercise?.volume_history || []}
            />
          </section>

          <section className="dashboard-card">
            <h2>Weight-Loss Goal</h2>

            {goal ? (
              <>
                <div className="dashboard-goal-grid">
                  <div>
                    <p>Starting Weight</p>
                    <strong>
                      {formatNumber(goal.start_weight_lb)} lbs
                    </strong>
                  </div>

                  <div>
                    <p>Current Weight</p>
                    <strong>
                      {formatNumber(goal.current_weight_lb)} lbs
                    </strong>
                  </div>

                  <div>
                    <p>Target Weight</p>
                    <strong>
                      {formatNumber(goal.target_weight_lb)} lbs
                    </strong>
                  </div>

                  <div>
                    <p>Remaining</p>
                    <strong>
                      {formatNumber(goal.weight_remaining_lb)} lbs
                    </strong>
                  </div>
                </div>

                <h3>
                  {formatNumber(goal.progress_percentage)}% Complete
                </h3>

                <div
                  className="dashboard-progress-track"
                  role="progressbar"
                  aria-label="Weight-loss goal progress"
                  aria-valuenow={goal.progress_percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="dashboard-progress-fill"
                    style={{
                      width: `${goal.progress_percentage}%`
                    }}
                  />
                </div>

                <p>
                  Weight lost toward goal: {' '}
                  {formatNumber(goal.weight_lost_lb)} lbs
                </p>

                {goal.goal_achieved && (
                  <p className="dashboard-positive">
                    Congratulations! You reached your goal!
                  </p>
                )}
              </>
            ) : (
              <p>No weight-loss goal has been set.</p>
            )}

            <Link to="/weight" className="dashboard-link">
              Manage Weight Goal
            </Link>
          </section>

          <section className="dashboard-card">
            <h2>Weight-Loss History Chart</h2>

            <WeightHistoryChart entries={readings} />

            <Link to="/weight" className="dashboard-link">
              View Weight History
            </Link>
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
