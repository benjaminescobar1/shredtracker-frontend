import { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import WorkoutHistory from '../components/WorkoutHistory';

function Workouts() {
  const [exercises, setExercises] = useState([]);

  // Get today's local date
  function getTodayDate() {
    const today = new Date();

    return new Date(
      today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
  }

  const [workoutDate, setWorkoutDate] = useState(getTodayDate);
  const [notes, setNotes] = useState('');
  const [sets, setSets] = useState([
    { exercise_id: '', repetitions: '', weight_lb: '' }
  ]);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingId, setEditingId] = useState(null);

  // Load exercises from the backend
  useEffect(() => {
    async function loadExercises() {
      try {
        const response = await apiRequest('/api/exercises');
        const data = await response.json();

        if (!response.ok) {
          setError(data.error || 'Failed to load exercises');
          return;
        }

        setExercises(data);
      } catch (error) {
        setError('Unable to connect to the server');
      }
    }

    loadExercises();
  }, []);

  // Update an individual exercise set
  function updateSet(index, field, value) {
    setSets(previousSets =>
      previousSets.map((set, i) =>
        i === index ? { ...set, [field]: value } : set
      )
    );
  }

  // Adjust weight using common gym weight increments
  function adjustWeight(index, amount) {
    setSets(previousSets =>
      previousSets.map((set, i) => {
        if (i !== index) return set;

        const currentWeight = Number(set.weight_lb) || 0;

        const newWeight = Math.min(
          9999.99,
          Math.max(0, currentWeight + amount)
        );

        return {
          ...set,
          weight_lb: Number(newWeight.toFixed(2))
        };
      })
    );
  }

  // Add another exercise set
  function addSet() {
    setSets(previousSets => [
      ...previousSets,
      {
        exercise_id: previousSets.at(-1).exercise_id,
        repetitions: '',
        weight_lb: ''
      }
    ]);
  }

  // Remove an exercise set
  function removeSet(index) {
    setSets(previousSets =>
      previousSets.filter((set, i) => i !== index)
    );
  }

  // Reset the workout form
  function resetForm() {
    setEditingId(null);
    setWorkoutDate(getTodayDate());
    setNotes('');
    setSets([
      { exercise_id: '', repetitions: '', weight_lb: '' }
    ]);
  }

  // Load an existing workout into the form
  function editWorkout(workout) {
    if (saving) return;

    setError('');
    setSuccess('');

    setEditingId(workout.workout_id);
    setWorkoutDate(workout.workout_date.slice(0, 10));
    setNotes(workout.notes || '');

    setSets(
      workout.sets.map(set => ({
        exercise_id: String(set.exercise_id),
        repetitions: String(set.repetitions),
        weight_lb: String(set.weight_lb)
      }))
    );

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // Cancel editing
  function cancelEdit() {
    resetForm();
    setError('');
    setSuccess('');
  }

  // Handle successful workout deletion
  function handleDelete(workoutId) {
    if (editingId === workoutId) {
      resetForm();
    }

    setError('');
    setSuccess('Workout deleted successfully!');
    setRefreshKey(previous => previous + 1);
  }

  // Create or update a workout
  async function saveWorkout(event) {
    event.preventDefault();

    if (saving) return;

    setError('');
    setSuccess('');
    setSaving(true);

    const setCounts = {};

    const workoutData = {
      workout_date: workoutDate,
      notes: notes.trim() || null,
      sets: sets.map(set => {
        const exerciseId = Number(set.exercise_id);

        setCounts[exerciseId] =
          (setCounts[exerciseId] || 0) + 1;

        return {
          exercise_id: exerciseId,
          set_number: setCounts[exerciseId],
          repetitions: Number(set.repetitions),
          weight_lb: Number(set.weight_lb)
        };
      })
    };

    try {
      // Use PUT when editing and POST when creating
      const isEditing = editingId !== null;

      const endpoint = isEditing
        ? `/api/workouts/${editingId}`
        : '/api/workouts';

      const response = await apiRequest(endpoint, {
        method: isEditing ? 'PUT' : 'POST',
        body: JSON.stringify(workoutData)
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to save workout');
        return;
      }

      setSuccess(
        isEditing
          ? 'Workout updated successfully!'
          : 'Workout saved successfully!'
      );

      setRefreshKey(previous => previous + 1);
      resetForm();

    } catch (error) {
      setError('Unable to connect to the server');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1>Workouts</h1>
      <p>Log your workouts and view your history.</p>

      <h2>
        {editingId !== null ? 'Edit Workout' : 'Log Workout'}
      </h2>

      {error && (
        <p className="error" role="alert">{error}</p>
      )}

      {success && (
        <p className="success" role="status">{success}</p>
      )}

      <form onSubmit={saveWorkout}>
        <div>
          <label htmlFor="workoutDate">Workout Date: </label>
          <input
            id="workoutDate"
            type="date"
            value={workoutDate}
            onChange={event => setWorkoutDate(event.target.value)}
            onClick={event => {
              try {
                event.currentTarget.showPicker?.();
              } catch (error) {
                console.warn('Calendar picker unavailable', error);
              }
            }}
            required
          />
        </div>

        {sets.map((set, index) => {
          const exercise = exercises.find(
            item => item.exercise_id === Number(set.exercise_id)
          );

          return (
            <fieldset key={index}>
              <legend>Entry {index + 1}</legend>

              <div>
                <label>Exercise: </label>
                <select
                  aria-label={`Exercise for entry ${index + 1}`}
                  value={set.exercise_id}
                  onChange={event =>
                    updateSet(index, 'exercise_id', event.target.value)
                  }
                  required
                >
                  <option value="">Select an exercise</option>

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

              {exercise && <p>{exercise.load_instructions}</p>}

              <div>
                <label>Repetitions: </label>
                <input
                  aria-label={`Repetitions for entry ${index + 1}`}
                  type="number"
                  min="1"
                  step="1"
                  value={set.repetitions}
                  onChange={event =>
                    updateSet(index, 'repetitions', event.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label>Weight (lbs): </label>
                <input
                  aria-label={`Weight for entry ${index + 1}`}
                  type="number"
                  min="0"
                  max="9999.99"
                  step="0.01"
                  value={set.weight_lb}
                  onChange={event =>
                    updateSet(index, 'weight_lb', event.target.value)
                  }
                  required
                />

                <div className="weight-controls">
                  {[-10, -5, -2.5, 2.5, 5, 10].map(amount => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => adjustWeight(index, amount)}
                    >
                      {amount > 0 ? `+${amount}` : amount}
                    </button>
                  ))}
                </div>
              </div>

              {sets.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSet(index)}
                >
                  Remove Set
                </button>
              )}
            </fieldset>
          );
        })}

        <button type="button" onClick={addSet}>
          Add Set
        </button>

        <div>
          <label htmlFor="notes">Workout Notes (Optional)</label>
          <textarea
            id="notes"
            value={notes}
            maxLength={500}
            onChange={event => setNotes(event.target.value)}
          />
        </div>

        <div className="workout-actions">
          <button type="submit" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingId !== null
                ? 'Update Workout'
                : 'Save Workout'}
          </button>

          {editingId !== null && (
            <button
              type="button"
              className="cancel-button"
              onClick={cancelEdit}
              disabled={saving}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <WorkoutHistory
        refreshKey={refreshKey}
        onEdit={saving ? undefined : editWorkout}
        onDelete={handleDelete}
      />
    </div>
  );
}

export default Workouts;