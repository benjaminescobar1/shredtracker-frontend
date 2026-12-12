import { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import WorkoutHistory from '../components/WorkoutHistory';

function createSet() {
  return {
    id: crypto.randomUUID(),
    repetitions: '',
    weight_lb: ''
  };
}

function createExercise() {
  return {
    id: crypto.randomUUID(),
    exercise_id: '',
    sets: [createSet()]
  };
}

function getTodayDate() {
  const today = new Date();

  today.setMinutes(
    today.getMinutes() - today.getTimezoneOffset()
  );

  return today.toISOString().slice(0, 10);
}

function Workouts() {
  const [activeView, setActiveView] = useState('log');
  const [exercises, setExercises] = useState([]);
  const [workoutDate, setWorkoutDate] = useState(getTodayDate);
  const [notes, setNotes] = useState('');
  const [groups, setGroups] = useState(() => [createExercise()]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    async function loadExercises() {
      try {
        const response = await apiRequest('/api/exercises');
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to load exercises');
        }

        setExercises(data);
      } catch (error) {
        setError(error.message);
      }
    }

    loadExercises();
  }, []);

  function updateExercise(groupId, exerciseId) {
    setGroups(previous =>
      previous.map(group =>
        group.id === groupId
          ? { ...group, exercise_id: exerciseId }
          : group
      )
    );
  }

  function updateSet(groupId, setId, field, value) {
    setGroups(previous =>
      previous.map(group =>
        group.id === groupId
          ? {
              ...group,
              sets: group.sets.map(set =>
                set.id === setId
                  ? { ...set, [field]: value }
                  : set
              )
            }
          : group
      )
    );
  }

  function addSet(groupId) {
    setGroups(previous =>
      previous.map(group =>
        group.id === groupId
          ? { ...group, sets: [...group.sets, createSet()] }
          : group
      )
    );
  }

  function removeSet(groupId, setId) {
    setGroups(previous =>
      previous.map(group =>
        group.id === groupId && group.sets.length > 1
          ? {
              ...group,
              sets: group.sets.filter(set => set.id !== setId)
            }
          : group
      )
    );
  }

  function addExercise() {
    setGroups(previous => [...previous, createExercise()]);
  }

  function removeExercise(groupId) {
    setGroups(previous =>
      previous.length > 1
        ? previous.filter(group => group.id !== groupId)
        : previous
    );
  }

  function resetForm() {
    setEditingId(null);
    setWorkoutDate(getTodayDate());
    setNotes('');
    setGroups([createExercise()]);
  }

  function cancelWorkout() {
    resetForm();
    setError('');
    setSuccess('');
  }

  function changeView(view) {
    if (saving || view === activeView) return;

    setActiveView(view);
    setError('');
    setSuccess('');
  }

  function hasUnfinishedWorkout() {
    return (
      editingId !== null ||
      workoutDate !== getTodayDate() ||
      notes.trim() !== '' ||
      groups.length > 1 ||
      groups.some(group =>
        group.exercise_id !== '' ||
        group.sets.length > 1 ||
        group.sets.some(set =>
          set.weight_lb !== '' ||
          set.repetitions !== ''
        )
      )
    );
  }

  function editWorkout(workout) {
    if (saving) return;

    if (editingId === workout.workout_id) {
      setActiveView('log');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (
      hasUnfinishedWorkout() &&
      !window.confirm(
        'You have an unfinished workout. Replace it with this workout?'
      )
    ) {
      return;
    }

    setError('');
    setSuccess('');
    setEditingId(workout.workout_id);
    setWorkoutDate(workout.workout_date.slice(0, 10));
    setNotes(workout.notes || '');

    const groupedSets = new Map();

    workout.sets.forEach(set => {
      const exerciseId = String(set.exercise_id);

      if (!groupedSets.has(exerciseId)) {
        groupedSets.set(exerciseId, {
          id: crypto.randomUUID(),
          exercise_id: exerciseId,
          sets: []
        });
      }

      groupedSets.get(exerciseId).sets.push({
        id: crypto.randomUUID(),
        repetitions: String(set.repetitions),
        weight_lb: String(set.weight_lb)
      });
    });

    setGroups(
      groupedSets.size > 0
        ? Array.from(groupedSets.values())
        : [createExercise()]
    );

    setActiveView('log');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleDelete(workoutId) {
    if (editingId === workoutId) {
      resetForm();
    }

    setError('');
    setSuccess('Workout deleted successfully.');
    setRefreshKey(previous => previous + 1);
  }

  async function saveWorkout(event) {
    event.preventDefault();

    if (saving) return;

    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const setCounts = {};

      const sets = groups.flatMap(group =>
        group.sets.map(set => {
          const exerciseId = Number(group.exercise_id);

          setCounts[exerciseId] =
            (setCounts[exerciseId] || 0) + 1;

          return {
            exercise_id: exerciseId,
            set_number: setCounts[exerciseId],
            repetitions: Number(set.repetitions),
            weight_lb: Number(set.weight_lb)
          };
        })
      );

      const payload = {
        workout_date: workoutDate,
        notes: notes.trim() || null,
        sets
      };

      const endpoint = editingId
        ? `/api/workouts/${editingId}`
        : '/api/workouts';

      const response = await apiRequest(endpoint, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save workout');
      }

      setSuccess(
        editingId
          ? 'Workout updated successfully.'
          : 'Workout saved successfully.'
      );

      setRefreshKey(previous => previous + 1);
      resetForm();
      setActiveView('history');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="workouts-page">
      <h1>Workouts</h1>
      <p>Log your workouts and view your history.</p>

      <div
        className="workout-view-tabs"
        role="group"
        aria-label="Workout views"
      >
        <button
          type="button"
          className={`workout-view-tab ${
            activeView === 'log' ? 'active' : ''
          }`}
          aria-pressed={activeView === 'log'}
          onClick={() => changeView('log')}
          disabled={saving}
        >
          {editingId ? 'Edit Workout' : 'Log Workout'}
        </button>

        <button
          type="button"
          className={`workout-view-tab ${
            activeView === 'history' ? 'active' : ''
          }`}
          aria-pressed={activeView === 'history'}
          onClick={() => changeView('history')}
          disabled={saving}
        >
          Workout History
        </button>
      </div>

      {error && (
        <p className="error" role="alert">{error}</p>
      )}

      {success && (
        <p className="success" role="status">{success}</p>
      )}

      {activeView === 'log' && (
        <section className="workout-form-card">
          <h2>{editingId ? 'Edit Workout' : 'Log Workout'}</h2>

          <form className="workout-form" onSubmit={saveWorkout}>
            <div className="workout-date-field">
              <label htmlFor="workout-date">Workout Date</label>

              <input
                id="workout-date"
                type="date"
                value={workoutDate}
                onChange={event => setWorkoutDate(event.target.value)}
                disabled={saving}
                required
              />
            </div>

            {groups.map((group, groupIndex) => {
              const selectedExercise = exercises.find(
                exercise =>
                  String(exercise.exercise_id) === group.exercise_id
              );

              return (
                <fieldset
                  className="workout-exercise-card"
                  key={group.id}
                  disabled={saving}
                >
                  <legend>Exercise {groupIndex + 1}</legend>

                  <div className="workout-exercise-selector">
                    <div className="workout-field">
                      <label htmlFor={`exercise-${group.id}`}>
                        Exercise
                      </label>

                      <select
                        id={`exercise-${group.id}`}
                        value={group.exercise_id}
                        onChange={event =>
                          updateExercise(group.id, event.target.value)
                        }
                        required
                      >
                        <option value="">Select an exercise</option>

                        {exercises.map(exercise => (
                          <option
                            key={exercise.exercise_id}
                            value={exercise.exercise_id}
                            disabled={groups.some(
                              other =>
                                other.id !== group.id &&
                                other.exercise_id ===
                                  String(exercise.exercise_id)
                            )}
                          >
                            {exercise.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {groups.length > 1 && (
                      <button
                        type="button"
                        className="workout-remove-button"
                        onClick={() => removeExercise(group.id)}
                      >
                        Remove Exercise
                      </button>
                    )}
                  </div>

                  {selectedExercise?.load_instructions && (
                    <p className="workout-load-instructions">
                      {selectedExercise.load_instructions}
                    </p>
                  )}

                  <div className="workout-set-table-wrapper">
                    <table className="workout-set-table">
                      <thead>
                        <tr>
                          <th scope="col">Set</th>
                          <th scope="col">Weight (lbs)</th>
                          <th scope="col">Reps</th>
                          <th scope="col">Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {group.sets.map((set, setIndex) => (
                          <tr key={set.id}>
                            <td>{setIndex + 1}</td>

                            <td>
                              <input
                                type="number"
                                inputMode="decimal"
                                onWheel={event => event.currentTarget.blur()}
                                min="0"
                                max="9999.75"
                                step="0.25"
                                placeholder="0.00"
                                aria-label={`Exercise ${groupIndex + 1}, set ${setIndex + 1}, weight in pounds`}
                                value={set.weight_lb}
                                onChange={event =>
                                  updateSet(
                                    group.id,
                                    set.id,
                                    'weight_lb',
                                    event.target.value
                                  )
                                }
                                required
                              />
                            </td>

                            <td>
                              <input
                                type="number"
                                inputMode="numeric"
                                onWheel={event => event.currentTarget.blur()}
                                min="1"
                                step="1"
                                placeholder="0"
                                aria-label={`Exercise ${groupIndex + 1}, set ${setIndex + 1}, repetitions`}
                                value={set.repetitions}
                                onChange={event =>
                                  updateSet(
                                    group.id,
                                    set.id,
                                    'repetitions',
                                    event.target.value
                                  )
                                }
                                required
                              />
                            </td>

                            <td>
                              <button
                                type="button"
                                className="workout-remove-button"
                                disabled={group.sets.length === 1}
                                aria-label={`Remove set ${setIndex + 1} from exercise ${groupIndex + 1}`}
                                onClick={() =>
                                  removeSet(group.id, set.id)
                                }
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button
                    type="button"
                    className="workout-secondary-button"
                    onClick={() => addSet(group.id)}
                  >
                    + Add Set
                  </button>
                </fieldset>
              );
            })}

            <button
              type="button"
              className="workout-secondary-button"
              onClick={addExercise}
              disabled={saving || groups.length >= exercises.length}
            >
              + Add Exercise
            </button>

            <div className="workout-field">
              <label htmlFor="workout-notes">
                Workout Notes (Optional)
              </label>

              <textarea
                id="workout-notes"
                rows="4"
                maxLength="500"
                placeholder="Enter your workout notes..."
                value={notes}
                onChange={event => setNotes(event.target.value)}
                disabled={saving}
              />

              <small>{notes.length}/500 characters</small>
            </div>

            <div className="workout-actions">
              <button
                type="submit"
                disabled={saving || exercises.length === 0}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Workout'
                    : 'Save Workout'}
              </button>

              <button
                type="button"
                className="cancel-button"
                onClick={cancelWorkout}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {activeView === 'history' && (
        <WorkoutHistory
          refreshKey={refreshKey}
          exercises={exercises}
          onEdit={saving ? undefined : editWorkout}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

export default Workouts;