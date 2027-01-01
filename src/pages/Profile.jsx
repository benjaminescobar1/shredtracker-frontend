
import { Link } from 'react-router-dom';

function Profile({ user }) {
  return (
    <div className="account-page">
      <h1>My Profile</h1>
      <p>View your ShredTracker account information.</p>

      <section className="account-card">
        <h2>Personal Information</h2>

        <div className="account-detail">
          <label>Name</label>
          <p>{user?.name || 'Not provided'}</p>
        </div>

        <div className="account-detail">
          <label>Username</label>
          <p>{user?.username || 'Not set'}</p>
        </div>

        <div className="account-detail">
          <label>Email Address</label>
          <p>{user?.email || 'Not provided'}</p>
        </div>

        <Link to="/account-settings" className="dashboard-link">
          Edit Profile
        </Link>
      </section>
    </div>
  );
}

export default Profile;
