import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import WeightHistoryChart from '../components/WeightHistoryChart';

function getToday() {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60000;
  return new Date(today.getTime() - offset)
    .toISOString()
    .slice(0, 10);
}

function WeightTracking() {
  const [entries, setEntries] = useState([]);
  const [progress, setProgress] = useState(null);

  const [entryDate, setEntryDate] = useState(getToday());
  const [weight, setWeight] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [startDate, setStartDate] = useState(getToday());
  const [startWeight, setStartWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function request(endpoint, options = {}) {
    const response = await apiRequest(endpoint, options);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong.');
    }

    return data;
  }

  async function loadWeightData() {
    const [historyData, goalData, progressData] =
      await Promise.all([
        request('/api/weights'),
        request('/api/weights/goal'),
        request('/api/weights/progress')
      ]);

    setEntries(historyData.entries);
    setProgress(progressData.progress);

    if (goalData.goal) {
      setStartDate(goalData.goal.start_date.slice(0, 10));
      setStartWeight(goalData.goal.start_weight_lb);
      setTargetWeight(goalData.goal.target_weight_lb);
    }
  }

  useEffect(() => {
    loadWeightData()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Identify the protected starting weight using the saved goal
  function isStartingWeight(date) {
    return Boolean(
      progress?.start_date &&
      date.slice(0, 10) === progress.start_date.slice(0, 10)
    );
  }

  function resetEntryForm() {
    setEntryDate(getToday());
    setWeight('');
    setEditingId(null);
  }

  async function saveEntry(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (isStartingWeight(entryDate)) {
      setError(
        'Starting weight can only be modified through the Weight-Loss Goal.'
      );
      return;
    }

    setSaving(true);

    try {
      const endpoint = editingId
        ? `/api/weights/${editingId}`
        : '/api/weights';

      await request(endpoint, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify({
          entry_date: entryDate,
          weight_lb: Number(weight)
        })
      });

      setSuccess(
        editingId
          ? 'Weight reading updated successfully.'
          : 'Weight reading saved successfully.'
      );

      resetEntryForm();
      await loadWeightData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function editEntry(entry) {
    if (isStartingWeight(entry.entry_date)) {
      setSuccess('');
      setError(
        'Starting weight can only be modified through the Weight-Loss Goal.'
      );
      return;
    }

    setEditingId(entry.weight_entry_id);
    setEntryDate(entry.entry_date.slice(0, 10));
    setWeight(entry.weight_lb);
    setError('');
    setSuccess('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function deleteEntry(id) {
    const entry = entries.find(
      (item) => item.weight_entry_id === id
    );

    if (entry && isStartingWeight(entry.entry_date)) {
      setSuccess('');
      setError(
        'Starting weight can only be modified through the Weight-Loss Goal.'
      );
      return;
    }

    if (!window.confirm('Delete this weight reading?')) {
      return;
    }

    setError('');
    setSuccess('');
    setSaving(true);

    try {
      await request(`/api/weights/${id}`, {
        method: 'DELETE'
      });

      if (editingId === id) {
        resetEntryForm();
      }

      setSuccess('Weight reading deleted successfully.');
      await loadWeightData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveGoal(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (Number(targetWeight) >= Number(startWeight)) {
      setError('Target weight must be lower than starting weight.');
      return;
    }

    setSaving(true);

    try {
      await request('/api/weights/goal', {
        method: 'PUT',
        body: JSON.stringify({
          start_date: startDate,
          start_weight_lb: Number(startWeight),
          target_weight_lb: Number(targetWeight)
        })
      });

      resetEntryForm();
      setSuccess('Weight-loss goal saved successfully.');
      await loadWeightData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function formatWeight(value) {
    return Number(value).toLocaleString('en-US', {
      maximumFractionDigits: 2
    });
  }

  if (loading) {
    return <p>Loading weight tracking data...</p>;
  }

  return (
    <div className="weight-page">
      <h1>Weight Tracking</h1>
      <p>Track your weight and monitor your weight-loss goals.</p>

      {error && (
        <p className="weight-error" role="alert">{error}</p>
      )}

      {success && (
        <p className="weight-success" role="status">{success}</p>
      )}

      <div className="weight-form-grid">
        <section className="weight-card">
          <h2>
            {editingId ? 'Edit Weight Reading' : 'Log Weight'}
          </h2>

          <form onSubmit={saveEntry}>
            <label htmlFor="entry-date">Date</label>
            <input
              id="entry-date"
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              onClick={(e) => e.currentTarget.showPicker?.()}
              required
            />

            <label htmlFor="body-weight">Weight (lbs)</label>
            <input
              id="body-weight"
              type="number"
              min="0.01"
              max="9999.99"
              step="0.01"
              placeholder="Enter weight"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              required
            />

            <div className="weight-actions">
              <button type="submit" disabled={saving}>
                {editingId ? 'Update Weight' : 'Save Weight'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetEntryForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="weight-card">
          <h2>Weight-Loss Goal</h2>

          <form onSubmit={saveGoal}>
            <label htmlFor="goal-date">Start Date</label>
            <input
              id="goal-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              onClick={(e) => e.currentTarget.showPicker?.()}
              required
            />

            <label htmlFor="start-weight">Starting Weight (lbs)</label>
            <input
              id="start-weight"
              type="number"
              min="0.01"
              max="9999.99"
              step="0.01"
              value={startWeight}
              onChange={(e) => setStartWeight(e.target.value)}
              required
            />

            <label htmlFor="target-weight">Target Weight (lbs)</label>
            <input
              id="target-weight"
              type="number"
              min="0.01"
              max="9999.99"
              step="0.01"
              value={targetWeight}
              onChange={(e) => setTargetWeight(e.target.value)}
              required
            />

            <button type="submit" disabled={saving}>
              Save Goal
            </button>
          </form>
        </section>
      </div>

      <section className="weight-card">
        <h2>Goal Progress</h2>

        {progress ? (
          <>
            <div className="weight-stats">
              <div>
                <span>Starting Weight</span>
                <strong>
                  {formatWeight(progress.start_weight_lb)} lbs
                </strong>
              </div>

              <div>
                <span>Current Weight</span>
                <strong>
                  {formatWeight(progress.current_weight_lb)} lbs
                </strong>
              </div>

              <div>
                <span>Target Weight</span>
                <strong>
                  {formatWeight(progress.target_weight_lb)} lbs
                </strong>
              </div>

              <div>
                <span>
                  {progress.weight_lost_lb < 0
                    ? 'Weight Gained'
                    : 'Weight Lost'}
                </span>
                <strong>
                  {formatWeight(Math.abs(progress.weight_lost_lb))} lbs
                </strong>
              </div>

              <div>
                <span>Weight Remaining</span>
                <strong>
                  {formatWeight(progress.weight_remaining_lb)} lbs
                </strong>
              </div>
            </div>

            <p>
              Goal Completion: {progress.progress_percentage}%
            </p>

            <div
              className="weight-progress-track"
              role="progressbar"
              aria-label="Weight-loss goal progress"
              aria-valuenow={progress.progress_percentage}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="weight-progress-fill"
                style={{
                  width: `${progress.progress_percentage}%`
                }}
              />
            </div>

            {progress.goal_achieved && (
              <p className="weight-success">
                Congratulations! You reached your weight-loss goal!
              </p>
            )}
          </>
        ) : (
          <p>Set a weight-loss goal to begin tracking your progress.</p>
        )}
      </section>

      <section className="weight-card">
        <h2>Weight-Loss History Chart</h2>
        <WeightHistoryChart entries={entries} />
      </section>

      <section className="weight-card">
        <h2>Weight-Loss History</h2>

        {entries.length === 0 ? (
          <p>No weight readings recorded yet.</p>
        ) : (
          <div className="weight-table-wrapper">
            <table className="weight-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Weight (lbs)</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.weight_entry_id}>
                    <td>{entry.entry_date.slice(0, 10)}</td>
                    <td>{formatWeight(entry.weight_lb)}</td>
                    <td>
                      {isStartingWeight(entry.entry_date) ? (
                        <span title="Modify through Weight-Loss Goal">
                          Starting Weight
                        </span>
                      ) : (
                        <div className="weight-actions">
                          <button
                            type="button"
                            onClick={() => editEntry(entry)}
                            disabled={saving}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="weight-delete"
                            onClick={() =>
                              deleteEntry(entry.weight_entry_id)
                            }
                            disabled={saving}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default WeightTracking;